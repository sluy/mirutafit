import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { saveReadingProgress } from "@/lib/store";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      chapterSlug?: string;
      progressPercent?: number;
    };
    if (!body.chapterSlug || typeof body.progressPercent !== "number") {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await saveReadingProgress(user.id, body.chapterSlug, body.progressPercent);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
