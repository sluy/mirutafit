import { NextResponse } from "next/server";
import { requireAdmin } from "../login/route";
import {
  listBuyerEmails,
  listGuideLeads,
  recordEmailBroadcast,
} from "@/lib/store";
import { sendBroadcastEmails } from "@/lib/email";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      audience?: "test" | "subscribers" | "buyers" | "all";
      testEmail?: string;
      subject?: string;
      html?: string;
    };

    const subject = body.subject?.trim();
    const html = body.html?.trim();
    const audience = body.audience || "test";

    if (!subject || !html) {
      return NextResponse.json(
        { error: "El asunto y el contenido HTML son obligatorios." },
        { status: 400 }
      );
    }

    let recipients: string[] = [];
    let audienceLabel = "Prueba individual";

    if (audience === "test") {
      const testTo = body.testEmail?.trim().toLowerCase();
      if (!testTo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testTo)) {
        return NextResponse.json(
          { error: "Indica un correo válido para enviar la prueba." },
          { status: 400 }
        );
      }
      recipients = [testTo];
      audienceLabel = `Prueba (${testTo})`;
    } else if (audience === "subscribers") {
      const leads = await listGuideLeads();
      recipients = leads.map((l) => l.email);
      audienceLabel = "Suscritos al feed";
    } else if (audience === "buyers") {
      recipients = await listBuyerEmails();
      audienceLabel = "Compradores del libro";
    } else if (audience === "all") {
      const [leads, buyers] = await Promise.all([
        listGuideLeads(),
        listBuyerEmails(),
      ]);
      recipients = [...leads.map((l) => l.email), ...buyers];
      audienceLabel = "Todos (Suscritos + Compradores)";
    }

    const uniqueRecipients = Array.from(
      new Set(recipients.map((e) => e.trim().toLowerCase()).filter(Boolean))
    );

    if (uniqueRecipients.length === 0) {
      return NextResponse.json(
        { error: "No hay correos registrados en esa audiencia todavía." },
        { status: 400 }
      );
    }

    const { sentCount } = await sendBroadcastEmails({
      recipients: uniqueRecipients,
      subject,
      html,
    });

    const record = await recordEmailBroadcast({
      subject,
      audience: audienceLabel,
      recipientCount: sentCount,
    });

    return NextResponse.json({ ok: true, sentCount, broadcast: record });
  } catch (err) {
    console.error("Error enviando boletín:", err);
    return NextResponse.json(
      { error: "No se pudo enviar el correo desde Resend. Verifica tu dominio y API Key." },
      { status: 500 }
    );
  }
}
