import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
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

  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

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
