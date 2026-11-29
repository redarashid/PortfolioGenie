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

export interface AuthCredentials {
  email: string;
  password: string;
}

function saveAuthResponse(response: AuthResponse): AuthUser {
  localStorage.setItem("folio:auth-token", response.data.token);
  return response.data.user;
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