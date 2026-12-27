let cachedRate: { value: number; fetchedAt: number } | null = null;
const ONE_HOUR_MS = 60 * 60 * 1000;

export async function getEffectiveBcvRate(
  fallbackRate: number,
  autoFetch: boolean
): Promise<{ rate: number; source: "live" | "manual" }> {
  if (!autoFetch) {
    return { rate: fallbackRate, source: "manual" };
  }

  if (cachedRate && Date.now() - cachedRate.fetchedAt < ONE_HOUR_MS) {
    return { rate: cachedRate.value, source: "live" };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch("https://ve.dolarapi.com/v1/dolares/oficial", {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as { promedio?: number };
      if (typeof data?.promedio === "number" && data.promedio > 1) {
        const rounded = Math.round(data.promedio * 100) / 100;
        cachedRate = { value: rounded, fetchedAt: Date.now() };
        return { rate: rounded, source: "live" };
      }
    }
  } catch {
    // Fallback silencioso a la tasa configurada en SiteConfig
  }

  return { rate: fallbackRate, source: "manual" };
}
