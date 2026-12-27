"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Mail, Sparkles } from "lucide-react";
import { ModalDialog } from "./ModalDialog";

export function LoginModal({
  open,
  onClose,
  googleEnabled,
  redirectTo = "/leer",
}: {
  open: boolean;
  onClose: () => void;
  googleEnabled: boolean;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRequestCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        error?: string;
        devPreviewCode?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "No pudimos enviar el código.");
      }
      setDevCode(data.devPreviewCode ?? null);
      setStep("code");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Código inválido o vencido.");
      }
      onClose();
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Código incorrecto.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={() => {
        setStep("email");
        setError(null);
        onClose();
      }}
      titleId="login-dialog-title"
      title="Entra a tu libro sin contraseñas"
      subtitle="Tu sesión quedará guardada en este dispositivo para siempre seguir donde ibas."
    >
      <div className="space-y-5">
        {googleEnabled ? (
          <a
            href={`/api/auth/google?next=${encodeURIComponent(redirectTo)}`}
            className="w-full min-h-12 flex items-center justify-center gap-3 rounded-2xl border border-warm-border bg-paper hover:bg-sand/60 px-5 py-3 font-semibold text-ink transition"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Entrar con Google en 1 toque</span>
          </a>
        ) : (
          <div className="rounded-2xl bg-sand/60 border border-warm-border px-4 py-3 text-xs text-ink-secondary">
            💡 <strong>Acceso rápido por correo activo:</strong> escribe el correo con el que compraste el libro (o tu correo de administrador) para recibir tu código de 6 dígitos.
          </div>
        )}

        {googleEnabled && (
          <div className="relative flex items-center py-1">
            <div className="grow border-t border-warm-border" />
            <span className="mx-3 text-xs uppercase tracking-widest text-ink-muted">
              o con tu correo
            </span>
            <div className="grow border-t border-warm-border" />
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-email"
                className="text-sm font-semibold text-ink"
              >
                Tu correo electrónico
              </label>
              <div className="relative">
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="go"
                  placeholder="tucorreo@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-warm-border bg-paper pl-10 pr-4 py-3 text-ink"
                />
                <Mail
                  className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700 font-medium">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-12 rounded-full bg-ink text-paper font-semibold px-6 py-3 flex items-center justify-center gap-2 hover:bg-ink/90 transition cursor-pointer disabled:opacity-60"
            >
              <span>
                {loading ? "Enviando llave..." : "Recibir código de 6 dígitos"}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div className="rounded-2xl bg-olive-soft/70 border border-olive/25 p-3.5 text-sm text-ink-secondary">
              Enviamos un código de 6 números y un enlace directo a{" "}
              <strong className="text-ink">{email}</strong>.
            </div>

            {devCode && (
              <div className="rounded-2xl bg-terracotta/10 border border-terracotta/30 p-3.5 text-xs text-ink flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-terracotta shrink-0" />
                <span>
                  <strong>Modo prueba local (sin Resend configurado):</strong> tu
                  código es <code className="font-mono font-bold text-sm">{devCode}</code>
                </span>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-otp-code"
                className="text-sm font-semibold text-ink"
              >
                Código de 6 dígitos
              </label>
              <div className="relative">
                <input
                  id="login-otp-code"
                  name="code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="done"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  autoFocus
                  placeholder="123456"
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))
                  }
                  className="w-full rounded-xl border border-warm-border bg-paper pl-10 pr-4 py-3 text-xl font-mono tracking-[0.3em] text-ink"
                />
                <KeyRound
                  className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700 font-medium">
                {error}
              </p>
            )}

            <div className="flex flex-col gap-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-12 rounded-full bg-terracotta text-white font-semibold px-6 py-3 hover:bg-terracotta-dark transition cursor-pointer disabled:opacity-60"
              >
                {loading ? "Verificando..." : "Entrar a leer ahora"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setCode("");
                  setError(null);
                }}
                className="text-xs text-ink-muted underline py-2 cursor-pointer"
              >
                Cambiar correo electrónico
              </button>
            </div>
          </form>
        )}
      </div>
    </ModalDialog>
  );
}
