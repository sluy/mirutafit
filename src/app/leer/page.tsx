import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getBookChapters,
  getLatestReadingProgress,
  getSiteConfig,
} from "@/lib/store";
import { DEFAULT_CHAPTERS } from "@/lib/default-data";

export default async function ReaderIndexPage() {
  await connection();
  const [config, chapters, user] = await Promise.all([
    getSiteConfig(),
    getBookChapters(),
    getCurrentUser(),
  ]);

  if (config.maintenanceMode && user?.role !== "ADMIN") {
    redirect("/");
  }

  if (user) {
    const progress = await getLatestReadingProgress(user.id);
    if (progress && chapters.some((c) => c.slug === progress.chapterSlug)) {
      redirect(`/leer/${progress.chapterSlug}`);
    }
  }

  const first =
    chapters.find((c) => c.isFreePreview) || chapters[0] || DEFAULT_CHAPTERS[0];
  redirect(`/leer/${first.slug}`);
}
