import { getForJson, post, postForJson } from "./client";

interface SignUpRequest {
  name: string;
  email: string;
  password: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id?: string;
  name: string;
  email?: string;
}

export function signUpUser(payload: SignUpRequest): Promise<void> {
  return post("/api/v1/user/signUp", payload);
}

export function verifyUserOtp(payload: {
  email: string;
  otp: string;
}): Promise<void> {
  return post("/api/v1/user/verify-otp", payload);
}

export function resendUserOtp(email: string): Promise<void> {
  return post("/api/v1/user/resend-otp", { email });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function findToken(value: unknown, depth = 0): string | undefined {
  if (!isRecord(value) || depth > 4) return undefined;

  for (const key of ["accessToken", "access_token", "token", "jwt"]) {
    const candidate = value[key];
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.replace(/^Bearer\s+/i, "").trim();
    }
  }

  for (const key of ["data", "result", "auth"]) {
    const token = findToken(value[key], depth + 1);
    if (token) return token;
  }

  return undefined;
}

export async function loginUser(payload: LoginRequest): Promise<string> {
  const response = await postForJson("/api/v1/user/login", payload);
  const token = findToken(response);
  if (!token) {
    throw new Error(
      "Login succeeded but the response did not include an access token.",
    );
  }
  return token;
}

function findUser(value: unknown, depth = 0): Record<string, unknown> | undefined {
  if (!isRecord(value) || depth > 4) return undefined;

  if (
    typeof value.name === "string" ||
    typeof value.fullName === "string" ||
    typeof value.email === "string"
  ) {
    return value;
  }

  for (const key of ["data", "user", "profile", "result"]) {
    const user = findUser(value[key], depth + 1);
    if (user) return user;
  }

  return undefined;
}

export async function getUserProfile(token: string): Promise<AuthUser> {
  const response = await getForJson("/api/v1/user/profile", token);
  const profile = findUser(response);

  if (!profile) {
    throw new Error("The profile response did not include user details.");
  }

  const name =
    typeof profile.name === "string"
      ? profile.name
      : typeof profile.fullName === "string"
        ? profile.fullName
        : typeof profile.email === "string"
          ? profile.email
          : undefined;
  const email = typeof profile.email === "string" ? profile.email : undefined;
  const id =
    typeof profile.id === "string"
      ? profile.id
      : typeof profile._id === "string"
        ? profile._id
        : undefined;

  if (!name) {
    throw new Error("The profile response did not include a user name.");
  }

  return { id, name, email };
}
