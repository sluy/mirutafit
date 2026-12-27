import { NextResponse } from "next/server";
import { saveGuideLead } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; name?: string };
    const email = body.email?.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Correo inválido" }, { status: 400 });
    }
    await saveGuideLead(email, body.name);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Error guardando correo" }, { status: 500 });
  }
}
