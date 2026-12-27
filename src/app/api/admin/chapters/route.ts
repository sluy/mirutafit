import { NextResponse } from "next/server";
import { requireAdmin } from "../login/route";
import {
  deleteBookChapter,
  getBookChapters,
  upsertBookChapter,
} from "@/lib/store";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      id?: string;
      number?: number;
      partTitle?: string;
      title?: string;
      subtitle?: string;
      content?: string;
      readingMinutes?: number;
      isFreePreview?: boolean;
      isPublished?: boolean;
    };

    const num = Number(body.number);
    const title = body.title?.trim();
    const content = body.content?.trim();

    if (!num || !title || !content) {
      return NextResponse.json(
        { error: "Número, título y contenido del capítulo son obligatorios." },
        { status: 400 }
      );
    }

    // Conserva el slug existente al editar un capítulo para no romper enlaces ni progreso guardado
    let existingSlug: string | undefined;
    if (body.id) {
      const all = await getBookChapters({ includeUnpublished: true });
      existingSlug = all.find((c) => c.id === body.id)?.slug;
    }

    const slug =
      existingSlug ||
      `${String(num).padStart(2, "0")}-${slugify(title)}`.slice(0, 90);
    const saved = await upsertBookChapter({
      id: body.id,
      number: num,
      slug,
      partTitle: body.partTitle?.trim() || "Parte I",
      title,
      subtitle: body.subtitle?.trim() || null,
      content,
      readingMinutes: Math.max(1, Number(body.readingMinutes) || 8),
      isFreePreview: Boolean(body.isFreePreview),
      isPublished: body.isPublished !== false,
    });

    return NextResponse.json({ ok: true, chapter: saved });
  } catch {
    return NextResponse.json(
      { error: "Error guardando capítulo (verifica que el número no esté duplicado)." },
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

  await deleteBookChapter(id);
  return NextResponse.json({ ok: true });
}
