import { NextResponse } from "next/server";
import { createSponsorInquiry } from "@/lib/store";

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

    return NextResponse.json({ ok: true, id: inquiry.id });
  } catch {
    return NextResponse.json(
      { error: "Error enviando mensaje comercial." },
      { status: 500 }
    );
  }
}
