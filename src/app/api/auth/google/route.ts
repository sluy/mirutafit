import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { isGoogleOAuthConfigured } from "@/lib/auth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const appBase = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(
    /\/$/,
    ""
  );

  if (!clientId || !isGoogleOAuthConfigured()) {
    return NextResponse.redirect(`${appBase}/?auth=google-not-configured`);
  }

  const nextPath = url.searchParams.get("next") || "/leer";
  const state = crypto.randomBytes(16).toString("hex");

  const cookieStore = await cookies();
  cookieStore.set("mrf_oauth_state", `${state}:${nextPath}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  const redirectUri = `${appBase}/api/auth/google/callback`;
  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("prompt", "select_account");

  return NextResponse.redirect(authUrl.toString());
}
