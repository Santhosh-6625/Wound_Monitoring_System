import { motion } from "framer-motion";
import { Brain, Gauge } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "../../lib/cn";
import { classLabel, predictionTheme } from "../../lib/predictionTheme";
import type { PredictResult } from "../../types/dashboard";
import { GlassCard } from "../ui/GlassCard";

const BAR_COLORS = ["#22d3ee", "#38bdf8", "#f97316", "#f43f5e"];

type Props = { result: PredictResult };

export function PredictionCard({ result }: Props) {
  const theme = predictionTheme(result.predicted_class);
  const confPct = Math.round(result.confidence * 100);
  const probData = Object.entries(result.probabilities).map(([k, v], i) => ({
    k: k.replace(/_/g, " "),
    v,
    fill: BAR_COLORS[i % BAR_COLORS.length],
  }));

  return (
    <GlassCard id="section-reports" delay={0.1} glow className={theme.glow}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Brain className="h-5 w-5 text-cyan-500" />
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-glow">
              AI prediction
            </span>
          </div>
          <motion.h2
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "font-display text-3xl font-bold capitalize sm:text-4xl",
              theme.pulse && "animate-pulse"
            )}
          >
            <span
              className={cn(
                "bg-gradient-to-r bg-clip-text text-transparent",
                theme.gradient
              )}
            >
              {classLabel(result.predicted_class)}
            </span>
          </motion.h2>
        </div>
        {result.heatmap_url && (
          <motion.img
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            src={result.heatmap_url}
            alt="Grad-CAM heatmap"
            className="max-h-40 rounded-xl border border-cyan-500/30 shadow-lg ring-2 ring-cyan-400/20"
          />
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mt-6 grid gap-4 sm:grid-cols-3"
      >
        <MetricRing label="Confidence" value={confPct} suffix="%" gradient={theme.gradient} />
        <MetricRing
          label="Severity index"
          value={Math.round(result.severity_score)}
          suffix=""
          gradient="from-orange-400 to-rose-500"
        />
        <motion.div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-white/40 p-4 dark:bg-navy/50">
          <Gauge className="mb-2 h-5 w-5 text-cyan-500" />
          <p className="text-xs text-slate-500">Risk signal</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {result.show_hospital_alert ? "Elevated" : "Normal"}
          </p>
        </motion.div>
      </motion.div>

      <div className="mt-6 h-52">
        <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
          Class probabilities
        </p>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={probData}>
            <defs>
              {probData.map((_, i) => (
                <linearGradient key={i} id={`barG${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={BAR_COLORS[i]} stopOpacity={0.9} />
                  <stop offset="100%" stopColor={BAR_COLORS[i]} stopOpacity={0.3} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
            <XAxis dataKey="k" tick={{ fontSize: 9, fill: "#94a3b8" }} />
            <YAxis domain={[0, 1]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <Tooltip
              contentStyle={{
                background: "rgba(10,22,40,0.95)",
                border: "1px solid rgba(34,211,238,0.3)",
                borderRadius: 12,
              }}
            />
            <Bar dataKey="v" radius={[8, 8, 0, 0]}>
              {probData.map((_, i) => (
                <Cell key={i} fill={`url(#barG${i})`} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-amber-700/90 dark:text-amber-200/80">
        {result.disclaimer}
      </p>
    </GlassCard>
  );
}

function MetricRing({
  label,
  value,
  suffix,
  gradient,
}: {
  label: string;
  value: number;
  suffix: string;
  gradient: string;
}) {
  const pct = Math.min(100, value);
  return (
    <div className="flex flex-col items-center rounded-2xl border border-cyan-500/15 bg-white/50 p-4 dark:bg-navy/40">
      <div className="relative h-20 w-20">
        <svg className="-rotate-90" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            strokeWidth="6"
            className="stroke-slate-200/40 dark:stroke-slate-700"
          />
          <motion.circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            className={cn("stroke-current", `text-transparent bg-gradient-to-r ${gradient}`)}
            stroke="url(#ringGrad)"
            initial={{ strokeDashoffset: 214 }}
            animate={{ strokeDashoffset: 214 - (214 * pct) / 100 }}
            style={{ strokeDasharray: 214 }}
          />
          <defs>
            <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-bold text-slate-800 dark:text-white">
          {value}
          {suffix}
        </span>
      </div>
      <p className="mt-2 text-xs text-slate-500">{label}</p>
    </div>
  );
}
