"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Heart,
  ImagePlus,
  Landmark,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { SiteConfigData } from "@/lib/default-data";
import { PaymentMethodType, UserRecord } from "@/lib/store";
import { ModalDialog } from "./ModalDialog";

export function CheckoutModal({
  open,
  onClose,
  config,
  effectiveBcvRate,
  currentUser,
  paypalClientId,
}: {
  open: boolean;
  onClose: () => void;
  config: SiteConfigData;
  effectiveBcvRate: number;
  currentUser: UserRecord | null;
  paypalClientId?: string;
}) {
  const router = useRouter();

  const availableMethods = [
    config.enablePagoMovil && {
      id: "PAGO_MOVIL" as const,
      label: "Pago Móvil",
      sub: "Venezuela (Bs)",
      icon: Smartphone,
    },
    config.enableTransferencia && {
      id: "TRANSFERENCIA_BS" as const,
      label: "Transferencia",
      sub: "Venezuela (Bs)",
      icon: Landmark,
    },
    config.enableBinance && {
      id: "BINANCE" as const,
      label: "Binance",
      sub: "USDT / Pay",
      icon: Wallet,
    },
    config.enablePaypal &&
      Boolean(paypalClientId) && {
        id: "PAYPAL" as const,
        label: "PayPal",
        sub: "Automático",
        icon: CreditCard,
      },
  ].filter(Boolean) as {
    id: PaymentMethodType;
    label: string;
    sub: string;
    icon: typeof Smartphone;
  }[];

  const defaultMethod: PaymentMethodType =
    availableMethods[0]?.id || "PAGO_MOVIL";
  const [selectedMethod, setMethod] =
    useState<PaymentMethodType>(defaultMethod);
  const method = availableMethods.some((m) => m.id === selectedMethod)
    ? selectedMethod
    : defaultMethod;
  const [buyerName, setBuyerName] = useState(currentUser?.name || "");
  const [buyerEmail, setBuyerEmail] = useState(currentUser?.email || "");
  const [buyerWhatsapp, setBuyerWhatsapp] = useState(currentUser?.whatsapp || "");
  const [addTip, setAddTip] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<{
    orderCode: string;
    autoApproved: boolean;
    email: string;
  } | null>(null);

  const tipUsd = addTip ? 2.0 : 0;
  const totalUsd = Math.round((config.bookPriceUsd + tipUsd) * 100) / 100;
  const totalVes = Math.round(totalUsd * effectiveBcvRate * 100) / 100;

  async function copyText(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        setProofPreview(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleManualSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (method !== "PAYPAL" && !referenceNumber.trim()) {
      setError("Indica el número de referencia o ID de operación para verificar tu pago.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName,
          buyerEmail,
          buyerWhatsapp,
          paymentMethod: method,
          tipUsd,
          referenceNumber,
          proofImageData: proofPreview,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        orderCode?: string;
        status?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "No se pudo registrar tu orden.");
      }

      setSubmittedOrder({
        orderCode: data.orderCode || "MRF-OK",
        autoApproved: data.status === "APPROVED",
        email: buyerEmail.trim().toLowerCase(),
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePayPalRedirect() {
    if (!buyerName.trim() || !buyerEmail.trim()) {
      setError("Por favor escribe tu nombre y correo antes de pagar con PayPal.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/paypal/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName,
          buyerEmail,
          buyerWhatsapp,
          tipUsd,
        }),
      });
      const data = (await res.json()) as {
        approvalUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.approvalUrl) {
        throw new Error(
          data.error ||
            "PayPal aún no está activo en este entorno. Usa Pago Móvil, Transferencia o Binance."
        );
      }
      window.location.href = data.approvalUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error conectando con PayPal.");
      setSubmitting(false);
    }
  }

  if (submittedOrder) {
    return (
      <ModalDialog
        open={open}
        onClose={() => {
          setSubmittedOrder(null);
          onClose();
        }}
        titleId="checkout-done-title"
        title="¡Recibimos tu compra!"
      >
        <div className="text-center space-y-4 py-2">
          <CheckCircle2
            className="w-14 h-14 text-olive mx-auto"
            aria-hidden="true"
          />
          <div className="inline-block rounded-full bg-olive-soft px-3.5 py-1 text-xs font-semibold text-olive">
            Orden #{submittedOrder.orderCode}
          </div>
          <h2 className="font-serif text-2xl font-semibold text-ink">
            {submittedOrder.autoApproved
              ? "¡Tu libro ya está desbloqueado!"
              : "¡Gracias de corazón por apoyar MiRutaFit!"}
          </h2>
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            {submittedOrder.autoApproved ? (
              <>
                Tu acceso ya está activo para{" "}
                <strong className="text-ink">{submittedOrder.email}</strong>.
              </>
            ) : (
              <>
                Acabo de recibir una alerta directa en mi teléfono con tu
                comprobante. Apenas lo confirme, te llegará un correo automático a{" "}
                <strong className="text-ink">{submittedOrder.email}</strong> con
                el botón para abrir el libro completo en el lector.
              </>
            )}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => {
                setSubmittedOrder(null);
                onClose();
                router.push("/leer");
              }}
              className="min-h-12 rounded-full bg-ink text-paper font-semibold px-6 py-3 cursor-pointer"
            >
              {submittedOrder.autoApproved
                ? "Abrir libro completo ahora 📖"
                : "Ir mientras tanto al Capítulo 1 Gratis"}
            </button>
          </div>
        </div>
      </ModalDialog>
    );
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      titleId="checkout-dialog-title"
      title={`Obtener "${config.bookTitle}"`}
      subtitle="Acceso permanente en el lector digital desde tu teléfono o computadora. Sin contraseñas que recordar."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleManualSubmit} className="space-y-6">
        {/* Resumen de precio + propina opcional */}
        <div className="rounded-2xl bg-sand/70 border border-warm-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-2xl font-bold text-ink">
                ${totalUsd.toFixed(2)} USD
              </span>
              <span className="text-xs line-through text-ink-muted">
                ${config.bookRegularPriceUsd.toFixed(2)}
              </span>
              <span className="rounded-full bg-terracotta/12 text-terracotta text-xs font-semibold px-2.5 py-0.5">
                Lanzamiento
              </span>
            </div>
            {(method === "PAGO_MOVIL" || method === "TRANSFERENCIA_BS") && (
              <p className="text-xs text-ink-secondary mt-0.5">
                Monto en Bolívares:{" "}
                <strong className="text-ink">
                  Bs.{" "}
                  {totalVes.toLocaleString("es-VE", {
                    minimumFractionDigits: 2,
                  })}
                </strong>{" "}
                (Tasa BCV: Bs. {effectiveBcvRate.toFixed(2)})
              </p>
            )}
          </div>

          <label
            htmlFor="checkout-tip"
            className="flex items-center gap-2.5 text-xs sm:text-sm bg-card border border-warm-border rounded-xl px-3.5 py-2.5 cursor-pointer"
          >
            <input
              id="checkout-tip"
              type="checkbox"
              checked={addTip}
              onChange={(e) => setAddTip(e.target.checked)}
            />
            <span className="flex items-center gap-1.5 font-medium text-ink">
              <Heart className="w-3.5 h-3.5 text-terracotta" aria-hidden="true" />
              Sumar +$2 al canal (opcional)
            </span>
          </label>
        </div>

        {/* Paso 1: Datos de acceso */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-bold uppercase tracking-wider text-ink-muted">
            1. ¿A nombre de quién activamos el libro?
          </legend>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="co-name" className="text-sm font-semibold text-ink">
                Tu nombre <span aria-hidden="true">*</span>
              </label>
              <input
                id="co-name"
                name="buyerName"
                type="text"
                required
                autoComplete="name"
                placeholder="Ej. Carlos Pérez"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="co-whatsapp" className="text-sm font-semibold text-ink">
                WhatsApp <span className="text-ink-muted font-normal">(respaldo)</span>
              </label>
              <input
                id="co-whatsapp"
                name="buyerWhatsapp"
                type="tel"
                autoComplete="tel"
                placeholder="Ej. +58 412 1234567"
                value={buyerWhatsapp}
                onChange={(e) => setBuyerWhatsapp(e.target.value)}
                className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="co-email" className="text-sm font-semibold text-ink">
              Tu correo electrónico (será tu llave para leer) <span aria-hidden="true">*</span>
            </label>
            <input
              id="co-email"
              name="buyerEmail"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Usa tu Gmail si quieres entrar luego con 1 toque"
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
            />
          </div>
        </fieldset>

        {/* Paso 2: Método de pago */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-bold uppercase tracking-wider text-ink-muted">
            2. Elige cómo prefieres pagar
          </legend>

          <div
            className={`grid grid-cols-2 ${
              availableMethods.length >= 4
                ? "sm:grid-cols-4"
                : availableMethods.length === 3
                ? "sm:grid-cols-3"
                : "sm:grid-cols-2"
            } gap-2.5`}
          >
            {availableMethods.map((item) => {
              const Icon = item.icon;
              const active = method === item.id;
              return (
                <label
                  key={item.id}
                  htmlFor={`pm-${item.id}`}
                  className={`flex flex-col gap-1 rounded-2xl border p-3 cursor-pointer transition ${
                    active
                      ? "border-terracotta bg-terracotta/10 text-ink"
                      : "border-warm-border bg-paper/70 text-ink-secondary hover:bg-sand/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Icon
                      className={`w-4 h-4 ${
                        active ? "text-terracotta" : "text-ink-muted"
                      }`}
                      aria-hidden="true"
                    />
                    <input
                      id={`pm-${item.id}`}
                      type="radio"
                      name="paymentMethod"
                      value={item.id}
                      checked={active}
                      onChange={() => setMethod(item.id)}
                    />
                  </div>
                  <span className="font-semibold text-sm">{item.label}</span>
                  <span className="text-[11px] text-ink-muted">{item.sub}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Instrucciones dinámicas según método */}
        {method === "PAGO_MOVIL" && (
          <div className="rounded-2xl bg-paper border border-warm-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-terracotta">
                Datos de Pago Móvil
              </span>
              <span className="text-sm font-bold text-ink">
                Monto exacto: Bs.{" "}
                {totalVes.toLocaleString("es-VE", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-sm">
              {[
                { label: "Banco", val: config.pagoMovilBank },
                { label: "Teléfono", val: config.pagoMovilPhone },
                { label: "Cédula / RIF", val: config.pagoMovilCedula },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl bg-card border border-warm-border px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-ink-muted">{row.label}</p>
                    <p className="font-semibold text-ink truncate">{row.val}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(row.label, row.val)}
                    aria-label={`Copiar ${row.label}`}
                    className="p-1.5 rounded-lg hover:bg-sand text-ink-secondary cursor-pointer shrink-0"
                  >
                    {copiedField === row.label ? (
                      <Check className="w-4 h-4 text-olive" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {method === "TRANSFERENCIA_BS" && (
          <div className="rounded-2xl bg-paper border border-warm-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-terracotta">
                Datos de Transferencia Bancaria
              </span>
              <span className="text-sm font-bold text-ink">
                Monto exacto: Bs.{" "}
                {totalVes.toLocaleString("es-VE", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              {[
                { label: "Banco", val: config.transferBank },
                { label: "Número de Cuenta", val: config.transferAccountNumber },
                { label: "Titular", val: config.transferHolder },
                { label: "Cédula / RIF", val: config.transferCedula },
              ]
                .filter((r) => Boolean(r.val))
                .map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl bg-card border border-warm-border px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] text-ink-muted">{row.label}</p>
                      <p className="font-semibold text-ink truncate">{row.val}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(`tr-${row.label}`, row.val)}
                      aria-label={`Copiar ${row.label}`}
                      className="p-1.5 rounded-lg hover:bg-sand text-ink-secondary cursor-pointer shrink-0"
                    >
                      {copiedField === `tr-${row.label}` ? (
                        <Check className="w-4 h-4 text-olive" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {method === "BINANCE" && (
          <div className="rounded-2xl bg-paper border border-warm-border p-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-terracotta">
                Binance Pay / USDT
              </span>
              <span className="font-bold text-ink">
                Total: {totalUsd.toFixed(2)} USDT
              </span>
            </div>
            <div className="rounded-xl bg-card border border-warm-border px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-ink-muted">Binance ID / Correo Pay</p>
                <p className="font-semibold text-ink break-all">
                  {config.binancePayId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText("Binance", config.binancePayId)}
                className="px-3 py-1.5 rounded-lg bg-sand/70 text-xs font-semibold cursor-pointer shrink-0"
              >
                {copiedField === "Binance" ? "¡Copiado!" : "Copiar"}
              </button>
            </div>
            {config.binanceUsdtAddress && (
              <p className="text-xs text-ink-muted">
                Red alternativa: {config.binanceUsdtAddress}
              </p>
            )}
          </div>
        )}

        {method !== "PAYPAL" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="co-reference"
                  className="text-sm font-semibold text-ink"
                >
                  Número de referencia / Order ID <span aria-hidden="true">*</span>
                </label>
                <input
                  id="co-reference"
                  name="referenceNumber"
                  type="text"
                  required
                  autoCorrect="off"
                  placeholder="Ej. últimos 6 dígitos o ID Binance"
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="co-proof"
                  className="text-sm font-semibold text-ink"
                >
                  Capture del pago <span className="text-ink-muted font-normal">(recomendado)</span>
                </label>
                <label
                  htmlFor="co-proof"
                  className="min-h-12 flex items-center justify-center gap-2 rounded-xl border border-dashed border-warm-border bg-paper hover:bg-sand/50 px-3.5 py-2.5 text-sm font-medium text-ink-secondary cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-terracotta" aria-hidden="true" />
                  <span>
                    {proofPreview ? "Capture cargado ✓ (cambiar)" : "Subir captura"}
                  </span>
                  <input
                    id="co-proof"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700 font-medium">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-12 rounded-full bg-terracotta text-white font-semibold px-6 py-3.5 text-base hover:bg-terracotta-dark transition cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? "Registrando tu pago..."
                : method === "BINANCE"
                ? `Confirmar pago de ${totalUsd.toFixed(2)} USDT`
                : `Confirmar pago de Bs. ${totalVes.toLocaleString("es-VE", {
                    minimumFractionDigits: 2,
                  })}`}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-paper border border-warm-border p-4 text-sm text-ink-secondary space-y-2">
              <p className="font-semibold text-ink">
                Pago internacional inmediato con PayPal (${totalUsd.toFixed(2)} USD)
              </p>
              <p>
                Al completar el pago en PayPal, el sistema desbloquea tu libro{" "}
                <strong>de forma automática e instantánea</strong> sin esperar
                revisión manual.
              </p>
              {!paypalClientId && (
                <p className="text-xs text-terracotta font-medium pt-1">
                  Nota: Configura NEXT_PUBLIC_PAYPAL_CLIENT_ID y PAYPAL_CLIENT_SECRET en tu .env de EasyPanel para activar el cobro en vivo con PayPal.
                </p>
              )}
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700 font-medium">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handlePayPalRedirect}
              className="w-full min-h-12 rounded-full bg-[#0070BA] text-white font-semibold px-6 py-3.5 text-base hover:opacity-95 transition cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? "Conectando con PayPal..."
                : `Pagar $${totalUsd.toFixed(2)} USD con PayPal →`}
            </button>
          </div>
        )}

        <p className="flex items-center justify-center gap-2 text-xs text-ink-muted text-center">
          <ShieldCheck className="w-4 h-4 text-olive shrink-0" aria-hidden="true" />
          <span>
            Acceso personal vinculado a tu correo · Lectura digital protegida en mirutafit.com.
          </span>
        </p>
      </form>
    </ModalDialog>
  );
}
