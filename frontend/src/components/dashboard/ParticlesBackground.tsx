import { motion } from "framer-motion";

const dots = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: `${(i * 17) % 100}%`,
  y: `${(i * 23) % 100}%`,
  size: 2 + (i % 4),
  delay: (i % 5) * 0.4,
}));

export function ParticlesBackground() {
  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden
    >
      <div className="absolute inset-0 bg-hero-radial opacity-60 dark:opacity-40" />
      {dots.map((d) => (
        <motion.span
          key={d.id}
          className="absolute rounded-full bg-cyan-400/30 dark:bg-cyan-300/20"
          style={{
            left: d.x,
            top: d.y,
            width: d.size,
            height: d.size,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.2, 0.7, 0.2],
          }}
          transition={{
            duration: 4 + d.delay,
            repeat: Infinity,
            delay: d.delay,
          }}
        />
      ))}
      <motion.div
        className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[100px]"
        animate={{ opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
    </motion.div>
  );
}
