import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Condiciones del Servicio · MiRutaFit",
  description: "Términos y condiciones de uso de mirutafit.com",
};

export default function TerminosPage() {
  return (
    <div className="min-h-dvh bg-paper text-ink py-12 px-5">
      <main className="max-w-2xl mx-auto rounded-3xl bg-card border border-warm-border p-7 sm:p-10 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver a MiRutaFit
        </Link>

        <header className="space-y-2 border-b border-warm-border pb-5">
          <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
            MiRutaFit · Condiciones de Uso
          </p>
          <h1 className="font-serif text-3xl font-bold">
            Condiciones del Servicio
          </h1>
          <p className="text-xs text-ink-muted">
            Última actualización: Diciembre 2026
          </p>
        </header>

        <div className="space-y-4 text-sm sm:text-base text-ink-secondary leading-relaxed">
          <h2 className="font-serif text-lg font-bold text-ink pt-1">
            1. Naturaleza educativa y personal del contenido
          </h2>
          <p>
            Todo el contenido publicado en <strong>MiRutaFit</strong> y en el
            libro digital <em>DEJAR DE ESPERAR</em> tiene fines estrictamente
            motivacionales, reflexivos e informativos basados en experiencia
            personal. <strong>No constituye consejo médico, nutricional ni psicológico profesional.</strong>{" "}
            Consulta siempre a un profesional de la salud antes de iniciar
            cambios en tu alimentación o actividad física.
          </p>

          <h2 className="font-serif text-lg font-bold text-ink pt-2">
            2. Licencia personal del libro digital
          </h2>
          <p>
            Al adquirir el libro digital recibes acceso personal e
            intransferible al lector web (hasta en 3 dispositivos propios) y a
            una copia descargable en PDF identificada con tu nombre y correo
            para lectura personal sin conexión. Queda prohibida su reventa o
            redistribución pública.
          </p>

          <h2 className="font-serif text-lg font-bold text-ink pt-2">
            3. Pagos y activación
          </h2>
          <p>
            Los pagos procesados vía PayPal se activan de forma automática tras
            confirmarse la transacción. Los pagos mediante Pago Móvil,
            Transferencia Bancaria o Binance se activan una vez verificado el
            comprobante y número de referencia reportado.
          </p>

          <h2 className="font-serif text-lg font-bold text-ink pt-2">
            4. Soporte
          </h2>
          <p>
            Para cualquier consulta sobre tu acceso o compra puedes escribirnos
            a{" "}
            <a
              href="mailto:admin@mirutafit.com"
              className="text-terracotta font-semibold underline"
            >
              admin@mirutafit.com
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
