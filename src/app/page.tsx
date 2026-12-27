import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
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

  if (config.maintenanceMode && (!isAdmin || forcePreview)) {
    return <MaintenanceTeaser config={config} isAdminPreview={isAdmin} />;
  }

  const { rate: effectiveBcvRate } = await getEffectiveBcvRate(
    config.bcvRateVes,
    config.autoFetchBcv
  );

  const firstFreeChapter =
    chapters.find((c) => c.isFreePreview) || chapters[0] || DEFAULT_CHAPTERS[0];

  const latestProgress = currentUser
    ? await getLatestReadingProgress(currentUser.id)
    : null;

  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return (
    <LandingShell
      config={config}
      effectiveBcvRate={effectiveBcvRate}
      firstFreeChapter={firstFreeChapter}
      totalChaptersCount={chapters.length}
      currentUser={currentUser}
      latestProgress={latestProgress}
      googleEnabled={googleEnabled}
      paypalClientId={process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID}
    />
  );
}
