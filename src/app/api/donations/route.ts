import { NextResponse } from "next/server";
import { createSupportDonation } from "@/lib/store";
import { escapeTelegramHtml, sendTelegramHtmlMessage } from "@/lib/telegram";

const METHOD_NAMES: Record<string, string> = {
  PAGO_MOVIL: "📱 Pago Móvil (Bs)",
  TRANSFERENCIA_BS: "🏦 Transferencia Bancaria (Bs)",
  BINANCE: "🟡 Binance Pay / USDT",
  PAYPAL: "💳 PayPal",
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      senderName?: string;
      method?: string;
      amountLabel?: string;
      reference?: string;
      message?: string;
    };

    const saved = await createSupportDonation({
      senderName: body.senderName,
      paymentMethod: body.method,
      amountLabel: body.amountLabel,
      reference: body.reference,
      message: body.message,
    });

    const prettyMethod =
      METHOD_NAMES[saved.paymentMethod] || escapeTelegramHtml(saved.paymentMethod);

    const htmlLines = [
      `💛 <b>¡Nuevo apoyo voluntario en MiRutaFit!</b>`,
      ``,
      `👤 De: <b>${escapeTelegramHtml(saved.senderName)}</b>`,
      `💳 Vía: ${prettyMethod}`,
      saved.amountLabel
        ? `🎁 Aporte / Ref: <code>${escapeTelegramHtml(saved.amountLabel)}</code>`
        : null,
      saved.message
        ? `\n💬 Mensaje:\n<i>"${escapeTelegramHtml(saved.message)}"</i>`
        : null,
    ]
      .filter(Boolean)
      .join("\n");

    await sendTelegramHtmlMessage(htmlLines);

    return NextResponse.json({ ok: true, id: saved.id });
  } catch {
    return NextResponse.json(
      { error: "No se pudo registrar el mensaje de apoyo." },
      { status: 500 }
    );
  }
}
