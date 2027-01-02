"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Flame,
  LockOpen,
  LogIn,
  LogOut,
  Menu,
  Mountain,
  Shield,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Users,
  Video,
  X,
} from "lucide-react";
import { BookChapterData, SiteConfigData } from "@/lib/default-data";
import { UserRecord } from "@/lib/store";
import { CalorieCalculator } from "./CalorieCalculator";
import { SponsorForm } from "./SponsorForm";
import { LoginModal } from "./LoginModal";
import { CheckoutModal } from "./CheckoutModal";
import {
  InstagramGlyph,
  MiRutaFitCrest,
  StageWaypoint,
  StageWaypointRail,
  TopographicBackdrop,
} from "./TopographicArt";

const BOOK_INTRIGUE_CARDS = [
  {
    tag: "Partes I y II · El Arranque Real",
    title: "Por qué querer cambiar todo el lunes programa tu próximo abandono",
    desc: "La trampa oculta de anunciar tus metas buscando porras y cómo crear un compromiso mínimo que sobreviva incluso cuando no tienes ni veinte minutos libres.",
  },
  {
    tag: "Partes III y IV · La Batalla Interna",
    title: "Cómo cortar las negociaciones mentales de cada mañana",
    desc: "Qué hacer cuando tu propia cabeza te sabotea con excusas lógicas, y el ejercicio escrito de 10 minutos que te quita la venda sobre el precio real de seguir esperando.",
  },
  {
    tag: "Parte V · El Tramo que Nadie Aplaude",
    title: "Cómo seguir cuando la emoción muere y parece que nada avanza",
    desc: "Para esos meses grises sin ganas de nada: cómo no destruir en un mal martes lo que decidiste construir en un momento de claridad.",
  },
  {
    tag: "Parte VI · Exclusivo adentro",
    title: "Las 8 Reglas del Camino (con ejercicios prácticos)",
    desc: "Mis 8 principios personales —cero dieta, 100% mentalidad y diseño de entorno— para los días en que el ánimo falla. Reservados íntegros para lectores del libro.",
  },
];

const FULL_LANDING_STAGES: StageWaypoint[] = [
  { id: "inicio", num: "01", label: "Campamento Base" },
  { id: "historia", num: "02", label: "Mi Historia" },
  { id: "libro", num: "03", label: "El Libro" },
  { id: "comunidad", num: "04", label: "Canales Oficiales" },
  { id: "sponsors", num: "05", label: "Sponsors & Media Kit" },
  { id: "calculadora", num: "06", label: "Tus Calorías e IMC" },
];

export function LandingShell({
  config,
  effectiveBcvRate,
  firstFreeChapter,
  currentUser,
  latestProgress,
  googleEnabled,
  paypalClientId,
}: {
  config: SiteConfigData;
  effectiveBcvRate: number;
  firstFreeChapter: BookChapterData;
  currentUser: UserRecord | null;
  latestProgress: { chapterSlug: string; progressPercent: number } | null;
  googleEnabled: boolean;
  paypalClientId?: string;
}) {
  const router = useRouter();
  const [loginOpen, setLoginOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const igUrl =
    config.instagramUrl?.trim() || "https://www.instagram.com/mirutafit.oficial";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  const paypalActive = Boolean(config.enablePaypal && paypalClientId);
  const enabledPaymentLabels: string[] = [];
  if (config.enablePagoMovil && config.enableTransferencia) {
    enabledPaymentLabels.push("🇻🇪 Venezuela (Pago Móvil / Transferencia)");
  } else if (config.enablePagoMovil) {
    enabledPaymentLabels.push("🇻🇪 Venezuela (Pago Móvil)");
  } else if (config.enableTransferencia) {
    enabledPaymentLabels.push("🇻🇪 Venezuela (Transferencia)");
  }
  if (config.enableBinance) {
    enabledPaymentLabels.push("🟡 Binance");
  }
  if (paypalActive) {
    enabledPaymentLabels.push("💳 PayPal");
  }

  const hasAccess = Boolean(
    currentUser?.hasBookAccess || currentUser?.role === "ADMIN"
  );
  const continueHref = latestProgress
    ? `/leer/${latestProgress.chapterSlug}`
    : `/leer/${firstFreeChapter.slug}`;

  return (
    <div className="min-h-dvh flex flex-col bg-[#0F0E0D] text-[#FAF6F0]">
      {/* Aviso superior para el Admin cuando el Modo Prelanzamiento está activo para el público */}
      {config.maintenanceMode && currentUser?.role === "ADMIN" && (
        <div className="bg-[#1B1815] text-[#FAF6F0] text-xs px-4 py-2 border-b border-white/10">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              ✨ <strong>Modo Prelanzamiento / Lista VIP ACTIVO:</strong> el
              público ve el One-Page sin carrito; tú ves la versión con Libro
              por ser Admin.
            </span>
            <div className="flex items-center gap-4">
              <Link
                href="/?preview_maintenance=1"
                className="underline font-bold text-[#F47C2C]"
              >
                Ver One-Page público actual →
              </Link>
              <Link href="/admin" className="underline font-semibold">
                Panel Admin
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Barra superior para lectores que ya iniciaron sesión */}
      {currentUser && (
        <div className="bg-[#1C2C1B] border-b border-[#385B37] text-[#E6F4E5] text-xs sm:text-sm px-4 py-2">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              Hola,{" "}
              <strong className="text-white">
                {currentUser.name || currentUser.email}
              </strong>{" "}
              ·{" "}
              {hasAccess
                ? "Acceso completo activo a DEJAR DE ESPERAR."
                : "Sesión activa (puedes leer el Cap. 1 gratis o desbloquear el libro completo)."}
            </span>
            <div className="flex items-center gap-3.5">
              {hasAccess && (
                <Link
                  href={continueHref}
                  className="font-semibold text-[#9CE69F] underline underline-offset-4"
                >
                  {latestProgress
                    ? `Continuar leyendo (${latestProgress.progressPercent}%) →`
                    : "Abrir lector completo →"}
                </Link>
              )}
              {currentUser.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="rounded-full bg-white/15 px-3 py-0.5 font-semibold hover:bg-white/25 transition"
                >
                  Panel Admin
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-full bg-black/30 hover:bg-black/45 px-3 py-0.5 font-semibold transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salir</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR STICKY OSCURO TOPOGRÁFICO (XS-SAFE SIN QUEBRAR LÍNEAS) */}
      <header className="sticky top-0 z-40 bg-[#0F0E0D]/92 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 min-h-14 sm:min-h-18 py-2 flex items-center justify-between gap-2.5">
          <a
            href="#inicio"
            onClick={() => setMobileNavOpen(false)}
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 group"
          >
            <span className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-xl bg-gradient-to-br from-[#E0631A] to-[#B8470B] text-white inline-flex items-center justify-center shadow-[0_0_18px_rgba(224,99,26,0.38)]">
              <Mountain className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <span className="whitespace-nowrap font-sans font-black italic text-base sm:text-lg tracking-wider text-white block leading-none">
                MI RUTA <span className="text-[#F47C2C]">FIT</span>
              </span>
              <span className="hidden sm:block whitespace-nowrap text-[10px] uppercase tracking-[0.18em] text-[#B8AEA2] mt-1">
                {config.brandTagline || "Empieza con lo que tienes"}
              </span>
            </div>
          </a>

          <nav
            aria-label="Secciones principales"
            className="scrollspy-nav hidden md:flex items-center gap-1.5 text-sm font-semibold text-[#C9BFB2]"
          >
            <a
              href="#historia"
              className="whitespace-nowrap rounded-full border border-transparent px-3.5 py-1.5 hover:text-white transition"
            >
              Mi Historia
            </a>
            <a
              href="#libro"
              className="whitespace-nowrap rounded-full border border-transparent px-3.5 py-1.5 hover:text-white transition"
            >
              El Libro
            </a>
            <a
              href="#comunidad"
              className="whitespace-nowrap rounded-full border border-transparent px-3.5 py-1.5 hover:text-white transition"
            >
              Redes
            </a>
            <a
              href="#sponsors"
              className="whitespace-nowrap rounded-full border border-transparent px-3.5 py-1.5 hover:text-white transition"
            >
              Sponsors
            </a>
            <a
              href="#calculadora"
              className="whitespace-nowrap rounded-full border border-transparent px-3.5 py-1.5 text-[#F47C2C] hover:text-white transition"
            >
              Tus Calorías
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {currentUser ? (
              <Link
                href={hasAccess ? continueHref : "/leer"}
                className="whitespace-nowrap min-h-9 sm:min-h-10 inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/15 bg-white/8 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/15 transition"
              >
                <BookOpen
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F47C2C] shrink-0"
                  aria-hidden="true"
                />
                <span>{hasAccess ? "Mi Libro" : "Lector"}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="hidden sm:inline-flex whitespace-nowrap min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/15 transition cursor-pointer"
              >
                <LogIn
                  className="w-3.5 h-3.5 text-[#F47C2C] shrink-0"
                  aria-hidden="true"
                />
                <span>Ya compré</span>
              </button>
            )}

            {!hasAccess && (
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="whitespace-nowrap min-h-9 sm:min-h-10 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E0631A] to-[#F47C2C] text-white px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-bold shadow-[0_4px_20px_rgba(224,99,26,0.35)] hover:opacity-95 transition cursor-pointer"
              >
                <span>Libro · ${config.bookPriceUsd.toFixed(2)}</span>
              </button>
            )}

            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-controls="mrf-full-mobile-nav"
              aria-label={
                mobileNavOpen ? "Cerrar menú" : "Abrir menú de secciones"
              }
              onClick={() => setMobileNavOpen((v) => !v)}
              className="md:hidden w-9 h-9 shrink-0 rounded-xl border border-white/14 bg-white/6 text-white inline-flex items-center justify-center cursor-pointer"
            >
              {mobileNavOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            id="mrf-full-mobile-nav"
            aria-label="Menú móvil"
            className="md:hidden border-t border-white/10 bg-[#141210]/98 px-4 py-3 space-y-1"
          >
            {FULL_LANDING_STAGES.map((st) => (
              <a
                key={st.id}
                href={`#${st.id}`}
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#E8DFD3] hover:bg-white/8"
              >
                <span>{st.label}</span>
                <span className="text-xs font-mono text-[#F47C2C]">
                  {st.num}
                </span>
              </a>
            ))}
            {!currentUser && (
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setLoginOpen(true);
                }}
                className="w-full text-start flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#FFA063] hover:bg-white/8 cursor-pointer"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>Ya compré el libro (Entrar)</span>
              </button>
            )}
          </nav>
        )}
      </header>

      {/* RIEL FLOTANTE DE ETAPAS (01 — 06) */}
      <StageWaypointRail stages={FULL_LANDING_STAGES} />

      <main className="flex-1">
        {/* =========================================================
            ETAPA 01 (FULL HEIGHT) · HERO OSCURO TOPOGRÁFICO + PORTADA 3D
            ========================================================= */}
        <section
          id="inicio"
          tabIndex={-1}
          className="relative min-h-[calc(100dvh-4rem)] flex flex-col justify-between overflow-clip bg-[#0F0E0D] bg-tech-grid-dark px-4 sm:px-6 py-10 sm:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -end-24 w-[34rem] h-[34rem] rounded-full bg-[radial-gradient(circle,rgba(224,99,26,0.30)_0%,rgba(224,99,26,0.07)_45%,transparent_72%)] blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -start-24 w-[30rem] h-[30rem] rounded-full bg-[radial-gradient(circle,rgba(224,99,26,0.20)_0%,transparent_70%)] blur-2xl"
          />
          <TopographicBackdrop tone="dark" />

          <div className="relative z-10 max-w-6xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-col items-start gap-2.5">
                <MiRutaFitCrest className="w-44 sm:w-60 h-auto -ms-1" />
                <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-[#E0631A]/15 border border-[#F47C2C]/40 px-3 sm:px-3.5 py-1 text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.1em] sm:tracking-[0.14em] text-[#FFA063]">
                  <span>+40 kg menos</span>
                  <span aria-hidden="true">·</span>
                  <span>Mentalidad &amp; Hábitos</span>
                </span>
              </div>

              <h1 className="heading-hero font-bold text-white">
                No necesitas tener la vida resuelta para empezar. Necesitas{" "}
                <span className="text-[#F47C2C] italic font-semibold">
                  empezar
                </span>{" "}
                para recuperar tu vida.
              </h1>

              <div className="prose-editorial space-y-3 text-base sm:text-lg text-[#CFC6BA]">
                <p>
                  En mi punto más difícil llegué a quedarme sin aire a los cien
                  pasos y a perder la movilidad para caminar con normalidad.
                  Viví atrapado en un vaivén agotador: perdía peso, lo volvía a
                  ganar y todo iba a peor. Hasta que aprendí la verdad que casi
                  nadie te enseña:{" "}
                  <strong className="text-white">
                    esperar condiciones perfectas —o querer cambiar a los
                    golpes— siempre te devuelve al punto cero
                  </strong>
                  . Hoy llevo <strong className="text-white">más de 40 kg menos</strong>{" "}
                  ordenando mi mente y mis hábitos, y en este libro plasmé el
                  mapa completo.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3.5 pt-2">
                {hasAccess ? (
                  <Link
                    href={continueHref}
                    className="min-h-13 inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#E0631A] to-[#F47C2C] text-white font-bold px-7 py-3.5 text-base shadow-[0_10px_32px_rgba(224,99,26,0.36)] transition"
                  >
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                    <span>Continuar leyendo mi libro</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="min-h-13 inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#E0631A] to-[#F47C2C] hover:from-[#C95412] hover:to-[#E0631A] text-white font-bold px-7 py-3.5 text-base shadow-[0_10px_32px_rgba(224,99,26,0.36)] transition cursor-pointer"
                  >
                    <span>
                      Obtener el libro · ${config.bookPriceUsd.toFixed(2)} USD
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}

                <Link
                  href={`/leer/${firstFreeChapter.slug}`}
                  className="min-h-13 inline-flex items-center justify-center gap-2 rounded-full bg-white/7 border border-white/16 text-white font-semibold px-6 py-3.5 text-base hover:bg-white/12 transition"
                >
                  <LockOpen
                    className="w-4 h-4 text-[#8CE090]"
                    aria-hidden="true"
                  />
                  <span>Leer Prólogo + Cap. 1 Gratis</span>
                </Link>
              </div>

              {enabledPaymentLabels.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs sm:text-sm text-[#A59B8F]">
                  {enabledPaymentLabels.map((label, idx) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-3"
                    >
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>{label}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* MOCKUP EDITORIAL 3D DEL LIBRO EN CARBÓN & COBRE */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm">
                <div
                  aria-hidden="true"
                  className="absolute -inset-4 rounded-[2.2rem] bg-gradient-to-br from-[#E0631A]/35 via-[#F47C2C]/10 to-transparent blur-2xl"
                />
                <div className="relative rounded-[1.8rem] bg-[#181513] text-[#FAF6F0] p-7 sm:p-8 shadow-2xl border border-[#F47C2C]/35 overflow-clip">
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-3.5 bg-gradient-to-r from-black/65 via-white/10 to-transparent"
                  />

                  <div className="ps-2 space-y-6">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#C8BEB2]">
                      <span>MiRutaFit · Edición Digital</span>
                      <span>{config.bookPagesCount} págs.</span>
                    </div>

                    <div className="space-y-3 py-5 border-y border-white/12">
                      <MiRutaFitCrest className="w-40 h-auto -ms-1" />
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F47C2C]">
                        Mentalidad · Proceso Real · 8 Reglas
                      </p>
                      <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-[1.05] tracking-tight text-white">
                        {config.bookTitle}
                      </h2>
                      <p className="font-book text-sm text-[#D8CFC3] leading-relaxed">
                        {config.bookSubtitle}
                      </p>
                    </div>

                    <div className="space-y-2.5 text-xs text-[#CFC5B7]">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-[#F47C2C] shrink-0" />
                        <span>
                          Lectura cómoda en celular o PC (modo papel, sepia y
                          noche)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {config.allowPdfDownload ? (
                          <>
                            <Download className="w-4 h-4 text-[#9DC19B] shrink-0" />
                            <span>Incluye descarga en PDF con tu nombre</span>
                          </>
                        ) : (
                          <>
                            <BookOpen className="w-4 h-4 text-[#9DC19B] shrink-0" />
                            <span>
                              Guarda tu avance automáticamente donde lo dejaste
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs line-through text-[#9E9488] block">
                          Regular ${config.bookRegularPriceUsd.toFixed(2)} USD
                        </span>
                        <span className="font-serif text-2xl font-bold text-white">
                          ${config.bookPriceUsd.toFixed(2)} USD
                        </span>
                      </div>
                      <Link
                        href={`/leer/${firstFreeChapter.slug}`}
                        className="rounded-full bg-[#FAF6F0] text-[#181614] text-xs font-bold px-4 py-2.5 hover:bg-[#EFE7DC] transition"
                      >
                        Probar Cap. 1 →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex justify-center pt-6">
            <a
              href="#historia"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A89E92] hover:text-[#F47C2C] transition"
            >
              <span>Baja por la ruta</span>
              <ArrowDown className="w-4 h-4 animate-bounce" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* =========================================================
            ETAPA 02 (FULL HEIGHT) · HISTORIA (CONTRASTE PIEDRA CÁLIDA)
            ========================================================= */}
        <section
          id="historia"
          tabIndex={-1}
          className="relative min-h-dvh flex items-center overflow-clip bg-[#F5F0E8] bg-tech-grid-light text-[#181614] border-y border-[#DFD5C5] py-20 px-4 sm:px-6"
        >
          <TopographicBackdrop tone="light" />

          <div className="relative z-10 max-w-6xl w-full mx-auto space-y-10">
            <div className="max-w-3xl space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C25110]">
                Etapa 02 · La verdad que casi nadie te dice
              </span>
              <h2 className="heading-section font-bold text-[#181614]">
                No fallas porque te falte fuerza de voluntad. Fallas porque
                intentas cambiar peleándote con tu realidad.
              </h2>
              <p className="text-base sm:text-lg text-[#524B43] leading-relaxed">
                ¿Cuántos lunes has prometido cambiarlo todo de golpe, duraste
                dos semanas a punta de presión y, al primer día agotador,
                tiraste la toalla sintiéndote peor que al principio? Yo viví en
                ese ciclo durante años.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="rounded-3xl bg-[#FFFDF9] border border-[#DFD5C5] p-6 sm:p-7 space-y-3 shadow-sm">
                <span className="inline-block font-serif text-sm font-bold text-[#C25110] bg-[#E0631A]/12 px-3 py-1 rounded-full">
                  1 · El punto de quiebre
                </span>
                <h3 className="font-serif text-xl font-bold text-[#181614]">
                  De espectador de mi propia vida a volver a ser mi prioridad
                </h3>
                <p className="text-sm sm:text-base text-[#524B43] leading-relaxed">
                  Entre jornadas de 15 horas sentado trabajando y dedicándole
                  todo mi tiempo a los demás, dejé de verme, dejé de atenderme y
                  me puse de último en la fila. Después de miles de intentos
                  fallidos entendí que no podía seguir dejándome para después.
                </p>
              </article>

              <article className="rounded-3xl bg-[#FFFDF9] border border-[#DFD5C5] p-6 sm:p-7 space-y-3 shadow-sm">
                <span className="inline-block font-serif text-sm font-bold text-[#3A5A38] bg-[#E5EFE3] px-3 py-1 rounded-full">
                  2 · La filosofía MiRutaFit
                </span>
                <h3 className="font-serif text-xl font-bold text-[#181614]">
                  ¿Por qué aquí no doy &ldquo;recetas mágicas&rdquo;?
                </h3>
                <p className="text-sm sm:text-base text-[#524B43] leading-relaxed">
                  Casi todas las dietas funcionan y casi todo ejercicio sirve…
                  pero no todo le funciona a todo el mundo. El verdadero cambio
                  no está en copiar un menú secreto, sino en trabajar tu mente
                  para encontrar lo que se adapta a ti y saber sostenerlo.
                </p>
              </article>

              <article className="rounded-3xl bg-[#181614] text-[#FAF6F0] border border-[#2D2924] p-6 sm:p-7 space-y-3 shadow-xl">
                <span className="inline-block font-serif text-sm font-bold text-[#FFA063] bg-[#E0631A]/20 px-3 py-1 rounded-full">
                  3 · El verdadero motor
                </span>
                <h3 className="font-serif text-xl font-bold text-white">
                  Progresar incluso cuando no hay ánimo ni escenario ideal
                </h3>
                <p className="text-sm sm:text-base text-[#CFC6BA] leading-relaxed">
                  Sin gimnasios privados, sin dinero de sobra y atravesando
                  meses enteros sin ánimos ni fuerza de voluntad. Lo que sostiene
                  mis +40 kg menos no es la motivación: son reglas mentales que
                  comparto contigo en estas páginas.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* =========================================================
            ETAPA 03 (FULL HEIGHT) · EL LIBRO: DEJAR DE ESPERAR (NOCHE COBRE)
            ========================================================= */}
        <section
          id="libro"
          tabIndex={-1}
          className="relative min-h-dvh flex items-center overflow-clip bg-[#13110F] bg-tech-grid-dark text-[#FAF6F0] px-4 sm:px-6 py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[48rem] h-[32rem] rounded-full bg-[radial-gradient(circle,rgba(224,99,26,0.20)_0%,transparent_72%)] blur-3xl"
          />
          <TopographicBackdrop tone="dark" />

          <div className="relative z-10 max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F47C2C]">
                Etapa 03 · 300 Páginas · 26 Capítulos + 8 Reglas
              </span>
              <h2 className="heading-section font-bold text-white">
                No es un libro de dieta. Es un mapa para salir del &ldquo;algún
                día&rdquo; aunque hoy tengas todo en contra.
              </h2>
              <p className="text-base text-[#D0C7BB] leading-relaxed">
                Quizá tu batalla hoy sea perder peso y recuperar tu energía. O
                quizá sea{" "}
                <strong className="text-white">
                  retomar esos estudios, lanzar ese proyecto, salir de una
                  rutina que te apaga o volver a respetarte
                </strong>
                . En <em>{config.bookTitle}</em> abro en canal las herramientas
                mentales que me sacaron de la parálisis.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                {BOOK_INTRIGUE_CARDS.map((card) => (
                  <div
                    key={card.tag}
                    className="rounded-2xl bg-[#1A1715]/90 border border-white/10 p-4 space-y-1.5"
                  >
                    <span className="font-serif text-xs font-bold text-[#F47C2C]">
                      {card.tag}
                    </span>
                    <h3 className="font-serif font-semibold text-base text-white">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#C2B8AB] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bóveda de Compra y Vista Previa Cap. 1 */}
            <div className="lg:col-span-6 rounded-[2rem] bg-[#1A1715]/95 border border-[#F47C2C]/35 p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/12">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#90DF94]">
                    Edición Digital Oficial
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-white mt-0.5">
                    {config.allowPdfDownload
                      ? "Lector Web + PDF Personalizado"
                      : "Acceso Permanente al Lector Digital"}
                  </h3>
                </div>
                <div className="text-end">
                  <span className="text-xs line-through text-[#9E9488] block">
                    ${config.bookRegularPriceUsd.toFixed(2)} USD
                  </span>
                  <span className="font-serif text-3xl font-bold text-[#F47C2C]">
                    ${config.bookPriceUsd.toFixed(2)}
                  </span>
                </div>
              </div>

              <ul className="space-y-3 text-sm text-[#D6CEC2]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#8AE08E] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">
                      Léelo directo en tu teléfono, tablet o PC:
                    </strong>{" "}
                    letra ajustable, tema papel/sepia/noche y guardado
                    automático de por dónde vas ({config.bookPagesCount}{" "}
                    páginas).
                  </span>
                </li>
                {config.allowPdfDownload && (
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#8AE08E] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">
                        Descarga tu PDF personal:
                      </strong>{" "}
                      con sello a tu nombre para lectura offline.
                    </span>
                  </li>
                )}
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#8AE08E] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">
                      Cero contraseñas complicadas:
                    </strong>{" "}
                    entras con 1 toque usando Google o un código rápido a tu
                    correo.
                  </span>
                </li>
                {enabledPaymentLabels.length > 0 && (
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#8AE08E] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">
                        Métodos disponibles:
                      </strong>{" "}
                      {enabledPaymentLabels.join(" · ")}.
                    </span>
                  </li>
                )}
              </ul>

              <div className="rounded-2xl bg-[#110F0E] border border-white/10 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#F47C2C]">
                    Haz la prueba sin pagar un centavo
                  </span>
                  <span className="text-[#9E9488]">Sin registro · 13 min</span>
                </div>
                <p className="font-serif font-semibold text-base text-white">
                  Lee gratis el Prólogo y el Capítulo 1: &ldquo;El peso de la
                  silla&rdquo;
                </p>
                <p className="font-book text-sm text-[#C7BEB2] leading-relaxed">
                  Si al terminar el primer capítulo no sientes que estas páginas
                  describen exactamente lo que llevas tiempo postergando, no
                  compres el libro. Así de simple.
                </p>
                <Link
                  href={`/leer/${firstFreeChapter.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#90DF94] hover:underline pt-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Empezar a leer gratis ahora mismo →</span>
                </Link>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                {hasAccess ? (
                  <Link
                    href={continueHref}
                    className="flex-1 min-h-12 rounded-full bg-[#3A5A38] text-white font-bold px-6 py-3.5 text-center hover:opacity-95 transition"
                  >
                    Abrir mi libro completo 📖
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="flex-1 min-h-12 rounded-full bg-gradient-to-r from-[#E0631A] to-[#F47C2C] hover:from-[#C95412] hover:to-[#E0631A] text-white font-bold px-6 py-3.5 shadow-[0_6px_26px_rgba(224,99,26,0.35)] transition cursor-pointer"
                  >
                    Comprar ahora por ${config.bookPriceUsd.toFixed(2)} USD
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            ETAPA 04 (FULL HEIGHT) · COMUNIDAD Y 3 CANALES OFICIALES
            ========================================================= */}
        <section
          id="comunidad"
          tabIndex={-1}
          className="relative min-h-dvh flex items-center overflow-clip bg-[#EBE3D6] bg-tech-grid-light text-[#181614] border-y border-[#D8CEBE] py-20 px-4 sm:px-6"
        >
          <TopographicBackdrop tone="light" />

          <div className="relative z-10 max-w-6xl w-full mx-auto space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C25110]">
                  Etapa 04 · Comunidad MiRutaFit
                </span>
                <h2 className="heading-section font-bold text-[#181614]">
                  Somos {config.subscribersLabel} personas demostrando que
                  empezar con lo que tienes sí transforma tu vida
                </h2>
              </div>
              <p className="text-sm text-[#524B43] max-w-sm">
                El 90% de mis videos van directo a la mente, los hábitos diarios
                y desmontar excusas; el otro 10%, a platos reales y déficit sin
                hambre.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <a
                href={config.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-3xl bg-[#161412] text-white p-7 hover:bg-[#201D1A] transition flex flex-col justify-between gap-6 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F47C2C]">
                    <Video className="w-4 h-4" />
                    TikTok · @mirutafit
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#A89E92] group-hover:text-white transition" />
                </div>
                <div>
                  <p className="font-serif text-2xl font-bold text-white">
                    Reflexiones diarias sin filtro
                  </p>
                  <p className="text-sm text-[#C7BEB2] mt-2 leading-relaxed">
                    Videos con picos de 100k y 300k+ vistas hablando claro sobre
                    paciencia, pasos diarios, recaídas y disciplina real.
                  </p>
                </div>
              </a>

              <a
                href={config.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-3xl bg-[#FFFDF9] border border-[#D8CEBE] hover:border-[#E0631A] p-7 transition flex flex-col justify-between gap-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C25110]">
                    <Flame className="w-4 h-4" />
                    YouTube · /MiRutaFit
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#756B60] group-hover:text-[#C25110] transition" />
                </div>
                <div>
                  <p className="font-serif text-2xl font-bold text-[#181614]">
                    Charlas a fondo y proceso completo
                  </p>
                  <p className="text-sm text-[#524B43] mt-2 leading-relaxed">
                    El archivo vivo desde mis primeros meses hasta hoy: lo que
                    funcionó, lo que cambié en mi mente y por qué.
                  </p>
                </div>
              </a>

              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-3xl bg-[#FFFDF9] border border-[#D8CEBE] hover:border-[#E0631A] p-7 transition flex flex-col justify-between gap-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C25110]">
                    <InstagramGlyph className="w-4 h-4" />
                    IG · @mirutafit.oficial
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#756B60] group-hover:text-[#C25110] transition" />
                </div>
                <div>
                  <p className="font-serif text-2xl font-bold text-[#181614]">
                    Reels diarios y contacto directo
                  </p>
                  <p className="text-sm text-[#524B43] mt-2 leading-relaxed">
                    Hábitos cotidianos, respuestas a la comunidad y acceso
                    rápido a los recursos por mensaje directo.
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* =========================================================
            ETAPA 05 (FULL HEIGHT) · SPONSORS & MEDIA KIT
            ========================================================= */}
        <section
          id="sponsors"
          tabIndex={-1}
          className="relative min-h-dvh flex items-center overflow-clip bg-[#F5F0E8] text-[#181614] py-20 px-4 sm:px-6"
        >
          <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C25110]">
                Etapa 05 · Media Kit &amp; Alianzas
              </span>
              <h2 className="heading-section font-bold text-[#181614]">
                ¿Tu marca promueve bienestar real y honesto? Trabajemos juntos.
              </h2>
              <p className="text-sm sm:text-base text-[#524B43] leading-relaxed">
                Mi audiencia confía en <strong>MiRutaFit</strong> porque jamás
                recomiendo productos milagro ni atajos falsos. Si tienes una
                marca de alimentación limpia, hidratación, calzado deportivo o
                bienestar alineada con un proceso real, conversemos.
              </p>

              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3 pt-1">
                <div className="rounded-2xl bg-[#161412] text-white p-4 sm:p-5 shadow-md">
                  <Users className="w-5 h-5 text-[#F47C2C] mb-1.5" />
                  <p className="font-serif text-xl sm:text-3xl font-bold">
                    {config.subscribersLabel}
                  </p>
                  <p className="text-xs text-[#B5AAA0] mt-0.5">
                    Seguidores orgánicos y comunidad activa
                  </p>
                </div>
                <div className="rounded-2xl bg-[#161412] text-white p-4 sm:p-5 shadow-md">
                  <TrendingUp className="w-5 h-5 text-[#8AE08E] mb-1.5" />
                  <p className="font-serif text-xl sm:text-3xl font-bold">
                    100k–300k+
                  </p>
                  <p className="text-xs text-[#B5AAA0] mt-0.5">
                    Vistas en videos destacados
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFFDF9] border border-[#DFD5C5] p-4 text-xs text-[#524B43] flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-[#3A5A38] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#181614]">
                    Política ética de marca:
                  </strong>{" "}
                  No promociono quemadores mágicos, tés laxantes, apuestas ni
                  dietas extremas.
                </span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SponsorForm sponsorsEmail={config.sponsorsEmail} />
            </div>
          </div>
        </section>

        {/* =========================================================
            ETAPA 06 (FULL HEIGHT · ÚLTIMA) · TUS CALORÍAS, PASOS E IMC + FOOTER
            ========================================================= */}
        <section
          id="calculadora"
          tabIndex={-1}
          className="relative min-h-dvh flex flex-col justify-between overflow-clip bg-[#0F0E0D] bg-tech-grid-dark text-[#FAF6F0] pt-20 border-t border-white/10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 w-[42rem] h-[24rem] rounded-full bg-[radial-gradient(circle,rgba(224,99,26,0.18)_0%,transparent_70%)] blur-3xl"
          />
          <TopographicBackdrop tone="dark" />

          <div className="relative z-10 max-w-3xl w-full mx-auto px-4 sm:px-6 my-auto pb-16 space-y-8">
            <div className="text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F47C2C]">
                Etapa 06 · Herramienta Gratuita · Calorías, Pasos e IMC
              </span>
              <h2 className="heading-section font-bold text-white">
                Conoce tus Calorías Diarias, Pasos e IMC sin caer en extremos
              </h2>
              <p className="text-base text-[#C8BEB2] max-w-xl mx-auto">
                Una referencia práctica para entender cuánta energía usa tu
                cuerpo hoy y recibir gratis tu{" "}
                <strong className="text-white">Guía Rápida de Arranque</strong>.
              </p>
            </div>

            <CalorieCalculator
              theme="dark"
              onOpenBook={() => setCheckoutOpen(true)}
            />
          </div>

          {/* FOOTER LEGAL Y DE ACCESO */}
          <footer className="relative z-10 bg-[#0A0908]/95 text-[#D8CFC3] py-10 px-4 sm:px-6 border-t border-white/10">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-lg">
                <p className="inline-flex items-center gap-2 font-sans font-black italic text-lg tracking-wider text-white">
                  <ShieldCheck
                    className="w-4 h-4 text-[#F47C2C] not-italic"
                    aria-hidden="true"
                  />
                  <span>
                    MI RUTA <span className="text-[#F47C2C]">FIT</span>
                  </span>
                </p>
                <p className="text-xs text-[#9E9488] leading-relaxed">
                  Comunidad de Hábitos, Disciplina, Pasos y Accountability.
                  Contenido estrictamente educativo y motivacional basado en
                  experiencia personal (+40 kg menos). Cero prescripción médica:
                  no sustituye diagnóstico, tratamiento ni supervisión de un
                  médico o nutricionista ante patologías.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
                <Link href="/leer" className="hover:text-white transition">
                  Lector del Libro
                </Link>
                <Link href="/terminos" className="hover:text-white transition">
                  Términos
                </Link>
                <Link
                  href="/privacidad"
                  className="hover:text-white transition"
                >
                  Privacidad
                </Link>
                {currentUser ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="hover:text-white transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Cerrar sesión</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLoginOpen(true)}
                    className="hover:text-white transition cursor-pointer"
                  >
                    Entrar a mi cuenta
                  </button>
                )}
              </div>
            </div>
          </footer>
        </section>
      </main>

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        googleEnabled={googleEnabled}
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
