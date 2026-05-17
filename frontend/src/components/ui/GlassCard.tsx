import { motion } from "framer-motion";
import { cn } from "../../lib/cn";

type Props = {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  glow?: boolean;
};

export function GlassCard({ children, className, id, delay = 0, glow }: Props) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className={cn(
        "glass-card relative z-10 p-5 sm:p-6",
        glow && "shadow-glow",
        className
      )}
    >
      <motion.div
        className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 5, repeat: Infinity }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-16 -left-16 h-32 w-32 rounded-full bg-indigo-500/10 blur-3xl"
        animate={{ scale: [1.1, 1, 1.1] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
      <motion.div className="relative z-10">{children}</motion.div>
    </motion.section>
  );
}
