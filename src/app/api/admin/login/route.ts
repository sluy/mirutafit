import { NextResponse } from "next/server";
import { createSessionForUser, getCurrentUser } from "@/lib/auth";
import { findOrCreateUser } from "@/lib/store";

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return null;
  }
  return user;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { masterKey?: string };
    const expected = (
      process.env.ADMIN_MASTER_KEY || "112321Asd$"
    ).trim();

    if (!body.masterKey || body.masterKey.trim() !== expected) {
      return NextResponse.json(
        { error: "Clave maestra incorrecta." },
        { status: 401 }
      );
    }

    const rawAdmins =
      process.env.ADMIN_EMAILS ||
      process.env.ADMIN_EMAIL ||
      "mirutafit.oficial@gmail.com";
    const adminEmail = rawAdmins.split(",")[0].trim().toLowerCase();

    const adminUser = await findOrCreateUser({
      email: adminEmail,
      name: "MiRutaFit Admin",
      grantBookAccess: true,
    });

    await createSessionForUser(adminUser);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "No se pudo iniciar sesión de administrador." },
      { status: 500 }
    );
  }
}
