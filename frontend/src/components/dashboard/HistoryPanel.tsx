import { motion } from "framer-motion";
import { classLabel, predictionTheme } from "../../lib/predictionTheme";
import type { AssessmentRow } from "../../types/dashboard";
import { GlassCard } from "../ui/GlassCard";
import { cn } from "../../lib/cn";

type Props = { history: AssessmentRow[] };

export function HistoryPanel({ history }: Props) {
  return (
    <GlassCard id="section-history" delay={0.14}>
      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
        Assessment history
      </h3>
      <p className="text-xs text-slate-500">{history.length} records for this case</p>
      <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">No assessments yet.</p>
        ) : (
          history.map((r, i) => {
            const t = predictionTheme(r.predicted_class);
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ scale: 1.01, x: 4 }}
                className={cn(
                  "flex items-center justify-between rounded-xl border border-cyan-500/15 bg-white/50 px-4 py-3 dark:bg-navy/40",
                  t.glow
                )}
              >
                <motion.div>
                  <p className="text-sm font-semibold capitalize text-slate-800 dark:text-white">
                    {classLabel(r.predicted_class)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(r.created_at).toLocaleString()} · #{r.id}
                  </p>
                </motion.div>
                <div className="text-right text-xs">
                  <p className="font-mono text-cyan-600 dark:text-cyan-300">
                    {(r.confidence * 100).toFixed(0)}%
                  </p>
                  <p className="text-slate-500">Sev {r.severity_score}</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </GlassCard>
  );
}
