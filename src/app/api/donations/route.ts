import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      senderName?: string;
      method?: string;
      amountLabel?: string;
      reference?: string;
      message?: string;
    };

    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

    if (token && chatId) {
      const text = [
        `💛 *¡Nuevo apoyo voluntario en MiRutaFit!*`,
        ``,
        `👤 De: *${body.senderName?.trim() || "Anónimo"}*`,
        `💳 Vía: ${body.method || "Directo"}`,
        body.amountLabel ? `🎁 Aporte: *${body.amountLabel.trim()}*` : null,
        body.reference ? `🧾 Ref: \`${body.reference.trim()}\`` : null,
        body.message?.trim() ? `\n💬 Mensaje:\n_"${body.message.trim()}"_` : null,
      ]
        .filter(Boolean)
        .join("\n");

      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "Markdown",
        }),
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "No se pudo enviar el aviso." },
      { status: 500 }
    );
  }
}
