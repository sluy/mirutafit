import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createAuthChallenge,
  createOrder,
  findOrCreateUser,
} from "@/lib/store";
import { createSessionForUser } from "@/lib/auth";
import { sendBookApprovedEmail } from "@/lib/email";
import { notifyTelegramNewOrder } from "@/lib/telegram";

function getPayPalBaseUrl(): string {
  return process.env.PAYPAL_MODE === "sandbox"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const paypalOrderId = url.searchParams.get("token");
  const appBase = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(
    /\/$/,
    ""
  );

  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID?.trim();
  const secret = process.env.PAYPAL_CLIENT_SECRET?.trim();

  if (!paypalOrderId || !clientId || !secret) {
    return NextResponse.redirect(`${appBase}/?paypal=error`);
  }

  try {
    const auth = Buffer.from(`${clientId}:${secret}`).toString("base64");
    const tokenRes = await fetch(`${getPayPalBaseUrl()}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${appBase}/?paypal=auth-error`);
    }
    const { access_token: accessToken } = (await tokenRes.json()) as {
      access_token?: string;
    };

    const captureRes = await fetch(
      `${getPayPalBaseUrl()}/v2/checkout/orders/${encodeURIComponent(
        paypalOrderId
      )}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!captureRes.ok) {
      return NextResponse.redirect(`${appBase}/?paypal=capture-failed`);
    }

    const captureJson = (await captureRes.json()) as {
      status?: string;
      payer?: {
        email_address?: string;
        name?: { given_name?: string; surname?: string };
      };
      purchase_units?: {
        payments?: { captures?: { amount?: { value?: string } }[] };
      }[];
    };

    if (captureJson.status !== "COMPLETED") {
      return NextResponse.redirect(`${appBase}/?paypal=incomplete`);
    }

    const cookieStore = await cookies();
    const savedBuyerRaw = cookieStore.get("mrf_pp_buyer")?.value;
    cookieStore.delete("mrf_pp_buyer");

    let buyerMeta: {
      buyerName?: string;
      buyerEmail?: string;
      buyerWhatsapp?: string;
      tipUsd?: number;
    } = {};
    if (savedBuyerRaw) {
      try {
        buyerMeta = JSON.parse(savedBuyerRaw);
      } catch {
        // ignore parse error
      }
    }

    const payerName = [
      captureJson.payer?.name?.given_name,
      captureJson.payer?.name?.surname,
    ]
      .filter(Boolean)
      .join(" ");

    const finalEmail = (
      buyerMeta.buyerEmail ||
      captureJson.payer?.email_address ||
      ""
    )
      .trim()
      .toLowerCase();
    const finalName = buyerMeta.buyerName || payerName || "Lector MiRutaFit";
    const capturedAmount = Number(
      captureJson.purchase_units?.[0]?.payments?.captures?.[0]?.amount?.value ||
        "7.99"
    );

    const order = await createOrder({
      buyerName: finalName,
      buyerEmail: finalEmail,
      buyerWhatsapp: buyerMeta.buyerWhatsapp || null,
      paymentMethod: "PAYPAL",
      amountUsd: capturedAmount,
      tipUsd: buyerMeta.tipUsd ?? 0,
      referenceNumber: paypalOrderId,
      paypalOrderId,
      autoApprove: true,
    });

    const user = await findOrCreateUser({
      email: finalEmail,
      name: finalName,
      whatsapp: buyerMeta.buyerWhatsapp || null,
      grantBookAccess: true,
    });

    await createSessionForUser(user);

    const { token: magicToken } = await createAuthChallenge(finalEmail);
    await sendBookApprovedEmail({
      to: finalEmail,
      buyerName: finalName,
      orderCode: order.orderCode,
      magicToken,
    });
    await notifyTelegramNewOrder(order);

    return NextResponse.redirect(`${appBase}/leer`);
  } catch {
    return NextResponse.redirect(`${appBase}/?paypal=exception`);
  }
}
