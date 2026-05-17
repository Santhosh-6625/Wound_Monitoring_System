export function classLabel(raw: string) {
  return raw.replace(/_/g, " ");
}

export function predictionTheme(predictedClass: string) {
  const c = predictedClass.toLowerCase();
  if (c.includes("healing"))
    return {
      glow: "shadow-[0_0_40px_rgba(34,211,238,0.45)]",
      ring: "stroke-cyan-400",
      badge: "bg-cyan-500/20 text-cyan-300 border-cyan-400/40",
      gradient: "from-cyan-400 via-emerald-400 to-cyan-500",
      pulse: false,
    };
  if (c.includes("stable"))
    return {
      glow: "shadow-[0_0_40px_rgba(56,189,248,0.35)]",
      ring: "stroke-sky-400",
      badge: "bg-sky-500/20 text-sky-200 border-sky-400/40",
      gradient: "from-sky-400 via-blue-400 to-indigo-400",
      pulse: false,
    };
  if (c.includes("worsening"))
    return {
      glow: "shadow-[0_0_40px_rgba(251,146,60,0.45)]",
      ring: "stroke-orange-400",
      badge: "bg-orange-500/20 text-orange-200 border-orange-400/40",
      gradient: "from-orange-400 via-amber-400 to-red-400",
      pulse: true,
    };
  return {
    glow: "shadow-[0_0_50px_rgba(244,63,94,0.55)]",
    ring: "stroke-rose-500",
    badge: "bg-rose-500/25 text-rose-200 border-rose-400/50",
    gradient: "from-rose-500 via-red-500 to-fuchsia-600",
    pulse: true,
  };
}

export function riskLevel(severity: number) {
  if (severity < 40) return { label: "Low", color: "text-cyan-300" };
  if (severity < 70) return { label: "Moderate", color: "text-amber-300" };
  return { label: "High", color: "text-rose-300" };
}
