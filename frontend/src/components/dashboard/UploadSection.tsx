import { motion, AnimatePresence } from "framer-motion";
import { Camera, Loader2, ScanLine, UploadCloud } from "lucide-react";
import { useMemo, useState } from "react";
import { GlassCard } from "../ui/GlassCard";

type Props = {
  caseName: string;
  onCaseNameChange: (v: string) => void;
  file: File | null;
  onFileChange: (f: File | null) => void;
  loading: boolean;
  onPredict: () => void;
};

export function UploadSection({
  caseName,
  onCaseNameChange,
  file,
  onFileChange,
  loading,
  onPredict,
}: Props) {
  const [drag, setDrag] = useState(false);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  const pick = (f: File | undefined) => {
    if (f?.type.startsWith("image/")) onFileChange(f);
  };

  return (
    <GlassCard id="section-upload" delay={0.05} glow>
      <motion.div className="mb-4 flex items-center justify-between">
        <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Upload wound scan
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Drag & drop · camera · secure local analysis
          </p>
        </motion.div>
        <ScanLine className="h-8 w-8 text-cyan-500/60" />
      </motion.div>

      <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-glow">
        Case name (healing tracker)
        <input
          className="mt-1.5 w-full rounded-xl border border-cyan-500/20 bg-white/80 px-4 py-2.5 text-sm outline-none ring-cyan-400/30 focus:ring-2 dark:border-cyan-500/30 dark:bg-navy/80 dark:text-ice"
          value={caseName}
          onChange={(e) => onCaseNameChange(e.target.value)}
        />
      </label>

      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          pick(e.dataTransfer.files[0]);
        }}
        onClick={() => document.getElementById("wound-file-input")?.click()}
        whileHover={{ scale: 1.01 }}
        className={`relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed p-8 text-center transition ${
          drag
            ? "border-cyan-400 bg-cyan-500/10"
            : "border-cyan-400/30 bg-gradient-to-br from-cyan-500/5 to-indigo-500/5 hover:border-cyan-400/60"
        }`}
      >
        <input
          id="wound-file-input"
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />
        <motion.div
          animate={drag ? { y: -4 } : { y: 0 }}
          className="flex flex-col items-center gap-3"
        >
          <motion.div className="flex gap-3">
            <motion.div
              whileHover={{ rotate: 8, scale: 1.1 }}
              className="rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 p-4 shadow-lg shadow-cyan-500/30"
            >
              <UploadCloud className="h-7 w-7 text-white" />
            </motion.div>
            <motion.div
              whileHover={{ rotate: -8, scale: 1.1 }}
              className="rounded-2xl border border-cyan-500/30 bg-white/50 p-4 dark:bg-navy/50"
            >
              <Camera className="h-7 w-7 text-cyan-600 dark:text-cyan-300" />
            </motion.div>
          </motion.div>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {file ? file.name : "Drop image or tap to browse"}
          </p>
          <p className="text-xs text-slate-500">JPG, PNG · smartphone camera supported</p>
        </motion.div>
        {loading && (
          <motion.div
            className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div className="absolute inset-x-0 h-1 overflow-hidden bg-cyan-500/20">
              <motion.div
                className="h-full w-1/3 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
                animate={{ x: ["-100%", "400%"] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            </motion.div>
            <motion.div className="flex h-full flex-col items-center justify-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
              <p className="text-sm font-medium text-cyan-200">AI scanning tissue patterns…</p>
            </motion.div>
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence>
        {preview && !loading && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="relative mt-4 overflow-hidden rounded-2xl border border-cyan-500/20"
          >
            <img src={preview} alt="Preview" className="max-h-48 w-full object-cover" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        disabled={!file || loading}
        onClick={onPredict}
        whileHover={{ scale: file && !loading ? 1.02 : 1 }}
        whileTap={{ scale: 0.98 }}
        className="glow-btn mt-5 flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing with TensorFlow…
          </>
        ) : (
          <>
            <ScanLine className="h-4 w-4" />
            Run AI analysis
          </>
        )}
      </motion.button>
    </GlassCard>
  );
}
