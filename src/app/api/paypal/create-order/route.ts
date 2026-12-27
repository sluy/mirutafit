import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSiteConfig } from "@/lib/store";

function getPayPalBaseUrl(): string {
  return process.env.PAYPAL_MODE === "sandbox"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";
}

async function getPayPalAccessToken(): Promise<string | null> {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID?.trim();
  const secret = process.env.PAYPAL_CLIENT_SECRET?.trim();
  if (!clientId || !secret) return null;

  const auth = Buffer.from(`${clientId}:${secret}`).toString("base64");
  const res = await fetch(`${getPayPalBaseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { access_token?: string };
  return data.access_token ?? null;
}

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const appBase = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(
      /\/$/,
      ""
    );

    const body = (await req.json()) as {
      buyerName?: string;
      buyerEmail?: string;
      buyerWhatsapp?: string;
      tipUsd?: number;
    };

    const buyerName = body.buyerName?.trim();
    const buyerEmail = body.buyerEmail?.trim().toLowerCase();
    if (!buyerName || !buyerEmail) {
      return NextResponse.json(
        { error: "Nombre y correo son requeridos." },
        { status: 400 }
      );
    }

    const accessToken = await getPayPalAccessToken();
    if (!accessToken) {
      return NextResponse.json(
        {
          error:
            "PayPal aún no está configurado en las variables de entorno (.env). Puedes pagar con Pago Móvil, Transferencia o Binance.",
        },
        { status: 503 }
      );
    }

    const config = await getSiteConfig();
    const tipUsd =
      typeof body.tipUsd === "number" && body.tipUsd > 0
        ? Math.min(50, Math.round(body.tipUsd * 100) / 100)
        : 0;
    const totalUsd = (config.bookPriceUsd + tipUsd).toFixed(2);

    const cookieStore = await cookies();
    cookieStore.set(
      "mrf_pp_buyer",
      JSON.stringify({
        buyerName,
        buyerEmail,
        buyerWhatsapp: body.buyerWhatsapp || "",
        tipUsd,
      }),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 1800,
      }
    );

    const orderRes = await fetch(`${getPayPalBaseUrl()}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            description: `Libro digital: ${config.bookTitle} (MiRutaFit)`,
            amount: {
              currency_code: "USD",
              value: totalUsd,
            },
          },
        ],
        application_context: {
          brand_name: "MiRutaFit",
          user_action: "PAY_NOW",
          return_url: `${appBase}/api/paypal/capture`,
          cancel_url: `${appBase}/?paypal=cancelled`,
        },
      }),
    });

    if (!orderRes.ok) {
      return NextResponse.json(
        { error: "No se pudo iniciar la orden en PayPal." },
        { status: 502 }
      );
    }

    const orderData = (await orderRes.json()) as {
      id?: string;
      links?: { rel: string; href: string }[];
    };
    const approveLink = orderData.links?.find((l) => l.rel === "approve")?.href;

    if (!approveLink) {
      return NextResponse.json(
        { error: "PayPal no devolvió enlace de pago." },
        { status: 502 }
      );
    }

    return NextResponse.json({ approvalUrl: approveLink });
  } catch {
    return NextResponse.json(
      { error: "Error conectando con PayPal." },
      { status: 500 }
    );
  }
}
