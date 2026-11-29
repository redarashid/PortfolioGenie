import bcrypt from "bcryptjs";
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

export async function getCurrentUser(req, res, next) {
  try {
    const user = await User.findById(req.userId).select("name email");
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { message: "The account for this token no longer exists" },
      });
    }
    return res.json({ success: true, data: user });
  } catch (error) {
    return next(error);
  }
}
