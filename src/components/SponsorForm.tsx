"use client";

import { useState } from "react";
import { CheckCircle2, Handshake } from "lucide-react";

export function SponsorForm({ sponsorsEmail }: { sponsorsEmail: string }) {
  const [brandName, setBrandName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [budgetRange, setBudgetRange] = useState("Campaña puntual (TikTok / YouTube)");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/sponsors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName,
          contactName,
          email,
          budgetRange,
          message,
        }),
      });
      if (!res.ok) {
        throw new Error("No se pudo enviar el mensaje. Intenta de nuevo.");
      }
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error enviando la propuesta."
      );
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div
        role="status"
        className="rounded-3xl bg-card border border-olive/30 p-8 text-center space-y-3"
      >
        <CheckCircle2 className="w-10 h-10 text-olive mx-auto" aria-hidden="true" />
        <h3 className="font-serif text-2xl font-semibold text-ink">
          ¡Propuesta recibida!
        </h3>
        <p className="text-sm sm:text-base text-ink-secondary max-w-md mx-auto">
          Gracias por escribir a <strong>MiRutaFit</strong>. Reviso personalmente
          cada propuesta comercial y te responderé pronto desde{" "}
          <span className="font-medium text-ink">{sponsorsEmail}</span>.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="sponsor-form-heading"
      className="rounded-3xl bg-card border border-warm-border p-5 sm:p-8 shadow-sm space-y-4"
    >
      <div className="flex items-center gap-2.5">
        <Handshake className="w-5 h-5 text-terracotta shrink-0" aria-hidden="true" />
        <h3
          id="sponsor-form-heading"
          className="font-serif text-lg sm:text-xl font-semibold text-ink"
        >
          Contacto directo para Marcas &amp; Sponsors
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sp-brand" className="text-sm font-semibold text-ink">
            Marca o Empresa <span aria-hidden="true">*</span>
          </label>
          <input
            id="sp-brand"
            name="brandName"
            type="text"
            required
            autoComplete="organization"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="Ej. Marca de bienestar / App"
            className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="sp-contact" className="text-sm font-semibold text-ink">
            Tu nombre <span aria-hidden="true">*</span>
          </label>
          <input
            id="sp-contact"
            name="contactName"
            type="text"
            required
            autoComplete="name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Nombre y apellido"
            className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sp-email" className="text-sm font-semibold text-ink">
            Correo corporativo o de contacto <span aria-hidden="true">*</span>
          </label>
          <input
            id="sp-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contacto@marca.com"
            className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="sp-type" className="text-sm font-semibold text-ink">
            Tipo de colaboración
          </label>
          <select
            id="sp-type"
            name="budgetRange"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            className="w-full max-w-full rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
          >
            <option value="Campaña puntual (TikTok / YouTube)">
              Mención o integración en TikTok / YouTube
            </option>
            <option value="Embajador mensual / Largo plazo">
              Embajador mensual / Largo plazo
            </option>
            <option value="Envío de producto + Reseña honesta">
              Envío de producto / PR alineado a la marca
            </option>
            <option value="Evento, charla o podcast">
              Charla, podcast o proyecto especial
            </option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="sp-msg" className="text-sm font-semibold text-ink">
          Cuéntame qué tienen en mente <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="sp-msg"
          name="message"
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Objetivo de la campaña, producto y fechas aproximadas..."
          className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700 font-medium">
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <p className="text-xs text-ink-muted">
          También puedes escribir directo a{" "}
          <a
            href={`mailto:${sponsorsEmail}`}
            className="underline font-medium text-ink"
          >
            {sponsorsEmail}
          </a>
        </p>
        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto min-h-12 rounded-full bg-terracotta text-white font-semibold px-7 py-3 hover:bg-terracotta-dark transition cursor-pointer disabled:opacity-60"
        >
          {loading ? "Enviando..." : "Enviar propuesta comercial"}
        </button>
      </div>
    </form>
  );
}
