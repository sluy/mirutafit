import { NextResponse } from "next/server";
import {
  findOrCreateUser,
  getLatestApprovedOrderForUser,
  verifyAuthChallenge,
} from "@/lib/store";
import { createSessionForUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; code?: string };
    const email = body.email?.trim().toLowerCase();
    const code = body.code?.trim();

    if (!email || !code) {
      return NextResponse.json(
        { error: "Correo y código son obligatorios." },
        { status: 400 }
      );
    }

    const verifiedEmail = await verifyAuthChallenge({ email, code });
    if (!verifiedEmail) {
      return NextResponse.json(
        { error: "El código es incorrecto o ya expiró. Solicita uno nuevo." },
        { status: 401 }
      );
    }

    const approvedOrder = await getLatestApprovedOrderForUser(verifiedEmail);
    const user = await findOrCreateUser({
      email: verifiedEmail,
      name: approvedOrder?.buyerName ?? null,
      grantBookAccess: Boolean(approvedOrder),
    });

    await createSessionForUser(user);

    return NextResponse.json({ ok: true, user });
  } catch {
    return NextResponse.json(
      { error: "No se pudo verificar el código." },
      { status: 500 }
    );
  }
}
