import { connection } from "next/server";
import { getCurrentUser, isGoogleOAuthConfigured } from "@/lib/auth";
import { getEffectiveBcvRate } from "@/lib/bcv";
import {
  getBookChapters,
  getLatestReadingProgress,
  getSiteConfig,
} from "@/lib/store";
import { DEFAULT_CHAPTERS } from "@/lib/default-data";
import { LandingShell } from "@/components/LandingShell";
import { MaintenanceTeaser } from "@/components/MaintenanceTeaser";

export default async function HomePage(props: PageProps<"/">) {
  await connection();
  const query = await props.searchParams;

  const [config, chapters, currentUser] = await Promise.all([
    getSiteConfig(),
    getBookChapters(),
    getCurrentUser(),
  ]);

  const isAdmin = currentUser?.role === "ADMIN";
  const forcePreview = query?.preview_maintenance === "1";

  const { rate: effectiveBcvRate } = await getEffectiveBcvRate(
    config.bcvRateVes,
    config.autoFetchBcv
  );

  if (config.maintenanceMode && (!isAdmin || forcePreview)) {
    return (
      <MaintenanceTeaser
        config={config}
        effectiveBcvRate={effectiveBcvRate}
        paypalClientId={process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID}
        isAdminPreview={isAdmin}
      />
    );
  }

  const firstFreeChapter =
    chapters.find((c) => c.isFreePreview) || chapters[0] || DEFAULT_CHAPTERS[0];

  const rawProgress = currentUser
    ? await getLatestReadingProgress(currentUser.id)
    : null;

  let latestProgress = rawProgress;
  if (
    rawProgress &&
    !chapters.some((c) => c.slug === rawProgress.chapterSlug)
  ) {
    const numMatch = rawProgress.chapterSlug.match(/^(?:capitulo-)?0*(\d+)-/i);
    const matched = numMatch
      ? chapters.find((c) => c.number === Number(numMatch[1]))
      : null;
    latestProgress = matched
      ? {
          chapterSlug: matched.slug,
          progressPercent: rawProgress.progressPercent,
        }
      : null;
  }

  const googleEnabled = isGoogleOAuthConfigured();

  return (
    <LandingShell
      config={config}
      effectiveBcvRate={effectiveBcvRate}
      firstFreeChapter={firstFreeChapter}
      currentUser={currentUser}
      latestProgress={latestProgress}
      googleEnabled={googleEnabled}
      paypalClientId={process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID}
    />
  );
}
