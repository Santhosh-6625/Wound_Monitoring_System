import { GlassCard } from "../ui/GlassCard";

type Props = { caseName: string; onCaseNameChange: (v: string) => void };

export function SettingsPanel({ caseName, onCaseNameChange }: Props) {
  return (
    <GlassCard id="section-settings" delay={0.1}>
      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
        Settings
      </h3>
      <p className="mt-1 text-xs text-slate-500">Tracker preferences (stored per session)</p>
      <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-glow">
        Default case name
        <input
          className="mt-1.5 w-full max-w-md rounded-xl border border-cyan-500/20 bg-white/80 px-4 py-2.5 text-sm dark:bg-navy/80 dark:text-ice"
          value={caseName}
          onChange={(e) => onCaseNameChange(e.target.value)}
        />
      </label>
      <p className="mt-4 text-xs text-slate-500">
        API: <code className="rounded bg-slate-200/80 px-1 dark:bg-navy">/api</code> proxied to
        port 8000 · JWT auth · local SQLite
      </p>
    </GlassCard>
  );
}
