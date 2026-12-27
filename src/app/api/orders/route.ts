import { NextResponse } from "next/server";
import { getEffectiveBcvRate } from "@/lib/bcv";
import {
  createOrder,
  findOrCreateUser,
  getSiteConfig,
  PaymentMethodType,
} from "@/lib/store";
import { createSessionForUser } from "@/lib/auth";
import { notifyTelegramNewOrder } from "@/lib/telegram";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      buyerName?: string;
      buyerEmail?: string;
      buyerWhatsapp?: string;
      paymentMethod?: PaymentMethodType;
      tipUsd?: number;
      referenceNumber?: string;
      proofImageData?: string | null;
    };

    const buyerName = body.buyerName?.trim();
    const buyerEmail = body.buyerEmail?.trim().toLowerCase();
    const method = body.paymentMethod;

    if (!buyerName || !buyerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
      return NextResponse.json(
        { error: "Completa tu nombre y un correo electrónico válido." },
        { status: 400 }
      );
    }

    if (
      !method ||
      !["PAGO_MOVIL", "TRANSFERENCIA_BS", "BINANCE"].includes(method)
    ) {
      return NextResponse.json(
        { error: "Método de pago no válido." },
        { status: 400 }
      );
    }

    if (!body.referenceNumber?.trim()) {
      return NextResponse.json(
        { error: "Por favor indica el número de referencia del pago." },
        { status: 400 }
      );
    }

    const config = await getSiteConfig();
    if (
      (method === "PAGO_MOVIL" && !config.enablePagoMovil) ||
      (method === "TRANSFERENCIA_BS" && !config.enableTransferencia) ||
      (method === "BINANCE" && !config.enableBinance)
    ) {
      return NextResponse.json(
        { error: "Este método de pago no está habilitado actualmente." },
        { status: 400 }
      );
    }
    const { rate: bcvRate } = await getEffectiveBcvRate(
      config.bcvRateVes,
      config.autoFetchBcv
    );

    const tipUsd =
      typeof body.tipUsd === "number" && body.tipUsd > 0
        ? Math.min(50, Math.round(body.tipUsd * 100) / 100)
        : 0;

    const amountUsd = Math.round((config.bookPriceUsd + tipUsd) * 100) / 100;
    const isVes = method === "PAGO_MOVIL" || method === "TRANSFERENCIA_BS";
    const amountVes = isVes
      ? Math.round(amountUsd * bcvRate * 100) / 100
      : null;

    const order = await createOrder({
      buyerName,
      buyerEmail,
      buyerWhatsapp: body.buyerWhatsapp,
      paymentMethod: method,
      amountUsd,
      tipUsd,
      bcvRate: isVes ? bcvRate : null,
      amountVes,
      referenceNumber: body.referenceNumber,
      proofImageData: body.proofImageData || null,
      autoApprove: false,
    });

    // Deja la sesión iniciada automáticamente en su navegador para que al aprobarse entre sin pasos extra
    const user = await findOrCreateUser({
      email: buyerEmail,
      name: buyerName,
      whatsapp: body.buyerWhatsapp,
    });
    await createSessionForUser(user);

    // Envía alerta con botones [✅ Aprobar] / [❌ Rechazar] a Telegram
    await notifyTelegramNewOrder(order);

    return NextResponse.json({
      ok: true,
      orderCode: order.orderCode,
      status: order.status,
    });
  } catch {
    return NextResponse.json(
      { error: "Error procesando tu solicitud. Intenta nuevamente." },
      { status: 500 }
    );
  }
}
