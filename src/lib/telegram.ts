import { OrderRecord } from "./store";

export async function notifyTelegramNewOrder(order: OrderRecord): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  if (!token || !chatId) return;

  const methodLabels: Record<OrderRecord["paymentMethod"], string> = {
    PAGO_MOVIL: "📱 Pago Móvil (Bs)",
    TRANSFERENCIA_BS: "🏦 Transferencia Bancaria (Bs)",
    BINANCE: "🟡 Binance Pay / USDT",
    PAYPAL: "💳 PayPal Automático",
  };

  const waClean = order.buyerWhatsapp?.replace(/[^\d]/g, "");
  const waLine = waClean
    ? `📞 WhatsApp: +${waClean} (https://wa.me/${waClean})`
    : `📞 WhatsApp: No indicado`;

  const vesLine =
    order.amountVes && order.bcvRate
      ? `\n🇻🇪 Monto en Bs: *Bs. ${order.amountVes.toFixed(2)}* (Tasa BCV: ${order.bcvRate})`
      : "";

  const text = [
    `📖 *Nueva orden de DEJAR DE ESPERAR*`,
    `Código: \`${order.orderCode}\``,
    `Estado: *${order.status === "APPROVED" ? "✅ APROBADA" : "⏳ PENDIENTE DE REVISIÓN"}*`,
    ``,
    `👤 Comprador: *${order.buyerName}*`,
    `✉️ Correo: \`${order.buyerEmail}\``,
    waLine,
    `💰 Método: ${methodLabels[order.paymentMethod]}`,
    `💵 Total USD: *$${order.amountUsd.toFixed(2)}*${order.tipUsd > 0 ? ` (incluye +$${order.tipUsd.toFixed(2)} apoyo)` : ""}${vesLine}`,
    `🧾 Referencia: \`${order.referenceNumber || "N/A"}\``,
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

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
        reply_markup: replyMarkup,
      }),
    });
  } catch (err) {
    console.error("Error enviando notificación a Telegram:", err);
  }
}
