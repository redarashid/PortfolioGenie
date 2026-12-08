const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "https://node-omega-beige.vercel.app/api"
).replace(/\/$/, "");

export class ApiError extends Error {
  public readonly status: number;

  constructor(
    message: string,
    status: number,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function getErrorMessage(body: unknown, status: number): string {
  return typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "object" &&
    body.error !== null &&
    "message" in body.error &&
    typeof body.error.message === "string"
    ? body.error.message
    : `Request failed with status ${status}`;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = localStorage.getItem("folio:auth-token");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ApiError(
        `Cannot reach the API at ${API_BASE_URL}. Start the backend and check its configuration.`,
        0,
      );
    }
    throw error;
  }
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(getErrorMessage(body, response.status), response.status);
  }

  return body as T;
}

export async function apiStream(
  path: string,
  body: unknown,
  onText: (chunk: string) => void,
): Promise<void> {
  const headers = new Headers({ "Content-Type": "application/json" });
  const token = localStorage.getItem("folio:auth-token");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ApiError(
        `Cannot reach the API at ${API_BASE_URL}. Start the backend and check its configuration.`,
        0,
      );
    }
    throw error;
  }

  if (!response.ok) {
    const errorBody: unknown = await response.json().catch(() => null);
    throw new ApiError(
      getErrorMessage(errorBody, response.status),
      response.status,
    );
  }
  if (!response.body) {
    throw new ApiError("The AI stream is not available in this browser.", 502);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let isComplete = false;

  const processEvent = (event: string) => {
    const dataLine = event
      .split(/\r?\n/)
      .find((line) => line.startsWith("data:"));
    if (!dataLine) return;

    const data = dataLine.slice(5).trim();
    if (data === "[DONE]") {
      isComplete = true;
      return;
    }

    let payload: unknown;
    try {
      payload = JSON.parse(data);
    } catch {
      throw new ApiError("The AI stream returned invalid data.", 502);
    }
    if (
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
    ) {
      throw new ApiError(payload.error, 502);
    }
    if (
      typeof payload === "object" &&
      payload !== null &&
      "text" in payload &&
      typeof payload.text === "string"
    ) {
      onText(payload.text);
    }
  };

  try {
    while (!isComplete) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || "";
      for (const event of events) processEvent(event);

      if (done) {
        if (buffer.trim()) processEvent(buffer);
        if (!isComplete) {
          throw new ApiError("The AI stream ended unexpectedly.", 502);
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}