"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  CreditCard,
  Code2,
  Copy,
  Handshake,
  ImagePlus,
  KeyRound,
  LogOut,
  Mail,
  Plus,
  Save,
  Send,
  Settings,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import { BookChapterData, SiteConfigData } from "@/lib/default-data";
import {
  EmailBroadcastRecord,
  GuideLeadRecord,
  OrderRecord,
  SponsorInquiryRecord,
  SupportDonationRecord,
} from "@/lib/store";

type AdminTab =
  | "orders"
  | "chapters"
  | "newsletter"
  | "donations"
  | "config"
  | "sponsors";

function buildEditorialEmailHtml(params: {
  eyebrow: string;
  heading: string;
  bodyText: string;
  ctaLabel: string;
  ctaUrl: string;
}): string {
  const escape = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const paragraphs = params.bodyText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const formatted = escape(p).replace(
        /\*\*([^*]+)\*\*/g,
        "<strong>$1</strong>"
      );
      return `<p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 15px; line-height: 1.68; color: #4A433B; margin: 0 0 16px;">${formatted.replace(
        /\n/g,
        "<br/>"
      )}</p>`;
    })
    .join("\n");

  const ctaBlock =
    params.ctaLabel.trim() && params.ctaUrl.trim()
      ? `<div style="text-align: center; margin: 28px 0 18px;">
          <a href="${escape(
            params.ctaUrl.trim()
          )}" style="display: inline-block; background: #B84F2E; color: #FFFFFF; font-family: sans-serif; font-weight: 700; font-size: 15px; text-decoration: none; padding: 14px 28px; border-radius: 999px;">
            ${escape(params.ctaLabel.trim())}
          </a>
        </div>`
      : "";

  return `<div style="background-color: #F2EBE0; padding: 32px 16px;">
  <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 560px; margin: 0 auto; background: #FAF6F0; padding: 36px 28px; border-radius: 20px; color: #1E1B18; border: 1px solid #E4DACB;">
    <p style="font-family: sans-serif; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #B84F2E; margin: 0 0 12px; font-weight: 700;">
      ${escape(params.eyebrow || "MiRutaFit · Novedades")}
    </p>
    <h1 style="font-size: 26px; margin: 0 0 18px; line-height: 1.2; color: #1E1B18;">
      ${escape(params.heading)}
    </h1>
    ${paragraphs}
    ${ctaBlock}
    <hr style="border: 0; border-top: 1px solid #E4DACB; margin: 26px 0 16px;" />
    <p style="font-family: sans-serif; font-size: 12px; color: #786E63; margin: 0; line-height: 1.5;">
      Enviado con cariño desde <strong>MiRutaFit</strong> (<a href="https://mirutafit.com" style="color: #B84F2E;">mirutafit.com</a>) · Volver a vivir, a tu ritmo.
    </p>
  </div>
</div>`;
}

export function AdminLoginCard({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const [masterKey, setMasterKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterKey }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Clave inválida");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de acceso");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-12 bg-paper">
      <div className="w-full max-w-md rounded-3xl bg-card border border-warm-border p-7 sm:p-8 shadow-sm space-y-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Volver a mirutafit.com
          </Link>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Panel de Control MiRutaFit
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Ingresa tu credencial de administrador para continuar.
          </p>
        </div>

        {googleEnabled && (
          <a
            href="/api/auth/google?next=/admin"
            className="w-full min-h-12 flex items-center justify-center gap-2 rounded-2xl border border-warm-border bg-paper hover:bg-sand/60 font-semibold text-sm text-ink transition"
          >
            <span>Entrar con Google</span>
          </a>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-master-key"
              className="text-sm font-semibold text-ink"
            >
              Clave de acceso
            </label>
            <div className="relative">
              <input
                id="admin-master-key"
                name="masterKey"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••"
                value={masterKey}
                onChange={(e) => setMasterKey(e.target.value)}
                className="w-full rounded-xl border border-warm-border bg-paper pl-10 pr-4 py-3 text-ink"
              />
              <KeyRound
                className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700 font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-12 rounded-full bg-ink text-paper font-semibold px-6 py-3 cursor-pointer disabled:opacity-60"
          >
            {loading ? "Verificando..." : "Abrir Panel Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminDashboardClient({
  adminEmail,
  initialConfig,
  effectiveBcvRate,
  bcvSource,
  initialChapters,
  initialOrders,
  inquiries,
  donations,
  initialSubscribers,
  buyerEmailsCount,
  initialBroadcasts,
  integrationsStatus,
}: {
  adminEmail: string;
  initialConfig: SiteConfigData;
  effectiveBcvRate: number;
  bcvSource: "live" | "manual";
  initialChapters: BookChapterData[];
  initialOrders: OrderRecord[];
  inquiries: SponsorInquiryRecord[];
  donations: SupportDonationRecord[];
  initialSubscribers: GuideLeadRecord[];
  buyerEmailsCount: number;
  initialBroadcasts: EmailBroadcastRecord[];
  integrationsStatus: {
    postgres: boolean;
    resend: boolean;
    google: boolean;
    paypal: boolean;
    telegram: boolean;
  };
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("orders");
  const [orders, setOrders] = useState(initialOrders);
  const [editingEmails, setEditingEmails] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // Chapters state
  const [chapters, setChapters] = useState(initialChapters);
  const [editingChapter, setEditingChapter] = useState<{
    id?: string;
    number: number;
    partTitle: string;
    title: string;
    subtitle: string;
    readingMinutes: number;
    isFreePreview: boolean;
    isPublished: boolean;
    content: string;
  }>(() => {
    const first = initialChapters[0];
    return first
      ? {
          id: first.id,
          number: first.number,
          partTitle: first.partTitle,
          title: first.title,
          subtitle: first.subtitle || "",
          readingMinutes: first.readingMinutes,
          isFreePreview: first.isFreePreview,
          isPublished: first.isPublished,
          content: first.content,
        }
      : {
          number: 1,
          partTitle: "Parte I · Antes del Cambio",
          title: "",
          subtitle: "",
          readingMinutes: 10,
          isFreePreview: false,
          isPublished: true,
          content: "",
        };
  });
  const [chapterFeedback, setChapterFeedback] = useState<string | null>(null);

  // Config state
  const [cfg, setCfg] = useState(initialConfig);
  const [configSaved, setConfigSaved] = useState(false);
  const [tgNotice, setTgNotice] = useState<string | null>(null);

  // Subscribers & Newsletter state
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [broadcasts, setBroadcasts] = useState(initialBroadcasts);
  const [newSubEmail, setNewSubEmail] = useState("");
  const [copiedAllSubs, setCopiedAllSubs] = useState(false);
  const [editorMode, setEditorMode] = useState<"visual" | "html">("visual");
  const [mailAudience, setMailAudience] = useState<
    "test" | "subscribers" | "buyers" | "all"
  >(() => (initialSubscribers.length > 0 ? "subscribers" : "test"));
  const [testEmailTo, setTestEmailTo] = useState(adminEmail);
  const [mailSubject, setMailSubject] = useState(
    "Ya abrimos las puertas de la nueva etapa de MiRutaFit"
  );
  const [mailEyebrow, setMailEyebrow] = useState("MiRutaFit · Comunicado personal");
  const [mailHeading, setMailHeading] = useState(
    "Gracias por estar aquí desde el comienzo."
  );
  const [mailBodyText, setMailBodyText] = useState(
    "Hola,\n\nTe escribo personalmente porque te anotaste para enterarte de lo nuevo en **MiRutaFit**.\n\nYa está disponible el primer capítulo gratuito de mi libro **DEJAR DE ESPERAR** directamente en la web para que lo leas a tu ritmo desde el teléfono."
  );
  const [mailCtaLabel, setMailCtaLabel] = useState("Ir a mirutafit.com →");
  const [mailCtaUrl, setMailCtaUrl] = useState("https://mirutafit.com");
  const [customHtml, setCustomHtml] = useState(() =>
    buildEditorialEmailHtml({
      eyebrow: "MiRutaFit · Comunicado personal",
      heading: "Gracias por estar aquí desde el comienzo.",
      bodyText:
        "Hola,\n\nTe escribo personalmente porque te anotaste para enterarte de lo nuevo en **MiRutaFit**.\n\nYa está disponible el primer capítulo gratuito de mi libro **DEJAR DE ESPERAR** directamente en la web.",
      ctaLabel: "Ir a mirutafit.com →",
      ctaUrl: "https://mirutafit.com",
    })
  );
  const [mailResultNotice, setMailResultNotice] = useState<string | null>(null);

  const effectiveEmailHtml =
    editorMode === "visual"
      ? buildEditorialEmailHtml({
          eyebrow: mailEyebrow,
          heading: mailHeading,
          bodyText: mailBodyText,
          ctaLabel: mailCtaLabel,
          ctaUrl: mailCtaUrl,
        })
      : customHtml;

  const pendingCount = orders.filter((o) => o.status === "PENDING").length;
  const approvedRevenue = orders
    .filter((o) => o.status === "APPROVED")
    .reduce((acc, o) => acc + o.amountUsd, 0);

  async function handleOrderAction(
    orderId: string,
    status: "APPROVED" | "REJECTED"
  ) {
    setBusyId(orderId);
    try {
      const updatedEmail = editingEmails[orderId];
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status, updatedEmail }),
      });
      const data = (await res.json()) as { order?: OrderRecord };
      if (res.ok && data.order) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order! : o))
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  function handleNewChapter() {
    const nextNum =
      chapters.length > 0
        ? Math.max(...chapters.map((c) => c.number)) + 1
        : 1;
    setEditingChapter({
      id: undefined,
      number: nextNum,
      partTitle: "Parte II · Mis 8 Reglas de Oro",
      title: "",
      subtitle: "",
      readingMinutes: 10,
      isFreePreview: false,
      isPublished: true,
      content: "",
    });
    setChapterFeedback(null);
  }

  function handleInsertChapterImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 1000;
        let { width, height } = img;
        if (width > maxW) {
          height = Math.round((height * maxW) / width);
          width = maxW;
        }
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d")?.drawImage(img, 0, 0, width, height);
        const dataUri = canvas.toDataURL("image/jpeg", 0.82);
        setEditingChapter((prev) => {
          const hasComment = /<!--\s*ILUSTRACION_SUGERIDA:[\s\S]*?-->/.test(
            prev.content
          );
          const mdImage = `![Ilustración del capítulo](${dataUri})`;
          return {
            ...prev,
            content: hasComment
              ? prev.content.replace(
                  /<!--\s*ILUSTRACION_SUGERIDA:[\s\S]*?-->/,
                  mdImage
                )
              : `${prev.content}\n\n${mdImage}\n\n`,
          };
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveChapter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusyId("chapter-save");
    setChapterFeedback(null);
    try {
      const res = await fetch("/api/admin/chapters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingChapter),
      });
      const data = (await res.json()) as {
        chapter?: BookChapterData;
        error?: string;
      };
      if (!res.ok || !data.chapter) {
        setChapterFeedback(data.error || "Error guardando capítulo");
        return;
      }
      const saved = data.chapter;
      setChapters((prev) => {
        const exists = prev.some((c) => c.id === saved.id);
        const next = exists
          ? prev.map((c) => (c.id === saved.id ? saved : c))
          : [...prev, saved];
        return next.sort((a, b) => a.number - b.number);
      });
      setEditingChapter((prev) => ({ ...prev, id: saved.id }));
      setChapterFeedback("¡Capítulo guardado y actualizado en el lector y PDF!");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteChapter(id: string) {
    if (!confirm("¿Eliminar este capítulo definitivamente?")) return;
    await fetch(`/api/admin/chapters?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const remaining = chapters.filter((c) => c.id !== id);
    setChapters(remaining);
    if (remaining[0]) {
      const f = remaining[0];
      setEditingChapter({
        id: f.id,
        number: f.number,
        partTitle: f.partTitle,
        title: f.title,
        subtitle: f.subtitle || "",
        readingMinutes: f.readingMinutes,
        isFreePreview: f.isFreePreview,
        isPublished: f.isPublished,
        content: f.content,
      });
    } else {
      handleNewChapter();
    }
    router.refresh();
  }

  async function handleSaveConfig(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusyId("cfg-save");
    setConfigSaved(false);
    try {
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfg),
      });
      if (res.ok) {
        setConfigSaved(true);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-dvh bg-paper text-ink pb-16">
      <header className="bg-card border-b border-warm-border sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink-secondary hover:text-ink"
            >
              <ArrowLeft className="w-4 h-4" /> Web pública
            </Link>
            <span className="text-warm-border">|</span>
            <h1 className="font-serif text-lg sm:text-xl font-bold">
              Admin · MiRutaFit
            </h1>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <Link
              href="/leer"
              className="rounded-full border border-warm-border px-3.5 py-1.5 font-semibold hover:bg-sand/60"
            >
              Probar Lector 📖
            </Link>
            <a
              href="/api/book/pdf"
              className="hidden sm:inline-block rounded-full bg-olive text-white px-3.5 py-1.5 font-semibold"
            >
              Probar PDF
            </a>
            <button
              type="button"
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                router.push("/");
                router.refresh();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-warm-border bg-paper hover:bg-sand px-3.5 py-1.5 font-semibold text-ink-secondary hover:text-ink transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Control rápido de Modo Mantenimiento / Sorpresa */}
        <div
          className={`rounded-3xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            cfg.maintenanceMode
              ? "bg-amber-50/90 border-amber-300"
              : "bg-olive-soft/70 border-olive/30"
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`inline-block w-2.5 h-2.5 rounded-full ${
                  cfg.maintenanceMode ? "bg-terracotta animate-pulse" : "bg-olive"
                }`}
              />
              <span className="text-xs font-bold uppercase tracking-wider text-ink">
                {cfg.maintenanceMode
                  ? "Modo Mantenimiento / Sorpresa ACTIVO (por defecto)"
                  : "Sitio Público ABIERTO en Vivo"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-ink-secondary max-w-2xl">
              {cfg.maintenanceMode
                ? "El público ve la portada especial anunciando la sorpresa con tus enlaces a TikTok y YouTube. Tú como Admin sí puedes navegar la web completa y el lector."
                : "Todo el público puede ver la One-Page completa, leer el Capítulo 1 gratis y comprar el libro."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {cfg.maintenanceMode && (
              <Link
                href="/?preview_maintenance=1"
                className="rounded-full border border-warm-border bg-card px-4 py-2.5 text-xs font-semibold text-ink hover:bg-sand/60 transition"
              >
                Ver portada pública
              </Link>
            )}
            <button
              type="button"
              disabled={busyId === "maint-toggle"}
              onClick={async () => {
                const nextVal = !cfg.maintenanceMode;
                setBusyId("maint-toggle");
                try {
                  const res = await fetch("/api/admin/config", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ maintenanceMode: nextVal }),
                  });
                  if (res.ok) {
                    setCfg((prev) => ({ ...prev, maintenanceMode: nextVal }));
                    router.refresh();
                  }
                } finally {
                  setBusyId(null);
                }
              }}
              className={`rounded-full px-5 py-2.5 text-xs font-bold text-white cursor-pointer transition disabled:opacity-50 ${
                cfg.maintenanceMode
                  ? "bg-olive hover:opacity-95"
                  : "bg-terracotta hover:bg-terracotta-dark"
              }`}
            >
              {busyId === "maint-toggle"
                ? "Actualizando..."
                : cfg.maintenanceMode
                ? "🚀 Lanzar web al público"
                : "🔒 Volver a Modo Mantenimiento"}
            </button>
          </div>
        </div>

        {/* Resumen KPIs + Estado de Conexiones */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-card border border-warm-border p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-terracotta">
              Pagos por revisar
            </p>
            <p className="font-serif text-3xl font-bold mt-1">{pendingCount}</p>
            <p className="text-xs text-ink-muted mt-1">
              Pago Móvil / Transferencia / Binance
            </p>
          </div>
          <div className="rounded-2xl bg-card border border-warm-border p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-olive">
              Ingresos aprobados
            </p>
            <p className="font-serif text-3xl font-bold mt-1">
              ${approvedRevenue.toFixed(2)} USD
            </p>
            <p className="text-xs text-ink-muted mt-1">
              {orders.filter((o) => o.status === "APPROVED").length} ejemplares
              vendidos
            </p>
          </div>
          <div className="rounded-2xl bg-card border border-warm-border p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Tasa BCV Activa Hoy
            </p>
            <p className="font-serif text-3xl font-bold mt-1">
              Bs. {effectiveBcvRate.toFixed(2)}
            </p>
            <p className="text-xs text-ink-muted mt-1">
              Fuente: {bcvSource === "live" ? "Automática BCV en vivo" : "Manual"}
            </p>
          </div>
        </div>

        {/* Estado de Integraciones */}
        <div className="rounded-2xl bg-sand/60 border border-warm-border px-4 py-3 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="font-bold text-ink">Estado en este servidor:</span>
              {[
                { label: "PostgreSQL", ok: integrationsStatus.postgres, fallback: "Modo Local JSON" },
                { label: "Resend (@mirutafit.com)", ok: integrationsStatus.resend, fallback: "Pendiente en .env" },
                { label: "Google Login", ok: integrationsStatus.google, fallback: "Pendiente en .env" },
                { label: "PayPal API", ok: integrationsStatus.paypal, fallback: "Pendiente en .env" },
                { label: "Bot Telegram", ok: integrationsStatus.telegram, fallback: "Pendiente en .env" },
              ].map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      item.ok ? "bg-olive" : "bg-amber-600"
                    }`}
                  />
                  <span>
                    <strong>{item.label}:</strong>{" "}
                    {item.ok ? "Conectado" : item.fallback}
                  </span>
                </span>
              ))}
            </div>

            {integrationsStatus.telegram && (
              <button
                type="button"
                disabled={busyId === "tg-test"}
                onClick={async () => {
                  setBusyId("tg-test");
                  setTgNotice(null);
                  try {
                    const res = await fetch("/api/admin/telegram-setup", {
                      method: "POST",
                    });
                    const data = (await res.json()) as {
                      ok?: boolean;
                      webhookRegistered?: boolean;
                      error?: string;
                    };
                    if (!res.ok) {
                      setTgNotice(`❌ ${data.error || "Error con Telegram"}`);
                    } else {
                      setTgNotice(
                        data.webhookRegistered
                          ? "✅ ¡Mensaje enviado a tu Telegram y botones de aprobación en 1 toque activados!"
                          : "✅ ¡Mensaje de prueba enviado a tu Telegram!"
                      );
                    }
                  } finally {
                    setBusyId(null);
                  }
                }}
                className="rounded-full bg-ink text-paper px-3.5 py-1.5 font-semibold cursor-pointer hover:opacity-90 transition disabled:opacity-50"
              >
                {busyId === "tg-test"
                  ? "Probando..."
                  : "📲 Activar y probar Telegram"}
              </button>
            )}
          </div>
          {tgNotice && (
            <p className="font-semibold text-ink pt-1">{tgNotice}</p>
          )}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-warm-border pb-3">
          {[
            {
              id: "orders" as const,
              label: `Pagos y Órdenes (${orders.length})`,
              icon: CreditCard,
            },
            {
              id: "chapters" as const,
              label: `Capítulos del Libro (${chapters.length})`,
              icon: BookOpen,
            },
            {
              id: "newsletter" as const,
              label: `Leads y Boletín (${subscribers.length})`,
              icon: Mail,
            },
            {
              id: "config" as const,
              label: "Precio, BCV y Datos de Cobro",
              icon: Settings,
            },
            {
              id: "sponsors" as const,
              label: `Sponsors (${inquiries.length})`,
              icon: Handshake,
            },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold cursor-pointer transition ${
                  active
                    ? "bg-ink text-paper"
                    : "bg-card border border-warm-border text-ink-secondary hover:bg-sand/60"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: ÓRDENES */}
        {tab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-3xl bg-card border border-warm-border p-10 text-center text-ink-secondary">
                Aún no hay órdenes registradas. Puedes hacer una compra de
                prueba desde la portada para ver cómo aparece aquí y cómo se
                desbloquea el libro.
              </div>
            ) : (
              orders.map((o) => {
                const emailVal = editingEmails[o.id] ?? o.buyerEmail;
                return (
                  <div
                    key={o.id}
                    className="rounded-3xl bg-card border border-warm-border p-5 sm:p-6 flex flex-col lg:flex-row justify-between gap-6"
                  >
                    <div className="space-y-2.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold bg-sand px-2.5 py-1 rounded-lg">
                          {o.orderCode}
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            o.status === "APPROVED"
                              ? "bg-olive-soft text-olive"
                              : o.status === "REJECTED"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {o.status === "APPROVED"
                            ? "✅ Aprobada"
                            : o.status === "REJECTED"
                            ? "❌ Rechazada"
                            : "⏳ Pendiente de aprobar"}
                        </span>
                        <span className="text-xs font-semibold text-ink-muted">
                          {o.paymentMethod} · ${o.amountUsd.toFixed(2)} USD
                          {o.amountVes
                            ? ` (Bs. ${o.amountVes.toLocaleString("es-VE", {
                                minimumFractionDigits: 2,
                              })})`
                            : ""}
                        </span>
                      </div>

                      <p className="font-serif text-lg font-bold text-ink">
                        {o.buyerName}{" "}
                        {o.referenceNumber && (
                          <span className="font-sans text-sm font-normal text-ink-secondary">
                            · Ref: <strong>{o.referenceNumber}</strong>
                          </span>
                        )}
                      </p>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 max-w-lg">
                        <label
                          htmlFor={`ord-email-${o.id}`}
                          className="text-xs font-semibold text-ink-muted shrink-0"
                        >
                          Correo lector (editable si escribió mal):
                        </label>
                        <input
                          id={`ord-email-${o.id}`}
                          type="email"
                          value={emailVal}
                          onChange={(e) =>
                            setEditingEmails((prev) => ({
                              ...prev,
                              [o.id]: e.target.value,
                            }))
                          }
                          className="flex-1 rounded-xl border border-warm-border bg-paper px-3 py-1.5 text-sm"
                        />
                      </div>

                      {o.buyerWhatsapp && (
                        <p className="text-xs text-ink-secondary">
                          WhatsApp:{" "}
                          <a
                            href={`https://wa.me/${o.buyerWhatsapp.replace(
                              /[^\d]/g,
                              ""
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline font-semibold text-olive"
                          >
                            {o.buyerWhatsapp}
                          </a>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3">
                      {o.proofImageData && (
                        <details className="text-xs">
                          <summary className="cursor-pointer font-semibold text-terracotta underline">
                            Ver capture adjunto
                          </summary>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={o.proofImageData}
                            alt={`Comprobante ${o.orderCode}`}
                            className="mt-2 max-h-64 rounded-xl border border-warm-border"
                          />
                        </details>
                      )}

                      <div className="flex items-center gap-2">
                        {o.status !== "APPROVED" && (
                          <button
                            type="button"
                            disabled={busyId === o.id}
                            onClick={() => handleOrderAction(o.id, "APPROVED")}
                            className="inline-flex items-center gap-1.5 rounded-full bg-olive text-white px-4 py-2.5 text-xs font-semibold cursor-pointer hover:opacity-95 disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Aprobar y enviar acceso</span>
                          </button>
                        )}
                        {o.status !== "REJECTED" && (
                          <button
                            type="button"
                            disabled={busyId === o.id}
                            onClick={() => handleOrderAction(o.id, "REJECTED")}
                            className="inline-flex items-center gap-1.5 rounded-full border border-red-300 text-red-700 px-3.5 py-2.5 text-xs font-semibold cursor-pointer hover:bg-red-50 disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Rechazar</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: EDITOR DE CAPÍTULOS E IMÁGENES */}
        {tab === "chapters" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 rounded-3xl bg-card border border-warm-border p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold">
                  Índice del Libro
                </h2>
                <button
                  type="button"
                  onClick={handleNewChapter}
                  className="inline-flex items-center gap-1 rounded-full bg-terracotta text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Nuevo
                </button>
              </div>

              <ul className="space-y-1.5 max-h-[32rem] overflow-y-auto">
                {chapters.map((c) => {
                  const selected = editingChapter.id === c.id;
                  return (
                    <li
                      key={c.id}
                      className={`rounded-2xl border p-3 flex items-center justify-between gap-2 ${
                        selected
                          ? "border-terracotta bg-terracotta/8"
                          : "border-warm-border bg-paper/60"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingChapter({
                            id: c.id,
                            number: c.number,
                            partTitle: c.partTitle,
                            title: c.title,
                            subtitle: c.subtitle || "",
                            readingMinutes: c.readingMinutes,
                            isFreePreview: c.isFreePreview,
                            isPublished: c.isPublished,
                            content: c.content,
                          });
                          setChapterFeedback(null);
                        }}
                        className="text-start flex-1 min-w-0 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold uppercase text-terracotta block">
                          Orden #{c.number} {c.isFreePreview ? "· GRATIS" : ""}
                        </span>
                        <span className="font-serif text-sm font-semibold block truncate">
                          {c.title}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteChapter(c.id)}
                        aria-label={`Eliminar capítulo ${c.number}`}
                        className="p-1.5 text-ink-muted hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <form
              onSubmit={handleSaveChapter}
              className="lg:col-span-8 rounded-3xl bg-card border border-warm-border p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-bold">
                  {editingChapter.id
                    ? `Editando Capítulo ${editingChapter.number}`
                    : "Crear Nuevo Capítulo"}
                </h2>
                <label className="inline-flex items-center gap-2 rounded-full bg-sand px-3.5 py-2 text-xs font-semibold cursor-pointer hover:bg-sand/80">
                  <ImagePlus className="w-4 h-4 text-terracotta" />
                  <span>Insertar imagen en el texto</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleInsertChapterImage}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="ch-num" className="text-xs font-semibold">
                    Orden de lectura (#)
                  </label>
                  <input
                    id="ch-num"
                    type="number"
                    min={1}
                    required
                    value={editingChapter.number}
                    onChange={(e) =>
                      setEditingChapter({
                        ...editingChapter,
                        number: Number(e.target.value),
                      })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2"
                  />
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label htmlFor="ch-part" className="text-xs font-semibold">
                    Parte / Sección del Libro
                  </label>
                  <input
                    id="ch-part"
                    type="text"
                    required
                    placeholder="Ej. Parte II · Mis 8 Reglas de Oro"
                    value={editingChapter.partTitle}
                    onChange={(e) =>
                      setEditingChapter({
                        ...editingChapter,
                        partTitle: e.target.value,
                      })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label htmlFor="ch-title" className="text-xs font-semibold">
                    Título del Capítulo
                  </label>
                  <input
                    id="ch-title"
                    type="text"
                    required
                    value={editingChapter.title}
                    onChange={(e) =>
                      setEditingChapter({
                        ...editingChapter,
                        title: e.target.value,
                      })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="ch-mins" className="text-xs font-semibold">
                    Minutos lectura
                  </label>
                  <input
                    id="ch-mins"
                    type="number"
                    min={1}
                    value={editingChapter.readingMinutes}
                    onChange={(e) =>
                      setEditingChapter({
                        ...editingChapter,
                        readingMinutes: Number(e.target.value),
                      })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="ch-sub" className="text-xs font-semibold">
                  Subtítulo opcional
                </label>
                <input
                  id="ch-sub"
                  type="text"
                  value={editingChapter.subtitle}
                  onChange={(e) =>
                    setEditingChapter({
                      ...editingChapter,
                      subtitle: e.target.value,
                    })
                  }
                  className="rounded-xl border border-warm-border bg-paper px-3 py-2"
                />
              </div>

              <div className="flex flex-wrap gap-5 py-1">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingChapter.isFreePreview}
                    onChange={(e) =>
                      setEditingChapter({
                        ...editingChapter,
                        isFreePreview: e.target.checked,
                      })
                    }
                  />
                  <span>
                    <strong>Capítulo abierto gratis</strong> (sin pagar, ej.
                    Prólogo y Cap. 1)
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingChapter.isPublished}
                    onChange={(e) =>
                      setEditingChapter({
                        ...editingChapter,
                        isPublished: e.target.checked,
                      })
                    }
                  />
                  <span>Publicado</span>
                </label>
              </div>

              {(() => {
                const match = editingChapter.content.match(
                  /<!--\s*ILUSTRACION_SUGERIDA:\s*([\s\S]*?)-->/
                );
                if (!match) return null;
                return (
                  <div className="rounded-2xl bg-amber-50 border border-amber-300/80 p-4 text-xs sm:text-sm text-amber-950 space-y-1.5">
                    <p className="font-bold">
                      🎨 Ilustración pendiente anotada en tu Word (oculta al
                      público):
                    </p>
                    <p className="italic">{match[1].trim()}</p>
                    <p className="text-xs text-amber-800">
                      Cuando subas la imagen con el botón &ldquo;Insertar imagen
                      en el texto&rdquo; arriba, reemplazará esta nota
                      automáticamente en esa posición exacta.
                    </p>
                  </div>
                );
              })()}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="ch-content" className="text-xs font-semibold">
                  Texto del capítulo (puedes pegar desde Word/Docs · Soporta{" "}
                  <code>### Subtítulos</code>, <code>&gt; Citas</code>,{" "}
                  <code>**negritas**</code> e imágenes)
                </label>
                <textarea
                  id="ch-content"
                  rows={15}
                  required
                  value={editingChapter.content}
                  onChange={(e) =>
                    setEditingChapter({
                      ...editingChapter,
                      content: e.target.value,
                    })
                  }
                  className="rounded-2xl border border-warm-border bg-paper p-4 font-book text-base leading-relaxed"
                />
              </div>

              {chapterFeedback && (
                <p
                  role="status"
                  className="text-sm font-semibold text-olive flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> {chapterFeedback}
                </p>
              )}

              <button
                type="submit"
                disabled={busyId === "chapter-save"}
                className="min-h-12 inline-flex items-center gap-2 rounded-full bg-ink text-paper font-semibold px-7 py-3 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>
                  {busyId === "chapter-save"
                    ? "Guardando..."
                    : "Guardar Capítulo"}
                </span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: CONFIGURACIÓN DE PRECIO, BCV, PAGOS Y REDES */}
        {tab === "config" && (
          <form
            onSubmit={handleSaveConfig}
            className="rounded-3xl bg-card border border-warm-border p-6 sm:p-8 space-y-6"
          >
            <h2 className="font-serif text-xl font-bold">
              Marca, Libro, Métodos Habilitados y Cuentas Receptoras
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="cfg-tagline" className="text-xs font-semibold">
                  Frase corta debajo del logo MiRutaFit (Header)
                </label>
                <input
                  id="cfg-tagline"
                  type="text"
                  value={cfg.brandTagline}
                  onChange={(e) =>
                    setCfg({ ...cfg, brandTagline: e.target.value })
                  }
                  className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5"
                />
              </div>

              <div className="flex flex-col justify-end pb-1">
                <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.allowPdfDownload}
                    onChange={(e) =>
                      setCfg({ ...cfg, allowPdfDownload: e.target.checked })
                    }
                  />
                  <span>
                    Permitir descarga de PDF a compradores{" "}
                    <span className="text-xs text-ink-muted">
                      (desmarcado = lectura protegida solo en la web)
                    </span>
                  </span>
                </label>
              </div>
            </div>

            <div className="rounded-2xl bg-sand/60 border border-warm-border p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink">
                Métodos de pago visibles para el público (los desmarcados se ocultan en toda la web y en el checkout):
              </p>
              <div className="flex flex-wrap gap-5 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.enablePagoMovil}
                    onChange={(e) =>
                      setCfg({ ...cfg, enablePagoMovil: e.target.checked })
                    }
                  />
                  <span>🇻🇪 Pago Móvil</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.enableTransferencia}
                    onChange={(e) =>
                      setCfg({ ...cfg, enableTransferencia: e.target.checked })
                    }
                  />
                  <span>🏦 Transferencia Bancaria</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.enableBinance}
                    onChange={(e) =>
                      setCfg({ ...cfg, enableBinance: e.target.checked })
                    }
                  />
                  <span>🟡 Binance</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.enablePaypal}
                    onChange={(e) =>
                      setCfg({ ...cfg, enablePaypal: e.target.checked })
                    }
                  />
                  <span>💳 PayPal (requiere claves en .env)</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="cfg-title" className="text-xs font-semibold">
                  Título del Libro
                </label>
                <input
                  id="cfg-title"
                  type="text"
                  value={cfg.bookTitle}
                  onChange={(e) =>
                    setCfg({ ...cfg, bookTitle: e.target.value })
                  }
                  className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="cfg-price" className="text-xs font-semibold">
                    Precio USD
                  </label>
                  <input
                    id="cfg-price"
                    type="number"
                    step="0.01"
                    value={cfg.bookPriceUsd}
                    onChange={(e) =>
                      setCfg({ ...cfg, bookPriceUsd: Number(e.target.value) })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="cfg-reg" className="text-xs font-semibold">
                    Tachado USD
                  </label>
                  <input
                    id="cfg-reg"
                    type="number"
                    step="0.01"
                    value={cfg.bookRegularPriceUsd}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        bookRegularPriceUsd: Number(e.target.value),
                      })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="cfg-pages" className="text-xs font-semibold">
                    Páginas
                  </label>
                  <input
                    id="cfg-pages"
                    type="number"
                    value={cfg.bookPagesCount}
                    onChange={(e) =>
                      setCfg({ ...cfg, bookPagesCount: Number(e.target.value) })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="cfg-sub" className="text-xs font-semibold">
                Subtítulo del Libro
              </label>
              <input
                id="cfg-sub"
                type="text"
                value={cfg.bookSubtitle}
                onChange={(e) =>
                  setCfg({ ...cfg, bookSubtitle: e.target.value })
                }
                className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5"
              />
            </div>

            {/* Tasa BCV + Pago Móvil */}
            <div className="pt-4 border-t border-warm-border space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-serif text-lg font-bold">
                  Pagos en Venezuela (Pago Móvil &amp; Transferencia)
                </h3>
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.autoFetchBcv}
                    onChange={(e) =>
                      setCfg({ ...cfg, autoFetchBcv: e.target.checked })
                    }
                  />
                  <span>Consultar tasa oficial BCV automáticamente</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="cfg-bcv" className="text-xs font-semibold">
                    Tasa BCV respaldo (Bs/USD)
                  </label>
                  <input
                    id="cfg-bcv"
                    type="number"
                    step="0.01"
                    value={cfg.bcvRateVes}
                    onChange={(e) =>
                      setCfg({ ...cfg, bcvRateVes: Number(e.target.value) })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="cfg-pm-bank" className="text-xs font-semibold">
                    Banco Pago Móvil
                  </label>
                  <input
                    id="cfg-pm-bank"
                    type="text"
                    value={cfg.pagoMovilBank}
                    onChange={(e) =>
                      setCfg({ ...cfg, pagoMovilBank: e.target.value })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="cfg-pm-tel" className="text-xs font-semibold">
                    Teléfono Pago Móvil
                  </label>
                  <input
                    id="cfg-pm-tel"
                    type="text"
                    value={cfg.pagoMovilPhone}
                    onChange={(e) =>
                      setCfg({ ...cfg, pagoMovilPhone: e.target.value })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="cfg-pm-ci" className="text-xs font-semibold">
                    Cédula / RIF
                  </label>
                  <input
                    id="cfg-pm-ci"
                    type="text"
                    value={cfg.pagoMovilCedula}
                    onChange={(e) =>
                      setCfg({ ...cfg, pagoMovilCedula: e.target.value })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-terracotta">
                  Datos de Transferencia Bancaria (campos individuales con botón copiar)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="cfg-tr-bank" className="text-xs font-semibold">
                      Banco y Tipo de Cuenta
                    </label>
                    <input
                      id="cfg-tr-bank"
                      type="text"
                      placeholder="0102 · Banco de Venezuela (Corriente)"
                      value={cfg.transferBank}
                      onChange={(e) =>
                        setCfg({ ...cfg, transferBank: e.target.value })
                      }
                      className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="cfg-tr-acc" className="text-xs font-semibold">
                      Número de Cuenta (20 dígitos)
                    </label>
                    <input
                      id="cfg-tr-acc"
                      type="text"
                      placeholder="0102..."
                      value={cfg.transferAccountNumber}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          transferAccountNumber: e.target.value,
                        })
                      }
                      className="rounded-xl border border-warm-border bg-paper px-3 py-2.5 font-mono text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="cfg-tr-holder" className="text-xs font-semibold">
                      Titular de la Cuenta
                    </label>
                    <input
                      id="cfg-tr-holder"
                      type="text"
                      placeholder="Nombre y Apellido"
                      value={cfg.transferHolder}
                      onChange={(e) =>
                        setCfg({ ...cfg, transferHolder: e.target.value })
                      }
                      className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="cfg-tr-ci" className="text-xs font-semibold">
                      Cédula / RIF Titular
                    </label>
                    <input
                      id="cfg-tr-ci"
                      type="text"
                      placeholder="V-00000000"
                      value={cfg.transferCedula}
                      onChange={(e) =>
                        setCfg({ ...cfg, transferCedula: e.target.value })
                      }
                      className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Binance & Redes */}
            <div className="pt-4 border-t border-warm-border grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="cfg-bin-id" className="text-xs font-semibold">
                  Binance Pay ID / Correo Binance
                </label>
                <input
                  id="cfg-bin-id"
                  type="text"
                  value={cfg.binancePayId}
                  onChange={(e) =>
                    setCfg({ ...cfg, binancePayId: e.target.value })
                  }
                  className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="cfg-bin-addr" className="text-xs font-semibold">
                  Dirección USDT / Nota Binance
                </label>
                <input
                  id="cfg-bin-addr"
                  type="text"
                  value={cfg.binanceUsdtAddress}
                  onChange={(e) =>
                    setCfg({ ...cfg, binanceUsdtAddress: e.target.value })
                  }
                  className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="cfg-tt" className="text-xs font-semibold">
                  URL TikTok
                </label>
                <input
                  id="cfg-tt"
                  type="url"
                  value={cfg.tiktokUrl}
                  onChange={(e) =>
                    setCfg({ ...cfg, tiktokUrl: e.target.value })
                  }
                  className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="cfg-yt" className="text-xs font-semibold">
                  URL YouTube
                </label>
                <input
                  id="cfg-yt"
                  type="url"
                  value={cfg.youtubeUrl}
                  onChange={(e) =>
                    setCfg({ ...cfg, youtubeUrl: e.target.value })
                  }
                  className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="cfg-ig" className="text-xs font-semibold">
                  URL Instagram
                </label>
                <input
                  id="cfg-ig"
                  type="url"
                  value={cfg.instagramUrl}
                  onChange={(e) =>
                    setCfg({ ...cfg, instagramUrl: e.target.value })
                  }
                  className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="cfg-subs" className="text-xs font-semibold">
                    Etiqueta Comunidad
                  </label>
                  <input
                    id="cfg-subs"
                    type="text"
                    value={cfg.subscribersLabel}
                    onChange={(e) =>
                      setCfg({ ...cfg, subscribersLabel: e.target.value })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="cfg-sp-mail" className="text-xs font-semibold">
                    Correo Sponsors
                  </label>
                  <input
                    id="cfg-sp-mail"
                    type="email"
                    value={cfg.sponsorsEmail}
                    onChange={(e) =>
                      setCfg({ ...cfg, sponsorsEmail: e.target.value })
                    }
                    className="rounded-xl border border-warm-border bg-paper px-3 py-2.5"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={busyId === "cfg-save"}
                className="min-h-12 inline-flex items-center gap-2 rounded-full bg-terracotta text-white font-semibold px-7 py-3 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Guardar Configuración</span>
              </button>
              {configSaved && (
                <span className="text-sm font-semibold text-olive">
                  ✓ Cambios guardados en vivo
                </span>
              )}
            </div>
          </form>
        )}

        {/* TAB: DONACIONES Y MENSAJES DE APOYO */}
        {tab === "donations" && (
          <div className="space-y-4">
            {donations.length === 0 ? (
              <div className="rounded-3xl bg-card border border-warm-border p-10 text-center text-ink-secondary">
                Aquí aparecerán todos los avisos y mensajes de cariño que te
                envíen desde el botón de <strong>Donaciones / Apoyar</strong>{" "}
                (además de llegarte al instante a tu bot de Telegram).
              </div>
            ) : (
              donations.map((d) => (
                <div
                  key={d.id}
                  className="rounded-3xl bg-card border border-warm-border p-6 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-lg font-bold text-ink">
                      💛 {d.senderName}
                    </h3>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold bg-sand px-3 py-1 rounded-full">
                        {d.paymentMethod}
                      </span>
                      {d.amountLabel && (
                        <span className="font-mono font-bold bg-olive-soft text-olive px-3 py-1 rounded-full">
                          {d.amountLabel}
                        </span>
                      )}
                      <span className="text-ink-muted">
                        {new Date(d.createdAt).toLocaleString("es-VE")}
                      </span>
                    </div>
                  </div>
                  {d.message && (
                    <p className="text-sm text-ink-secondary italic whitespace-pre-line">
                      &ldquo;{d.message}&rdquo;
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: SUSCRIPTORES Y ENVIADOR DE BOLETINES HTML */}
        {tab === "newsletter" && (
          <div className="space-y-8">
            {/* Compositor + Vista Previa en Vivo */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (
                    mailAudience !== "test" &&
                    !confirm(
                      "¿Confirmas enviar este correo ahora mismo a la audiencia seleccionada?"
                    )
                  ) {
                    return;
                  }
                  setBusyId("send-newsletter");
                  setMailResultNotice(null);
                  try {
                    const res = await fetch("/api/admin/newsletter", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        audience: mailAudience,
                        testEmail: testEmailTo,
                        subject: mailSubject,
                        html: effectiveEmailHtml,
                      }),
                    });
                    const data = (await res.json()) as {
                      ok?: boolean;
                      sentCount?: number;
                      broadcast?: EmailBroadcastRecord;
                      error?: string;
                    };
                    if (!res.ok) {
                      setMailResultNotice(`❌ ${data.error || "Error al enviar"}`);
                    } else {
                      setMailResultNotice(
                        mailAudience === "test"
                          ? `✅ ¡Correo de prueba enviado únicamente a ${testEmailTo} vía Resend! (Para enviarlo a todos los anotados, elige "Suscritos al feed" arriba).`
                          : `✅ ¡Boletín enviado con éxito a ${data.sentCount} destinatario(s) vía Resend!`
                      );
                      if (data.broadcast) {
                        setBroadcasts((prev) => [data.broadcast!, ...prev]);
                      }
                    }
                  } finally {
                    setBusyId(null);
                  }
                }}
                className="lg:col-span-7 rounded-3xl bg-card border border-warm-border p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-ink">
                      Redactar Correo / Boletín
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Se envía desde tu dominio <code>@mirutafit.com</code> vía
                      Resend (cada lector recibe su correo individual).
                    </p>
                  </div>

                  <div className="inline-flex rounded-full border border-warm-border bg-paper p-1 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setEditorMode("visual")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 cursor-pointer transition ${
                        editorMode === "visual"
                          ? "bg-ink text-paper"
                          : "text-ink-secondary"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Plantilla Bonita
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editorMode === "visual") {
                          setCustomHtml(effectiveEmailHtml);
                        }
                        setEditorMode("html");
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 cursor-pointer transition ${
                        editorMode === "html"
                          ? "bg-ink text-paper"
                          : "text-ink-secondary"
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" /> HTML Libre
                    </button>
                  </div>
                </div>

                {/* Destinatarios */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="nl-audience"
                      className="text-xs font-semibold"
                    >
                      ¿A quién deseas enviarlo?
                    </label>
                    <select
                      id="nl-audience"
                      value={mailAudience}
                      onChange={(e) =>
                        setMailAudience(
                          e.target.value as
                            | "test"
                            | "subscribers"
                            | "buyers"
                            | "all"
                        )
                      }
                      className="rounded-xl border border-warm-border bg-paper px-3 py-2 text-sm"
                    >
                      <option value="test">
                        🧪 Enviar prueba a un solo correo
                      </option>
                      <option value="subscribers">
                        📬 Suscritos al feed de noticias ({subscribers.length})
                      </option>
                      <option value="buyers">
                        📖 Compradores del libro ({buyerEmailsCount})
                      </option>
                      <option value="all">
                        🌎 Todos (Suscritos + Compradores sin duplicar)
                      </option>
                    </select>
                  </div>

                  {mailAudience === "test" && (
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="nl-test-to"
                        className="text-xs font-semibold"
                      >
                        Correo para recibir la prueba
                      </label>
                      <input
                        id="nl-test-to"
                        type="email"
                        required
                        value={testEmailTo}
                        onChange={(e) => setTestEmailTo(e.target.value)}
                        placeholder="tucorreo@gmail.com"
                        className="rounded-xl border border-warm-border bg-paper px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="nl-subject" className="text-xs font-semibold">
                    Asunto del correo (Subject)
                  </label>
                  <input
                    id="nl-subject"
                    type="text"
                    required
                    value={mailSubject}
                    onChange={(e) => setMailSubject(e.target.value)}
                    className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-sm font-medium"
                  />
                </div>

                {editorMode === "visual" ? (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="nl-eyebrow"
                          className="text-xs font-semibold"
                        >
                          Etiqueta superior pequeña
                        </label>
                        <input
                          id="nl-eyebrow"
                          type="text"
                          value={mailEyebrow}
                          onChange={(e) => setMailEyebrow(e.target.value)}
                          className="rounded-xl border border-warm-border bg-paper px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="nl-heading"
                          className="text-xs font-semibold"
                        >
                          Título principal dentro del correo
                        </label>
                        <input
                          id="nl-heading"
                          type="text"
                          required
                          value={mailHeading}
                          onChange={(e) => setMailHeading(e.target.value)}
                          className="rounded-xl border border-warm-border bg-paper px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="nl-body"
                        className="text-xs font-semibold"
                      >
                        Mensaje (separa párrafos con Enter · usa{" "}
                        <code>**texto**</code> para negritas)
                      </label>
                      <textarea
                        id="nl-body"
                        rows={7}
                        required
                        value={mailBodyText}
                        onChange={(e) => setMailBodyText(e.target.value)}
                        className="rounded-2xl border border-warm-border bg-paper p-3.5 text-sm leading-relaxed"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="nl-cta-lbl"
                          className="text-xs font-semibold"
                        >
                          Texto del botón (opcional)
                        </label>
                        <input
                          id="nl-cta-lbl"
                          type="text"
                          value={mailCtaLabel}
                          onChange={(e) => setMailCtaLabel(e.target.value)}
                          placeholder="Déjalo vacío si no quieres botón"
                          className="rounded-xl border border-warm-border bg-paper px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="nl-cta-url"
                          className="text-xs font-semibold"
                        >
                          Enlace del botón
                        </label>
                        <input
                          id="nl-cta-url"
                          type="url"
                          value={mailCtaUrl}
                          onChange={(e) => setMailCtaUrl(e.target.value)}
                          className="rounded-xl border border-warm-border bg-paper px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="nl-raw-html"
                      className="text-xs font-semibold"
                    >
                      Código HTML completo del correo (puedes pegar cualquier
                      diseño HTML libre)
                    </label>
                    <textarea
                      id="nl-raw-html"
                      rows={14}
                      required
                      value={customHtml}
                      onChange={(e) => setCustomHtml(e.target.value)}
                      className="rounded-2xl border border-warm-border bg-paper p-3.5 font-mono text-xs leading-relaxed"
                    />
                  </div>
                )}

                {mailResultNotice && (
                  <p className="text-sm font-semibold text-ink bg-sand/70 px-4 py-2.5 rounded-2xl">
                    {mailResultNotice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busyId === "send-newsletter"}
                  className="min-h-12 inline-flex items-center gap-2 rounded-full bg-terracotta text-white font-semibold px-7 py-3 cursor-pointer hover:bg-terracotta-dark transition disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {busyId === "send-newsletter"
                      ? "Enviando vía Resend..."
                      : mailAudience === "test"
                      ? `Enviar prueba solo a ${testEmailTo || "este correo"}`
                      : mailAudience === "subscribers"
                      ? `Enviar boletín a ${subscribers.length} suscrito(s) del feed`
                      : mailAudience === "buyers"
                      ? `Enviar boletín a ${buyerEmailsCount} comprador(es)`
                      : "Enviar boletín a toda la audiencia"}
                  </span>
                </button>
              </form>

              {/* Vista previa en vivo */}
              <div className="lg:col-span-5 rounded-3xl bg-card border border-warm-border p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-olive">
                    Vista Previa del Correo en Vivo
                  </span>
                  <span className="text-xs text-ink-muted truncate max-w-[14rem]">
                    {mailSubject}
                  </span>
                </div>
                <iframe
                  title="Vista previa del correo HTML"
                  sandbox=""
                  srcDoc={effectiveEmailHtml}
                  className="w-full h-[30rem] rounded-2xl border border-warm-border bg-[#F2EBE0]"
                />
              </div>
            </div>

            {/* Lista de Correos Suscritos al Feed + Historial */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 rounded-3xl bg-card border border-warm-border p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-ink">
                      Leads capturados: Lista VIP + Calculadora ({subscribers.length})
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Contactos registrados en PostgreSQL desde la Lista VIP
                      Fundadora y la Calculadora de Calorías/IMC.
                    </p>
                  </div>

                  {subscribers.length > 0 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(
                            subscribers.map((s) => s.email).join(", ")
                          );
                          setCopiedAllSubs(true);
                          setTimeout(() => setCopiedAllSubs(false), 1800);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        {copiedAllSubs ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-olive" /> ¡Copiados!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copiar correos
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const header =
                            "email,whatsapp_o_telegram,origen,resumen_calculadora,fecha\n";
                          const rows = subscribers
                            .map((s) =>
                              [
                                s.email,
                                s.contact || "",
                                s.source || "lista_vip",
                                (s.calcSummary || "").replace(/,/g, " "),
                                s.createdAt,
                              ]
                                .map((v) => `"${String(v).replace(/"/g, '""')}"`)
                                .join(",")
                            )
                            .join("\n");
                          const blob = new Blob([header + rows], {
                            type: "text/csv;charset=utf-8;",
                          });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `leads-mirutafit-${new Date()
                            .toISOString()
                            .slice(0, 10)}.csv`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-warm-border bg-paper px-3.5 py-1.5 text-xs font-semibold cursor-pointer hover:bg-sand/60"
                      >
                        Exportar CSV
                      </button>
                    </div>
                  )}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newSubEmail.trim()) return;
                    const res = await fetch("/api/admin/subscribers", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email: newSubEmail }),
                    });
                    if (res.ok) {
                      const clean = newSubEmail.trim().toLowerCase();
                      if (!subscribers.some((s) => s.email === clean)) {
                        setSubscribers((prev) => [
                          {
                            id: `temp-${Date.now()}`,
                            email: clean,
                            name: null,
                            contact: null,
                            source: "admin",
                            calcSummary: null,
                            createdAt: new Date().toISOString(),
                          },
                          ...prev,
                        ]);
                      }
                      setNewSubEmail("");
                      router.refresh();
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="email"
                    required
                    placeholder="Agregar un correo manualmente..."
                    value={newSubEmail}
                    onChange={(e) => setNewSubEmail(e.target.value)}
                    className="flex-1 rounded-xl border border-warm-border bg-paper px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-ink text-paper px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    + Agregar
                  </button>
                </form>

                {subscribers.length === 0 ? (
                  <p className="text-sm text-ink-secondary py-4">
                    Aún no hay correos anotados en el feed.
                  </p>
                ) : (
                  <ul className="divide-y divide-warm-border max-h-96 overflow-y-auto">
                    {subscribers.map((s) => (
                      <li
                        key={s.id}
                        className="py-3 flex items-start justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-ink truncate">
                              {s.email}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                s.source === "calculadora"
                                  ? "bg-olive-soft text-olive"
                                  : "bg-sand text-ink-secondary"
                              }`}
                            >
                              {s.source === "calculadora"
                                ? "Calculadora"
                                : s.source === "admin"
                                ? "Manual"
                                : "Lista VIP"}
                            </span>
                            {s.contact && (
                              <span className="text-xs font-medium text-terracotta bg-terracotta/10 px-2 py-0.5 rounded-full">
                                📲 {s.contact}
                              </span>
                            )}
                          </div>
                          {s.calcSummary && (
                            <p className="text-xs text-ink-secondary">
                              {s.calcSummary}
                            </p>
                          )}
                          <span className="text-[11px] text-ink-muted block">
                            {new Date(s.createdAt).toLocaleString("es-VE")}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(
                              `/api/admin/subscribers?id=${encodeURIComponent(
                                s.id
                              )}`,
                              { method: "DELETE" }
                            );
                            setSubscribers((prev) =>
                              prev.filter((item) => item.id !== s.id)
                            );
                          }}
                          aria-label={`Eliminar ${s.email}`}
                          className="p-1.5 text-ink-muted hover:text-red-700 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="lg:col-span-5 rounded-3xl bg-card border border-warm-border p-6 space-y-3">
                <h3 className="font-serif text-lg font-bold text-ink">
                  Últimos boletines enviados
                </h3>
                {broadcasts.length === 0 ? (
                  <p className="text-sm text-ink-secondary">
                    Todavía no has enviado boletines manuales.
                  </p>
                ) : (
                  <ul className="divide-y divide-warm-border text-sm">
                    {broadcasts.map((b) => (
                      <li key={b.id} className="py-2.5 space-y-0.5">
                        <p className="font-semibold text-ink">{b.subject}</p>
                        <p className="text-xs text-ink-muted">
                          {b.audience} · {b.recipientCount} enviado(s) ·{" "}
                          {new Date(b.createdAt).toLocaleString("es-VE")}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SPONSORS */}
        {tab === "sponsors" && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="rounded-3xl bg-card border border-warm-border p-10 text-center text-ink-secondary">
                Todavía no han llegado propuestas desde el formulario de Media
                Kit &amp; Sponsors.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-3xl bg-card border border-warm-border p-6 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-lg font-bold">
                      {inq.brandName} ·{" "}
                      <span className="font-sans text-sm font-normal text-ink-secondary">
                        {inq.contactName}
                      </span>
                    </h3>
                    <span className="text-xs font-semibold bg-sand px-3 py-1 rounded-full">
                      {inq.budgetRange || "Colaboración"}
                    </span>
                  </div>
                  <p className="text-sm text-ink-secondary whitespace-pre-line">
                    {inq.message}
                  </p>
                  <p className="text-xs pt-1">
                    Responder a:{" "}
                    <a
                      href={`mailto:${inq.email}`}
                      className="font-semibold text-terracotta underline"
                    >
                      {inq.email}
                    </a>
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
