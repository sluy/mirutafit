import { NextResponse } from "next/server";
import {
  createAuthChallenge,
  getOrderById,
  updateOrderStatus,
} from "@/lib/store";
import { sendBookApprovedEmail } from "@/lib/email";
import { escapeTelegramHtml } from "@/lib/telegram";

export async function POST(req: Request) {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (expectedSecret) {
    const incomingSecret = req.headers.get("x-telegram-bot-api-secret-token");
    if (incomingSecret !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  if (!botToken) {
    return NextResponse.json({ ok: true });
  }

  try {
    const update = (await req.json()) as {
      callback_query?: {
        id: string;
        data?: string;
        message?: { message_id: number; chat: { id: number | string } };
      };
    };

    const cq = update.callback_query;
    if (!cq?.data || !cq.message) {
      return NextResponse.json({ ok: true });
    }

    if (adminChatId && String(cq.message.chat.id) !== adminChatId) {
      return NextResponse.json({ ok: true });
    }

    const [action, orderId] = cq.data.split(":");
    if (!orderId || (action !== "approve" && action !== "reject")) {
      return NextResponse.json({ ok: true });
    }

    const existing = await getOrderById(orderId);
    if (!existing) {
      return NextResponse.json({ ok: true });
    }

    const newStatus = action === "approve" ? "APPROVED" : "REJECTED";
    const updated = await updateOrderStatus(orderId, newStatus);

    if (updated && newStatus === "APPROVED") {
      const { token } = await createAuthChallenge(updated.buyerEmail);
      await sendBookApprovedEmail({
        to: updated.buyerEmail,
        buyerName: updated.buyerName,
        orderCode: updated.orderCode,
        magicToken: token,
      });
    }

    const statusBadge =
      newStatus === "APPROVED"
        ? `✅ <b>APROBADA DESDE TELEGRAM</b>\nAcceso enviado a <code>${escapeTelegramHtml(existing.buyerEmail)}</code>`
        : `❌ <b>ORDEN RECHAZADA</b>`;

    await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        callback_query_id: cq.id,
        text:
          newStatus === "APPROVED"
            ? "Orden aprobada y acceso enviado por correo"
            : "Orden marcada como rechazada",
      }),
    });

    await fetch(`https://api.telegram.org/bot${botToken}/editMessageText`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: cq.message.chat.id,
        message_id: cq.message.message_id,
        parse_mode: "HTML",
        text: `📖 Orden <code>${escapeTelegramHtml(existing.orderCode)}</code> · <b>${escapeTelegramHtml(existing.buyerName)}</b>\nMonto: <b>$${existing.amountUsd.toFixed(
          2
        )}</b>\nRef: <code>${escapeTelegramHtml(existing.referenceNumber || "N/A")}</code>\n\n${statusBadge}`,
      }),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
