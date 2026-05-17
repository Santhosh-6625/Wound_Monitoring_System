import { motion } from "framer-motion";
import { Activity, Clock, Shield } from "lucide-react";
import { cn } from "../../lib/cn";
import { classLabel, predictionTheme, riskLevel } from "../../lib/predictionTheme";
import type { AssessmentRow, PredictResult } from "../../types/dashboard";

type Props = {
  result: PredictResult | null;
  history: AssessmentRow[];
  caseName: string;
};

export function HeroSection({ result, history, caseName }: Props) {
  const latest = history[0];
  const healthScore = result
    ? Math.round(100 - result.severity_score)
    : latest
      ? Math.round(100 - latest.severity_score)
      : 72;
  const status = result?.predicted_class ?? latest?.predicted_class ?? "Awaiting scan";
  const theme = predictionTheme(status);
  const risk = riskLevel(result?.severity_score ?? latest?.severity_score ?? 45);
  const lastScan = latest
    ? new Date(latest.created_at).toLocaleString()
    : "No scans yet";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="gradient-border"
    >
      <motion.div className="gradient-border-inner relative overflow-hidden p-6 sm:p-8">
        <motion.div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(34,211,238,0.15),transparent_50%)]" />
        <motion.div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <motion.div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Active monitoring
              </span>
              <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-700 dark:text-cyan-300">
                {caseName}
              </span>
            </motion.div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              AI Health Command Center
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
              Real-time wound intelligence with explainable AI, bilingual care guidance, and
              healing trajectory analytics.
            </p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400"
            >
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-cyan-500" />
                Last scan: {lastScan}
              </span>
              <span className={cn("flex items-center gap-1.5 font-semibold", risk.color)}>
                <Shield className="h-3.5 w-3.5" />
                Risk: {risk.label}
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="relative mx-auto flex h-44 w-44 items-center justify-center"
          >
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-cyan-400/30"
              animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.2, 0.5] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            />
            <motion.div
              className={cn("absolute inset-2 rounded-full", theme.glow)}
              animate={theme.pulse ? { opacity: [0.6, 1, 0.6] } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-slate-200/50 dark:text-slate-700/50"
              />
              <motion.circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                className={theme.ring}
                stroke="currentColor"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: healthScore / 100 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                style={{
                  strokeDasharray: 327,
                  strokeDashoffset: 327 - (327 * healthScore) / 100,
                }}
              />
            </svg>
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center text-center"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <Activity className="mb-1 h-5 w-5 text-cyan-500" />
              <span className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                {healthScore}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-500">
                Health score
              </span>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="relative mt-6 flex flex-wrap items-center gap-3"
        >
          <span
            className={cn(
              "rounded-xl border px-4 py-2 text-sm font-semibold capitalize",
              theme.badge
            )}
          >
            {classLabel(status)}
          </span>
          {result && (
            <span className="text-sm text-slate-600 dark:text-slate-300">
              Confidence {(result.confidence * 100).toFixed(0)}% · Severity {result.severity_score}
            </span>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
