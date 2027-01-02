"use client";

import { useState } from "react";
import {
  Calculator,
  CheckCircle2,
  Compass,
  Flame,
  Footprints,
  Lock,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

type Sex = "male" | "female";

const ACTIVITY_LEVELS = [
  {
    value: "1.2",
    label: "Sedentario (oficina / poco movimiento diario)",
    stepsTarget: "3.500 → 6.000 pasos/día",
  },
  {
    value: "1.375",
    label: "Ligero (camino un poco o entreno 1–3 días/semana)",
    stepsTarget: "6.000 → 8.500 pasos/día",
  },
  {
    value: "1.55",
    label: "Moderado (activo, entreno 3–5 días/semana)",
    stepsTarget: "8.000 → 10.000 pasos/día",
  },
  {
    value: "1.725",
    label: "Intenso (entreno fuerte o trabajo físico 6–7 días)",
    stepsTarget: "10.000+ pasos/día sostenidos",
  },
];

const UNLOCK_STORAGE_KEY = "mrf_calc_lead_unlocked_v1";

interface CalcResult {
  bmr: number;
  tdee: number;
  gentleDeficit: number;
  steadyDeficit: number;
  proteinGrams: number;
  bmi: number;
  stepsTarget: string;
}

export function CalorieCalculator({
  onOpenBook,
  theme = "dark",
}: {
  onOpenBook?: () => void;
  theme?: "dark" | "light";
}) {
  const isDark = theme === "dark";
  const [sex, setSex] = useState<Sex>("male");
  const [age, setAge] = useState("30");
  const [weightKg, setWeightKg] = useState("95");
  const [heightCm, setHeightCm] = useState("173");
  const [activity, setActivity] = useState("1.375");
  const [result, setResult] = useState<CalcResult | null>(null);

  // Lead-gate state
  const [unlocked, setUnlocked] = useState(false);
  const [leadEmail, setLeadEmail] = useState("");
  const [leadContact, setLeadContact] = useState("");
  const [savingLead, setSavingLead] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);

  function computeNumbers(): CalcResult | null {
    const a = Number(age);
    const w = Number(weightKg);
    const h = Number(heightCm);
    const factor = Number(activity);

    if (!a || !w || !h || !factor) return null;

    const base = 10 * w + 6.25 * h - 5 * a + (sex === "male" ? 5 : -161);
    const bmr = Math.round(base);
    const tdee = Math.round(base * factor);
    const gentleDeficit = Math.max(1200, Math.round(tdee - 350));
    const steadyDeficit = Math.max(1200, Math.round(tdee - 500));
    const proteinGrams = Math.round(w * 1.6);
    const heightM = h / 100;
    const bmi = Number((w / (heightM * heightM)).toFixed(1));
    const levelObj =
      ACTIVITY_LEVELS.find((l) => l.value === activity) || ACTIVITY_LEVELS[1];

    return {
      bmr,
      tdee,
      gentleDeficit,
      steadyDeficit,
      proteinGrams,
      bmi,
      stepsTarget: levelObj.stepsTarget,
    };
  }

  function handleCalculate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const computed = computeNumbers();
    if (!computed) return;

    setResult(computed);
    setLeadError(null);

    try {
      const savedEmail = window.localStorage.getItem(UNLOCK_STORAGE_KEY);
      if (savedEmail) {
        setUnlocked(true);
      }
    } catch {
      // ignore storage errors
    }
  }

  async function handleUnlockLead(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!result) return;
    const cleanEmail = leadEmail.trim().toLowerCase();
    if (!cleanEmail) return;

    setSavingLead(true);
    setLeadError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          contact: leadContact.trim() || undefined,
          source: "calculadora",
          calcData: {
            tdee: result.tdee,
            steadyDeficit: result.steadyDeficit,
            gentleDeficit: result.gentleDeficit,
            proteinGrams: result.proteinGrams,
            bmi: result.bmi,
            stepsTarget: result.stepsTarget,
          },
        }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Revisa que tu correo esté bien escrito.");
      }

      try {
        window.localStorage.setItem(UNLOCK_STORAGE_KEY, cleanEmail);
      } catch {
        // ignore
      }
      setUnlocked(true);
    } catch (err) {
      setLeadError(
        err instanceof Error
          ? err.message
          : "No pudimos procesar tu correo, intenta de nuevo."
      );
    } finally {
      setSavingLead(false);
    }
  }

  const cardShell = isDark
    ? "rounded-3xl sm:rounded-[2rem] bg-[#181614]/95 border border-white/12 p-5 sm:p-9 shadow-2xl text-[#F7F3ED] backdrop-blur-md"
    : "rounded-3xl bg-card border border-warm-border p-5 sm:p-8 shadow-sm text-ink";

  const labelTone = isDark ? "text-[#EFE8DD]" : "text-ink";
  const mutedTone = isDark ? "text-[#A79D91]" : "text-ink-secondary";
  const inputSurface = isDark
    ? "w-full max-w-full min-h-12 rounded-xl border border-[#332E29] bg-[#100F0E] px-3.5 py-2.5 text-[#FAF6F0]"
    : "w-full max-w-full min-h-12 rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink";

  return (
    <div className={cardShell}>
      <div className="flex items-start sm:items-center gap-3 mb-4">
        <span
          className={`shrink-0 inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-2xl ${
            isDark
              ? "bg-[#E0631A]/18 border border-[#F47C2C]/35 text-[#F47C2C]"
              : "bg-terracotta/12 text-terracotta"
          }`}
        >
          <Calculator className="w-5 h-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#F47C2C] block">
            Diagnóstico Gratuito · Calorías e IMC
          </span>
          <h3
            id="calc-heading"
            className={`font-serif text-lg sm:text-2xl font-bold leading-snug ${
              isDark ? "text-white" : "text-ink"
            }`}
          >
            Calcula tus Calorías Diarias, Pasos e IMC
          </h3>
        </div>
      </div>

      <p className={`text-sm sm:text-base ${mutedTone} mb-6`}>
        Conoce cuánta energía necesita realmente tu cuerpo hoy, tu rango de
        déficit sostenible y tu punto de arranque en pasos diarios{" "}
        <strong className={isDark ? "text-white" : "text-ink"}>
          sin dietas extremas ni hambre absurda
        </strong>
        .
      </p>

      <form
        onSubmit={handleCalculate}
        aria-labelledby="calc-heading"
        className="space-y-5"
      >
        <fieldset className="space-y-2">
          <legend className={`text-sm font-semibold ${labelTone}`}>
            Sexo biológico{" "}
            <span className={`${mutedTone} font-normal`}>
              (para ecuación metabólica)
            </span>
          </legend>
          <div className="grid grid-cols-2 gap-3 pt-1">
            {(
              [
                { val: "male", label: "Hombre", id: "calc-sex-male" },
                { val: "female", label: "Mujer", id: "calc-sex-female" },
              ] as const
            ).map((opt) => {
              const selected = sex === opt.val;
              return (
                <label
                  key={opt.val}
                  htmlFor={opt.id}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border cursor-pointer transition ${
                    selected
                      ? isDark
                        ? "border-[#F47C2C] bg-[#E0631A]/18 font-semibold text-white shadow-[0_0_20px_rgba(224,99,26,0.16)]"
                        : "border-terracotta bg-terracotta/10 font-semibold text-ink"
                      : isDark
                      ? "border-[#2F2A25] bg-[#100F0E] text-[#B5AAA0] hover:border-[#4A423B]"
                      : "border-warm-border bg-paper/60 text-ink-secondary"
                  }`}
                >
                  <input
                    id={opt.id}
                    type="radio"
                    name="sex"
                    value={opt.val}
                    checked={selected}
                    onChange={() => setSex(opt.val)}
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="calc-age"
              className={`text-sm font-semibold ${labelTone}`}
            >
              Edad (años)
            </label>
            <input
              id="calc-age"
              name="age"
              type="number"
              inputMode="numeric"
              min={14}
              max={95}
              required
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className={inputSurface}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="calc-weight"
              className={`text-sm font-semibold ${labelTone}`}
            >
              Peso actual (kg)
            </label>
            <input
              id="calc-weight"
              name="weight"
              type="number"
              inputMode="decimal"
              step="0.1"
              min={35}
              max={350}
              required
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className={inputSurface}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="calc-height"
              className={`text-sm font-semibold ${labelTone}`}
            >
              Estatura (cm)
            </label>
            <input
              id="calc-height"
              name="height"
              type="number"
              inputMode="numeric"
              min={120}
              max={230}
              required
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className={inputSurface}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="calc-activity"
            className={`text-sm font-semibold ${labelTone}`}
          >
            Tu movimiento real en la semana (sé honesto contigo)
          </label>
          <select
            id="calc-activity"
            name="activity"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            className={inputSurface}
          >
            {ACTIVITY_LEVELS.map((lvl) => (
              <option key={lvl.value} value={lvl.value}>
                {lvl.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full min-h-12 sm:min-h-13 rounded-full bg-gradient-to-r from-[#E0631A] to-[#F47C2C] hover:from-[#C95412] hover:to-[#E0631A] text-white font-bold px-5 py-3 text-sm sm:text-base shadow-[0_8px_28px_rgba(224,99,26,0.32)] transition cursor-pointer"
        >
          Calcular mis calorías, pasos e IMC
        </button>
      </form>

      {/* PASO 2: CAPTURA OBLIGATORIA DE LEAD ANTES DE REVELAR EL PLAN COMPLETO */}
      {result && !unlocked && (
        <div
          role="region"
          aria-labelledby="calc-gate-heading"
          className={`mt-6 pt-6 border-t ${
            isDark ? "border-white/12" : "border-warm-border"
          }`}
        >
          <div className="rounded-2xl bg-[#110F0E] border border-[#F47C2C]/40 text-[#FAF6F0] p-5 sm:p-7 space-y-5 shadow-[0_0_40px_rgba(224,99,26,0.14)]">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#F47C2C]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tu diagnóstico base ya está calculado</span>
              </span>
              <h4
                id="calc-gate-heading"
                className="font-serif text-xl sm:text-2xl font-bold text-white leading-snug"
              >
                Desbloquea tu resultado completo + recibe tu Guía Rápida de
                Arranque gratis
              </h4>
              <p className="text-xs sm:text-sm text-[#CFC5B9] leading-relaxed">
                Ingresa dónde enviarte tu respaldo con{" "}
                <strong className="text-white">
                  calorías de mantenimiento, déficit sostenible, ruta de pasos e
                  IMC
                </strong>
                , junto con las 3 reglas prácticas que sostuvieron mis{" "}
                <strong className="text-white">+40 kg menos</strong>.
              </p>
            </div>

            <form
              onSubmit={handleUnlockLead}
              method="POST"
              action="/api/leads"
              className="space-y-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="calc-lead-email"
                    className="text-xs font-semibold text-[#EFE7DC]"
                  >
                    Tu correo principal <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="calc-lead-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    spellCheck={false}
                    enterKeyHint="next"
                    placeholder="tucorreo@gmail.com"
                    value={leadEmail}
                    onChange={(e) => {
                      setLeadEmail(e.target.value);
                      if (leadError) setLeadError(null);
                    }}
                    className="min-h-12 rounded-xl border border-[#3A332D] bg-[#1B1816] px-3.5 py-2.5 text-sm text-white placeholder:text-[#8A8075]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="calc-lead-contact"
                    className="text-xs font-semibold text-[#EFE7DC]"
                  >
                    WhatsApp o @Telegram{" "}
                    <span className="text-[#A59B8F] font-normal">(opcional)</span>
                  </label>
                  <input
                    id="calc-lead-contact"
                    name="contact"
                    type="text"
                    autoComplete="tel"
                    spellCheck={false}
                    enterKeyHint="done"
                    placeholder="Ej. +58 412... o @usuario"
                    value={leadContact}
                    onChange={(e) => setLeadContact(e.target.value)}
                    className="min-h-12 rounded-xl border border-[#3A332D] bg-[#1B1816] px-3.5 py-2.5 text-sm text-white placeholder:text-[#8A8075]"
                  />
                </div>
              </div>

              {leadError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-[#FF9B7D]"
                >
                  {leadError}
                </p>
              )}

              <button
                type="submit"
                disabled={savingLead}
                className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E0631A] to-[#F47C2C] text-white font-bold px-6 py-3 text-sm sm:text-base transition cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>
                  {savingLead
                    ? "Desbloqueando tu plan..."
                    : "Ver mi resultado completo ahora →"}
                </span>
              </button>

              <p className="text-[11px] text-[#A59B8F] text-center">
                100% gratuito · Cero spam · Quedas incluido en la Lista VIP
                Fundadora de MiRutaFit.
              </p>
            </form>
          </div>
        </div>
      )}

      {/* PASO 3: RESULTADO COMPLETO DESBLOQUEADO */}
      {result && unlocked && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-6 pt-6 border-t ${
            isDark ? "border-white/12" : "border-warm-border"
          } space-y-4`}
        >
          <div
            className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium ${
              isDark
                ? "bg-[#1A2A1A] border border-[#3E6B3E] text-[#A9E5A9]"
                : "bg-olive-soft/75 border border-olive/25 text-olive"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              ¡Plan desbloqueado! También te enviamos este resumen + la Guía
              Rápida de Arranque a tu correo.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div
              className={`rounded-2xl p-4 border ${
                isDark
                  ? "bg-[#110F0E] border-white/10"
                  : "bg-paper border-warm-border"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F47C2C]">
                <Flame className="w-4 h-4" aria-hidden="true" />
                Gasto diario (Mantenimiento)
              </div>
              <p
                className={`font-serif text-xl sm:text-3xl font-bold mt-1 ${
                  isDark ? "text-white" : "text-ink"
                }`}
              >
                {result.tdee.toLocaleString("es-VE")} kcal
              </p>
              <p className={`text-xs mt-1 ${mutedTone}`}>
                En reposo: {result.bmr.toLocaleString("es-VE")} kcal/día
              </p>
            </div>

            <div
              className={`rounded-2xl p-4 border ${
                isDark
                  ? "bg-[#152316] border-[#3B6A3E]"
                  : "bg-olive-soft/80 border-olive/25"
              }`}
            >
              <div
                className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${
                  isDark ? "text-[#92DF96]" : "text-olive"
                }`}
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                Déficit sostenible MiRutaFit
              </div>
              <p
                className={`font-serif text-xl sm:text-3xl font-bold mt-1 ${
                  isDark ? "text-[#B6F2B9]" : "text-olive"
                }`}
              >
                {result.steadyDeficit.toLocaleString("es-VE")} –{" "}
                {result.gentleDeficit.toLocaleString("es-VE")} kcal
              </p>
              <p
                className={`text-xs mt-1 ${
                  isDark ? "text-[#CBE8CC]" : "text-ink-secondary"
                }`}
              >
                ~350–500 kcal menos · Proteína orientativa: ~{result.proteinGrams}g
              </p>
            </div>

            <div
              className={`rounded-2xl p-4 border ${
                isDark
                  ? "bg-[#110F0E] border-white/10"
                  : "bg-paper border-warm-border"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F47C2C]">
                <Footprints className="w-4 h-4" aria-hidden="true" />
                Ruta progresiva de pasos
              </div>
              <p
                className={`font-serif text-xl sm:text-2xl font-bold mt-1 ${
                  isDark ? "text-white" : "text-ink"
                }`}
              >
                {result.stepsTarget}
              </p>
              <p className={`text-xs mt-1 ${mutedTone}`}>
                Divide en bloques de 15 min tras las comidas rumbo a los 10.000
                pasos
              </p>
            </div>

            <div
              className={`rounded-2xl p-4 border ${
                isDark
                  ? "bg-[#110F0E] border-white/10"
                  : "bg-paper border-warm-border"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F47C2C]">
                <Calculator className="w-4 h-4" aria-hidden="true" />
                IMC orientativo
              </div>
              <p
                className={`font-serif text-2xl sm:text-3xl font-bold mt-1 ${
                  isDark ? "text-white" : "text-ink"
                }`}
              >
                {result.bmi.toLocaleString("es-VE", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </p>
              <p className={`text-xs mt-1 ${mutedTone}`}>
                Relación estadística peso/estatura (no distingue masa muscular)
              </p>
            </div>
          </div>

          <div
            className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed flex gap-3 items-start ${
              isDark
                ? "bg-[#110F0E] border border-white/10 text-[#C8BEB2]"
                : "bg-sand/70 text-ink-secondary"
            }`}
          >
            <ShieldAlert
              className="w-5 h-5 text-[#F47C2C] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p
                className={`font-semibold mb-1 ${
                  isDark ? "text-white" : "text-ink"
                }`}
              >
                Brújula de hábitos, no prescripción médica:
              </p>
              <p>
                Este cálculo es una guía educativa de energía y disciplina
                diaria. El error que destruye procesos es ver que gastas{" "}
                {result.tdee.toLocaleString("es-VE")} kcal y querer recortar a
                lo loco por desesperación. Si presentas cualquier condición
                clínica o patología, consulta siempre con un médico o
                nutricionista colegiado.
              </p>
              {onOpenBook && (
                <button
                  type="button"
                  onClick={onOpenBook}
                  className="mt-2.5 text-[#F47C2C] font-semibold underline underline-offset-4 hover:text-[#FFA260] cursor-pointer"
                >
                  ¿Quieres dominar las 8 reglas mentales para no abandonar?
                  Conoce el libro DEJAR DE ESPERAR →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
