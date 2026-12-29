"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Heart,
  Landmark,
  Send,
  Smartphone,
  Wallet,
} from "lucide-react";
import { SiteConfigData } from "@/lib/default-data";
import { ModalDialog } from "./ModalDialog";

type SupportMethod = "PAGO_MOVIL" | "TRANSFERENCIA_BS" | "BINANCE" | "PAYPAL";

export function SupportBlock({
  config,
  effectiveBcvRate,
  paypalClientId,
  compact = false,
}: {
  config: SiteConfigData;
  effectiveBcvRate: number;
  paypalClientId?: string;
  compact?: boolean;
}) {
  const [modalOpen, setModalOpen] = useState(false);

  const methods = [
    config.enablePagoMovil && {
      id: "PAGO_MOVIL" as const,
      label: "Pago Móvil",
      icon: Smartphone,
    },
    config.enableTransferencia && {
      id: "TRANSFERENCIA_BS" as const,
      label: "Transferencia",
      icon: Landmark,
    },
    config.enableBinance && {
      id: "BINANCE" as const,
      label: "Binance",
      icon: Wallet,
    },
    config.enablePaypal &&
      Boolean(paypalClientId) && {
        id: "PAYPAL" as const,
        label: "PayPal",
        icon: CreditCard,
      },
  ].filter(Boolean) as {
    id: SupportMethod;
    label: string;
    icon: typeof Smartphone;
  }[];

  const defaultMethod: SupportMethod = methods[0]?.id || "PAGO_MOVIL";
  const [selected, setSelected] = useState<SupportMethod>(defaultMethod);
  const activeMethod = methods.some((m) => m.id === selected)
    ? selected
    : defaultMethod;

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [senderName, setSenderName] = useState("");
  const [amountLabel, setAmountLabel] = useState("");
  const [reference, setReference] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  if (methods.length === 0) return null;

  async function copyVal(key: string, val: string) {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  }

  async function handleSendThanks(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    try {
      await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          method: activeMethod,
          amountLabel,
          reference,
          message,
        }),
      });
      setSent(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div
        className={`rounded-3xl bg-card border border-warm-border ${
          compact ? "p-6 sm:p-8" : "p-7 sm:p-10"
        } shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6`}
      >
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-terracotta">
            <Heart className="w-4 h-4" aria-hidden="true" />
            <span>Proyecto independiente · Hecho a pulmón</span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
            ¿Mi contenido te ha acompañado y nace de ti echarme una mano?
          </h3>
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            Cada guion, grabación, horas de edición, respuesta a comentarios y
            herramienta de <strong>MiRutaFit</strong> lo hago completamente yo
            solo y sin remuneración detrás. Mi realidad sigue siendo ajustada,
            así que si en algún momento te nace apoyar voluntariamente este
            trabajo para que pueda seguir dedicándole tiempo y corazón,
            cualquier granito suma un mundo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSent(false);
            setModalOpen(true);
          }}
          className="w-full md:w-auto min-h-13 inline-flex items-center justify-center gap-2 rounded-full bg-ink text-paper font-semibold px-7 py-3.5 text-sm sm:text-base hover:bg-ink/90 transition cursor-pointer shrink-0"
        >
          <Heart className="w-4 h-4 text-[#E07A59]" aria-hidden="true" />
          <span>Dar una manito al proyecto</span>
        </button>
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        titleId="support-modal-title"
        title="Apoyar a MiRutaFit"
        subtitle="Aporte 100% libre y voluntario · Gracias de corazón por valorar el trabajo que hay detrás."
      >
        <div className="space-y-5">
          {/* Selector de métodos activos */}
          <div className="flex flex-wrap gap-2">
            {methods.map((m) => {
              const Icon = m.icon;
              const isAct = activeMethod === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelected(m.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    isAct
                      ? "bg-terracotta text-white border-terracotta"
                      : "bg-paper text-ink-secondary border-warm-border hover:bg-sand/60"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Datos del método elegido */}
          {activeMethod === "PAGO_MOVIL" && (
            <div className="rounded-2xl bg-paper border border-warm-border p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span className="font-bold uppercase tracking-wider text-terracotta">
                  Datos de Pago Móvil
                </span>
                <span>Ref. BCV hoy: Bs. {effectiveBcvRate.toFixed(2)} / $1</span>
              </div>
              {[
                { label: "Banco", val: config.pagoMovilBank },
                { label: "Teléfono", val: config.pagoMovilPhone },
                { label: "Cédula / RIF", val: config.pagoMovilCedula },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl bg-card border border-warm-border px-3.5 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] text-ink-muted block">
                      {row.label}
                    </span>
                    <span className="font-semibold text-ink truncate block">
                      {row.val}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyVal(row.label, row.val)}
                    className="p-1.5 rounded-lg hover:bg-sand text-ink-secondary cursor-pointer"
                    aria-label={`Copiar ${row.label}`}
                  >
                    {copiedKey === row.label ? (
                      <Check className="w-4 h-4 text-olive" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeMethod === "TRANSFERENCIA_BS" && (
            <div className="rounded-2xl bg-paper border border-warm-border p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span className="font-bold uppercase tracking-wider text-terracotta">
                  Datos de Transferencia
                </span>
                <span>Ref. BCV hoy: Bs. {effectiveBcvRate.toFixed(2)} / $1</span>
              </div>
              {[
                { label: "Banco", val: config.transferBank },
                {
                  label: "Número de Cuenta",
                  val: config.transferAccountNumber,
                },
                { label: "Titular", val: config.transferHolder },
                { label: "Cédula / RIF", val: config.transferCedula },
              ]
                .filter((r) => Boolean(r.val))
                .map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl bg-card border border-warm-border px-3.5 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] text-ink-muted block">
                        {row.label}
                      </span>
                      <span className="font-semibold text-ink truncate block">
                        {row.val}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyVal(`tr-${row.label}`, row.val)}
                      className="p-1.5 rounded-lg hover:bg-sand text-ink-secondary cursor-pointer shrink-0"
                      aria-label={`Copiar ${row.label}`}
                    >
                      {copiedKey === `tr-${row.label}` ? (
                        <Check className="w-4 h-4 text-olive" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))}
            </div>
          )}

          {activeMethod === "BINANCE" && (
            <div className="rounded-2xl bg-paper border border-warm-border p-4 space-y-2.5 text-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-terracotta block">
                Binance Pay / USDT
              </span>
              <div className="rounded-xl bg-card border border-warm-border px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] text-ink-muted block">
                    Binance ID / Correo Pay
                  </span>
                  <span className="font-semibold text-ink break-all block">
                    {config.binancePayId}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyVal("BinanceSupport", config.binancePayId)}
                  className="px-3 py-1.5 rounded-lg bg-sand/70 text-xs font-semibold cursor-pointer shrink-0"
                >
                  {copiedKey === "BinanceSupport" ? "¡Copiado!" : "Copiar"}
                </button>
              </div>
              {config.binanceUsdtAddress && (
                <p className="text-xs text-ink-muted">
                  Red / Dirección: {config.binanceUsdtAddress}
                </p>
              )}
            </div>
          )}

          {activeMethod === "PAYPAL" && (
            <div className="rounded-2xl bg-paper border border-warm-border p-4 text-sm text-ink-secondary">
              Puedes enviar tu aporte voluntario vía PayPal escribiendo o
              consultando a <strong>{config.sponsorsEmail}</strong>.
            </div>
          )}

          {/* Formulario opcional para dejar un mensajito de cariño al creador */}
          <div className="pt-3 border-t border-warm-border">
            {sent ? (
              <div
                role="status"
                className="rounded-2xl bg-olive-soft/80 border border-olive/30 p-4 text-center space-y-1.5"
              >
                <CheckCircle2 className="w-7 h-7 text-olive mx-auto" />
                <p className="font-serif text-lg font-bold text-ink">
                  ¡Mil gracias de todo corazón!
                </p>
                <p className="text-xs text-ink-secondary">
                  Ya recibí tu mensajito directamente en mi teléfono. Gracias
                  por impulsar MiRutaFit.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendThanks} className="space-y-3">
                <p className="text-xs font-semibold text-ink-secondary">
                  ¿Hiciste un aporte? Si gustas, déjame tu nombre y un mensaje
                  para saber quién me echó la mano (opcional):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Tu nombre o @usuario"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="rounded-xl border border-warm-border bg-paper px-3.5 py-2 text-sm text-ink"
                  />
                  <input
                    type="text"
                    placeholder="Monto o últimos dígitos ref."
                    value={amountLabel}
                    onChange={(e) => {
                      setAmountLabel(e.target.value);
                      setReference(e.target.value);
                    }}
                    className="rounded-xl border border-warm-border bg-paper px-3.5 py-2 text-sm text-ink"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Un mensajito si quieres (me llega directo a mi Telegram)..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-warm-border bg-paper px-3.5 py-2 text-sm text-ink"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-full bg-olive text-white font-semibold px-5 py-2.5 text-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {sending ? "Enviando..." : "Avisarle a MiRutaFit de mi aporte"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </ModalDialog>
    </>
  );
}
