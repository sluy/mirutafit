import { NextResponse } from "next/server";
import { getSiteConfig, saveGuideLead } from "@/lib/store";
import { sendNewsletterWelcomeEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; name?: string };
    const email = body.email?.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Correo inválido" }, { status: 400 });
    }

    const [, config] = await Promise.all([
      saveGuideLead(email, body.name),
      getSiteConfig(),
    ]);

    await sendNewsletterWelcomeEmail({
      to: email,
      tiktokUrl: config.tiktokUrl,
      youtubeUrl: config.youtubeUrl,
    }).catch((err) => {
      console.error("Error enviando bienvenida del boletín:", err);
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Error guardando correo" }, { status: 500 });
  }
}
