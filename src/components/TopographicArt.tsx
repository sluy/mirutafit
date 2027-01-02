"use client";

import { useEffect } from "react";

/**
 * Emblema vectorial inspirado directamente en el nuevo banner de YouTube/TikTok:
 * Sendero naranja cobre en ascenso + mancuerna en la ruta + cumbre de montaña.
 */
export function MiRutaFitCrest({
  className = "w-56 sm:w-72 h-auto",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 360 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`block ${className}`}
    >
      <defs>
        <linearGradient id="mrf-trail-left" x1="12" y1="54" x2="115" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F47C2C" stopOpacity="0" />
          <stop offset="35%" stopColor="#E0631A" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#F47C2C" />
        </linearGradient>
        <linearGradient id="mrf-trail-right" x1="278" y1="24" x2="348" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F47C2C" />
          <stop offset="70%" stopColor="#E0631A" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#F47C2C" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Tramo inicial del sendero hacia la mancuerna */}
      <path
        d="M14 55 C44 55, 58 41, 88 41"
        stroke="url(#mrf-trail-left)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Mancuerna minimalista naranja cobre */}
      <g stroke="#F47C2C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="93" y="33" width="4.5" height="16" rx="2" fill="#141210" />
        <rect x="99.5" y="29" width="5.5" height="24" rx="2.2" fill="#141210" />
        <line x1="105.5" y1="41" x2="119.5" y2="41" strokeWidth="3.2" />
        <rect x="120" y="29" width="5.5" height="24" rx="2.2" fill="#141210" />
        <rect x="127.5" y="33" width="4.5" height="16" rx="2" fill="#141210" />
      </g>

      {/* Ascenso central hacia la montaña */}
      <path
        d="M138 41 C176 41, 196 19, 224 19"
        stroke="#F47C2C"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Cumbre de montaña geométrica */}
      <g stroke="#F47C2C" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M229 34 L244 13 L253 25 L260 16 L274 34 Z" fill="#141210" />
        <path d="M240 19 L244 22 L248 18" strokeWidth="1.9" />
        <path d="M256.5 21 L260 23.5 L263.5 20.5" strokeWidth="1.8" />
      </g>

      {/* Descenso / horizonte derecho */}
      <path
        d="M279 20 C304 22, 316 53, 346 55"
        stroke="url(#mrf-trail-right)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Curvas de nivel topográficas + sendero punteado de expedición
 * para dar profundidad real a cada pantalla full-height sin cargar imágenes pesadas.
 */
export function TopographicBackdrop({
  tone = "dark",
}: {
  tone?: "dark" | "light";
}) {
  const strokeMain =
    tone === "dark" ? "rgba(244, 124, 44, 0.16)" : "rgba(194, 81, 16, 0.13)";
  const strokeSubtle =
    tone === "dark" ? "rgba(255, 255, 255, 0.06)" : "rgba(24, 22, 20, 0.06)";

  return (
    <svg
      viewBox="0 0 1440 900"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full block"
    >
      {/* Curvas topográficas esquina superior derecha */}
      <path
        d="M1040 -40 C1010 90, 1130 160, 1110 280 C1090 400, 1240 440, 1480 390"
        stroke={strokeMain}
        strokeWidth="1.5"
      />
      <path
        d="M1110 -50 C1085 70, 1190 135, 1175 245 C1160 350, 1285 385, 1490 340"
        stroke={strokeMain}
        strokeWidth="1.3"
      />
      <path
        d="M1185 -40 C1165 55, 1255 110, 1245 205 C1235 290, 1335 325, 1490 290"
        stroke={strokeSubtle}
        strokeWidth="1.2"
      />
      {/* Sendero punteado tipo mapa de ruta */}
      <path
        d="M975 -20 C950 120, 1070 195, 1050 325 C1030 455, 1195 505, 1465 455"
        stroke={strokeMain}
        strokeWidth="1.6"
        strokeDasharray="7 9"
      />

      {/* Curvas topográficas esquina inferior izquierda */}
      <path
        d="M-50 510 C120 490, 210 590, 260 700 C310 810, 440 830, 520 930"
        stroke={strokeMain}
        strokeWidth="1.5"
      />
      <path
        d="M-60 585 C95 565, 165 650, 210 745 C255 840, 365 865, 435 940"
        stroke={strokeSubtle}
        strokeWidth="1.3"
      />
      <path
        d="M-40 660 C70 645, 125 715, 160 795 C195 875, 290 895, 345 950"
        stroke={strokeMain}
        strokeWidth="1.2"
      />
      <path
        d="M-30 445 C165 430, 265 545, 320 675 C375 805, 515 815, 610 930"
        stroke={strokeMain}
        strokeWidth="1.5"
        strokeDasharray="6 9"
      />
    </svg>
  );
}

/**
 * Ícono limpio de cámara estilo Instagram (igual al del banner).
 */
export function InstagramGlyph({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`block ${className}`}
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export interface StageWaypoint {
  id: string;
  num: string;
  label: string;
}

/**
 * Riel flotante de etapas (01 — 05) + sincronizador accesible de aria-current
 * usando scroll-target-group nativo con fallback IntersectionObserver.
 */
export function StageWaypointRail({ stages }: { stages: StageWaypoint[] }) {
  useEffect(() => {
    const supportsNative =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("scroll-target-group: auto");

    const allLinks = () =>
      Array.from(
        document.querySelectorAll<HTMLAnchorElement>(
          ".scrollspy-nav a[href^='#'], .scrollspy-rail a[href^='#']"
        )
      );

    if (supportsNative) {
      const syncAria = () => {
        for (const link of allLinks()) {
          const active = link.matches(":target-current");
          if (active) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        }
      };
      syncAria();
      document.addEventListener("scrollend", syncAria, { passive: true });
      return () => document.removeEventListener("scrollend", syncAria);
    }

    // Fallback IntersectionObserver para Firefox / Safari
    const sections = stages
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            for (const link of allLinks()) {
              const isActive = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("target-current", isActive);
              if (isActive) {
                link.setAttribute("aria-current", "true");
              } else {
                link.removeAttribute("aria-current");
              }
            }
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    for (const sec of sections) observer.observe(sec);
    return () => observer.disconnect();
  }, [stages]);

  return (
    <>
      <style>{`
        @supports selector(:target-current) {
          .scrollspy-nav a:is(:target-current, .target-current) {
            color: #ffffff;
            background-color: rgba(224, 99, 26, 0.22);
            border-color: rgba(244, 124, 44, 0.55);
          }
          .scrollspy-rail a:is(:target-current, .target-current) {
            color: #f47c2c;
            border-color: #f47c2c;
            background-color: rgba(224, 99, 26, 0.18);
            transform: scale(1.08);
          }
        }
      `}</style>
      <aside
        aria-label="Etapas de la ruta"
        className="hidden xl:flex fixed end-5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2.5"
      >
        <nav className="scrollspy-rail flex flex-col items-center gap-2 rounded-full bg-[#141210]/80 backdrop-blur-md border border-white/12 p-1.5 shadow-xl">
          {stages.map((st) => (
            <a
              key={st.id}
              href={`#${st.id}`}
              title={`${st.num} · ${st.label}`}
              aria-label={`Etapa ${st.num}: ${st.label}`}
              className="w-8 h-8 rounded-full border border-transparent text-[11px] font-bold tracking-tight text-[#B5AAA0] hover:text-white inline-flex items-center justify-center transition"
            >
              {st.num}
            </a>
          ))}
        </nav>
      </aside>
    </>
  );
}
