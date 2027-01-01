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
}: {
  onOpenBook?: () => void;
}) {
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

    // Ecuación Mifflin-St Jeor + IMC + meta progresiva de pasos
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
      // ignore storage errors in private mode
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

  return (
    <div className="rounded-3xl bg-card border border-warm-border p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-terracotta/12 text-terracotta">
          <Calculator className="w-5 h-5" aria-hidden="true" />
        </span>
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            Herramienta Gratuita · Calorías, Pasos e IMC
          </span>
          <h3
            id="calc-heading"
            className="font-serif text-xl sm:text-2xl font-semibold text-ink"
          >
            Calcula tus Calorías Diarias, Pasos e IMC
          </h3>
        </div>
      </div>

      <p className="text-sm sm:text-base text-ink-secondary mb-6">
        Conoce cuánta energía necesita realmente tu cuerpo hoy, tu rango de
        déficit sostenible y tu punto de arranque en pasos diarios{" "}
        <strong>sin dietas extremas ni hambre absurda</strong>.
      </p>

      <form
        onSubmit={handleCalculate}
        aria-labelledby="calc-heading"
        className="space-y-5"
      >
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-ink">
            Sexo biológico{" "}
            <span className="text-ink-muted font-normal">
              (para ecuación metabólica)
            </span>
          </legend>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <label
              htmlFor="calc-sex-male"
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border cursor-pointer transition ${
                sex === "male"
                  ? "border-terracotta bg-terracotta/8 font-semibold text-ink"
                  : "border-warm-border bg-paper/60 text-ink-secondary"
              }`}
            >
              <input
                id="calc-sex-male"
                type="radio"
                name="sex"
                value="male"
                checked={sex === "male"}
                onChange={() => setSex("male")}
              />
              <span>Hombre</span>
            </label>
            <label
              htmlFor="calc-sex-female"
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border cursor-pointer transition ${
                sex === "female"
                  ? "border-terracotta bg-terracotta/8 font-semibold text-ink"
                  : "border-warm-border bg-paper/60 text-ink-secondary"
              }`}
            >
              <input
                id="calc-sex-female"
                type="radio"
                name="sex"
                value="female"
                checked={sex === "female"}
                onChange={() => setSex("female")}
              />
              <span>Mujer</span>
            </label>
          </div>
        </fieldset>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="calc-age" className="text-sm font-semibold text-ink">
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
              className="min-h-12 rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="calc-weight"
              className="text-sm font-semibold text-ink"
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
              className="min-h-12 rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="calc-height"
              className="text-sm font-semibold text-ink"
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
              className="min-h-12 rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="calc-activity"
            className="text-sm font-semibold text-ink"
          >
            Tu movimiento real en la semana (sé honesto contigo)
          </label>
          <select
            id="calc-activity"
            name="activity"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            className="min-h-12 rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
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
          className="w-full min-h-12 rounded-full bg-ink text-paper font-semibold px-6 py-3 hover:bg-ink/90 transition cursor-pointer"
        >
          Calcular mis calorías, pasos e IMC
        </button>
      </form>

      {/* PASO 2: CAPTURA OBLIGATORIA DE LEAD ANTES DE REVELAR EL PLAN COMPLETO */}
      {result && !unlocked && (
        <div
          role="region"
          aria-labelledby="calc-gate-heading"
          className="mt-6 pt-6 border-t border-warm-border"
        >
          <div className="rounded-2xl bg-[#1E1B18] text-[#FAF6F0] p-6 sm:p-7 space-y-5 shadow-md">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E07A59]">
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
              <p className="text-xs sm:text-sm text-[#D6CDC0] leading-relaxed">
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
                    className="text-xs font-semibold text-[#EAE2D6]"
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
                    className="min-h-12 rounded-xl border border-[#3E3832] bg-[#2B2622] px-3.5 py-2.5 text-sm text-white placeholder:text-[#8E8478]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="calc-lead-contact"
                    className="text-xs font-semibold text-[#EAE2D6]"
                  >
                    WhatsApp o @Telegram{" "}
                    <span className="text-[#A89E91] font-normal">(opcional)</span>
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
                    className="min-h-12 rounded-xl border border-[#3E3832] bg-[#2B2622] px-3.5 py-2.5 text-sm text-white placeholder:text-[#8E8478]"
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
                className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-terracotta hover:bg-terracotta-dark text-white font-semibold px-6 py-3 text-sm sm:text-base transition cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>
                  {savingLead
                    ? "Desbloqueando tu plan..."
                    : "Ver mi resultado completo ahora →"}
                </span>
              </button>

              <p className="text-[11px] text-[#A89E91] text-center">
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
          className="mt-6 pt-6 border-t border-warm-border space-y-4"
        >
          <div className="flex items-center gap-2 rounded-2xl bg-olive-soft/75 border border-olive/25 px-4 py-2.5 text-xs sm:text-sm font-medium text-olive">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              ¡Plan desbloqueado! También te enviamos este resumen + la Guía
              Rápida de Arranque a tu correo.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-paper p-4 border border-warm-border">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <Flame className="w-4 h-4 text-terracotta" aria-hidden="true" />
                Gasto diario (Mantenimiento)
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
                {result.tdee.toLocaleString("es-VE")} kcal
              </p>
              <p className="text-xs text-ink-muted mt-1">
                En reposo: {result.bmr.toLocaleString("es-VE")} kcal/día
              </p>
            </div>

            <div className="rounded-2xl bg-olive-soft/80 p-4 border border-olive/25">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-olive">
                <Compass className="w-4 h-4" aria-hidden="true" />
                Déficit sostenible MiRutaFit
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-olive mt-1">
                {result.steadyDeficit.toLocaleString("es-VE")} –{" "}
                {result.gentleDeficit.toLocaleString("es-VE")} kcal
              </p>
              <p className="text-xs text-ink-secondary mt-1">
                ~350–500 kcal menos · Proteína orientativa: ~{result.proteinGrams}g
              </p>
            </div>

            <div className="rounded-2xl bg-paper p-4 border border-warm-border">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <Footprints
                  className="w-4 h-4 text-terracotta"
                  aria-hidden="true"
                />
                Ruta progresiva de pasos
              </div>
              <p className="font-serif text-xl sm:text-2xl font-bold text-ink mt-1">
                {result.stepsTarget}
              </p>
              <p className="text-xs text-ink-muted mt-1">
                Divide en bloques de 15 min tras las comidas rumbo a los 10.000
                pasos
              </p>
            </div>

            <div className="rounded-2xl bg-paper p-4 border border-warm-border">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <Calculator
                  className="w-4 h-4 text-terracotta"
                  aria-hidden="true"
                />
                IMC orientativo
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
                {result.bmi.toLocaleString("es-VE", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </p>
              <p className="text-xs text-ink-muted mt-1">
                Relación estadística peso/estatura (no distingue masa muscular)
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-sand/70 p-4 text-xs sm:text-sm text-ink-secondary leading-relaxed flex gap-3 items-start">
            <ShieldAlert
              className="w-5 h-5 text-terracotta shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-ink mb-1">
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
                  className="mt-2.5 text-terracotta font-semibold underline underline-offset-4 hover:text-terracotta-dark cursor-pointer"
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
