import { motion } from "framer-motion";
import {
  Activity,
  History,
  Building2,
  LayoutDashboard,
  LogOut,
  Moon,
  Scan,
  Sun,
  TrendingUp,
} from "lucide-react";
import { cn } from "../../lib/cn";
import type { NavSection } from "../../types/dashboard";
import { ParticlesBackground } from "./ParticlesBackground";

const NAV: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "upload", label: "Upload Scan", icon: Scan },
  { id: "tracker", label: "Healing Tracker", icon: TrendingUp },
  { id: "reports", label: "AI Reports", icon: Activity },
  { id: "history", label: "History", icon: History },
  { id: "hospitals", label: "Nearby Hospitals", icon: Building2 },
];

type Props = {
  userName?: string;
  dark: boolean;
  onToggleTheme: () => void;
  onLogout: () => void;
  activeNav: NavSection;
  onNav: (s: NavSection) => void;
  children: React.ReactNode;
};

export function DashboardShell({
  userName,
  dark,
  onToggleTheme,
  onLogout,
  activeNav,
  onNav,
  children,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative min-h-screen bg-mesh-light dark:bg-mesh-dark"
    >
      <ParticlesBackground />

      <header className="sticky top-0 z-50 border-b border-white/10 bg-white/50 backdrop-blur-2xl dark:bg-navy/70">
        <motion.div
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex h-16 items-center justify-between gap-4 px-4 lg:px-6"
        >
          <motion.div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 shadow-lg shadow-cyan-500/30"
            >
              <Activity className="h-5 w-5 text-white" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-cyan-600 dark:text-cyan-glow">
                NeuroCare AI
              </p>
              <h1 className="font-display text-lg font-bold leading-tight text-slate-900 dark:text-white">
                Wound Intelligence
              </h1>
            </motion.div>
          </motion.div>

          <motion.div className="flex items-center gap-2 sm:gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onToggleTheme}
              className="rounded-xl border border-slate-200/80 bg-white/60 p-2.5 dark:border-cyan-500/20 dark:bg-navy-light/80"
              aria-label="Toggle theme"
            >
              {dark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-600" />
              )}
            </motion.button>
            <motion.div className="hidden items-center gap-2 rounded-xl border border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 px-3 py-1.5 sm:flex">
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-xs font-bold text-white"
              >
                {userName?.charAt(0).toUpperCase() ?? "U"}
              </motion.div>
              <motion.div className="text-left">
                <p className="text-xs font-semibold text-slate-800 dark:text-white">{userName}</p>
                <p className="text-[10px] text-cyan-600 dark:text-cyan-300">Patient</p>
              </motion.div>
            </motion.div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </motion.button>
          </motion.div>
        </motion.div>
      </header>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="relative z-10 mx-auto flex max-w-[1600px] gap-4 px-3 py-4 lg:px-6 lg:py-6"
      >
        <aside className="hidden w-56 shrink-0 lg:block xl:w-64">
          <nav className="glass-card sticky top-20 space-y-1 p-3">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ x: 4 }}
                  onClick={() => onNav(item.id)}
                  className={cn("sidebar-link", active && "sidebar-link-active")}
                >
                  <Icon className={cn("h-4 w-4", active && "text-cyan-500")} />
                  {item.label}
                </motion.button>
              );
            })}
          </nav>
        </aside>

        <motion.div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 gap-1 rounded-2xl border border-cyan-500/20 bg-white/90 p-1 shadow-xl backdrop-blur-xl dark:bg-navy/95 lg:hidden">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNav(item.id)}
                className={cn(
                  "rounded-xl p-2.5",
                  activeNav === item.id
                    ? "bg-cyan-500/20 text-cyan-600 dark:text-cyan-300"
                    : "text-slate-500"
                )}
                aria-label={item.label}
              >
                <Icon className="h-5 w-5" />
              </button>
            );
          })}
        </motion.div>

        <main className="min-w-0 flex-1 space-y-5 pb-24 lg:pb-6">{children}</main>
      </motion.div>
    </motion.div>
  );
}
