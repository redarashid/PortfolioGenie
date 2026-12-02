import assert from "node:assert/strict";
import { test } from "node:test";
import axios from "axios";
import { generateContent } from "./ai.controller.js";

test("tries the next provider when Gemini is rate limited or unavailable", async (t) => {
  const envKeys = [
    "GEMINI_API_KEY",
    "GEMINI_API_URL",
    "GEMINI_MODEL",
    "AI_API_KEY",
    "AI_API_URL",
    "AI_MODEL",
  ];
  const originalEnv = Object.fromEntries(
    envKeys.map((key) => [key, process.env[key]])
  );
  t.after(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  process.env.GEMINI_API_KEY = "gemini-test-key";
  process.env.AI_API_KEY = "openai-test-key";
  delete process.env.GEMINI_API_URL;
  delete process.env.GEMINI_MODEL;
  delete process.env.AI_API_URL;
  delete process.env.AI_MODEL;

  const requests = [];
  t.mock.method(axios, "post", async (url, body) => {
    requests.push({ url, body });
    if (requests.length === 1 || requests.length === 3) {
      const status = requests.length === 1 ? 429 : 503;
      throw Object.assign(new Error("quota"), {
        isAxiosError: true,
        response: {
          status,
          data: {
            error: {
              code: status === 429 ? "resource_exhausted" : "unavailable",
            },
          },
        },
      });
    }

    return {
      data: { choices: [{ message: { content: "Generated response" } }] },
    };
  });
  t.mock.method(console, "warn", () => {});

  const response = {
    statusCode: 200,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  await generateContent(
    { body: { task: "assistant", content: "Help me improve my portfolio" } },
    response,
    (error) => {
      throw error;
    }
  );

  assert.equal(requests.length, 2);
  assert.equal(requests[0].body.model, "gemini-4-hydrogen");
  assert.equal(requests[1].url, "https://api.openai.com/v1/chat/completions");
  assert.deepEqual(response.body, {
    success: true,
    data: { content: "Generated response" },
  });

  const unavailableResponse = {
    statusCode: 200,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  await generateContent(
    { body: { task: "assistant", content: "Try again" } },
    unavailableResponse,
    (error) => {
      throw error;
    }
  );

  assert.equal(requests.length, 4);
  assert.deepEqual(unavailableResponse.body, {
    success: true,
    data: { content: "Generated response" },
  });
});

test("reports the quota issue when no fallback provider is configured", async (t) => {
  const envKeys = [
    "GEMINI_API_KEY",
    "GEMINI_API_URL",
    "GEMINI_MODEL",
    "AI_API_KEY",
    "AI_API_URL",
    "AI_MODEL",
  ];
  const originalEnv = Object.fromEntries(
    envKeys.map((key) => [key, process.env[key]])
  );
  t.after(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_URL;
  delete process.env.GEMINI_MODEL;
  process.env.AI_API_KEY = "openai-test-key";
  delete process.env.AI_API_URL;
  delete process.env.AI_MODEL;

  t.mock.method(axios, "post", async () => {
    throw Object.assign(new Error("quota"), {
      isAxiosError: true,
      response: {
        status: 429,
        data: { error: { code: "insufficient_quota" } },
      },
    });
  });
  t.mock.method(console, "error", () => {});

  const response = {
    statusCode: 200,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  await generateContent(
    { body: { task: "assistant", content: "Help me improve my portfolio" } },
    response,
    (error) => {
      throw error;
    }
  );

  assert.equal(response.statusCode, 503);
  assert.match(response.body.error.message, /quota is exhausted/i);
  assert.match(response.body.error.message, /configure another provider key/i);
});
