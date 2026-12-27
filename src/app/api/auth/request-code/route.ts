import { NextResponse } from "next/server";
import { createAuthChallenge } from "@/lib/store";
import { sendAccessCodeEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Escribe un correo electrónico válido." },
        { status: 400 }
      );
    }

    const { code, token } = await createAuthChallenge(email);
    const mailResult = await sendAccessCodeEmail({
      to: email,
      code,
      magicToken: token,
    });

    return NextResponse.json({
      ok: true,
      delivered: mailResult.delivered,
      devPreviewCode:
        process.env.NODE_ENV !== "production"
          ? mailResult.devPreviewCode
          : undefined,
    });
  } catch {
    return NextResponse.json(
      { error: "No pudimos generar tu código en este momento." },
      { status: 500 }
    );
  }
}
