import { OrderRecord } from "./store";

export function escapeTelegramHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendTelegramHtmlMessage(
  htmlText: string,
  replyMarkup?: Record<string, unknown>
): Promise<{ ok: boolean; description?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  if (!token || !chatId) {
    return { ok: false, description: "Telegram env vars not configured" };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: "HTML",
        reply_markup: replyMarkup,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; description?: string };
    if (!data.ok) {
      console.error("Telegram sendMessage error:", data);
    }
    return { ok: Boolean(data.ok), description: data.description };
  } catch (err) {
    console.error("Error enviando mensaje a Telegram:", err);
    return { ok: false, description: "Network error" };
  }
}

export async function notifyTelegramNewOrder(order: OrderRecord): Promise<void> {
  const methodLabels: Record<OrderRecord["paymentMethod"], string> = {
    PAGO_MOVIL: "📱 Pago Móvil (Bs)",
    TRANSFERENCIA_BS: "🏦 Transferencia Bancaria (Bs)",
    BINANCE: "🟡 Binance Pay / USDT",
    PAYPAL: "💳 PayPal Automático",
  };

  const waClean = order.buyerWhatsapp?.replace(/[^\d]/g, "");
  const waLine = waClean
    ? `📞 WhatsApp: <a href="https://wa.me/${waClean}">+${escapeTelegramHtml(waClean)}</a>`
    : `📞 WhatsApp: No indicado`;

  const vesLine =
    order.amountVes && order.bcvRate
      ? `\n🇻🇪 Monto en Bs: <b>Bs. ${order.amountVes.toFixed(2)}</b> (Tasa BCV: ${order.bcvRate})`
      : "";

  const htmlText = [
    `📖 <b>Nueva orden de DEJAR DE ESPERAR</b>`,
    `Código: <code>${escapeTelegramHtml(order.orderCode)}</code>`,
    `Estado: <b>${order.status === "APPROVED" ? "✅ APROBADA" : "⏳ PENDIENTE DE REVISIÓN"}</b>`,
    ``,
    `👤 Comprador: <b>${escapeTelegramHtml(order.buyerName)}</b>`,
    `✉️ Correo: <code>${escapeTelegramHtml(order.buyerEmail)}</code>`,
    waLine,
    `💰 Método: ${methodLabels[order.paymentMethod]}`,
    `💵 Total USD: <b>$${order.amountUsd.toFixed(2)}</b>${
      order.tipUsd > 0 ? ` (incluye +$${order.tipUsd.toFixed(2)} apoyo)` : ""
    }${vesLine}`,
    `🧾 Referencia: <code>${escapeTelegramHtml(order.referenceNumber || "N/A")}</code>`,
  ].join("\n");

  const replyMarkup =
    order.status === "PENDING"
      ? {
          inline_keyboard: [
            [
              {
                text: "✅ Aprobar y dar acceso",
                callback_data: `approve:${order.id}`,
              },
              {
                text: "❌ Rechazar",
                callback_data: `reject:${order.id}`,
              },
            ],
          ],
        }
      : undefined;

  await sendTelegramHtmlMessage(htmlText, replyMarkup);
}
