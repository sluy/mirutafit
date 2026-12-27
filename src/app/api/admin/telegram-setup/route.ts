import { NextResponse } from "next/server";
import { requireAdmin } from "../login/route";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();

  if (!token || !chatId) {
    return NextResponse.json(
      {
        error:
          "Falta TELEGRAM_BOT_TOKEN o TELEGRAM_ADMIN_CHAT_ID en las variables de entorno (.env).",
      },
      { status: 400 }
    );
  }

  const url = new URL(req.url);
  const appBase = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(
    /\/$/,
    ""
  );
  const isHttpsPublic =
    appBase.startsWith("https://") && !appBase.includes("localhost");

  let webhookRegistered = false;
  if (isHttpsPublic) {
    const whRes = await fetch(
      `https://api.telegram.org/bot${token}/setWebhook`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: `${appBase}/api/webhooks/telegram`,
          secret_token: secret || undefined,
          allowed_updates: ["callback_query", "message"],
        }),
      }
    );
    const whJson = (await whRes.json()) as { ok?: boolean };
    webhookRegistered = Boolean(whJson.ok);
  }

  const msgRes = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        parse_mode: "Markdown",
        text: [
          `✅ *¡Bot de MiRutaFit conectado con éxito!*`,
          ``,
          `Aquí te llegarán al instante las compras por Pago Móvil, Transferencia y Binance.`,
          webhookRegistered
            ? `🔗 Botones de aprobación en 1 toque activos en \`${appBase}\`.`
            : `ℹ️ Prueba enviada desde entorno local (el webhook de botones se activará al pulsar este botón en \`https://mirutafit.com/admin\`).`,
        ].join("\n"),
      }),
    }
  );

  const msgJson = (await msgRes.json()) as {
    ok?: boolean;
    description?: string;
  };
  if (!msgJson.ok) {
    return NextResponse.json(
      {
        error: `Telegram respondió error: ${
          msgJson.description ||
          "Asegúrate de haber abierto tu bot en Telegram y darle a Iniciar (/start)."
        }`,
      },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    webhookRegistered,
  });
}
