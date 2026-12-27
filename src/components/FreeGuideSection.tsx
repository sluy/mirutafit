"use client";

import { useState } from "react";
import { BookOpenCheck, CheckCircle2, ChevronDown, Gift } from "lucide-react";
import { FREE_GUIDE_SECTIONS } from "@/lib/default-data";

export function FreeGuideSection() {
  const [openIndex, setOpenIndex] = useState<number>(0);
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLeadSubmit(e: React.FormEvent<HTMLFormElement>) {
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
    <div className="rounded-3xl bg-card border border-warm-border p-6 sm:p-8 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-3 mb-4">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-olive-soft text-olive">
            <Gift className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-olive">
              Lectura abierta · 100% Gratis
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-ink">
              Guía Base: Empezar sin volverte loco
            </h3>
          </div>
        </div>

        <p className="text-sm sm:text-base text-ink-secondary mb-6">
          Lo esencial que me hubiese gustado entender el día 1 sobre el déficit
          calórico, la saciedad y cómo reaccionar cuando un día no sale perfecto.
        </p>

        <div className="space-y-3">
          {FREE_GUIDE_SECTIONS.map((sec, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={sec.number}
                className="rounded-2xl border border-warm-border bg-paper/70 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-start cursor-pointer hover:bg-sand/50 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-sm font-bold text-terracotta bg-terracotta/10 px-2.5 py-1 rounded-lg">
                      {sec.number}
                    </span>
                    <span className="font-semibold text-sm sm:text-base text-ink">
                      {sec.title}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-ink-muted shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-sm text-ink-secondary space-y-2.5 border-t border-warm-border/60">
                    <p className="pt-2">{sec.summary}</p>
                    <ul className="space-y-1.5">
                      {sec.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <BookOpenCheck
                            className="w-4 h-4 text-olive shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-warm-border">
        {saved ? (
          <div
            role="status"
            className="flex items-center gap-2.5 text-sm font-medium text-olive bg-olive-soft/70 px-4 py-3 rounded-2xl"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              ¡Listo! Quedaste anotado para recibir nuevas guías y recursos
              gratuitos de MiRutaFit.
            </span>
          </div>
        ) : (
          <form onSubmit={handleLeadSubmit} className="space-y-2.5">
            <label
              htmlFor="guide-lead-email"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              ¿Quieres recibir nuevas herramientas gratis en tu correo?
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="guide-lead-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="tucorreo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-sm text-ink"
              />
              <button
                type="submit"
                disabled={loading}
                className="min-h-12 rounded-xl bg-olive text-white font-semibold px-5 py-2.5 text-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60"
              >
                {loading ? "Guardando..." : "Anotarme gratis"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
