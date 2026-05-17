import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AssessmentRow } from "../../types/dashboard";
import { GlassCard } from "../ui/GlassCard";

type Props = { history: AssessmentRow[]; caseName: string };

export function HealingTrendChart({ history, caseName }: Props) {
  const chronological = [...history].reverse().slice(-14);
  const data = chronological.map((r) => ({
    name: new Date(r.created_at).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
    severity: r.severity_score,
    confidence: Math.round(r.confidence * 100),
    improvement: Math.max(0, 100 - r.severity_score),
    infectionRisk: Math.min(100, r.severity_score * 0.85 + (1 - r.confidence) * 20),
  }));

  return (
    <GlassCard id="section-tracker" delay={0.12}>
      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
        Healing trajectory · {caseName}
      </h3>
      <p className="text-xs text-slate-500">Severity · confidence · improvement proxy</p>

      {data.length === 0 ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 text-center text-sm text-slate-500"
        >
          Upload scans to see animated healing trends and milestones.
        </motion.p>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <defs>
                <linearGradient id="improveGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <Tooltip
                contentStyle={{
                  background: "rgba(10,22,40,0.95)",
                  border: "1px solid rgba(34,211,238,0.3)",
                  borderRadius: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="improvement"
                name="Healing %"
                stroke="#22d3ee"
                strokeWidth={3}
                dot={{ r: 4, fill: "#22d3ee" }}
                animationDuration={1200}
              />
              <Line
                type="monotone"
                dataKey="confidence"
                name="Confidence"
                stroke="#818cf8"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="infectionRisk"
                name="Risk trend"
                stroke="#f43f5e"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {data.length > 0 && (
        <div className="mt-4 h-32">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="sevArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0891b2" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#0891b2" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="severity"
                name="Severity index"
                stroke="#0891b2"
                fill="url(#sevArea)"
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassCard>
  );
}
