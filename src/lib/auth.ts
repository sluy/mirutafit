import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import crypto from "node:crypto";
import {
  registerDeviceSession,
  removeDeviceSession,
  UserRecord,
  validateDeviceSession,
} from "./store";

export const SESSION_COOKIE_NAME = "mrf_session";
const SESSION_MAX_AGE_SECONDS = 180 * 24 * 60 * 60; // 180 días

export function isGoogleOAuthConfigured(): boolean {
  const id = process.env.GOOGLE_CLIENT_ID?.trim() || "";
  const secret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
  if (!id || !secret) return false;
  if (id.startsWith("tu_") || secret.startsWith("tu_")) return false;
  return id.includes(".apps.googleusercontent.com");
}

function getSecretKey(): Uint8Array {
  const raw =
    process.env.AUTH_SECRET ||
    process.env.BETTER_AUTH_SECRET ||
    "mirutafit-editorial-default-secret-change-in-production-2026";
  return new TextEncoder().encode(raw);
}

export async function createSessionForUser(user: UserRecord): Promise<string> {
  const sessionNonce = crypto.randomBytes(24).toString("hex");
  const jwt = await new SignJWT({
    sub: user.id,
    email: user.email,
    role: user.role,
    nonce: sessionNonce,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("180d")
    .sign(getSecretKey());

  const hdrs = await headers();
  const ua = hdrs.get("user-agent") || "Dispositivo Web";
  await registerDeviceSession(user.id, sessionNonce, ua);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return jwt;
}

export async function getCurrentUser(): Promise<UserRecord | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getSecretKey());
    const nonce = typeof payload.nonce === "string" ? payload.nonce : null;
    if (!nonce) return null;

    return await validateDeviceSession(nonce);
  } catch {
    return null;
  }
}

export async function destroyCurrentSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      const { payload } = await jwtVerify(token, getSecretKey());
      if (typeof payload.nonce === "string") {
        await removeDeviceSession(payload.nonce);
      }
    }
    cookieStore.delete(SESSION_COOKIE_NAME);
  } catch {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
  }
}
