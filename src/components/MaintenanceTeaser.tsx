"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Flame,
  Shield,
  Sparkles,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";
import { SiteConfigData } from "@/lib/default-data";
import { CalorieCalculator } from "./CalorieCalculator";
import { SupportBlock } from "./SupportBlock";
import { SponsorForm } from "./SponsorForm";

export function MaintenanceTeaser({
  config,
  effectiveBcvRate,
  paypalClientId,
  isAdminPreview = false,
}: {
  config: SiteConfigData;
  effectiveBcvRate: number;
  paypalClientId?: string;
  isAdminPreview?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleNotifyMe(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setSaved(true);
      setEmail("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh flex flex-col justify-between bg-paper text-ink relative overflow-hidden">
      {/* Barra flotante solo cuando el Admin está previsualizando la pantalla de mantenimiento */}
      {isAdminPreview && (
        <div className="relative z-30 bg-ink text-paper text-xs sm:text-sm px-4 py-2.5">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#E07A59]" />
              <span>
                Vista previa: <strong>Así ve el público mirutafit.com</strong>{" "}
                mientras el Modo Mantenimiento está activo.
              </span>
            </span>
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="font-semibold underline underline-offset-4 hover:text-[#E07A59]"
              >
                Volver a mi vista completa (Admin) →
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
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[42rem] h-[42rem] rounded-full bg-gradient-to-b from-terracotta/12 via-sand/60 to-transparent blur-3xl"
      />

      {/* Cabecera estilo One-Page con accesos rápidos */}
      <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur-md border-b border-warm-border">
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a href="#sorpresa" className="flex items-center gap-2.5">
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
            <a href="#sorpresa" className="hidden sm:inline hover:text-ink transition">
              Redes
            </a>
            <a
              href="#apoyar"
              className="text-terracotta hover:text-terracotta-dark transition"
            >
              Donaciones
            </a>
            <a href="#sponsors" className="hover:text-ink transition">
              Sponsors
            </a>
            <a href="#calculadora" className="hover:text-ink transition">
              Tus Calorías
            </a>
          </nav>

          <span className="hidden md:inline-flex items-center gap-2 rounded-full bg-card border border-warm-border px-3.5 py-1.5 text-xs font-semibold text-ink-secondary shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-terracotta opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-terracotta" />
            </span>
            <span>Preparando algo nuevo</span>
          </span>
        </div>
      </header>

      {/* Cuerpo central editorial */}
      <main id="sorpresa" className="relative z-10 max-w-4xl w-full mx-auto px-5 py-10 sm:py-14">
        <div className="rounded-[2rem] bg-card border border-warm-border p-7 sm:p-12 shadow-xl space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-terracotta">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Nueva etapa en camino</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-[1.1] tracking-tight text-ink text-balance">
              Estamos renovando la casa para traerte una{" "}
              <span className="text-terracotta italic">sorpresa</span> muy
              especial.
            </h1>

            <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-2xl">
              <strong>MiRutaFit</strong> está cambiando de piel. Estoy
              terminando de afinar un espacio nuevo con recursos gratuitos y
              algo muy personal en lo que llevo meses trabajando para quienes
              quieren construir un cambio real, a su ritmo y sin fórmulas
              mágicas.
            </p>
          </div>

          {/* Bloque principal de Redes: SOLO TikTok y YouTube */}
          <div className="space-y-3.5 pt-2">
            <p className="text-xs font-bold uppercase tracking-widest text-ink-muted">
              Sígueme y escríbeme por mis redes para enterarte primero:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <a
                href={config.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl bg-[#1E1B18] text-[#FAF6F0] p-5 hover:bg-[#2B2622] transition flex items-center justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-xl bg-white/10 inline-flex items-center justify-center text-[#E07A59]">
                    <Video className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#C9BFB2] block">
                      Comunidad principal · {config.subscribersLabel}
                    </span>
                    <span className="font-serif text-lg font-bold text-white block">
                      Sígueme en TikTok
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
                className="group rounded-2xl bg-terracotta text-white p-5 hover:bg-terracotta-dark transition flex items-center justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-xl bg-white/15 inline-flex items-center justify-center text-white">
                    <Flame className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-white/80 block">
                      Charlas y proceso a fondo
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
            </div>
          </div>

          {/* Captura opcional de correo para avisar el día de apertura */}
          <div className="pt-6 border-t border-warm-border">
            {saved ? (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-2xl bg-olive-soft/80 border border-olive/25 px-4 py-3.5 text-sm font-medium text-olive"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  ¡Anotado! Serás de los primeros en recibir el aviso apenas
                  abramos las puertas.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleNotifyMe}
                className="flex flex-col sm:flex-row sm:items-end gap-3"
              >
                <div className="flex-1 flex flex-col gap-1.5">
                  <label
                    htmlFor="maint-email"
                    className="text-xs font-semibold text-ink-secondary"
                  >
                    ¿Quieres que te avise por correo el día exacto del estreno?
                  </label>
                  <input
                    id="maint-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="tucorreo@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-warm-border bg-paper px-4 py-2.5 text-sm text-ink"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="min-h-12 rounded-xl bg-sand border border-warm-border hover:bg-warm-border/60 text-ink font-semibold px-6 py-2.5 text-sm transition cursor-pointer disabled:opacity-60 shrink-0"
                >
                  {loading ? "Guardando..." : "Avisarme del estreno"}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Apoyo, Sponsors y Calculadora gratuita al final mientras llega el lanzamiento */}
        <div className="mt-10 space-y-8">
          <section id="apoyar" className="scroll-mt-20">
            <SupportBlock
              config={config}
              effectiveBcvRate={effectiveBcvRate}
              paypalClientId={paypalClientId}
              compact
            />
          </section>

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
                ¿Tu marca promueve bienestar real y honesto? Trabajemos juntos.
              </h2>
              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                Mi comunidad confía en <strong>MiRutaFit</strong> porque jamás
                recomiendo productos milagro ni atajos falsos. Si tienes una
                marca de alimentación saludable, equipamiento, ropa deportiva,
                apps o bienestar alineada con un proceso real, conversemos.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-2xl bg-card border border-warm-border p-4">
                  <Users className="w-5 h-5 text-terracotta mb-1" />
                  <p className="font-serif text-2xl font-bold text-ink">
                    {config.subscribersLabel}
                  </p>
                  <p className="text-xs text-ink-muted">
                    Seguidores orgánicos en TikTok y comunidad
                  </p>
                </div>
                <div className="rounded-2xl bg-card border border-warm-border p-4">
                  <TrendingUp className="w-5 h-5 text-olive mb-1" />
                  <p className="font-serif text-2xl font-bold text-ink">
                    100k–300k+
                  </p>
                  <p className="text-xs text-ink-muted">
                    Vistas en videos destacados
                  </p>
                </div>
                <div className="rounded-2xl bg-card/90 border border-warm-border p-4 text-xs text-ink-secondary flex items-start gap-2.5">
                  <Shield className="w-4 h-4 text-olive shrink-0 mt-0.5" />
                  <span>
                    <strong>Ética de marca:</strong> Cero quemadores mágicos,
                    tés laxantes, apuestas ni dietas extremas.
                  </span>
                </div>
              </div>
            </div>

            <SponsorForm sponsorsEmail={config.sponsorsEmail} />
          </section>

          <section id="calculadora" className="scroll-mt-20">
            <CalorieCalculator />
          </section>
        </div>
      </main>

      {/* Pie limpio sin enlaces a admin */}
      <footer className="relative z-10 max-w-4xl w-full mx-auto px-5 pb-8 text-center text-xs text-ink-muted">
        <span>© MiRutaFit · Construyendo sin prisa</span>
      </footer>
    </div>
  );
}
