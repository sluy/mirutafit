import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  findOrCreateUser,
  getLatestApprovedOrderForUser,
} from "@/lib/store";
import { createSessionForUser } from "@/lib/auth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const appBase = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(
    /\/$/,
    ""
  );

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

  const cookieStore = await cookies();
  const savedStateCookie = cookieStore.get("mrf_oauth_state")?.value || "";
  cookieStore.delete("mrf_oauth_state");

  const [expectedState, rawNext] = savedStateCookie.split(":");
  const safeNext = rawNext && rawNext.startsWith("/") ? rawNext : "/leer";

  if (
    !code ||
    !state ||
    !expectedState ||
    state !== expectedState ||
    !clientId ||
    !clientSecret
  ) {
    return NextResponse.redirect(`${appBase}/?auth=google-failed`);
  }

  try {
    const redirectUri = `${appBase}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${appBase}/?auth=google-token-error`);
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return NextResponse.redirect(`${appBase}/?auth=google-token-missing`);
    }

    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    );

    if (!profileRes.ok) {
      return NextResponse.redirect(`${appBase}/?auth=google-profile-error`);
    }

    const profile = (await profileRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
    };

    if (!profile.email) {
      return NextResponse.redirect(`${appBase}/?auth=google-no-email`);
    }

    const approvedOrder = await getLatestApprovedOrderForUser(profile.email);
    const user = await findOrCreateUser({
      email: profile.email,
      name: profile.name || approvedOrder?.buyerName || null,
      googleId: profile.sub || null,
      grantBookAccess: Boolean(approvedOrder),
    });

    await createSessionForUser(user);
    return NextResponse.redirect(`${appBase}${safeNext}`);
  } catch {
    return NextResponse.redirect(`${appBase}/?auth=google-exception`);
  }
}
