import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";

test("auth fails fast when production database or JWT config is missing", async (t) => {
  const keys = ["MONGODB_URI", "JWT_SECRET", "CLIENT_URL"];
  const originalEnv = Object.fromEntries(
    keys.map((key) => [key, process.env[key]]),
  );
  delete process.env.MONGODB_URI;
  delete process.env.JWT_SECRET;
  process.env.CLIENT_URL = "http://127.0.0.1:5173";

  let server;
  t.after(async () => {
    if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  const { default: app, sanitizeMongoConnectionError } = await import(
    "./app.js"
  );
  assert.deepEqual(
    sanitizeMongoConnectionError(
      Object.assign(
        new Error(
          "Authentication failed for mongodb+srv://user:secret@cluster.example/db?retryWrites=true",
        ),
        { code: 18, codeName: "AuthenticationFailed" },
      ),
    ),
    {
      code: 18,
      codeName: "AuthenticationFailed",
      message:
        "Authentication failed for [REDACTED_MONGODB_URI]",
    },
  );

  server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const healthResponse = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: process.env.CLIENT_URL },
  });
  assert.equal(healthResponse.status, 200);
  assert.equal(
    healthResponse.headers.get("access-control-allow-origin"),
    process.env.CLIENT_URL,
  );

  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(loginResponse.status, 503);
  assert.deepEqual(await loginResponse.json(), {
    success: false,
    error: {
      message: "Authentication is not configured: MONGODB_URI, JWT_SECRET",
    },
  });
});
