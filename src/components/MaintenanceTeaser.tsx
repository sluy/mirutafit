"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  ExternalLink,
  Eye,
  Flame,
  Footprints,
  Heart,
  Lock,
  Shield,
  ShieldCheck,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";
import { SiteConfigData } from "@/lib/default-data";
import { CalorieCalculator } from "./CalorieCalculator";
import { SponsorForm } from "./SponsorForm";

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
    <div className="min-h-dvh flex flex-col justify-between bg-paper text-ink relative overflow-hidden">
      {/* Barra flotante solo cuando el Admin está previsualizando la pantalla pública */}
      {isAdminPreview && (
        <div className="relative z-30 bg-ink text-paper text-xs sm:text-sm px-4 py-2.5">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#E07A59]" />
              <span>
                Vista previa: <strong>Así ve el público mirutafit.com</strong>{" "}
                en esta fase de Prelanzamiento &amp; Captura VIP.
              </span>
            </span>
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="font-semibold underline underline-offset-4 hover:text-[#E07A59]"
              >
                Volver a vista con carrito (Admin) →
              </Link>
              <Link
                href="/admin"
                className="rounded-full bg-white/15 px-3 py-0.5 font-semibold hover:bg-white/25 transition"
              >
                Panel Admin
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Halos cálidos decorativos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[44rem] h-[44rem] rounded-full bg-gradient-to-b from-terracotta/14 via-sand/65 to-transparent blur-3xl"
      />

      {/* Cabecera estilo One-Page de Autoridad (Tus Calorías al final) */}
      <header className="sticky top-0 z-30 bg-paper/92 backdrop-blur-md border-b border-warm-border">
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a href="#inicio" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-ink text-paper font-serif font-bold text-lg inline-flex items-center justify-center shadow-2xs">
              M
            </span>
            <div>
              <span className="font-serif font-bold text-lg tracking-tight text-ink block leading-none">
                MiRutaFit
              </span>
              <span className="text-[11px] text-ink-muted block mt-0.5">
                {config.brandTagline}
              </span>
            </div>
          </a>

          <nav
            aria-label="Navegación rápida"
            className="flex items-center gap-3 sm:gap-6 text-xs sm:text-sm font-semibold text-ink-secondary"
          >
            <a
              href="#inicio"
              className="hidden sm:inline hover:text-ink transition"
            >
              Filosofía
            </a>
            <a
              href="#fundadores"
              className="text-terracotta hover:text-terracotta-dark transition"
            >
              Lista VIP
            </a>
            <a href="#sponsors" className="hover:text-ink transition">
              Sponsors
            </a>
            <a href="#calculadora" className="hover:text-ink transition">
              Tus Calorías
            </a>
          </nav>

          <a
            href="#fundadores"
            className="hidden md:inline-flex items-center gap-2 rounded-full bg-ink text-paper px-3.5 py-1.5 text-xs font-semibold hover:opacity-90 transition"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E07A59] opacity-80" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E07A59]" />
            </span>
            <span>Apertura Fundadores pronto</span>
          </a>
        </div>
      </header>

      {/* CUERPO PRINCIPAL ONE-PAGE DE AUTORIDAD */}
      <main
        id="inicio"
        className="relative z-10 max-w-4xl w-full mx-auto px-4 sm:px-5 py-10 sm:py-14 space-y-10"
      >
        {/* 1. HERO DE AUTORIDAD: MENTALIDAD + HÁBITOS + +40 KG MENOS */}
        <section className="rounded-[2rem] bg-card border border-warm-border p-7 sm:p-12 shadow-xl space-y-8">
          <div className="space-y-5">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-terracotta/10 border border-terracotta/20 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-terracotta">
              <span>+40 kg perdidos en proceso real</span>
              <span aria-hidden="true">·</span>
              <span>Mentalidad &amp; Hábitos</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-ink text-balance">
              Tu cuerpo no cambia a los golpes. Cambia cuando{" "}
              <span className="text-terracotta italic">ordenas tu mente</span> y
              construyes hábitos que sobreviven a un mal día.
            </h1>

            <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-3xl">
              Pasé de quedarme sin aire a los cien pasos y abandonar cada lunes,
              a perder <strong>más de 40 kg</strong> sin fórmulas mágicas, sin
              gimnasios de lujo y sin vivir esclavo de una dieta extrema. Cuando
              dejas de esperar condiciones perfectas y trabajas lo mental, la
              constancia deja de ser un castigo y se vuelve tu nuevo estándar.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
              <a
                href="#fundadores"
                className="min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-terracotta hover:bg-terracotta-dark text-white font-semibold px-6 py-3 text-sm sm:text-base transition shadow-xs"
              >
                <span>Entrar a la Lista VIP Fundadora</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#calculadora"
                className="min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-paper border border-warm-border hover:bg-sand/70 text-ink font-semibold px-6 py-3 text-sm sm:text-base transition"
              >
                <span>Calcular mis Calorías, Pasos e IMC gratis</span>
              </a>
            </div>
          </div>

          {/* 3 PILARES DE PODER: EL MENTAL + HÁBITOS + CONSTANCIA */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <article className="rounded-2xl bg-paper border border-warm-border p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-terracotta">
                <Brain className="w-4 h-4" aria-hidden="true" />
                <span>01 · El Mental Primero</span>
              </div>
              <h2 className="font-serif text-lg font-bold text-ink">
                Apagar las negociaciones con tus excusas
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                Ningún plan físico dura si tu cabeza te sabotea al primer martes
                cansado. Primero cambias cómo te hablas y cómo decides.
              </p>
            </article>

            <article className="rounded-2xl bg-paper border border-warm-border p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-olive">
                <Footprints className="w-4 h-4" aria-hidden="true" />
                <span>02 · Hábitos Sin Fricción</span>
              </div>
              <h2 className="font-serif text-lg font-bold text-ink">
                Pasos diarios, comida real y entorno a favor
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                Caminar todos los días, hidratarte y comer simple con lo que
                tienes hoy. Sin menús imposibles ni terrorismo nutricional.
              </p>
            </article>

            <article className="rounded-2xl bg-paper border border-warm-border p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink">
                <Flame className="w-4 h-4 text-terracotta" aria-hidden="true" />
                <span>03 · Disciplina Sostenible</span>
              </div>
              <h2 className="font-serif text-lg font-bold text-ink">
                +40 kg menos sin carreras ni rebotes
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                Progresión por encima de perfección: quince minutos cumplidos
                hoy valen más que dos horas prometidas para un lunes que nunca
                llega.
              </p>
            </article>
          </div>

          {/* CAJA DE PREMURA / ACCESO ANTICIPADO: LIBRO + GRUPO FUNDADOR */}
          <div
            id="fundadores"
            className="scroll-mt-24 rounded-3xl bg-[#1E1B18] text-[#FAF6F0] p-6 sm:p-8 space-y-5"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#E07A59]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Próxima Apertura · Cupos Fundadores Limitados</span>
              </div>
              <h2
                id="vip-form-heading"
                className="font-serif text-2xl sm:text-3xl font-bold text-white leading-tight"
              >
                Estamos a días de abrir el Libro Oficial y la Cohorte Fundadora.
              </h2>
              <p className="text-sm text-[#D6CDC0] leading-relaxed max-w-2xl">
                Estoy terminando de preparar una apertura muy especial: mi libro
                completo <strong className="text-white">DEJAR DE ESPERAR</strong>{" "}
                (las 8 reglas mentales detrás de mis +40 kg menos) y el{" "}
                <strong className="text-white">
                  primer Grupo Fundador de hábitos, pasos y acompañamiento
                </strong>
                . Anótate gratis en la Lista VIP para recibir acceso anticipado
                y condiciones de fundador antes de abrir al público.
              </p>
            </div>

            {saved ? (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-2xl bg-[#2A3B29] border border-[#4D6B4B] px-4 py-4 text-sm font-medium text-[#E5F2E4]"
              >
                <CheckCircle2
                  className="w-5 h-5 shrink-0 text-[#9DC19B]"
                  aria-hidden="true"
                />
                <span>
                  ¡Estás dentro de la Lista VIP Fundadora! Revisa tu bandeja de
                  correo porque ya te envié la confirmación oficial.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleJoinVip}
                method="POST"
                action="/api/leads"
                aria-labelledby="vip-form-heading"
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
              >
                <div className="sm:col-span-5 flex flex-col gap-1.5">
                  <label
                    htmlFor="vip-email"
                    className="text-xs font-semibold text-[#EAE2D6]"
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
                    className="min-h-12 w-full rounded-xl border border-[#3E3832] bg-[#2B2622] px-4 py-2.5 text-sm text-white placeholder:text-[#8E8478]"
                  />
                </div>

                <div className="sm:col-span-4 flex flex-col gap-1.5">
                  <label
                    htmlFor="vip-contact"
                    className="text-xs font-semibold text-[#EAE2D6]"
                  >
                    WhatsApp o @Telegram{" "}
                    <span className="text-[#A89E91] font-normal">(opcional)</span>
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
                    className="min-h-12 w-full rounded-xl border border-[#3E3832] bg-[#2B2622] px-4 py-2.5 text-sm text-white placeholder:text-[#8E8478]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-12 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white font-semibold px-5 py-2.5 text-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {loading ? "Reservando..." : "Reservar lugar VIP"}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* REDES OFICIALES (TikTok + YouTube + Instagram automático cuando esté en Admin) */}
          <div className="space-y-3.5 pt-1">
            <p className="text-xs font-bold uppercase tracking-widest text-ink-muted">
              Acompaña el proceso diario en mis canales oficiales:
            </p>

            <div
              className={`grid grid-cols-1 ${
                config.instagramUrl ? "sm:grid-cols-3" : "sm:grid-cols-2"
              } gap-4`}
            >
              <a
                href={config.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl bg-[#1E1B18] text-[#FAF6F0] p-5 hover:bg-[#2B2622] transition flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-xl bg-white/10 inline-flex items-center justify-center text-[#E07A59]">
                    <Video className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#C9BFB2] block">
                      Comunidad · {config.subscribersLabel}
                    </span>
                    <span className="font-serif text-lg font-bold text-white block">
                      TikTok Oficial
                    </span>
                  </div>
                </div>
                <ExternalLink
                  className="w-4 h-4 text-[#A89E91] group-hover:text-white group-hover:translate-x-0.5 transition shrink-0"
                  aria-hidden="true"
                />
              </a>

              <a
                href={config.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl bg-terracotta text-white p-5 hover:bg-terracotta-dark transition flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-xl bg-white/15 inline-flex items-center justify-center text-white">
                    <Flame className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-white/85 block">
                      Mentalidad y charlas a fondo
                    </span>
                    <span className="font-serif text-lg font-bold text-white block">
                      Canal de YouTube
                    </span>
                  </div>
                </div>
                <ExternalLink
                  className="w-4 h-4 text-white/80 group-hover:text-white group-hover:translate-x-0.5 transition shrink-0"
                  aria-hidden="true"
                />
              </a>

              {config.instagramUrl && (
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl bg-olive text-white p-5 hover:opacity-95 transition flex items-center justify-between gap-4 shadow-xs"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="w-11 h-11 rounded-xl bg-white/15 inline-flex items-center justify-center text-white">
                      <Heart className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-white/85 block">
                        Reels diarios y contacto
                      </span>
                      <span className="font-serif text-lg font-bold text-white block">
                        Instagram Oficial
                      </span>
                    </div>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 text-white/80 group-hover:text-white group-hover:translate-x-0.5 transition shrink-0"
                    aria-hidden="true"
                  />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* 2. MEDIA KIT & SPONSORS (SIN RASTRO DE DONACIONES) */}
        <section
          id="sponsors"
          aria-labelledby="maint-sponsors-heading"
          className="scroll-mt-20 rounded-3xl bg-sand/70 border border-warm-border p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
              Media Kit &amp; Alianzas Comerciales
            </span>
            <h2
              id="maint-sponsors-heading"
              className="font-serif text-2xl sm:text-3xl font-bold text-ink"
            >
              ¿Tu marca impulsa hábitos reales, hidratación, calzado o bienestar?
              Conversemos.
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              La audiencia de <strong>MiRutaFit</strong> confía en este espacio
              porque jamás promociono productos milagro ni atajos falsos.
              Colaboramos únicamente con marcas de alimentación real,
              hidratación, calzado, equipamiento y tecnología de bienestar
              alineadas con la disciplina sostenible.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="rounded-2xl bg-card border border-warm-border p-4">
                <Users className="w-5 h-5 text-terracotta mb-1" />
                <p className="font-serif text-2xl font-bold text-ink">
                  {config.subscribersLabel}
                </p>
                <p className="text-xs text-ink-muted">
                  Comunidad orgánica activa y alta retención
                </p>
              </div>
              <div className="rounded-2xl bg-card border border-warm-border p-4">
                <TrendingUp className="w-5 h-5 text-olive mb-1" />
                <p className="font-serif text-2xl font-bold text-ink">
                  100k–300k+
                </p>
                <p className="text-xs text-ink-muted">
                  Alcance orgánico en piezas destacadas
                </p>
              </div>
              <div className="rounded-2xl bg-card/90 border border-warm-border p-4 text-xs text-ink-secondary flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-olive shrink-0 mt-0.5" />
                <span>
                  <strong>Filtro ético estricto:</strong> Cero quemadores
                  mágicos, tés laxantes, apuestas ni dietas extremas.
                </span>
              </div>
            </div>
          </div>

          <SponsorForm sponsorsEmail={config.sponsorsEmail} />
        </section>

        {/* 3. CALCULADORA AL FINAL DE LA PÁGINA CON CAPTURA DE LEADS */}
        <section id="calculadora" className="scroll-mt-20">
          <CalorieCalculator />
        </section>
      </main>

      {/* PIE LEGAL Y EDITORIAL BLINDADO (CERO PRESCRIPCIÓN MÉDICA) */}
      <footer className="relative z-10 border-t border-warm-border bg-sand/45 mt-6">
        <div className="max-w-4xl w-full mx-auto px-5 py-8 space-y-3 text-center">
          <p className="inline-flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink">
            <ShieldCheck className="w-4 h-4 text-olive" aria-hidden="true" />
            <span>
              MiRutaFit · Comunidad de Hábitos, Disciplina, Pasos y
              Accountability
            </span>
          </p>
          <p className="text-xs text-ink-muted leading-relaxed max-w-2xl mx-auto">
            Aviso legal y de salud: Todo el contenido, calculadoras, guías y
            experiencias compartidas en MiRutaFit tienen carácter estrictamente
            educativo y motivacional basado en un proceso personal (+40 kg
            menos). No constituyen diagnóstico, tratamiento ni prescripción
            médica o nutricional clínica. Ante cualquier patología o condición
            de salud, consulta siempre con un médico especialista.
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-ink-muted pt-1">
            <span>© MiRutaFit</span>
            <span aria-hidden="true">·</span>
            <Link href="/terminos" className="underline hover:text-ink">
              Términos
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/privacidad" className="underline hover:text-ink">
              Privacidad
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
