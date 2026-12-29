import { NextResponse } from "next/server";
import { createSponsorInquiry } from "@/lib/store";
import { escapeTelegramHtml, sendTelegramHtmlMessage } from "@/lib/telegram";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      brandName?: string;
      contactName?: string;
      email?: string;
      budgetRange?: string;
      message?: string;
    };

    if (
      !body.brandName?.trim() ||
      !body.contactName?.trim() ||
      !body.email?.trim() ||
      !body.message?.trim()
    ) {
      return NextResponse.json(
        { error: "Completa todos los campos obligatorios." },
        { status: 400 }
      );
    }

    const inquiry = await createSponsorInquiry({
      brandName: body.brandName,
      contactName: body.contactName,
      email: body.email,
      budgetRange: body.budgetRange,
      message: body.message,
    });

    const htmlText = [
      `🤝 <b>¡Nueva propuesta de Sponsor en MiRutaFit!</b>`,
      ``,
      `🏢 Marca: <b>${escapeTelegramHtml(inquiry.brandName)}</b>`,
      `👤 Contacto: ${escapeTelegramHtml(inquiry.contactName)}`,
      `✉️ Correo: <code>${escapeTelegramHtml(inquiry.email)}</code>`,
      inquiry.budgetRange
        ? `📋 Tipo: ${escapeTelegramHtml(inquiry.budgetRange)}`
        : null,
      `\n💬 Mensaje:\n${escapeTelegramHtml(inquiry.message)}`,
    ]
      .filter(Boolean)
      .join("\n");

    await sendTelegramHtmlMessage(htmlText);

    return NextResponse.json({ ok: true, id: inquiry.id });
  } catch {
    return NextResponse.json(
      { error: "Error enviando mensaje comercial." },
      { status: 500 }
    );
  }
}
