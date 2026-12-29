"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Flame,
  Heart,
  LockOpen,
  LogIn,
  LogOut,
  Shield,
  Smartphone,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";
import { BookChapterData, SiteConfigData } from "@/lib/default-data";
import { UserRecord } from "@/lib/store";
import { CalorieCalculator } from "./CalorieCalculator";
import { SponsorForm } from "./SponsorForm";
import { SupportBlock } from "./SupportBlock";
import { LoginModal } from "./LoginModal";
import { CheckoutModal } from "./CheckoutModal";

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
    <div className="min-h-dvh flex flex-col">
      {/* Aviso superior para el Admin cuando el Modo Mantenimiento está activo para el público */}
      {config.maintenanceMode && currentUser?.role === "ADMIN" && (
        <div className="bg-[#1E1B18] text-[#FAF6F0] text-xs px-4 py-2 border-b border-[#3A342E]">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              ✨ <strong>Modo Sorpresa / Mantenimiento ACTIVO:</strong> el
              público solo ve la portada de anuncio; tú ves la web completa por
              ser Admin.
            </span>
            <div className="flex items-center gap-4">
              <Link
                href="/?preview_maintenance=1"
                className="underline font-semibold text-[#E07A59]"
              >
                Ver cómo la ve el público →
              </Link>
              <Link href="/admin" className="underline font-semibold">
                Cambiar en Admin
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Barra superior para lectores que ya iniciaron sesión */}
      {currentUser && (
        <div className="bg-olive text-white text-xs sm:text-sm px-4 py-2.5">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              Hola,{" "}
              <strong>{currentUser.name || currentUser.email}</strong> ·{" "}
              {hasAccess
                ? "Tienes acceso completo a DEJAR DE ESPERAR."
                : "Sesión iniciada (puedes leer el Cap. 1 gratis o desbloquear el libro completo)."}
            </span>
            <div className="flex items-center gap-4">
              {hasAccess && (
                <Link
                  href={continueHref}
                  className="font-semibold underline underline-offset-4"
                >
                  {latestProgress
                    ? `Continuar leyendo (${latestProgress.progressPercent}%) →`
                    : "Ir al lector completo →"}
                </Link>
              )}
              {currentUser.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="rounded-full bg-white/20 px-3 py-0.5 font-semibold hover:bg-white/30 transition"
                >
                  Panel Admin
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-full bg-black/20 hover:bg-black/30 px-3 py-0.5 font-semibold transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salir</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navbar Editorial */}
      <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur-md border-b border-warm-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-3">
          <a href="#inicio" className="flex items-center gap-2.5 group">
            <span className="w-9 h-9 rounded-xl bg-ink text-paper font-serif font-bold text-lg inline-flex items-center justify-center">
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
            aria-label="Secciones principales"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary"
          >
            <a href="#historia" className="hover:text-ink transition">
              Mi Historia
            </a>
            <a href="#libro" className="hover:text-ink transition">
              El Libro
            </a>
            <a href="#comunidad" className="hover:text-ink transition">
              Redes
            </a>
            <a href="#apoyar" className="hover:text-ink transition">
              Apoyar
            </a>
            <a href="#sponsors" className="hover:text-ink transition">
              Sponsors
            </a>
            <a href="#calculadora" className="hover:text-ink transition">
              Tus Calorías
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {currentUser ? (
              <Link
                href={hasAccess ? continueHref : "/leer"}
                className="min-h-10 inline-flex items-center gap-2 rounded-full border border-warm-border bg-card px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-sand/60 transition"
              >
                <BookOpen className="w-4 h-4 text-terracotta" aria-hidden="true" />
                <span>{hasAccess ? "Mi Libro" : "Lector"}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="min-h-10 inline-flex items-center gap-1.5 rounded-full border border-warm-border bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-sand/60 transition cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-terracotta" aria-hidden="true" />
                <span>Ya compré</span>
              </button>
            )}

            {!hasAccess && (
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="min-h-10 inline-flex items-center gap-1.5 rounded-full bg-terracotta text-white px-4 py-2 text-xs sm:text-sm font-semibold hover:bg-terracotta-dark transition cursor-pointer"
              >
                <span>Libro · ${config.bookPriceUsd.toFixed(2)}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="inicio" className="flex-1">
        {/* HERO EDITORIAL HUMANO */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-16 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <h1 className="heading-hero font-bold text-ink">
                No necesitas tener la vida resuelta para empezar. Necesitas{" "}
                <span className="text-terracotta italic font-semibold">
                  empezar
                </span>{" "}
                para recuperar tu vida.
              </h1>

              <div className="prose-editorial space-y-3 text-base sm:text-lg text-ink-secondary">
                <p>
                  En mi peor momento llegué a pesar <strong>198 kilos</strong> y
                  hasta perdí la movilidad para caminar con normalidad. Viví
                  atrapado en un vaivén agotador: perdía peso, lo volvía a ganar
                  y todo iba a peor. Hasta que aprendí la verdad que casi nadie
                  te enseña:{" "}
                  <strong>
                    esperar condiciones perfectas —o querer cambiar a los
                    golpes— siempre te devuelve al punto cero
                  </strong>
                  . Desde febrero llevo más de 40 kg menos a mi propio ritmo, y
                  en este libro plasmé con todo el cariño lo que por fin me
                  llevó a recuperar mi vida.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                {hasAccess ? (
                  <Link
                    href={continueHref}
                    className="min-h-13 inline-flex items-center justify-center gap-2.5 rounded-full bg-terracotta text-white font-semibold px-7 py-3.5 text-base hover:bg-terracotta-dark transition shadow-sm"
                  >
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                    <span>Continuar leyendo mi libro</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="min-h-13 inline-flex items-center justify-center gap-2.5 rounded-full bg-terracotta text-white font-semibold px-7 py-3.5 text-base hover:bg-terracotta-dark transition shadow-sm cursor-pointer"
                  >
                    <span>
                      Obtener el libro · ${config.bookPriceUsd.toFixed(2)} USD
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}

                <Link
                  href={`/leer/${firstFreeChapter.slug}`}
                  className="min-h-13 inline-flex items-center justify-center gap-2 rounded-full bg-card border border-warm-border text-ink font-semibold px-6 py-3.5 text-base hover:bg-sand/70 transition"
                >
                  <LockOpen className="w-4 h-4 text-olive" aria-hidden="true" />
                  <span>Leer Prólogo + Cap. 1 Gratis</span>
                </Link>
              </div>

              {enabledPaymentLabels.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs sm:text-sm text-ink-muted">
                  {enabledPaymentLabels.map((label, idx) => (
                    <span key={label} className="inline-flex items-center gap-3">
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>{label}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* MOCKUP EDITORIAL 3D DEL LIBRO */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm">
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-[2.2rem] bg-gradient-to-br from-terracotta/15 via-sand to-olive/15 blur-xl"
                />
                <div className="relative rounded-[1.8rem] bg-[#211E1B] text-[#FAF6F0] p-7 sm:p-8 shadow-2xl border border-[#3A342E] overflow-hidden">
                  {/* Lomo sutil del libro */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/50 via-white/10 to-transparent"
                  />

                  <div className="pl-2 space-y-6">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#D7C8B6]">
                      <span>MiRutaFit · Edición Digital</span>
                      <span>{config.bookPagesCount} págs.</span>
                    </div>

                    <div className="space-y-3 py-4 border-y border-[#3B352F]">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E07A59]">
                        Mentalidad · Proceso Real · 8 Reglas
                      </p>
                      <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-[1.06] tracking-tight text-[#FAF6F0]">
                        {config.bookTitle}
                      </h2>
                      <p className="font-book text-sm text-[#D8CFC3] leading-relaxed">
                        {config.bookSubtitle}
                      </p>
                    </div>

                    <div className="space-y-2.5 text-xs text-[#CFC5B7]">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-[#E07A59] shrink-0" />
                        <span>
                          Lectura cómoda en celular o PC (modo papel, sepia y noche)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {config.allowPdfDownload ? (
                          <>
                            <Download className="w-4 h-4 text-[#9DC19B] shrink-0" />
                            <span>
                              Incluye descarga en PDF con tu nombre
                            </span>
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
                        className="rounded-full bg-[#FAF6F0] text-[#1E1B18] text-xs font-bold px-4 py-2.5 hover:bg-[#EFE7DC] transition"
                      >
                        Probar Cap. 1 →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HISTORIA Y ESPEJO EMOCIONAL */}
        <section
          id="historia"
          className="bg-sand/65 border-y border-warm-border py-16 sm:py-22"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-3xl space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
                La verdad que casi nadie te dice
              </span>
              <h2 className="heading-section font-bold text-ink">
                No fallas porque te falte fuerza de voluntad. Fallas porque intentas cambiar peleándote con tu realidad.
              </h2>
              <p className="text-base text-ink-secondary leading-relaxed">
                ¿Cuántos lunes has prometido cambiarlo todo de golpe, duraste
                dos semanas a punta de presión y, al primer día agotador,
                tiraste la toalla sintiéndote peor que al principio? Yo viví en
                ese ciclo durante años.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="rounded-3xl bg-card border border-warm-border p-6 sm:p-7 space-y-3">
                <span className="inline-block font-serif text-sm font-bold text-terracotta bg-terracotta/10 px-3 py-1 rounded-full">
                  1 · El punto de quiebre
                </span>
                <h3 className="font-serif text-xl font-semibold text-ink">
                  De espectador de mi propia vida a volver a ser mi prioridad
                </h3>
                <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                  Entre jornadas de 15 horas sentado trabajando y dedicándole
                  todo mi tiempo a los demás, dejé de verme, dejé de atenderme y
                  me puse de último en la fila. Después de miles de intentos
                  fallidos entendí que no podía seguir dejándome para después.
                </p>
              </article>

              <article className="rounded-3xl bg-card border border-warm-border p-6 sm:p-7 space-y-3">
                <span className="inline-block font-serif text-sm font-bold text-ink bg-sand px-3 py-1 rounded-full">
                  2 · La filosofía MiRutaFit
                </span>
                <h3 className="font-serif text-xl font-semibold text-ink">
                  ¿Por qué aquí no doy &ldquo;recetas mágicas&rdquo;?
                </h3>
                <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                  Casi todas las dietas funcionan y casi todo ejercicio sirve…
                  pero no todo le funciona a todo el mundo. El verdadero cambio
                  no está en copiar un menú secreto, sino en trabajar tu mente
                  para encontrar lo que se adapta a ti y saber sostenerlo en el
                  tiempo.
                </p>
              </article>

              <article className="rounded-3xl bg-card border border-olive/30 p-6 sm:p-7 space-y-3">
                <span className="inline-block font-serif text-sm font-bold text-olive bg-olive-soft px-3 py-1 rounded-full">
                  3 · El verdadero motor
                </span>
                <h3 className="font-serif text-xl font-semibold text-ink">
                  Progresar incluso cuando no hay ánimo ni escenario ideal
                </h3>
                <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                  Sin gimnasios privados, sin dinero de sobra y atravesando
                  meses enteros sin ánimos ni fuerza de voluntad. Lo que me
                  permite seguir avanzando no es la motivación: son reglas
                  mentales que quiero compartir para que más personas podamos
                  cambiar juntos.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* EL LIBRO: DEJAR DE ESPERAR */}
        <section id="libro" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
                300 Páginas · 26 Capítulos + 8 Reglas del Camino
              </span>
              <h2 className="heading-section font-bold text-ink">
                No es un libro de dieta. Es un mapa para salir del &ldquo;algún día&rdquo; aunque hoy tengas todo en contra.
              </h2>
              <p className="text-base text-ink-secondary leading-relaxed">
                Quizá tu batalla hoy sea perder 15, 30 o 50 kilos. O quizá sea{" "}
                <strong>
                  retomar esos estudios, lanzar ese proyecto, salir de una
                  rutina que te apaga o volver a respetarte
                </strong>
                . En <em>{config.bookTitle}</em> abro en canal lo que viví y las
                herramientas internas que me sacaron de la parálisis.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                {BOOK_INTRIGUE_CARDS.map((card) => (
                  <div
                    key={card.tag}
                    className="rounded-2xl bg-card border border-warm-border p-4 space-y-1.5"
                  >
                    <span className="font-serif text-xs font-bold text-terracotta">
                      {card.tag}
                    </span>
                    <h3 className="font-serif font-semibold text-base text-ink">
                      {card.title}
                    </h3>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tarjeta de compra y vista previa Cap. 1 */}
            <div className="lg:col-span-6 rounded-3xl bg-card border border-warm-border p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-warm-border">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-olive">
                    Edición Digital Oficial
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-ink mt-0.5">
                    {config.allowPdfDownload
                      ? "Lector Web + PDF Personalizado"
                      : "Acceso Permanente al Lector Digital"}
                  </h3>
                </div>
                <div className="text-end">
                  <span className="text-xs line-through text-ink-muted block">
                    ${config.bookRegularPriceUsd.toFixed(2)} USD
                  </span>
                  <span className="font-serif text-3xl font-bold text-terracotta">
                    ${config.bookPriceUsd.toFixed(2)}
                  </span>
                </div>
              </div>

              <ul className="space-y-3 text-sm text-ink-secondary">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-olive shrink-0 mt-0.5" />
                  <span>
                    <strong>Léelo directo en tu teléfono, tablet o PC:</strong>{" "}
                    letra ajustable, tema papel/sepia/noche y guardado
                    automático de por dónde vas ({config.bookPagesCount}{" "}
                    páginas).
                  </span>
                </li>
                {config.allowPdfDownload && (
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-olive shrink-0 mt-0.5" />
                    <span>
                      <strong>Descarga tu PDF personal:</strong> con sello a tu
                      nombre para lectura offline.
                    </span>
                  </li>
                )}
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-olive shrink-0 mt-0.5" />
                  <span>
                    <strong>Cero contraseñas complicadas:</strong> entras con 1
                    toque usando Google o un código rápido a tu correo.
                  </span>
                </li>
                {enabledPaymentLabels.length > 0 && (
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-olive shrink-0 mt-0.5" />
                    <span>
                      <strong>Métodos disponibles:</strong>{" "}
                      {enabledPaymentLabels.join(" · ")}.
                    </span>
                  </li>
                )}
              </ul>

              {/* Mini adelanto del Prólogo + Capítulo 1 */}
              <div className="rounded-2xl bg-paper border border-warm-border p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wider text-terracotta">
                    Haz la prueba sin pagar un centavo
                  </span>
                  <span className="text-ink-muted">Sin registro · 13 min</span>
                </div>
                <p className="font-serif font-semibold text-base text-ink">
                  Lee gratis el Prólogo y el Capítulo 1: &ldquo;El peso de la silla&rdquo;
                </p>
                <p className="font-book text-sm text-ink-secondary leading-relaxed">
                  Si al terminar el primer capítulo no sientes que estas páginas
                  describen exactamente lo que llevas tiempo postergando, no
                  compres el libro. Así de simple.
                </p>
                <Link
                  href={`/leer/${firstFreeChapter.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-olive hover:underline pt-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Empezar a leer gratis ahora mismo →</span>
                </Link>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                {hasAccess ? (
                  <Link
                    href={continueHref}
                    className="flex-1 min-h-12 rounded-full bg-olive text-white font-semibold px-6 py-3.5 text-center hover:opacity-95 transition"
                  >
                    Abrir mi libro completo 📖
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="flex-1 min-h-12 rounded-full bg-terracotta text-white font-semibold px-6 py-3.5 hover:bg-terracotta-dark transition cursor-pointer"
                  >
                    Comprar ahora por ${config.bookPriceUsd.toFixed(2)} USD
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* COMUNIDAD Y REDES SOCIALES */}
        <section
          id="comunidad"
          className="bg-sand/55 border-y border-warm-border py-16 sm:py-22"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
                Comunidad MiRutaFit
              </span>
              <h2 className="heading-section font-bold text-ink">
                Somos {config.subscribersLabel} personas entendiendo que cada proceso es único
              </h2>
            </div>
            <p className="text-sm text-ink-secondary max-w-sm">
              El 90% de mis videos van directo a la mente, la motivación real y
              desmontar la prisa; el otro 10%, a cómo aplico el déficit en mi
              día a día.
            </p>
          </div>

          <div
            className={`grid grid-cols-1 ${
              config.instagramUrl ? "sm:grid-cols-3" : "sm:grid-cols-2"
            } gap-5`}
          >
            <a
              href={config.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-3xl bg-card border border-warm-border p-6 hover:border-terracotta transition flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink">
                  <Video className="w-4 h-4 text-terracotta" />
                  TikTok Oficial
                </span>
                <ExternalLink className="w-4 h-4 text-ink-muted group-hover:text-terracotta transition" />
              </div>
              <div>
                <p className="font-serif text-xl font-bold text-ink">
                  Reflexiones diarias sin filtro
                </p>
                <p className="text-sm text-ink-secondary mt-1">
                  Videos con picos de 100k y 300k+ vistas hablando claro sobre
                  paciencia, recaídas y constancia.
                </p>
              </div>
            </a>

            <a
              href={config.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-3xl bg-card border border-warm-border p-6 hover:border-terracotta transition flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink">
                  <Flame className="w-4 h-4 text-terracotta" />
                  YouTube Oficial
                </span>
                <ExternalLink className="w-4 h-4 text-ink-muted group-hover:text-terracotta transition" />
              </div>
              <div>
                <p className="font-serif text-xl font-bold text-ink">
                  Charlas a fondo y proceso completo
                </p>
                <p className="text-sm text-ink-secondary mt-1">
                  El archivo vivo desde mis primeros meses hasta hoy: lo que
                  funcionó, lo que cambié y por qué.
                </p>
              </div>
            </a>

            {config.instagramUrl && (
              <a
                href={config.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-3xl bg-card border border-warm-border p-6 hover:border-terracotta transition flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink">
                    <Heart className="w-4 h-4 text-terracotta" />
                    Instagram
                  </span>
                  <ExternalLink className="w-4 h-4 text-ink-muted group-hover:text-terracotta transition" />
                </div>
                <div>
                  <p className="font-serif text-xl font-bold text-ink">
                    Cercanía y actualizaciones
                  </p>
                  <p className="text-sm text-ink-secondary mt-1">
                    Avances, preguntas de la comunidad y detrás de cámaras de
                    MiRutaFit.
                  </p>
                </div>
              </a>
            )}
          </div>
          </div>
        </section>

        {/* APOYO VOLUNTARIO / DONACIONES */}
        <section id="apoyar" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-22">
          <SupportBlock
            config={config}
            effectiveBcvRate={effectiveBcvRate}
            paypalClientId={paypalClientId}
          />
        </section>

        {/* SPONSORS & MEDIA KIT */}
        <section
          id="sponsors"
          className="bg-sand/70 border-y border-warm-border py-16 sm:py-24"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
                Media Kit &amp; Alianzas
              </span>
              <h2 className="heading-section font-bold text-ink">
                ¿Tu marca promueve bienestar real y honesto? Trabajemos juntos.
              </h2>
              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                Mi audiencia confía en <strong>MiRutaFit</strong> porque jamás
                recomiendo productos milagro ni atajos falsos. Si tienes una
                marca de alimentación saludable, equipamiento, ropa deportiva,
                tecnología o bienestar que encaje con un proceso real, podemos
                crear contenido orgánico que conecte de verdad.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-1">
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
              </div>

              <div className="rounded-2xl bg-card/80 border border-warm-border p-4 text-xs text-ink-secondary flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-olive shrink-0 mt-0.5" />
                <span>
                  <strong>Política ética de marca:</strong> No promociono
                  quemadores mágicos, tés laxantes, apuestas ni dietas extremas.
                </span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SponsorForm sponsorsEmail={config.sponsorsEmail} />
            </div>
          </div>
        </section>

        {/* HERRAMIENTA GRATUITA AL FINAL: TUS CALORÍAS E IMC */}
        <section
          id="calculadora"
          className="py-16 sm:py-24"
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-olive">
                Herramienta Gratuita · Calorías e IMC
              </span>
              <h2 className="heading-section font-bold text-ink">
                Conoce tus calorías diarias e IMC sin caer en extremos
              </h2>
              <p className="text-base text-ink-secondary max-w-xl mx-auto">
                Una referencia práctica para entender cuánta energía usa tu
                cuerpo hoy, sin inventar dietas locas ni recortes absurdos.
              </p>
            </div>

            <CalorieCalculator onOpenBook={() => setCheckoutOpen(true)} />
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#1E1B18] text-[#D8CFC3] py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-md">
            <p className="font-serif text-xl font-bold text-white">MiRutaFit</p>
            <p className="text-xs text-[#A89E91] leading-relaxed">
              Contenido educativo y motivacional basado en mi experiencia
              personal perdiendo +40 kg. No sustituye el consejo médico ni
              nutricional profesional.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
            <Link href="/leer" className="hover:text-white transition">
              Lector del Libro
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
