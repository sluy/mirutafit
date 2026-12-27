import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Política de Privacidad · MiRutaFit",
  description: "Política de privacidad y tratamiento de datos de mirutafit.com",
};

export default function PrivacidadPage() {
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
            MiRutaFit · Transparencia
          </p>
          <h1 className="font-serif text-3xl font-bold">
            Política de Privacidad
          </h1>
          <p className="text-xs text-ink-muted">
            Última actualización: Diciembre 2026
          </p>
        </header>

        <div className="space-y-4 text-sm sm:text-base text-ink-secondary leading-relaxed">
          <p>
            En <strong>MiRutaFit</strong> (<code>https://mirutafit.com</code>)
            respetamos tu privacidad y solicitamos únicamente los datos mínimos
            indispensables para entregarte acceso a nuestro contenido digital y
            herramientas gratuitas.
          </p>

          <h2 className="font-serif text-lg font-bold text-ink pt-2">
            1. Qué datos recopilamos
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Inicio de sesión (Google OAuth o correo):</strong> Cuando
              eliges iniciar sesión con Google o mediante código por correo,
              recibimos únicamente tu dirección de correo electrónico y nombre
              básico de perfil para identificar tu cuenta y desbloquear tu libro.
            </li>
            <li>
              <strong>Compras del libro digital:</strong> Recopilamos tu nombre,
              correo electrónico, teléfono de contacto opcional y referencia o
              comprobante de pago para verificar tu orden y estampar tu copia
              personal en PDF.
            </li>
            <li>
              <strong>Progreso de lectura:</strong> Guardamos por qué capítulo
              vas leyendo para que puedas retomar tu lectura cómodamente.
            </li>
          </ul>

          <h2 className="font-serif text-lg font-bold text-ink pt-2">
            2. Cómo usamos tu información
          </h2>
          <p>
            Utilizamos tus datos exclusivamente para autenticar tu acceso sin
            contraseñas, enviarte confirmaciones de compra o recursos gratuitos
            que hayas solicitado, y brindarte soporte en caso de inconvenientes
            con tu pedido. <strong>Jamás vendemos ni cedemos tus datos personales a terceros.</strong>
          </p>

          <h2 className="font-serif text-lg font-bold text-ink pt-2">
            3. Cookies de sesión
          </h2>
          <p>
            Usamos únicamente cookies técnicas esenciales y seguras (HTTP-only)
            para mantener tu sesión iniciada en tus dispositivos personales sin
            rastreo publicitario invasivo.
          </p>

          <h2 className="font-serif text-lg font-bold text-ink pt-2">
            4. Contacto y eliminación de datos
          </h2>
          <p>
            Puedes solicitar en cualquier momento la actualización o eliminación
            de tus datos escribiendo a{" "}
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
