import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import axios from "axios";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be set in the backend environment");
  }
  return jwt.sign({ sub: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function toAuthResponse(user) {
  return {
    success: true,
    data: {
      token: createToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl || null,
      },
    },
  };
}

export async function register(req, res, next) {
  try {
    const body = req.body || {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({
        success: false,
        error: { message: "Name must be between 2 and 80 characters" },
      });
    }
    if (!emailPattern.test(email) || email.length > 254) {
      return res.status(400).json({
        success: false,
        error: { message: "A valid email address is required" },
      });
    }
    if (
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        error: { message: "Password must be 8–72 bytes long" },
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: passwordHash });
    return res.status(201).json(toAuthResponse(user));
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const body = req.body || {};
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!emailPattern.test(email) || !password) {
      return res.status(400).json({
        success: false,
        error: { message: "A valid email and password are required" },
      });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        error: { message: "Email or password is incorrect" },
      });
    }

    return res.json(toAuthResponse(user));
  } catch (error) {
    return next(error);
  }
}

export async function githubOAuth(req, res, next) {
  try {
    const code = typeof req.body?.code === "string" ? req.body.code : "";
    if (!code || code.length > 512) {
      return res.status(400).json({
        success: false,
        error: { message: "A valid GitHub authorization code is required" },
      });
    }

    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return res.status(503).json({
        success: false,
        error: { message: "GitHub sign-in is not configured on this server" },
      });
    }

    const callbackUrl =
      process.env.GITHUB_CALLBACK_URL ||
      "http://localhost:5173/auth/github/callback";
    const tokenResponse = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: callbackUrl,
      },
      {
        headers: { Accept: "application/json" },
        timeout: 15000,
      },
    );
    const accessToken = tokenResponse.data?.access_token;
    if (!accessToken) {
      return res.status(401).json({
        success: false,
        error: { message: "GitHub authorization failed or expired" },
      });
    }

    const githubHeaders = {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    const [profileResponse, emailsResponse] = await Promise.all([
      axios.get("https://api.github.com/user", {
        headers: githubHeaders,
        timeout: 15000,
      }),
      axios.get("https://api.github.com/user/emails", {
        headers: githubHeaders,
        timeout: 15000,
      }),
    ]);

    const verifiedEmail = emailsResponse.data.find(
      (email) => email.primary && email.verified,
    )?.email;
    if (typeof verifiedEmail !== "string" || !emailPattern.test(verifiedEmail)) {
      return res.status(400).json({
        success: false,
        error: {
          message: "Add and verify an email address on your GitHub account, then try again",
        },
      });
    }

    const email = verifiedEmail.toLowerCase();
    let user = await User.findOne({ email });
    if (!user) {
      const name =
        typeof profileResponse.data.name === "string" &&
        profileResponse.data.name.trim()
          ? profileResponse.data.name.trim()
          : profileResponse.data.login;
      const avatarUrl =
        typeof profileResponse.data.avatar_url === "string"
          ? profileResponse.data.avatar_url
          : "";
      const password = await bcrypt.hash(randomBytes(32).toString("hex"), 12);
      user = await User.create({ name, email, password, avatarUrl });
    } else if (typeof profileResponse.data.avatar_url === "string") {
      user.avatarUrl = profileResponse.data.avatar_url;
      await user.save();
    }

    return res.json(toAuthResponse(user));
  } catch (error) {
    return next(error);
  }
}

export async function getCurrentUser(req, res, next) {
  try {
    const user = await User.findById(req.userId).select("name email avatarUrl");
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { message: "The account for this token no longer exists" },
      });
    }
    return res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl || null,
      },
    });
  } catch (error) {
    return next(error);
  }
}
