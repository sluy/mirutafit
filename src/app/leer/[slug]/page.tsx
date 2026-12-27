import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser, isGoogleOAuthConfigured } from "@/lib/auth";
import { getEffectiveBcvRate } from "@/lib/bcv";
import { getBookChapters, getSiteConfig } from "@/lib/store";
import { BookReaderClient } from "@/components/BookReaderClient";

export default async function ChapterReaderPage(
  props: PageProps<"/leer/[slug]">
) {
  await connection();
  const { slug } = await props.params;

  const [config, chapters, currentUser] = await Promise.all([
    getSiteConfig(),
    getBookChapters(),
    getCurrentUser(),
  ]);

  if (config.maintenanceMode && currentUser?.role !== "ADMIN") {
    redirect("/");
  }

  const chapter = chapters.find((c) => c.slug === slug);
  if (!chapter) {
    // Si un capítulo fue renombrado, redirige suavemente buscando su número de orden
    const numMatch = slug.match(/^(?:capitulo-)?0*(\d+)-/i);
    if (numMatch) {
      const targetNum = Number(numMatch[1]);
      const byNumber = chapters.find((c) => c.number === targetNum);
      if (byNumber) {
        redirect(`/leer/${byNumber.slug}`);
      }
    }
    if (chapters[0]) {
      redirect(`/leer/${chapters[0].slug}`);
    }
    notFound();
  }

  const { rate: effectiveBcvRate } = await getEffectiveBcvRate(
    config.bcvRateVes,
    config.autoFetchBcv
  );

  const hasFullAccess = Boolean(
    currentUser?.hasBookAccess || currentUser?.role === "ADMIN"
  );
  const isLocked = !chapter.isFreePreview && !hasFullAccess;

  const googleEnabled = isGoogleOAuthConfigured();

  return (
    <BookReaderClient
      chapter={chapter}
      allChapters={chapters}
      config={config}
      effectiveBcvRate={effectiveBcvRate}
      currentUser={currentUser}
      hasFullAccess={hasFullAccess}
      isLocked={isLocked}
      googleEnabled={googleEnabled}
      paypalClientId={process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID}
    />
  );
}
