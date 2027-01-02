"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Brain,
  CheckCircle2,
  ExternalLink,
  Eye,
  Flame,
  Footprints,
  Lock,
  Menu,
  Mountain,
  Shield,
  ShieldCheck,
  TrendingUp,
  Users,
  Video,
  X,
} from "lucide-react";
import { SiteConfigData } from "@/lib/default-data";
import { CalorieCalculator } from "./CalorieCalculator";
import { SponsorForm } from "./SponsorForm";
import {
  InstagramGlyph,
  MiRutaFitCrest,
  StageWaypoint,
  StageWaypointRail,
  TopographicBackdrop,
} from "./TopographicArt";

const PRELAUNCH_STAGES: StageWaypoint[] = [
  { id: "inicio", num: "01", label: "Campamento Base" },
  { id: "metodo", num: "02", label: "Las 3 Estaciones" },
  { id: "fundadores", num: "03", label: "Lista VIP & Redes" },
  { id: "sponsors", num: "04", label: "Sponsors & Media Kit" },
  { id: "calculadora", num: "05", label: "Tus Calorías e IMC" },
];

export function MaintenanceTeaser({
  config,
  isAdminPreview = false,
}: {
  config: SiteConfigData;
  effectiveBcvRate?: number;
  paypalClientId?: string;
  isAdminPreview?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const igUrl =
    config.instagramUrl?.trim() || "https://www.instagram.com/mirutafit.oficial";

  async function handleJoinVip(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          contact: contact.trim() || undefined,
          source: "lista_vip",
        }),
      });
      setSaved(true);
      setEmail("");
      setContact("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[#0F0E0D] text-[#FAF6F0]">
      {/* Barra superior exclusiva cuando el Admin previsualiza la vista pública */}
      {isAdminPreview && (
        <div className="relative z-40 bg-[#E0631A] text-white text-xs sm:text-sm px-4 py-2">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <Eye className="w-4 h-4" />
              <span>
                Vista previa en vivo:{" "}
                <strong>Así ve el público mirutafit.com</strong> hoy.
              </span>
            </span>
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="font-bold underline underline-offset-4 hover:opacity-90"
              >
                Ver vista con Libro abierto (Admin) →
              </Link>
              <Link
                href="/admin"
                className="rounded-full bg-black/25 px-3 py-0.5 font-semibold hover:bg-black/40 transition"
              >
                Panel Admin
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR STICKY OSCURO CRISTAL (ADAPTADO A XS 320px+ SIN ROMPER LÍNEAS) */}
      <header className="sticky top-0 z-40 bg-[#0F0E0D]/92 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl w-full mx-auto px-3.5 sm:px-6 min-h-14 sm:min-h-16 py-2 flex items-center justify-between gap-2.5">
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
                Empieza con lo que tienes
              </span>
            </div>
          </a>

          {/* Navegación inline solo desde md (tablet/PC) donde cabe en 1 línea limpia */}
          <nav
            aria-label="Navegación de etapas"
            className="scrollspy-nav hidden md:flex items-center gap-1.5 text-sm font-semibold text-[#C9BFB2]"
          >
            <a
              href="#inicio"
              className="whitespace-nowrap rounded-full border border-transparent px-3 py-1.5 hover:text-white transition"
            >
              Inicio
            </a>
            <a
              href="#metodo"
              className="whitespace-nowrap rounded-full border border-transparent px-3 py-1.5 hover:text-white transition"
            >
              El Método
            </a>
            <a
              href="#fundadores"
              className="whitespace-nowrap rounded-full border border-transparent px-3 py-1.5 hover:text-white transition"
            >
              Lista VIP
            </a>
            <a
              href="#sponsors"
              className="whitespace-nowrap rounded-full border border-transparent px-3 py-1.5 hover:text-white transition"
            >
              Sponsors
            </a>
            <a
              href="#calculadora"
              className="whitespace-nowrap rounded-full border border-transparent px-3 py-1.5 text-[#F47C2C] hover:text-white transition"
            >
              Tus Calorías
            </a>
          </nav>

          {/* Acciones derecha: CTA escritorio + controles compactos móvil XS */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#fundadores"
              className="hidden lg:inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-white/6 border border-[#F47C2C]/40 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#E0631A]/20 transition"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F47C2C] opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F47C2C]" />
              </span>
              <span>Cupos Fundadores</span>
            </a>

            {/* Acceso directo compacto + botón Menú en móviles (< md) */}
            <a
              href="#calculadora"
              onClick={() => setMobileNavOpen(false)}
              className="md:hidden whitespace-nowrap rounded-full bg-[#E0631A]/18 border border-[#F47C2C]/45 px-3 py-1.5 text-xs font-bold text-[#FFA063]"
            >
              Tus Calorías
            </a>

            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-controls="mrf-mobile-nav"
              aria-label={
                mobileNavOpen ? "Cerrar menú de etapas" : "Abrir menú de etapas"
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

        {/* Panel desplegable móvil para ir a cualquiera de las 5 etapas en 1 toque */}
        {mobileNavOpen && (
          <nav
            id="mrf-mobile-nav"
            aria-label="Menú móvil de etapas"
            className="md:hidden border-t border-white/10 bg-[#141210]/98 px-4 py-3 space-y-1"
          >
            {PRELAUNCH_STAGES.map((st) => (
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
          </nav>
        )}
      </header>

      {/* RIEL FLOTANTE DE ETAPAS (01 — 05) */}
      <StageWaypointRail stages={PRELAUNCH_STAGES} />

      <main className="flex-1">
        {/* =========================================================
            ETAPA 01 (FULL HEIGHT) · CAMPAMENTO BASE (DARK TOPO + COBRE)
            ========================================================= */}
        <section
          id="inicio"
          tabIndex={-1}
          className="relative min-h-[calc(100dvh-3.5rem)] sm:min-h-[calc(100dvh-4rem)] flex flex-col justify-between overflow-clip bg-[#0F0E0D] bg-tech-grid-dark px-4 sm:px-6 py-7 sm:py-14"
        >
          {/* Resplandores cobre de las esquinas idénticos al banner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -end-24 w-[24rem] sm:w-[32rem] h-[24rem] sm:h-[32rem] rounded-full bg-[radial-gradient(circle,rgba(224,99,26,0.30)_0%,rgba(224,99,26,0.08)_45%,transparent_72%)] blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -start-24 w-[22rem] sm:w-[30rem] h-[22rem] sm:h-[30rem] rounded-full bg-[radial-gradient(circle,rgba(224,99,26,0.22)_0%,rgba(224,99,26,0.05)_50%,transparent_75%)] blur-2xl"
          />
          <TopographicBackdrop tone="dark" />

          <div className="relative z-10 max-w-5xl w-full mx-auto my-auto py-3 sm:py-6 text-center space-y-5 sm:space-y-7">
            {/* Emblema del sendero + mancuerna + montaña del banner */}
            <div className="flex flex-col items-center gap-1.5 sm:gap-2">
              <MiRutaFitCrest className="w-44 sm:w-72 h-auto" />
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] sm:tracking-[0.28em] text-[#D7CEC2]">
                Empieza con lo que tienes
              </p>
            </div>

            <div className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-[#E0631A]/15 border border-[#F47C2C]/40 px-3.5 sm:px-4 py-1 sm:py-1.5 text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.1em] sm:tracking-[0.15em] text-[#FFA063]">
              <span>+40 kg menos</span>
              <span aria-hidden="true">·</span>
              <span>Mentalidad &amp; Hábitos Reales</span>
            </div>

            <h1 className="heading-hero font-bold text-white max-w-4xl mx-auto">
              Tu cuerpo no cambia a los golpes. Cambia cuando{" "}
              <span className="text-[#F47C2C] italic">ordenas tu mente</span> y
              construyes hábitos que sobreviven a un mal día.
            </h1>

            <p className="text-sm sm:text-xl text-[#CFC6BA] leading-relaxed max-w-2xl mx-auto">
              Pasé de quedarme sin aire a los cien pasos y abandonar cada lunes,
              a perder <strong className="text-white">más de 40 kg</strong> sin
              fórmulas mágicas, sin gimnasios de lujo y sin dietas extremas.
              Cuando trabajas lo mental, la constancia deja de ser un castigo.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1 sm:pt-2">
              <a
                href="#fundadores"
                className="w-full sm:w-auto min-h-12 sm:min-h-13 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E0631A] to-[#F47C2C] hover:from-[#C95412] hover:to-[#E0631A] text-white font-bold px-6 sm:px-8 py-3 sm:py-3.5 text-sm sm:text-base shadow-[0_10px_34px_rgba(224,99,26,0.38)] transition"
              >
                <span>Entrar a la Lista VIP Fundadora</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="#calculadora"
                className="w-full sm:w-auto min-h-12 sm:min-h-13 inline-flex items-center justify-center gap-2 rounded-full bg-white/6 border border-white/16 hover:border-[#F47C2C]/60 hover:bg-white/10 text-white font-semibold px-6 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base transition"
              >
                <span>Calcular mis Calorías e IMC gratis</span>
              </a>
            </div>

            {/* Franja rápida de autoridad */}
            <div className="pt-4 grid grid-cols-3 max-w-xl mx-auto gap-2 sm:gap-6 border-t border-white/10">
              <div>
                <p className="font-serif text-xl sm:text-3xl font-bold text-[#F47C2C]">
                  +40 kg
                </p>
                <p className="text-[10.5px] sm:text-xs text-[#ABA093]">
                  Menos a ritmo real
                </p>
              </div>
              <div>
                <p className="font-serif text-xl sm:text-3xl font-bold text-white">
                  {config.subscribersLabel}
                </p>
                <p className="text-[10.5px] sm:text-xs text-[#ABA093]">
                  Comunidad activa
                </p>
              </div>
              <div>
                <p className="font-serif text-xl sm:text-3xl font-bold text-white">
                  100%
                </p>
                <p className="text-[10.5px] sm:text-xs text-[#ABA093]">
                  Hábitos sin atajos
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex justify-center pt-4">
            <a
              href="#metodo"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A89E92] hover:text-[#F47C2C] transition"
            >
              <span>Recorre la ruta</span>
              <ArrowDown className="w-4 h-4 animate-bounce" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* =========================================================
            ETAPA 02 (FULL HEIGHT) · LAS 3 ESTACIONES (CONTRASTE PIEDRA CÁLIDA)
            ========================================================= */}
        <section
          id="metodo"
          tabIndex={-1}
          className="relative min-h-dvh flex items-center overflow-clip bg-[#F5F0E8] bg-tech-grid-light text-[#181614] px-4 sm:px-6 py-14 sm:py-20 border-y border-[#DFD5C5]"
        >
          <TopographicBackdrop tone="light" />

          <div className="relative z-10 max-w-6xl w-full mx-auto space-y-12">
            <div className="max-w-3xl space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#C25110]">
                <span>Etapa 02 · El Sistema Real</span>
              </span>
              <h2 className="heading-section font-bold text-[#181614]">
                No fallas por falta de voluntad. Fallas porque intentas cambiar
                con planes imposibles de sostener un martes cansado.
              </h2>
              <p className="text-base sm:text-lg text-[#524B43] leading-relaxed">
                Todas las dietas funcionan en papel, pero casi ninguna sobrevive
                a la vida real si antes no cambias cómo piensas y cómo diseñas
                tu día. Estos son los 3 pilares de <strong>MiRutaFit</strong>:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="relative rounded-3xl bg-[#FFFDF9] border border-[#DFD5C5] p-7 shadow-sm flex flex-col justify-between gap-6 overflow-clip">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 end-4 font-serif text-7xl font-black text-[#E0631A]/10 select-none"
                >
                  01
                </span>
                <div className="space-y-3 relative">
                  <span className="w-11 h-11 rounded-2xl bg-[#E0631A]/12 text-[#C25110] inline-flex items-center justify-center">
                    <Brain className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#C25110]">
                    Estación 01 · El Mental Primero
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-[#181614]">
                    Cortar las negociaciones con tus excusas
                  </h3>
                  <p className="text-sm sm:text-base text-[#524B43] leading-relaxed">
                    Tu cuerpo jamás va a sostener afuera lo que tu cabeza sigue
                    postergando adentro. Dejamos de esperar el lunes ideal, el
                    dinero extra o tener ánimo para cumplirnos.
                  </p>
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#756B60] pt-3 border-t border-[#ECE3D5]">
                  Identidad antes que motivación
                </p>
              </article>

              <article className="relative rounded-3xl bg-[#FFFDF9] border border-[#DFD5C5] p-7 shadow-sm flex flex-col justify-between gap-6 overflow-clip">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 end-4 font-serif text-7xl font-black text-[#3A5A38]/10 select-none"
                >
                  02
                </span>
                <div className="space-y-3 relative">
                  <span className="w-11 h-11 rounded-2xl bg-[#3A5A38]/12 text-[#3A5A38] inline-flex items-center justify-center">
                    <Footprints className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#3A5A38]">
                    Estación 02 · Hábitos Sin Fricción
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-[#181614]">
                    De 100 a 10.000 pasos y platos sencillos
                  </h3>
                  <p className="text-sm sm:text-base text-[#524B43] leading-relaxed">
                    Agua al despertar, caminata diaria dividida en bloques
                    reales y comida saciante que cabe en tu presupuesto. Cero
                    menús clínicos imposibles ni productos raros.
                  </p>
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#756B60] pt-3 border-t border-[#ECE3D5]">
                  Entorno diseñado a tu favor
                </p>
              </article>

              <article className="relative rounded-3xl bg-[#181614] text-[#FAF6F0] border border-[#2C2824] p-7 shadow-xl flex flex-col justify-between gap-6 overflow-clip">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 end-4 font-serif text-7xl font-black text-[#F47C2C]/16 select-none"
                >
                  03
                </span>
                <div className="space-y-3 relative">
                  <span className="w-11 h-11 rounded-2xl bg-[#E0631A]/20 text-[#F47C2C] inline-flex items-center justify-center">
                    <Flame className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#F47C2C]">
                    Estación 03 · Disciplina Anti-Rebote
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-white">
                    Progresión por encima de perfección
                  </h3>
                  <p className="text-sm sm:text-base text-[#CFC6BA] leading-relaxed">
                    Si un día te sales del plan, no tiras el mes a la basura:
                    retomas en la siguiente comida sin castigos. Así se
                    construyen +40 kg menos que sí se quedan afuera.
                  </p>
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#F47C2C] pt-3 border-t border-white/12">
                  15 min diarios &gt; 2 horas una vez
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* =========================================================
            ETAPA 03 (FULL HEIGHT) · LA CUMBRE: LISTA VIP + 3 CANALES OFICIALES
            ========================================================= */}
        <section
          id="fundadores"
          tabIndex={-1}
          className="relative min-h-dvh flex items-center overflow-clip bg-[#13110F] bg-tech-grid-dark text-[#FAF6F0] px-4 sm:px-6 py-14 sm:py-20"
        >
          {/* Resplandor central tipo fogata / cumbre al amanecer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28rem] sm:w-[48rem] h-[24rem] sm:h-[34rem] rounded-full bg-[radial-gradient(circle,rgba(224,99,26,0.24)_0%,rgba(224,99,26,0.06)_52%,transparent_75%)] blur-3xl"
          />
          <TopographicBackdrop tone="dark" />

          <div className="relative z-10 max-w-5xl w-full mx-auto space-y-8 sm:space-y-10">
            {/* Bóveda Lista VIP Fundadora */}
            <div className="rounded-3xl sm:rounded-[2.2rem] bg-[#1A1715]/92 border border-[#F47C2C]/35 p-5 sm:p-12 shadow-[0_20px_70px_rgba(0,0,0,0.55)] backdrop-blur-md space-y-6 sm:space-y-7">
              <div className="space-y-3 max-w-3xl">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F47C2C]">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>Etapa 03 · Acceso Anticipado &amp; Cupos Limitados</span>
                </div>

                <h2
                  id="vip-form-heading"
                  className="heading-section font-bold text-white"
                >
                  Estamos a días de abrir el Libro Oficial{" "}
                  <span className="text-[#F47C2C] italic">
                    DEJAR DE ESPERAR
                  </span>{" "}
                  y la primera Cohorte Fundadora.
                </h2>

                <p className="text-sm sm:text-base text-[#D4CBBF] leading-relaxed">
                  Llevo meses construyendo las dos piezas centrales de{" "}
                  <strong className="text-white">MiRutaFit</strong>: mi libro de
                  300 páginas con las 8 reglas mentales detrás de mi cambio, y
                  el{" "}
                  <strong className="text-white">
                    Grupo Fundador «De 100 a 10.000 Pasos»
                  </strong>{" "}
                  para quienes quieren acompañamiento y disciplina real. Regístrate
                  gratis en la Lista VIP para recibir prioridad y precio de
                  fundador antes de abrir puertas en redes.
                </p>
              </div>

              {saved ? (
                <div
                  role="status"
                  className="flex items-center gap-3 rounded-2xl bg-[#192B1A] border border-[#3E6E41] px-5 py-4 text-sm sm:text-base font-medium text-[#C5F2C7]"
                >
                  <CheckCircle2
                    className="w-5 h-5 shrink-0 text-[#86E08A]"
                    aria-hidden="true"
                  />
                  <span>
                    ¡Lugar reservado en la Lista VIP Fundadora! Revisa tu correo
                    porque ya te envié la confirmación oficial.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleJoinVip}
                  method="POST"
                  action="/api/leads"
                  aria-labelledby="vip-form-heading"
                  className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end"
                >
                  <div className="md:col-span-5 flex flex-col gap-1.5">
                    <label
                      htmlFor="vip-email"
                      className="text-xs font-semibold text-[#EFE7DC]"
                    >
                      Tu correo principal <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="vip-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      spellCheck={false}
                      enterKeyHint="next"
                      placeholder="tucorreo@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="min-h-12 w-full rounded-xl border border-[#3A332D] bg-[#100E0D] px-4 py-3 text-sm text-white placeholder:text-[#857B70]"
                    />
                  </div>

                  <div className="md:col-span-4 flex flex-col gap-1.5">
                    <label
                      htmlFor="vip-contact"
                      className="text-xs font-semibold text-[#EFE7DC]"
                    >
                      WhatsApp o @Telegram{" "}
                      <span className="text-[#9E9488] font-normal">
                        (opcional)
                      </span>
                    </label>
                    <input
                      id="vip-contact"
                      name="contact"
                      type="text"
                      autoComplete="tel"
                      spellCheck={false}
                      enterKeyHint="done"
                      placeholder="+58 412... o @usuario"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="min-h-12 w-full rounded-xl border border-[#3A332D] bg-[#100E0D] px-4 py-3 text-sm text-white placeholder:text-[#857B70]"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full min-h-12 rounded-xl bg-gradient-to-r from-[#E0631A] to-[#F47C2C] hover:from-[#C95412] hover:to-[#E0631A] text-white font-bold px-5 py-3 text-sm shadow-[0_6px_24px_rgba(224,99,26,0.35)] transition cursor-pointer disabled:opacity-60"
                    >
                      {loading ? "Reservando..." : "Reservar lugar VIP →"}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Los 3 Canales Oficiales del Banner (/MiRutaFit · @mirutafit · @mirutafit.oficial) */}
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A89E92] text-center">
                Sigue la ruta diaria en mis 3 canales oficiales
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <a
                  href={config.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl bg-[#1A1715] border border-white/10 hover:border-[#F47C2C]/60 p-5 transition flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-[#E0631A]/15 text-[#F47C2C] inline-flex items-center justify-center">
                      <Video className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[11px] uppercase tracking-wider text-[#A89E92] block">
                        TikTok · {config.subscribersLabel}
                      </span>
                      <span className="font-serif text-base sm:text-lg font-bold text-white block truncate">
                        @mirutafit
                      </span>
                    </div>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 text-[#8D8377] group-hover:text-[#F47C2C] group-hover:translate-x-0.5 transition shrink-0"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={config.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl bg-[#1A1715] border border-white/10 hover:border-[#F47C2C]/60 p-5 transition flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-[#E0631A]/15 text-[#F47C2C] inline-flex items-center justify-center">
                      <Flame className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[11px] uppercase tracking-wider text-[#A89E92] block">
                        YouTube Oficial
                      </span>
                      <span className="font-serif text-base sm:text-lg font-bold text-white block truncate">
                        /MiRutaFit
                      </span>
                    </div>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 text-[#8D8377] group-hover:text-[#F47C2C] group-hover:translate-x-0.5 transition shrink-0"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl bg-[#1A1715] border border-white/10 hover:border-[#F47C2C]/60 p-5 transition flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-[#E0631A]/15 text-[#F47C2C] inline-flex items-center justify-center">
                      <InstagramGlyph className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[11px] uppercase tracking-wider text-[#A89E92] block">
                        Instagram Oficial
                      </span>
                      <span className="font-serif text-base sm:text-lg font-bold text-white block truncate">
                        @mirutafit.oficial
                      </span>
                    </div>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 text-[#8D8377] group-hover:text-[#F47C2C] group-hover:translate-x-0.5 transition shrink-0"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            ETAPA 04 (FULL HEIGHT) · SPONSORS & MEDIA KIT (CONTRASTE ARENA EJECUTIVA)
            ========================================================= */}
        <section
          id="sponsors"
          tabIndex={-1}
          aria-labelledby="maint-sponsors-heading"
          className="relative min-h-dvh flex items-center overflow-clip bg-[#EBE3D6] bg-tech-grid-light text-[#181614] px-4 sm:px-6 py-14 sm:py-20 border-y border-[#D8CEBE]"
        >
          <div className="relative z-10 max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C25110]">
                Etapa 04 · Media Kit &amp; Alianzas
              </span>
              <h2
                id="maint-sponsors-heading"
                className="heading-section font-bold text-[#181614]"
              >
                ¿Tu marca impulsa hábitos reales, hidratación, calzado o
                bienestar? Trabajemos juntos.
              </h2>
              <p className="text-sm sm:text-base text-[#524B43] leading-relaxed">
                La comunidad de <strong>MiRutaFit</strong> confía en este
                espacio porque jamás promociono productos milagro ni atajos
                falsos. Integramos marcas éticas de alimentación limpia,
                hidratación, calzado deportivo y bienestar que sumen valor real.
              </p>

              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3 pt-1">
                <div className="rounded-2xl bg-[#161412] text-white p-4 sm:p-5 shadow-md">
                  <Users className="w-5 h-5 text-[#F47C2C] mb-1.5" />
                  <p className="font-serif text-xl sm:text-3xl font-bold">
                    {config.subscribersLabel}
                  </p>
                  <p className="text-xs text-[#B5AAA0] mt-0.5">
                    Seguidores orgánicos y comunidad fiel
                  </p>
                </div>
                <div className="rounded-2xl bg-[#161412] text-white p-4 sm:p-5 shadow-md">
                  <TrendingUp className="w-5 h-5 text-[#8AE08E] mb-1.5" />
                  <p className="font-serif text-xl sm:text-3xl font-bold">
                    100k–300k+
                  </p>
                  <p className="text-xs text-[#B5AAA0] mt-0.5">
                    Alcance orgánico en videos destacados
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFFDF9] border border-[#D8CEBE] p-4 text-xs text-[#524B43] flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-[#3A5A38] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#181614]">
                    Filtro ético estricto:
                  </strong>{" "}
                  Cero quemadores mágicos, tés laxantes, apuestas ni dietas
                  extremas.
                </span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SponsorForm sponsorsEmail={config.sponsorsEmail} />
            </div>
          </div>
        </section>

        {/* =========================================================
            ETAPA 05 (FULL HEIGHT · ÚLTIMA) · TUS CALORÍAS, PASOS E IMC + PIE LEGAL
            ========================================================= */}
        <section
          id="calculadora"
          tabIndex={-1}
          className="relative min-h-dvh flex flex-col justify-between overflow-clip bg-[#0F0E0D] bg-tech-grid-dark text-[#FAF6F0] pt-14 sm:pt-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-[42rem] h-[24rem] rounded-full bg-[radial-gradient(circle,rgba(224,99,26,0.18)_0%,transparent_70%)] blur-3xl"
          />
          <TopographicBackdrop tone="dark" />

          <div className="relative z-10 max-w-3xl w-full mx-auto px-4 sm:px-6 my-auto pb-16 space-y-8">
            <div className="text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F47C2C]">
                Etapa 05 · Punto de Partida Gratuito
              </span>
              <h2 className="heading-section font-bold text-white">
                Conoce tus Calorías, Ruta de Pasos e IMC sin caer en extremos
              </h2>
              <p className="text-sm sm:text-base text-[#C8BEB2] max-w-xl mx-auto">
                Calcula gratis tu gasto energético real y recibe en tu correo tu
                respaldo personalizado junto con la{" "}
                <strong className="text-white">
                  Guía Rápida de Arranque de MiRutaFit
                </strong>
                .
              </p>
            </div>

            <CalorieCalculator theme="dark" />
          </div>

          {/* PIE LEGAL Y EDITORIAL BLINDADO (CERO PRESCRIPCIÓN MÉDICA) */}
          <footer className="relative z-10 border-t border-white/10 bg-[#0A0908]/90">
            <div className="max-w-5xl w-full mx-auto px-5 py-8 space-y-3 text-center">
              <p className="inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                <ShieldCheck
                  className="w-4 h-4 text-[#F47C2C]"
                  aria-hidden="true"
                />
                <span>
                  MiRutaFit · Comunidad de Hábitos, Disciplina, Pasos y
                  Accountability
                </span>
              </p>
              <p className="text-xs text-[#9D9388] leading-relaxed max-w-2xl mx-auto">
                Aviso legal y de salud: Todo el contenido, calculadoras, guías y
                experiencias compartidas en MiRutaFit tienen carácter
                estrictamente educativo y motivacional basado en un proceso
                personal (+40 kg menos). No constituyen diagnóstico, tratamiento
                ni prescripción médica o nutricional clínica. Ante cualquier
                patología o condición de salud, consulta siempre con un médico
                especialista.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#857B70] pt-1">
                <span>© MiRutaFit · Empieza con lo que tienes</span>
                <span aria-hidden="true">·</span>
                <Link
                  href="/terminos"
                  className="underline hover:text-white transition"
                >
                  Términos
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  href="/privacidad"
                  className="underline hover:text-white transition"
                >
                  Privacidad
                </Link>
              </div>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
