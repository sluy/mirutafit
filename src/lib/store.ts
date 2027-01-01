import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { prisma } from "./prisma";
import {
  BookChapterData,
  DEFAULT_CHAPTERS,
  DEFAULT_SITE_CONFIG,
  SiteConfigData,
} from "./default-data";

export type PaymentMethodType =
  | "PAGO_MOVIL"
  | "TRANSFERENCIA_BS"
  | "BINANCE"
  | "PAYPAL";

export type OrderStatusType = "PENDING" | "APPROVED" | "REJECTED";

export interface UserRecord {
  id: string;
  email: string;
  name: string | null;
  whatsapp: string | null;
  googleId: string | null;
  role: "READER" | "ADMIN";
  hasBookAccess: boolean;
  bookAccessGrantedAt: string | null;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  userId: string | null;
  buyerName: string;
  buyerEmail: string;
  buyerWhatsapp: string | null;
  paymentMethod: PaymentMethodType;
  amountUsd: number;
  tipUsd: number;
  bcvRate: number | null;
  amountVes: number | null;
  referenceNumber: string | null;
  proofImageData: string | null;
  paypalOrderId: string | null;
  status: OrderStatusType;
  adminNotes: string | null;
  approvedAt: string | null;
  createdAt: string;
}

export interface SponsorInquiryRecord {
  id: string;
  brandName: string;
  contactName: string;
  email: string;
  budgetRange: string | null;
  message: string;
  createdAt: string;
}

export interface SupportDonationRecord {
  id: string;
  senderName: string;
  paymentMethod: string;
  amountLabel: string | null;
  reference: string | null;
  message: string | null;
  createdAt: string;
}

export interface GuideLeadRecord {
  id: string;
  email: string;
  name: string | null;
  contact: string | null;
  source: string;
  calcSummary: string | null;
  createdAt: string;
}

export interface EmailBroadcastRecord {
  id: string;
  subject: string;
  audience: string;
  recipientCount: number;
  createdAt: string;
}

interface LocalAuthCode {
  id: string;
  email: string;
  code: string;
  token: string;
  expiresAt: string;
  usedAt: string | null;
}

interface LocalSession {
  id: string;
  userId: string;
  tokenHash: string;
  deviceLabel: string | null;
  lastActiveAt: string;
  expiresAt: string;
}

interface LocalReadingProgress {
  userId: string;
  chapterSlug: string;
  progressPercent: number;
  updatedAt: string;
}

interface LocalStoreShape {
  siteConfig: SiteConfigData;
  chapters: BookChapterData[];
  users: UserRecord[];
  orders: OrderRecord[];
  authCodes: LocalAuthCode[];
  sessions: LocalSession[];
  readingProgress: LocalReadingProgress[];
  sponsorInquiries: SponsorInquiryRecord[];
  guideLeads: GuideLeadRecord[];
  supportDonations: SupportDonationRecord[];
  emailBroadcasts: EmailBroadcastRecord[];
}

const LOCAL_FILE = path.join(process.cwd(), ".local-store.json");

function readLocalStore(): LocalStoreShape {
  try {
    if (fs.existsSync(LOCAL_FILE)) {
      const parsed = JSON.parse(
        fs.readFileSync(LOCAL_FILE, "utf8")
      ) as Partial<LocalStoreShape>;
      return {
        siteConfig: { ...DEFAULT_SITE_CONFIG, ...(parsed.siteConfig ?? {}) },
        chapters:
          parsed.chapters && parsed.chapters.length > 0
            ? parsed.chapters
            : DEFAULT_CHAPTERS,
        users: parsed.users ?? [],
        orders: parsed.orders ?? [],
        authCodes: parsed.authCodes ?? [],
        sessions: parsed.sessions ?? [],
        readingProgress: parsed.readingProgress ?? [],
        sponsorInquiries: parsed.sponsorInquiries ?? [],
        guideLeads: (parsed.guideLeads ?? []).map((g, idx) => ({
          id: g.id || `lead-${idx}`,
          email: g.email,
          name: g.name ?? null,
          contact: g.contact ?? null,
          source: g.source || "lista_vip",
          calcSummary: g.calcSummary ?? null,
          createdAt: g.createdAt,
        })),
        supportDonations: parsed.supportDonations ?? [],
        emailBroadcasts: parsed.emailBroadcasts ?? [],
      };
    }
  } catch {
    // ignore corrupt local store and recreate
  }
  return {
    siteConfig: { ...DEFAULT_SITE_CONFIG },
    chapters: [...DEFAULT_CHAPTERS],
    users: [],
    orders: [],
    authCodes: [],
    sessions: [],
    readingProgress: [],
    sponsorInquiries: [],
    guideLeads: [],
    supportDonations: [],
    emailBroadcasts: [],
  };
}

function writeLocalStore(data: LocalStoreShape) {
  try {
    fs.writeFileSync(LOCAL_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // ignore read-only fs errors
  }
}

function isAdminEmail(email: string): boolean {
  const rawList =
    process.env.ADMIN_EMAILS ||
    process.env.ADMIN_EMAIL ||
    "mirutafit.oficial@gmail.com,sluy1283@gmail.com,admin@mirutafit.com";
  const allowed = rawList
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}

export async function getSiteConfig(): Promise<SiteConfigData> {
  if (prisma) {
    try {
      const existing = await prisma.siteConfig.findUnique({
        where: { id: "main" },
      });
      if (existing) return existing;
      return await prisma.siteConfig.create({ data: DEFAULT_SITE_CONFIG });
    } catch {
      // Fallback to default config if DB not reachable yet
      return DEFAULT_SITE_CONFIG;
    }
  }
  return readLocalStore().siteConfig;
}

export async function updateSiteConfig(
  patch: Partial<Omit<SiteConfigData, "id">>
): Promise<SiteConfigData> {
  if (prisma) {
    return await prisma.siteConfig.upsert({
      where: { id: "main" },
      update: patch,
      create: { ...DEFAULT_SITE_CONFIG, ...patch },
    });
  }
  const store = readLocalStore();
  store.siteConfig = { ...store.siteConfig, ...patch };
  writeLocalStore(store);
  return store.siteConfig;
}

export async function getBookChapters(opts?: {
  includeUnpublished?: boolean;
}): Promise<BookChapterData[]> {
  const includeUnpublished = opts?.includeUnpublished ?? false;
  if (prisma) {
    try {
      const count = await prisma.bookChapter.count();
      if (count === 0) {
        for (const ch of DEFAULT_CHAPTERS) {
          await prisma.bookChapter.upsert({
            where: { number: ch.number },
            update: {},
            create: {
              number: ch.number,
              slug: ch.slug,
              partTitle: ch.partTitle,
              title: ch.title,
              subtitle: ch.subtitle,
              content: ch.content,
              readingMinutes: ch.readingMinutes,
              isFreePreview: ch.isFreePreview,
              isPublished: ch.isPublished,
            },
          });
        }
      }
      return await prisma.bookChapter.findMany({
        where: includeUnpublished ? undefined : { isPublished: true },
        orderBy: { number: "asc" },
      });
    } catch {
      return DEFAULT_CHAPTERS.filter(
        (c) => includeUnpublished || c.isPublished
      );
    }
  }
  const store = readLocalStore();
  return store.chapters
    .filter((c) => includeUnpublished || c.isPublished)
    .sort((a, b) => a.number - b.number);
}

export async function upsertBookChapter(input: {
  id?: string;
  number: number;
  slug: string;
  partTitle: string;
  title: string;
  subtitle?: string | null;
  content: string;
  readingMinutes: number;
  isFreePreview: boolean;
  isPublished: boolean;
}): Promise<BookChapterData> {
  if (prisma) {
    if (input.id) {
      return await prisma.bookChapter.update({
        where: { id: input.id },
        data: {
          number: input.number,
          slug: input.slug,
          partTitle: input.partTitle,
          title: input.title,
          subtitle: input.subtitle ?? null,
          content: input.content,
          readingMinutes: input.readingMinutes,
          isFreePreview: input.isFreePreview,
          isPublished: input.isPublished,
        },
      });
    }
    return await prisma.bookChapter.upsert({
      where: { number: input.number },
      update: {
        slug: input.slug,
        partTitle: input.partTitle,
        title: input.title,
        subtitle: input.subtitle ?? null,
        content: input.content,
        readingMinutes: input.readingMinutes,
        isFreePreview: input.isFreePreview,
        isPublished: input.isPublished,
      },
      create: {
        number: input.number,
        slug: input.slug,
        partTitle: input.partTitle,
        title: input.title,
        subtitle: input.subtitle ?? null,
        content: input.content,
        readingMinutes: input.readingMinutes,
        isFreePreview: input.isFreePreview,
        isPublished: input.isPublished,
      },
    });
  }

  const store = readLocalStore();
  const idx = store.chapters.findIndex(
    (c) => (input.id && c.id === input.id) || c.number === input.number
  );
  const record: BookChapterData = {
    id: idx >= 0 ? store.chapters[idx].id : crypto.randomUUID(),
    number: input.number,
    slug: input.slug,
    partTitle: input.partTitle,
    title: input.title,
    subtitle: input.subtitle ?? null,
    content: input.content,
    readingMinutes: input.readingMinutes,
    isFreePreview: input.isFreePreview,
    isPublished: input.isPublished,
  };
  if (idx >= 0) {
    store.chapters[idx] = record;
  } else {
    store.chapters.push(record);
  }
  writeLocalStore(store);
  return record;
}

export async function deleteBookChapter(id: string): Promise<void> {
  if (prisma) {
    await prisma.bookChapter.delete({ where: { id } });
    return;
  }
  const store = readLocalStore();
  store.chapters = store.chapters.filter((c) => c.id !== id);
  writeLocalStore(store);
}

export async function findOrCreateUser(input: {
  email: string;
  name?: string | null;
  whatsapp?: string | null;
  googleId?: string | null;
  grantBookAccess?: boolean;
}): Promise<UserRecord> {
  const email = input.email.trim().toLowerCase();
  const shouldBeAdmin = isAdminEmail(email);
  const grantAccess = Boolean(input.grantBookAccess || shouldBeAdmin);

  if (prisma) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      const updated = await prisma.user.update({
        where: { id: existing.id },
        data: {
          name: input.name || existing.name,
          whatsapp: input.whatsapp || existing.whatsapp,
          googleId: input.googleId || existing.googleId,
          role: shouldBeAdmin ? "ADMIN" : existing.role,
          hasBookAccess: grantAccess ? true : existing.hasBookAccess,
          bookAccessGrantedAt:
            grantAccess && !existing.bookAccessGrantedAt
              ? new Date()
              : existing.bookAccessGrantedAt,
        },
      });
      return {
        ...updated,
        bookAccessGrantedAt: updated.bookAccessGrantedAt?.toISOString() ?? null,
      };
    }

    const created = await prisma.user.create({
      data: {
        email,
        name: input.name ?? null,
        whatsapp: input.whatsapp ?? null,
        googleId: input.googleId ?? null,
        role: shouldBeAdmin ? "ADMIN" : "READER",
        hasBookAccess: grantAccess,
        bookAccessGrantedAt: grantAccess ? new Date() : null,
      },
    });
    return {
      ...created,
      bookAccessGrantedAt: created.bookAccessGrantedAt?.toISOString() ?? null,
    };
  }

  const store = readLocalStore();
  let user = store.users.find((u) => u.email === email);
  if (user) {
    user.name = input.name || user.name;
    user.whatsapp = input.whatsapp || user.whatsapp;
    user.googleId = input.googleId || user.googleId;
    if (shouldBeAdmin) user.role = "ADMIN";
    if (grantAccess && !user.hasBookAccess) {
      user.hasBookAccess = true;
      user.bookAccessGrantedAt = new Date().toISOString();
    }
  } else {
    user = {
      id: crypto.randomUUID(),
      email,
      name: input.name ?? null,
      whatsapp: input.whatsapp ?? null,
      googleId: input.googleId ?? null,
      role: shouldBeAdmin ? "ADMIN" : "READER",
      hasBookAccess: grantAccess,
      bookAccessGrantedAt: grantAccess ? new Date().toISOString() : null,
    };
    store.users.push(user);
  }
  writeLocalStore(store);
  return user;
}

export async function getUserById(userId: string): Promise<UserRecord | null> {
  if (prisma) {
    try {
      const u = await prisma.user.findUnique({ where: { id: userId } });
      if (!u) return null;
      return {
        ...u,
        bookAccessGrantedAt: u.bookAccessGrantedAt?.toISOString() ?? null,
      };
    } catch {
      return null;
    }
  }
  return readLocalStore().users.find((u) => u.id === userId) ?? null;
}

export async function getUserByEmail(email: string): Promise<UserRecord | null> {
  const clean = email.trim().toLowerCase();
  if (prisma) {
    try {
      const u = await prisma.user.findUnique({ where: { email: clean } });
      if (!u) return null;
      return {
        ...u,
        bookAccessGrantedAt: u.bookAccessGrantedAt?.toISOString() ?? null,
      };
    } catch {
      return null;
    }
  }
  return readLocalStore().users.find((u) => u.email === clean) ?? null;
}

export async function createAuthChallenge(email: string): Promise<{
  code: string;
  token: string;
}> {
  const clean = email.trim().toLowerCase();
  const code = String(crypto.randomInt(100000, 999999));
  const token = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 20 * 60 * 1000); // 20 min

  if (prisma) {
    await prisma.authCode.create({
      data: { email: clean, code, token, expiresAt },
    });
    return { code, token };
  }

  const store = readLocalStore();
  store.authCodes.push({
    id: crypto.randomUUID(),
    email: clean,
    code,
    token,
    expiresAt: expiresAt.toISOString(),
    usedAt: null,
  });
  writeLocalStore(store);
  return { code, token };
}

export async function verifyAuthChallenge(
  params: { email: string; code: string } | { token: string }
): Promise<string | null> {
  const now = new Date();

  if (prisma) {
    const record =
      "token" in params
        ? await prisma.authCode.findUnique({ where: { token: params.token } })
        : await prisma.authCode.findFirst({
            where: {
              email: params.email.trim().toLowerCase(),
              code: params.code.trim(),
              usedAt: null,
              expiresAt: { gt: now },
            },
            orderBy: { createdAt: "desc" },
          });

    if (!record || record.usedAt || record.expiresAt <= now) return null;
    await prisma.authCode.update({
      where: { id: record.id },
      data: { usedAt: now },
    });
    return record.email;
  }

  const store = readLocalStore();
  const match = store.authCodes
    .slice()
    .reverse()
    .find((c) => {
      if (c.usedAt || new Date(c.expiresAt) <= now) return false;
      if ("token" in params) return c.token === params.token;
      return (
        c.email === params.email.trim().toLowerCase() &&
        c.code === params.code.trim()
      );
    });

  if (!match) return null;
  match.usedAt = now.toISOString();
  writeLocalStore(store);
  return match.email;
}

const MAX_ACTIVE_DEVICES = 3;

export async function registerDeviceSession(
  userId: string,
  rawToken: string,
  deviceLabel?: string | null
): Promise<void> {
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000); // 180 días

  if (prisma) {
    const active = await prisma.deviceSession.findMany({
      where: { userId },
      orderBy: { lastActiveAt: "desc" },
    });
    if (active.length >= MAX_ACTIVE_DEVICES) {
      const toRemove = active.slice(MAX_ACTIVE_DEVICES - 1).map((s) => s.id);
      await prisma.deviceSession.deleteMany({
        where: { id: { in: toRemove } },
      });
    }
    await prisma.deviceSession.create({
      data: {
        userId,
        tokenHash,
        deviceLabel: deviceLabel?.slice(0, 140) ?? null,
        expiresAt,
      },
    });
    return;
  }

  const store = readLocalStore();
  const userSessions = store.sessions
    .filter((s) => s.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
    );
  const keepIds = new Set(
    userSessions.slice(0, MAX_ACTIVE_DEVICES - 1).map((s) => s.id)
  );
  store.sessions = store.sessions.filter(
    (s) => s.userId !== userId || keepIds.has(s.id)
  );
  store.sessions.push({
    id: crypto.randomUUID(),
    userId,
    tokenHash,
    deviceLabel: deviceLabel?.slice(0, 140) ?? null,
    lastActiveAt: new Date().toISOString(),
    expiresAt: expiresAt.toISOString(),
  });
  writeLocalStore(store);
}

export async function validateDeviceSession(
  rawToken: string
): Promise<UserRecord | null> {
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const now = new Date();

  if (prisma) {
    try {
      const session = await prisma.deviceSession.findUnique({
        where: { tokenHash },
        include: { user: true },
      });
      if (!session || session.expiresAt <= now) return null;
      return {
        ...session.user,
        bookAccessGrantedAt:
          session.user.bookAccessGrantedAt?.toISOString() ?? null,
      };
    } catch {
      return null;
    }
  }

  const store = readLocalStore();
  const session = store.sessions.find(
    (s) => s.tokenHash === tokenHash && new Date(s.expiresAt) > now
  );
  if (!session) return null;
  return store.users.find((u) => u.id === session.userId) ?? null;
}

export async function removeDeviceSession(rawToken: string): Promise<void> {
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  if (prisma) {
    await prisma.deviceSession.deleteMany({ where: { tokenHash } });
    return;
  }
  const store = readLocalStore();
  store.sessions = store.sessions.filter((s) => s.tokenHash !== tokenHash);
  writeLocalStore(store);
}

export async function createOrder(input: {
  buyerName: string;
  buyerEmail: string;
  buyerWhatsapp?: string | null;
  paymentMethod: PaymentMethodType;
  amountUsd: number;
  tipUsd?: number;
  bcvRate?: number | null;
  amountVes?: number | null;
  referenceNumber?: string | null;
  proofImageData?: string | null;
  paypalOrderId?: string | null;
  autoApprove?: boolean;
}): Promise<OrderRecord> {
  const email = input.buyerEmail.trim().toLowerCase();
  const user = await findOrCreateUser({
    email,
    name: input.buyerName.trim(),
    whatsapp: input.buyerWhatsapp?.trim() || null,
    grantBookAccess: Boolean(input.autoApprove),
  });

  const orderCode = `MRF-${Math.floor(100000 + Math.random() * 900000)}`;
  const status: OrderStatusType = input.autoApprove ? "APPROVED" : "PENDING";
  const approvedAt = input.autoApprove ? new Date() : null;

  if (prisma) {
    const created = await prisma.order.create({
      data: {
        orderCode,
        userId: user.id,
        buyerName: input.buyerName.trim(),
        buyerEmail: email,
        buyerWhatsapp: input.buyerWhatsapp?.trim() || null,
        paymentMethod: input.paymentMethod,
        amountUsd: input.amountUsd,
        tipUsd: input.tipUsd ?? 0,
        bcvRate: input.bcvRate ?? null,
        amountVes: input.amountVes ?? null,
        referenceNumber: input.referenceNumber?.trim() || null,
        proofImageData: input.proofImageData ?? null,
        paypalOrderId: input.paypalOrderId ?? null,
        status,
        approvedAt,
      },
    });
    return {
      ...created,
      approvedAt: created.approvedAt?.toISOString() ?? null,
      createdAt: created.createdAt.toISOString(),
    };
  }

  const store = readLocalStore();
  const record: OrderRecord = {
    id: crypto.randomUUID(),
    orderCode,
    userId: user.id,
    buyerName: input.buyerName.trim(),
    buyerEmail: email,
    buyerWhatsapp: input.buyerWhatsapp?.trim() || null,
    paymentMethod: input.paymentMethod,
    amountUsd: input.amountUsd,
    tipUsd: input.tipUsd ?? 0,
    bcvRate: input.bcvRate ?? null,
    amountVes: input.amountVes ?? null,
    referenceNumber: input.referenceNumber?.trim() || null,
    proofImageData: input.proofImageData ?? null,
    paypalOrderId: input.paypalOrderId ?? null,
    status,
    adminNotes: null,
    approvedAt: approvedAt?.toISOString() ?? null,
    createdAt: new Date().toISOString(),
  };
  store.orders.unshift(record);
  writeLocalStore(store);
  return record;
}

export async function listOrders(): Promise<OrderRecord[]> {
  if (prisma) {
    try {
      const orders = await prisma.order.findMany({
        orderBy: { createdAt: "desc" },
      });
      return orders.map((o) => ({
        ...o,
        approvedAt: o.approvedAt?.toISOString() ?? null,
        createdAt: o.createdAt.toISOString(),
      }));
    } catch {
      return [];
    }
  }
  return readLocalStore().orders;
}

export async function getOrderById(id: string): Promise<OrderRecord | null> {
  if (prisma) {
    const o = await prisma.order.findUnique({ where: { id } });
    if (!o) return null;
    return {
      ...o,
      approvedAt: o.approvedAt?.toISOString() ?? null,
      createdAt: o.createdAt.toISOString(),
    };
  }
  return readLocalStore().orders.find((o) => o.id === id) ?? null;
}

export async function getLatestApprovedOrderForUser(
  email: string
): Promise<OrderRecord | null> {
  const clean = email.trim().toLowerCase();
  if (prisma) {
    try {
      const o = await prisma.order.findFirst({
        where: { buyerEmail: clean, status: "APPROVED" },
        orderBy: { createdAt: "desc" },
      });
      if (!o) return null;
      return {
        ...o,
        approvedAt: o.approvedAt?.toISOString() ?? null,
        createdAt: o.createdAt.toISOString(),
      };
    } catch {
      return null;
    }
  }
  return (
    readLocalStore().orders.find(
      (o) => o.buyerEmail === clean && o.status === "APPROVED"
    ) ?? null
  );
}

export async function updateOrderStatus(
  orderId: string,
  status: "APPROVED" | "REJECTED",
  options?: { updatedEmail?: string; adminNotes?: string }
): Promise<OrderRecord | null> {
  if (prisma) {
    const existing = await prisma.order.findUnique({ where: { id: orderId } });
    if (!existing) return null;

    const finalEmail = (options?.updatedEmail || existing.buyerEmail)
      .trim()
      .toLowerCase();

    let userId = existing.userId;
    if (status === "APPROVED") {
      const u = await findOrCreateUser({
        email: finalEmail,
        name: existing.buyerName,
        whatsapp: existing.buyerWhatsapp,
        grantBookAccess: true,
      });
      userId = u.id;
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        buyerEmail: finalEmail,
        userId,
        status,
        adminNotes: options?.adminNotes ?? existing.adminNotes,
        approvedAt: status === "APPROVED" ? new Date() : null,
      },
    });
    return {
      ...updated,
      approvedAt: updated.approvedAt?.toISOString() ?? null,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  const store = readLocalStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) return null;

  if (options?.updatedEmail) {
    order.buyerEmail = options.updatedEmail.trim().toLowerCase();
  }
  if (options?.adminNotes !== undefined) {
    order.adminNotes = options.adminNotes;
  }
  order.status = status;
  order.approvedAt = status === "APPROVED" ? new Date().toISOString() : null;
  writeLocalStore(store);

  if (status === "APPROVED") {
    await findOrCreateUser({
      email: order.buyerEmail,
      name: order.buyerName,
      whatsapp: order.buyerWhatsapp,
      grantBookAccess: true,
    });
  }
  return order;
}

export async function saveReadingProgress(
  userId: string,
  chapterSlug: string,
  progressPercent: number
): Promise<void> {
  const pct = Math.max(0, Math.min(100, Math.round(progressPercent)));
  if (prisma) {
    await prisma.readingProgress.upsert({
      where: { userId_chapterSlug: { userId, chapterSlug } },
      update: { progressPercent: pct },
      create: { userId, chapterSlug, progressPercent: pct },
    });
    return;
  }
  const store = readLocalStore();
  const existing = store.readingProgress.find(
    (p) => p.userId === userId && p.chapterSlug === chapterSlug
  );
  if (existing) {
    existing.progressPercent = pct;
    existing.updatedAt = new Date().toISOString();
  } else {
    store.readingProgress.push({
      userId,
      chapterSlug,
      progressPercent: pct,
      updatedAt: new Date().toISOString(),
    });
  }
  writeLocalStore(store);
}

export async function getLatestReadingProgress(
  userId: string
): Promise<{ chapterSlug: string; progressPercent: number } | null> {
  if (prisma) {
    try {
      const p = await prisma.readingProgress.findFirst({
        where: { userId },
        orderBy: { updatedAt: "desc" },
      });
      return p
        ? { chapterSlug: p.chapterSlug, progressPercent: p.progressPercent }
        : null;
    } catch {
      return null;
    }
  }
  const items = readLocalStore()
    .readingProgress.filter((p) => p.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  return items[0]
    ? {
        chapterSlug: items[0].chapterSlug,
        progressPercent: items[0].progressPercent,
      }
    : null;
}

export async function createSponsorInquiry(input: {
  brandName: string;
  contactName: string;
  email: string;
  budgetRange?: string;
  message: string;
}): Promise<SponsorInquiryRecord> {
  if (prisma) {
    const created = await prisma.sponsorInquiry.create({
      data: {
        brandName: input.brandName.trim(),
        contactName: input.contactName.trim(),
        email: input.email.trim().toLowerCase(),
        budgetRange: input.budgetRange?.trim() || null,
        message: input.message.trim(),
      },
    });
    return { ...created, createdAt: created.createdAt.toISOString() };
  }
  const store = readLocalStore();
  const record: SponsorInquiryRecord = {
    id: crypto.randomUUID(),
    brandName: input.brandName.trim(),
    contactName: input.contactName.trim(),
    email: input.email.trim().toLowerCase(),
    budgetRange: input.budgetRange?.trim() || null,
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  };
  store.sponsorInquiries.unshift(record);
  writeLocalStore(store);
  return record;
}

export async function listSponsorInquiries(): Promise<SponsorInquiryRecord[]> {
  if (prisma) {
    try {
      const list = await prisma.sponsorInquiry.findMany({
        orderBy: { createdAt: "desc" },
      });
      return list.map((i) => ({ ...i, createdAt: i.createdAt.toISOString() }));
    } catch {
      return [];
    }
  }
  return readLocalStore().sponsorInquiries;
}

export async function saveGuideLead(input: {
  email: string;
  name?: string | null;
  contact?: string | null;
  source?: string;
  calcSummary?: string | null;
}): Promise<void> {
  const clean = input.email.trim().toLowerCase();
  const cleanName = input.name?.trim() || null;
  const cleanContact = input.contact?.trim() || null;
  const cleanSource = input.source?.trim() || "lista_vip";
  const cleanSummary = input.calcSummary?.trim() || null;

  if (prisma) {
    await prisma.guideLead.upsert({
      where: { email: clean },
      update: {
        ...(cleanName ? { name: cleanName } : {}),
        ...(cleanContact ? { contact: cleanContact } : {}),
        ...(input.source ? { source: cleanSource } : {}),
        ...(cleanSummary ? { calcSummary: cleanSummary } : {}),
      },
      create: {
        email: clean,
        name: cleanName,
        contact: cleanContact,
        source: cleanSource,
        calcSummary: cleanSummary,
      },
    });
    return;
  }
  const store = readLocalStore();
  const existing = store.guideLeads.find((g) => g.email === clean);
  if (existing) {
    if (cleanName) existing.name = cleanName;
    if (cleanContact) existing.contact = cleanContact;
    if (input.source) existing.source = cleanSource;
    if (cleanSummary) existing.calcSummary = cleanSummary;
    writeLocalStore(store);
  } else {
    store.guideLeads.unshift({
      id: crypto.randomUUID(),
      email: clean,
      name: cleanName,
      contact: cleanContact,
      source: cleanSource,
      calcSummary: cleanSummary,
      createdAt: new Date().toISOString(),
    });
    writeLocalStore(store);
  }
}

export async function listGuideLeads(): Promise<GuideLeadRecord[]> {
  if (prisma) {
    try {
      const list = await prisma.guideLead.findMany({
        orderBy: { createdAt: "desc" },
      });
      return list.map((g) => ({
        id: g.id,
        email: g.email,
        name: g.name,
        contact: g.contact,
        source: g.source,
        calcSummary: g.calcSummary,
        createdAt: g.createdAt.toISOString(),
      }));
    } catch {
      return [];
    }
  }
  return readLocalStore().guideLeads;
}

export async function deleteGuideLead(id: string): Promise<void> {
  if (prisma) {
    await prisma.guideLead.delete({ where: { id } }).catch(() => {});
    return;
  }
  const store = readLocalStore();
  store.guideLeads = store.guideLeads.filter((g) => g.id !== id);
  writeLocalStore(store);
}

export async function listBuyerEmails(): Promise<string[]> {
  if (prisma) {
    try {
      const buyers = await prisma.user.findMany({
        where: { hasBookAccess: true },
        select: { email: true },
      });
      return buyers.map((b) => b.email);
    } catch {
      return [];
    }
  }
  return readLocalStore()
    .users.filter((u) => u.hasBookAccess)
    .map((u) => u.email);
}

export async function createSupportDonation(input: {
  senderName?: string;
  paymentMethod?: string;
  amountLabel?: string;
  reference?: string;
  message?: string;
}): Promise<SupportDonationRecord> {
  const senderName = input.senderName?.trim() || "Anónimo";
  const paymentMethod = input.paymentMethod?.trim() || "PAGO_MOVIL";
  const amountLabel = input.amountLabel?.trim() || null;
  const reference = input.reference?.trim() || null;
  const message = input.message?.trim() || null;

  if (prisma) {
    const created = await prisma.supportDonation.create({
      data: {
        senderName,
        paymentMethod,
        amountLabel,
        reference,
        message,
      },
    });
    return { ...created, createdAt: created.createdAt.toISOString() };
  }

  const store = readLocalStore();
  const record: SupportDonationRecord = {
    id: crypto.randomUUID(),
    senderName,
    paymentMethod,
    amountLabel,
    reference,
    message,
    createdAt: new Date().toISOString(),
  };
  store.supportDonations.unshift(record);
  writeLocalStore(store);
  return record;
}

export async function listSupportDonations(): Promise<SupportDonationRecord[]> {
  if (prisma) {
    try {
      const list = await prisma.supportDonation.findMany({
        orderBy: { createdAt: "desc" },
      });
      return list.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() }));
    } catch {
      return [];
    }
  }
  return readLocalStore().supportDonations;
}

export async function recordEmailBroadcast(input: {
  subject: string;
  audience: string;
  recipientCount: number;
}): Promise<EmailBroadcastRecord> {
  if (prisma) {
    const created = await prisma.emailBroadcast.create({
      data: {
        subject: input.subject.trim(),
        audience: input.audience,
        recipientCount: input.recipientCount,
      },
    });
    return { ...created, createdAt: created.createdAt.toISOString() };
  }
  const store = readLocalStore();
  const rec: EmailBroadcastRecord = {
    id: crypto.randomUUID(),
    subject: input.subject.trim(),
    audience: input.audience,
    recipientCount: input.recipientCount,
    createdAt: new Date().toISOString(),
  };
  store.emailBroadcasts.unshift(rec);
  writeLocalStore(store);
  return rec;
}

export async function listEmailBroadcasts(): Promise<EmailBroadcastRecord[]> {
  if (prisma) {
    try {
      const list = await prisma.emailBroadcast.findMany({
        orderBy: { createdAt: "desc" },
        take: 25,
      });
      return list.map((b) => ({ ...b, createdAt: b.createdAt.toISOString() }));
    } catch {
      return [];
    }
  }
  return readLocalStore().emailBroadcasts;
}
