import { NextResponse } from "next/server";
import { requireAdmin } from "../login/route";
import { deleteGuideLead, saveGuideLead } from "@/lib/store";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      email?: string;
      name?: string;
      contact?: string;
    };
    const email = body.email?.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Correo inválido." }, { status: 400 });
    }
    await saveGuideLead({
      email,
      name: body.name,
      contact: body.contact,
      source: "admin",
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "No se pudo agregar el suscriptor." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  await deleteGuideLead(id);
  return NextResponse.json({ ok: true });
}
