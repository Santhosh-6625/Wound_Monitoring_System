import { motion } from "framer-motion";
import { Bot, ChevronDown, Stethoscope } from "lucide-react";
import { useState } from "react";
import type { PredictResult } from "../../types/dashboard";
import { GlassCard } from "../ui/GlassCard";

type Props = { result: PredictResult };

export function RecommendationsSection({ result }: Props) {
  const [openEn, setOpenEn] = useState(true);
  const [openKn, setOpenKn] = useState(true);

  return (
    <GlassCard delay={0.2}>
      <motion.div className="mb-4 flex items-center gap-3">
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-lg shadow-cyan-500/30"
        >
          <Bot className="h-6 w-6 text-white" />
        </motion.div>
        <motion.div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            AI care assistant
          </h3>
          <p className="text-xs text-slate-500">Bilingual clinical guidance</p>
        </motion.div>
      </motion.div>

      <motion.div className="grid gap-4 md:grid-cols-2">
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-transparent p-4 shadow-inner"
        >
          <button
            type="button"
            onClick={() => setOpenEn(!openEn)}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-cyan-800 dark:text-cyan-200">
              <Stethoscope className="h-4 w-4" />
              English
            </span>
            <ChevronDown className={`h-4 w-4 transition ${openEn ? "rotate-180" : ""}`} />
          </button>
          {openEn && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="relative mt-3"
            >
              <p className="rounded-2xl border border-white/20 bg-white/70 p-4 text-sm leading-relaxed text-slate-700 shadow-lg dark:bg-navy/80 dark:text-slate-200">
                {result.recommendation_en}
              </p>
            </motion.div>
          )}
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/10 to-purple-500/5 p-4"
        >
          <button
            type="button"
            onClick={() => setOpenKn(!openKn)}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="text-sm font-semibold text-indigo-800 dark:text-indigo-200">
              ಕನ್ನಡ (Kannada)
            </span>
            <ChevronDown className={`h-4 w-4 transition ${openKn ? "rotate-180" : ""}`} />
          </button>
          {openKn && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-3 rounded-2xl border border-indigo-400/20 bg-white/70 p-4 text-sm leading-relaxed text-slate-700 dark:bg-navy/80 dark:text-slate-200"
            >
              {result.recommendation_kn}
            </motion.p>
          )}
        </motion.div>
      </motion.div>
    </GlassCard>
  );
}
