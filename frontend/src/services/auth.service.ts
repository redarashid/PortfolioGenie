import { apiRequest } from "./api";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthResponse {
  success: true;
  data: { token: string; user: AuthUser };
}

const GITHUB_STATE_KEY = "folio:github-oauth-state";

export interface AuthCredentials {
  email: string;
  password: string;
}

function saveAuthResponse(response: AuthResponse): AuthUser {
  localStorage.setItem("folio:auth-token", response.data.token);
  return response.data.user;
}

export function startGitHubLogin(): void {
  const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
  if (!clientId) {
    throw new Error("GitHub sign-in is not configured in the frontend.");
  }

  const callbackUrl =
    import.meta.env.VITE_GITHUB_CALLBACK_URL ||
    `${window.location.origin}/auth/github/callback`;
  const state = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
  sessionStorage.setItem(GITHUB_STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    scope: "read:user user:email",
    state,
  });
  window.location.assign(
    `https://github.com/login/oauth/authorize?${params.toString()}`,
  );
}

export async function completeGitHubLogin(code: string): Promise<AuthUser> {
  const response = await apiRequest<AuthResponse>("/auth/github", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
  return saveAuthResponse(response);
}

export async function registerAccount(input: {
  name: string;
} & AuthCredentials): Promise<AuthUser> {
  const response = await apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return saveAuthResponse(response);
}

export async function loginAccount(
  input: AuthCredentials,
): Promise<AuthUser> {
  const response = await apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return saveAuthResponse(response);
}

export function logoutAccount(): void {
  localStorage.removeItem("folio:auth-token");
}

export function hasAuthToken(): boolean {
  return Boolean(localStorage.getItem("folio:auth-token"));
}