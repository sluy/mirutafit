import { NextResponse } from "next/server";
import { requireAdmin } from "../login/route";
import { createAuthChallenge, updateOrderStatus } from "@/lib/store";
import { sendBookApprovedEmail } from "@/lib/email";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      orderId?: string;
      status?: "APPROVED" | "REJECTED";
      updatedEmail?: string;
      adminNotes?: string;
    };

    if (!body.orderId || !body.status) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
    }

    const updated = await updateOrderStatus(body.orderId, body.status, {
      updatedEmail: body.updatedEmail,
      adminNotes: body.adminNotes,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Orden no encontrada" },
        { status: 404 }
      );
    }

    if (body.status === "APPROVED") {
      const { token } = await createAuthChallenge(updated.buyerEmail);
      await sendBookApprovedEmail({
        to: updated.buyerEmail,
        buyerName: updated.buyerName,
        orderCode: updated.orderCode,
        magicToken: token,
      });
    }

    return NextResponse.json({ ok: true, order: updated });
  } catch {
    return NextResponse.json(
      { error: "Error actualizando la orden" },
      { status: 500 }
    );
  }
}
