import { motion } from "framer-motion";
import { AlertTriangle, Droplets, Layers, Scan, Sparkles } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { PredictResult } from "../../types/dashboard";
import { GlassCard } from "../ui/GlassCard";

type Props = {
  result: PredictResult;
  shapBars: { name: string; value: number }[];
};

const FEATURE_META = [
  {
    key: "redness_ratio",
    label: "Redness detected",
    icon: Droplets,
    tip: "Erythema / inflammation hue in wound region",
  },
  {
    key: "swelling_proxy",
    label: "Swelling level",
    icon: Layers,
    tip: "Texture contrast proxy near inflamed tissue",
  },
  {
    key: "estimated_wound_area_ratio",
    label: "Wound area",
    icon: Scan,
    tip: "Estimated salient wound footprint vs image",
  },
  {
    key: "tissue_heterogeneity",
    label: "Tissue irregularity",
    icon: Sparkles,
    tip: "Color variance suggesting mixed tissue types",
  },
  {
    key: "dark_tissue_ratio",
    label: "Dark tissue ratio",
    icon: AlertTriangle,
    tip: "Necrotic or devitalized tissue appearance",
  },
] as const;

export function ExplainabilitySection({ result, shapBars }: Props) {
  const infectionProb =
    result.probabilities.Possibly_Infected ??
    result.probabilities["Possibly Infected"] ??
    0;

  return (
    <GlassCard delay={0.15}>
      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
        Why AI predicted this
      </h3>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Explainable AI · Grad-CAM heatmap · SHAP-style feature energy
      </p>

      <motion.div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURE_META.map((f, i) => {
          const raw = result.analysis[f.key] ?? 0;
          const pct = Math.min(100, Math.round(Number(raw) * (f.key.includes("proxy") ? 2 : 100)));
          const Icon = f.icon;
          return (
            <motion.div
              key={f.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              title={f.tip}
              className="rounded-xl border border-cyan-500/15 bg-white/50 p-4 dark:bg-navy/40"
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="mb-2 flex items-center gap-2"
              >
                <div className="rounded-lg bg-cyan-500/15 p-2">
                  <Icon className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {f.label}
                </span>
              </motion.div>
              <motion.div
                className="h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700"
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
              >
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: i * 0.08 }}
                />
              </motion.div>
              <p className="mt-1 text-right text-xs font-mono text-cyan-600 dark:text-cyan-300">
                {typeof raw === "number" ? raw.toFixed(3) : raw}
              </p>
            </motion.div>
          );
        })}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 sm:col-span-2 lg:col-span-1"
        >
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-300">
            Infection probability (model)
          </p>
          <p className="font-display text-3xl font-bold text-rose-500">
            {(infectionProb * 100).toFixed(0)}%
          </p>
        </motion.div>
      </motion.div>

      {shapBars.length > 0 && (
        <div className="mt-6 h-48">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            SHAP gradient energy
          </p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shapBars} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 9 }} />
              <Tooltip />
              <Bar dataKey="value" fill="url(#shapGrad)" radius={[0, 6, 6, 0]} />
              <defs>
                <linearGradient id="shapGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#818cf8" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      {typeof result.shap.description_en === "string" && (
        <p className="mt-2 text-xs text-slate-500">{result.shap.description_en}</p>
      )}
    </GlassCard>
  );
}
