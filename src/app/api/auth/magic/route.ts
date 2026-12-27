import { NextResponse } from "next/server";
import {
  findOrCreateUser,
  getLatestApprovedOrderForUser,
  verifyAuthChallenge,
} from "@/lib/store";
import { createSessionForUser } from "@/lib/auth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token")?.trim();
  const nextPath = url.searchParams.get("next") || "/leer";
  const safeNext = nextPath.startsWith("/") ? nextPath : "/leer";
  const appBase = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(
    /\/$/,
    ""
  );

  if (!token) {
    return NextResponse.redirect(`${appBase}/?auth=invalid`);
  }

  const verifiedEmail = await verifyAuthChallenge({ token });
  if (!verifiedEmail) {
    return NextResponse.redirect(`${appBase}/?auth=expired`);
  }

  const approvedOrder = await getLatestApprovedOrderForUser(verifiedEmail);
  const user = await findOrCreateUser({
    email: verifiedEmail,
    name: approvedOrder?.buyerName ?? null,
    grantBookAccess: Boolean(approvedOrder),
  });

  await createSessionForUser(user);
  return NextResponse.redirect(`${appBase}${safeNext}`);
}
