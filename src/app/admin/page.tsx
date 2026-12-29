import { connection } from "next/server";
import { getCurrentUser, isGoogleOAuthConfigured } from "@/lib/auth";
import { isResendConfigured } from "@/lib/email";
import { getEffectiveBcvRate } from "@/lib/bcv";
import { isDatabaseConfigured } from "@/lib/prisma";
import {
  getBookChapters,
  getSiteConfig,
  listBuyerEmails,
  listEmailBroadcasts,
  listGuideLeads,
  listOrders,
  listSponsorInquiries,
  listSupportDonations,
} from "@/lib/store";
import {
  AdminDashboardClient,
  AdminLoginCard,
} from "@/components/AdminDashboardClient";

export default async function AdminPage() {
  await connection();
  const user = await getCurrentUser();
  const googleEnabled = isGoogleOAuthConfigured();

  if (!user || user.role !== "ADMIN") {
    return <AdminLoginCard googleEnabled={googleEnabled} />;
  }

  const [
    config,
    chapters,
    orders,
    inquiries,
    donations,
    subscribers,
    buyerEmails,
    broadcasts,
  ] = await Promise.all([
    getSiteConfig(),
    getBookChapters({ includeUnpublished: true }),
    listOrders(),
    listSponsorInquiries(),
    listSupportDonations(),
    listGuideLeads(),
    listBuyerEmails(),
    listEmailBroadcasts(),
  ]);

  const { rate: effectiveBcvRate, source: bcvSource } =
    await getEffectiveBcvRate(config.bcvRateVes, config.autoFetchBcv);

  return (
    <AdminDashboardClient
      adminEmail={user.email}
      initialConfig={config}
      effectiveBcvRate={effectiveBcvRate}
      bcvSource={bcvSource}
      initialChapters={chapters}
      initialOrders={orders}
      inquiries={inquiries}
      donations={donations}
      initialSubscribers={subscribers}
      buyerEmailsCount={buyerEmails.length}
      initialBroadcasts={broadcasts}
      integrationsStatus={{
        postgres: isDatabaseConfigured,
        resend: isResendConfigured(),
        google: googleEnabled,
        paypal: Boolean(
          process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID &&
            process.env.PAYPAL_CLIENT_SECRET
        ),
        telegram: Boolean(
          process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_ADMIN_CHAT_ID
        ),
      }}
    />
  );
}
