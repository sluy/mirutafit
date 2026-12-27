"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Download,
  List,
  Lock,
  LogIn,
  LogOut,
  Moon,
  Sun,
  Sunset,
} from "lucide-react";
import { BookChapterData, SiteConfigData } from "@/lib/default-data";
import { UserRecord } from "@/lib/store";
import { MarkdownBookContent } from "./MarkdownBookContent";
import { LoginModal } from "./LoginModal";
import { CheckoutModal } from "./CheckoutModal";

type ReaderTheme = "paper" | "sepia" | "night";
type FontScale = "base" | "lg" | "xl";

const THEME_STYLES: Record<
  ReaderTheme,
  { bg: string; surface: string; text: string; muted: string; border: string }
> = {
  paper: {
    bg: "bg-[#FAF6F0]",
    surface: "bg-[#FFFDF9]",
    text: "text-[#1E1B18]",
    muted: "text-[#6D6358]",
    border: "border-[#E4DACB]",
  },
  sepia: {
    bg: "bg-[#F3E7D3]",
    surface: "bg-[#F8EFE0]",
    text: "text-[#2B2118]",
    muted: "text-[#6E5B49]",
    border: "border-[#DECBB0]",
  },
  night: {
    bg: "bg-[#171513]",
    surface: "bg-[#221F1C]",
    text: "text-[#EAE2D7]",
    muted: "text-[#A3988B]",
    border: "border-[#332E29]",
  },
};

const FONT_SCALE_CLASS: Record<FontScale, string> = {
  base: "text-[1.0625rem]",
  lg: "text-[1.1875rem]",
  xl: "text-[1.3125rem]",
};

function subscribeReaderPrefs(callback: () => void) {
  window.addEventListener("mrf-reader-prefs", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("mrf-reader-prefs", callback);
    window.removeEventListener("storage", callback);
  };
}

function maskRuleTitleIfLocked(title: string, unlocked: boolean): string {
  if (unlocked) return title;
  const m = title.match(/^(Regla\s+\d+\s+de\s+8):/i);
  return m ? `${m[1]} · [Reservada en el libro completo]` : title;
}

export function BookReaderClient({
  chapter,
  allChapters,
  config,
  effectiveBcvRate,
  currentUser,
  hasFullAccess,
  isLocked,
  googleEnabled,
  paypalClientId,
}: {
  chapter: BookChapterData;
  allChapters: BookChapterData[];
  config: SiteConfigData;
  effectiveBcvRate: number;
  currentUser: UserRecord | null;
  hasFullAccess: boolean;
  isLocked: boolean;
  googleEnabled: boolean;
  paypalClientId?: string;
}) {
  const router = useRouter();
  const theme = useSyncExternalStore<ReaderTheme>(
    subscribeReaderPrefs,
    () => {
      const saved = localStorage.getItem("mrf_reader_theme") as ReaderTheme | null;
      return saved && THEME_STYLES[saved] ? saved : "paper";
    },
    () => "paper"
  );
  const fontScale = useSyncExternalStore<FontScale>(
    subscribeReaderPrefs,
    () => {
      const saved = localStorage.getItem("mrf_reader_scale") as FontScale | null;
      return saved && FONT_SCALE_CLASS[saved] ? saved : "base";
    },
    () => "base"
  );
  const [tocOpen, setTocOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [loginOpen, setLoginOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    if (isLocked) return;
    let saveTimer: ReturnType<typeof setTimeout> | null = null;

    function handleScroll() {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      const pct =
        scrollable <= 0 ? 100 : Math.min(100, Math.round((window.scrollY / scrollable) * 100));
      setScrollPct(pct);

      if (currentUser) {
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          fetch("/api/reading-progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chapterSlug: chapter.slug,
              progressPercent: pct,
            }),
          }).catch(() => {});
        }, 1200);
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (saveTimer) clearTimeout(saveTimer);
    };
  }, [chapter.slug, currentUser, isLocked]);

  function changeTheme(next: ReaderTheme) {
    localStorage.setItem("mrf_reader_theme", next);
    window.dispatchEvent(new Event("mrf-reader-prefs"));
  }

  function changeScale(next: FontScale) {
    localStorage.setItem("mrf_reader_scale", next);
    window.dispatchEvent(new Event("mrf-reader-prefs"));
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const currentIndex = allChapters.findIndex((c) => c.slug === chapter.slug);
  const prevChapter = currentIndex > 0 ? allChapters[currentIndex - 1] : null;
  const nextChapter =
    currentIndex >= 0 && currentIndex < allChapters.length - 1
      ? allChapters[currentIndex + 1]
      : null;

  const canDownloadPdf = Boolean(
    hasFullAccess && (config.allowPdfDownload || currentUser?.role === "ADMIN")
  );
  const enabledPaymentSummary = [
    (config.enablePagoMovil || config.enableTransferencia) &&
      "Venezuela (Pago Móvil / Transferencia)",
    config.enableBinance && "Binance",
    config.enablePaypal && Boolean(paypalClientId) && "PayPal",
  ]
    .filter(Boolean)
    .join(", ");

  const palette = THEME_STYLES[theme];

  return (
    <div className={`min-h-dvh flex flex-col transition-colors ${palette.bg} ${palette.text}`}>
      {/* Barra de progreso de lectura superior */}
      <div className="fixed top-0 inset-x-0 z-50 h-1 bg-black/10">
        <div
          className="h-full bg-[#B84F2E] transition-all duration-150"
          style={{ width: `${isLocked ? 15 : scrollPct}%` }}
        />
      </div>

      {/* Header del lector */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b ${palette.border} ${palette.surface}/90`}
      >
        <div className="max-w-4xl mx-auto px-4 h-15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold ${palette.muted} hover:opacity-100 transition`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Inicio</span>
            </Link>

            <span className={`opacity-30`}>|</span>

            <button
              type="button"
              onClick={() => setTocOpen(!tocOpen)}
              aria-expanded={tocOpen}
              className="inline-flex items-center gap-1.5 rounded-full border border-current/15 px-3 py-1.5 text-xs font-semibold cursor-pointer hover:bg-black/5 transition"
            >
              <List className="w-3.5 h-3.5 text-[#B84F2E]" />
              <span>
                Índice ({currentIndex + 1}/{allChapters.length})
              </span>
            </button>
          </div>

          {/* Controles de tema y letra */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              role="group"
              aria-label="Tema de lectura"
              className="inline-flex items-center rounded-full border border-current/15 p-0.5"
            >
              <button
                type="button"
                onClick={() => changeTheme("paper")}
                aria-label="Modo papel claro"
                className={`p-1.5 rounded-full cursor-pointer ${
                  theme === "paper" ? "bg-[#B84F2E] text-white" : ""
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => changeTheme("sepia")}
                aria-label="Modo sepia cálido"
                className={`p-1.5 rounded-full cursor-pointer ${
                  theme === "sepia" ? "bg-[#B84F2E] text-white" : ""
                }`}
              >
                <Sunset className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => changeTheme("night")}
                aria-label="Modo nocturno"
                className={`p-1.5 rounded-full cursor-pointer ${
                  theme === "night" ? "bg-[#B84F2E] text-white" : ""
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div
              role="group"
              aria-label="Tamaño de letra"
              className="hidden xs:inline-flex sm:inline-flex items-center rounded-full border border-current/15 px-1 py-0.5 text-xs font-bold"
            >
              {(["base", "lg", "xl"] as const).map((sc, i) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => changeScale(sc)}
                  className={`px-2 py-1 rounded-full cursor-pointer ${
                    fontScale === sc ? "bg-[#B84F2E] text-white" : ""
                  }`}
                >
                  {i === 0 ? "A" : i === 1 ? "A+" : "A++"}
                </button>
              ))}
            </div>

            {canDownloadPdf ? (
              <a
                href="/api/book/pdf"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3E593C] text-white px-3 py-1.5 text-xs font-semibold hover:opacity-95 transition"
                title="Descargar copia en PDF"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">PDF</span>
              </a>
            ) : !hasFullAccess ? (
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-[#B84F2E] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <span>Desbloquear · ${config.bookPriceUsd.toFixed(2)}</span>
              </button>
            ) : null}

            {currentUser ? (
              <button
                type="button"
                onClick={handleLogout}
                title={`Cerrar sesión (${currentUser.email})`}
                aria-label="Cerrar sesión"
                className="p-2 rounded-full hover:bg-black/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4 opacity-75" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex items-center gap-1 rounded-full border border-current/20 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Entrar</span>
              </button>
            )}
          </div>
        </div>

        {/* Panel desplegable de Índice de Capítulos */}
        {tocOpen && (
          <div className={`border-t ${palette.border} ${palette.surface} px-4 py-5`}>
            <div className="max-w-2xl mx-auto space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-widest text-[#B84F2E]">
                  Índice · {config.bookTitle}
                </p>
                {currentUser?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="text-xs font-semibold underline"
                  >
                    Editar capítulos en Admin →
                  </Link>
                )}
              </div>
              <ul className="divide-y divide-current/10 max-h-72 overflow-y-auto">
                {allChapters.map((c) => {
                  const unlocked = c.isFreePreview || hasFullAccess;
                  const active = c.slug === chapter.slug;
                  const displayTitle = maskRuleTitleIfLocked(c.title, unlocked);
                  return (
                    <li key={c.id}>
                      <Link
                        href={`/leer/${c.slug}`}
                        onClick={() => setTocOpen(false)}
                        className={`flex items-center justify-between gap-3 py-3 px-2 rounded-xl transition ${
                          active ? "bg-[#B84F2E]/12 font-bold" : "hover:bg-black/5"
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="text-[11px] uppercase tracking-wider opacity-65 block">
                            {c.partTitle}
                          </span>
                          <span className="font-serif text-sm sm:text-base block truncate">
                            {displayTitle}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs flex items-center gap-1">
                          {c.isFreePreview ? (
                            <span className="rounded-full bg-[#3E593C]/15 text-[#3E593C] px-2.5 py-0.5 font-semibold">
                              Gratis
                            </span>
                          ) : unlocked ? (
                            <Check className="w-4 h-4 text-[#3E593C]" />
                          ) : (
                            <Lock className="w-4 h-4 opacity-50" />
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </header>

      {/* Cuerpo del capítulo */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-5 sm:px-8 pt-10 pb-20">
        <article className="space-y-8">
          <header className="space-y-3 pb-6 border-b border-current/15">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#B84F2E]">
              <span>{chapter.partTitle}</span>
              {chapter.isFreePreview && (
                <span className="rounded-full bg-[#3E593C]/15 text-[#3E593C] px-2.5 py-0.5">
                  Lectura Abierta Gratis
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
              {maskRuleTitleIfLocked(chapter.title, !isLocked)}
            </h1>

            {chapter.subtitle && (
              <p className={`font-book text-lg italic ${palette.muted}`}>
                {chapter.subtitle}
              </p>
            )}

            <p className={`text-xs ${palette.muted}`}>
              Tiempo estimado de lectura: {chapter.readingMinutes} min
            </p>
          </header>

          {isLocked ? (
            <div
              className={`rounded-3xl border ${palette.border} ${palette.surface} p-6 sm:p-9 text-center space-y-5 shadow-sm`}
            >
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#B84F2E]/15 text-[#B84F2E] mx-auto">
                <Lock className="w-6 h-6" />
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                Este capítulo forma parte del libro completo
              </h2>
              <p className={`text-sm sm:text-base max-w-md mx-auto ${palette.muted}`}>
                Desbloquea las {config.bookPagesCount} páginas de{" "}
                <strong>{config.bookTitle}</strong> y Las Ocho Reglas del Camino
                por solo <strong>${config.bookPriceUsd.toFixed(2)} USD</strong>
                {enabledPaymentSummary ? ` (${enabledPaymentSummary})` : ""}.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="w-full sm:w-auto min-h-12 rounded-full bg-[#B84F2E] text-white font-semibold px-7 py-3 cursor-pointer hover:opacity-95 transition"
                >
                  Desbloquear libro · ${config.bookPriceUsd.toFixed(2)} USD
                </button>
                {!currentUser && (
                  <button
                    type="button"
                    onClick={() => setLoginOpen(true)}
                    className="w-full sm:w-auto min-h-12 rounded-full border border-current/20 font-semibold px-6 py-3 cursor-pointer hover:bg-black/5 transition"
                  >
                    Ya lo compré · Entrar
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div
              onCopy={(e) => {
                if (!chapter.isFreePreview && currentUser?.role !== "ADMIN") {
                  e.preventDefault();
                }
              }}
              className={`${FONT_SCALE_CLASS[fontScale]} ${
                !chapter.isFreePreview && currentUser?.role !== "ADMIN"
                  ? "select-none print:hidden"
                  : ""
              }`}
            >
              <MarkdownBookContent content={chapter.content} />
            </div>
          )}

          {/* Llamado cálido al terminar la muestra gratuita (cuando el siguiente ya es de pago) */}
          {!isLocked && !hasFullAccess && (!nextChapter || !nextChapter.isFreePreview) && (
            <div
              className={`mt-12 rounded-3xl border ${palette.border} ${palette.surface} p-6 sm:p-8 space-y-4`}
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B84F2E]">
                <BookOpen className="w-4 h-4" />
                <span>¿Conectaste con esta lectura?</span>
              </div>
              <h3 className="font-serif text-2xl font-bold">
                Sigue leyendo los 26 capítulos y Las Ocho Reglas del Camino
              </h3>
              <p className={`text-sm sm:text-base ${palette.muted}`}>
                Obtén acceso permanente a todo el libro en este lector digital
                desde tu celular o computadora.
                {enabledPaymentSummary
                  ? ` Disponible vía ${enabledPaymentSummary}.`
                  : ""}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="min-h-12 rounded-full bg-[#B84F2E] text-white font-semibold px-6 py-3 cursor-pointer"
                >
                  Comprar libro completo · ${config.bookPriceUsd.toFixed(2)} USD
                </button>
                {!currentUser && (
                  <button
                    type="button"
                    onClick={() => setLoginOpen(true)}
                    className="min-h-12 rounded-full border border-current/20 font-semibold px-5 py-3 cursor-pointer"
                  >
                    Ya compré · Iniciar sesión
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Navegación Anterior / Siguiente */}
          <nav
            aria-label="Navegación del libro"
            className="pt-10 border-t border-current/15 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {prevChapter ? (
              <Link
                href={`/leer/${prevChapter.slug}`}
                className={`rounded-2xl border ${palette.border} ${palette.surface} p-4 hover:border-[#B84F2E] transition`}
              >
                <span className="text-xs opacity-65 flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" /> Anterior
                </span>
                <span className="font-serif font-semibold block mt-1">
                  {maskRuleTitleIfLocked(
                    prevChapter.title,
                    prevChapter.isFreePreview || hasFullAccess
                  )}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {nextChapter && (
              <Link
                href={`/leer/${nextChapter.slug}`}
                className={`rounded-2xl border ${palette.border} ${palette.surface} p-4 text-end hover:border-[#B84F2E] transition`}
              >
                <span className="text-xs opacity-65 inline-flex items-center gap-1 justify-end">
                  {nextChapter.isFreePreview && !hasFullAccess
                    ? "Continuar gratis"
                    : "Siguiente"}{" "}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <span className="font-serif font-semibold block mt-1">
                  {maskRuleTitleIfLocked(
                    nextChapter.title,
                    nextChapter.isFreePreview || hasFullAccess
                  )}{" "}
                  {!nextChapter.isFreePreview && !hasFullAccess ? "🔒" : ""}
                </span>
              </Link>
            )}
          </nav>
        </article>
      </main>

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        googleEnabled={googleEnabled}
        redirectTo={`/leer/${chapter.slug}`}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        config={config}
        effectiveBcvRate={effectiveBcvRate}
        currentUser={currentUser}
        paypalClientId={paypalClientId}
      />
    </div>
  );
}
