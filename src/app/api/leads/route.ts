import { NextResponse } from "next/server";
import { getSiteConfig, saveGuideLead } from "@/lib/store";
import {
  sendCalculatorPlanEmail,
  sendNewsletterWelcomeEmail,
} from "@/lib/email";

interface LeadRequestBody {
  email?: string;
  name?: string;
  contact?: string;
  source?: "lista_vip" | "calculadora";
  calcData?: {
    tdee: number;
    steadyDeficit: number;
    gentleDeficit: number;
    proteinGrams: number;
    bmi: number;
    stepsTarget: string;
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as LeadRequestBody;
    const email = body.email?.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Correo inválido" }, { status: 400 });
    }

    const source = body.source === "calculadora" ? "calculadora" : "lista_vip";
    const calcSummary = body.calcData
      ? `Mant: ${body.calcData.tdee} kcal · Déficit: ${body.calcData.steadyDeficit}-${body.calcData.gentleDeficit} kcal · IMC: ${body.calcData.bmi.toFixed(1)}`
      : null;

    const [, config] = await Promise.all([
      saveGuideLead({
        email,
        name: body.name,
        contact: body.contact,
        source,
        calcSummary,
      }),
      getSiteConfig(),
    ]);

    if (source === "calculadora" && body.calcData) {
      await sendCalculatorPlanEmail({
        to: email,
        ...body.calcData,
        tiktokUrl: config.tiktokUrl,
        youtubeUrl: config.youtubeUrl,
        instagramUrl: config.instagramUrl,
      }).catch((err) => {
        console.error("Error enviando plan de calculadora:", err);
      });
    } else {
      await sendNewsletterWelcomeEmail({
        to: email,
        tiktokUrl: config.tiktokUrl,
        youtubeUrl: config.youtubeUrl,
        instagramUrl: config.instagramUrl,
      }).catch((err) => {
        console.error("Error enviando bienvenida Lista VIP:", err);
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Error guardando contacto" },
      { status: 500 }
    );
  }
}
