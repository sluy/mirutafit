"use client";

import { useState } from "react";
import { Calculator, Compass, Flame, HeartHandshake } from "lucide-react";

type Sex = "male" | "female";

const ACTIVITY_LEVELS = [
  {
    value: "1.2",
    label: "Sedentario (oficina / poco movimiento diario)",
  },
  {
    value: "1.375",
    label: "Ligero (camino un poco o entreno 1–3 días/semana)",
  },
  {
    value: "1.55",
    label: "Moderado (activo, entreno 3–5 días/semana)",
  },
  {
    value: "1.725",
    label: "Intenso (entreno fuerte o trabajo físico 6–7 días)",
  },
];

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
  const [result, setResult] = useState<{
    bmr: number;
    tdee: number;
    gentleDeficit: number;
    steadyDeficit: number;
    proteinGrams: number;
    bmi: number;
  } | null>(null);

  function handleCalculate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const a = Number(age);
    const w = Number(weightKg);
    const h = Number(heightCm);
    const factor = Number(activity);

    if (!a || !w || !h || !factor) return;

    // Ecuación Mifflin-St Jeor + IMC orientativo
    const base = 10 * w + 6.25 * h - 5 * a + (sex === "male" ? 5 : -161);
    const bmr = Math.round(base);
    const tdee = Math.round(base * factor);
    const gentleDeficit = Math.max(1200, Math.round(tdee - 350));
    const steadyDeficit = Math.max(1200, Math.round(tdee - 500));
    const proteinGrams = Math.round(w * 1.6);
    const heightM = h / 100;
    const bmi = Number((w / (heightM * heightM)).toFixed(1));

    setResult({
      bmr,
      tdee,
      gentleDeficit,
      steadyDeficit,
      proteinGrams,
      bmi,
    });
  }

  return (
    <div className="rounded-3xl bg-card border border-warm-border p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-terracotta/12 text-terracotta">
          <Calculator className="w-5 h-5" aria-hidden="true" />
        </span>
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            Herramienta Gratuita · Calorías e IMC
          </span>
          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-ink">
            Calcula tus Calorías Diarias e IMC
          </h3>
        </div>
      </div>

      <p className="text-sm sm:text-base text-ink-secondary mb-6">
        Descubre cuánta energía gasta tu cuerpo al día y cuál es un déficit
        razonable para avanzar <strong>sin vivir con hambre ni ansiedad</strong>.
      </p>

      <form
        onSubmit={handleCalculate}
        aria-label="Calculadora de gasto calórico diario"
        className="space-y-5"
      >
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-ink">
            Sexo biológico <span className="text-ink-muted font-normal">(para fórmula metabólica)</span>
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
              className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="calc-weight" className="text-sm font-semibold text-ink">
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
              className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="calc-height" className="text-sm font-semibold text-ink">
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
              className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="calc-activity" className="text-sm font-semibold text-ink">
            Tu movimiento real en la semana (sé honesto contigo)
          </label>
          <select
            id="calc-activity"
            name="activity"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            className="rounded-xl border border-warm-border bg-paper px-3.5 py-2.5 text-ink"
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
          Calcular mis calorías e IMC
        </button>
      </form>

      {result && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 pt-6 border-t border-warm-border space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                Déficit amable MiRutaFit
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-olive mt-1">
                {result.steadyDeficit.toLocaleString("es-VE")} –{" "}
                {result.gentleDeficit.toLocaleString("es-VE")} kcal
              </p>
              <p className="text-xs text-ink-secondary mt-1">
                ~350–500 kcal menos · Proteína: ~{result.proteinGrams}g
              </p>
            </div>

            <div className="rounded-2xl bg-paper p-4 border border-warm-border">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <Calculator className="w-4 h-4 text-terracotta" aria-hidden="true" />
                IMC orientativo
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
                {result.bmi.toLocaleString("es-VE", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </p>
              <p className="text-xs text-ink-muted mt-1">
                Relación peso/estatura (solo referencial, no mide músculo)
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-sand/70 p-4 text-sm text-ink-secondary leading-relaxed flex gap-3 items-start">
            <HeartHandshake
              className="w-5 h-5 text-terracotta shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-ink mb-1">
                Mi perspectiva honesta sobre este número:
              </p>
              <p>
                Yo no soy médico, y este cálculo es una <strong>brújula, no una cárcel</strong>. El error que me estancó mil veces fue ver que gastaba {result.tdee} kcal y querer comer 900 kcal por apuro. Ve a tu ritmo. Si tienes condiciones médicas, apóyate siempre en un profesional.
              </p>
              {onOpenBook && (
                <button
                  type="button"
                  onClick={onOpenBook}
                  className="mt-2.5 text-terracotta font-semibold underline underline-offset-4 hover:text-terracotta-dark cursor-pointer"
                >
                  ¿Te cuesta sostener la constancia mental? Mira mi libro DEJAR DE ESPERAR →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
