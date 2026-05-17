import { motion } from "framer-motion";
import { Download, Loader2, Mic, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PredictResult } from "../../types/dashboard";
import { GlassCard } from "../ui/GlassCard";

type Props = { result: PredictResult | null };

function speakEnglish(text: string) {
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  const voices = window.speechSynthesis.getVoices();
  const en = voices.find((v) => v.lang.startsWith("en"));
  if (en) u.voice = en;
  window.speechSynthesis.speak(u);
}

async function fetchKannadaAudio(text: string): Promise<string> {
  const res = await fetch(`/api/tts?text=${encodeURIComponent(text)}&lang=kn`);
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || "Kannada speech failed");
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

export function VoiceAssistant({ result }: Props) {
  const [speaking, setSpeaking] = useState(false);
  const [knLoading, setKnLoading] = useState(false);
  const [knError, setKnError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const bars = [0.3, 0.7, 0.5, 0.9, 0.4, 0.8, 0.6, 0.5];

  const revokeAudioUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const stopKannada = () => {
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    revokeAudioUrl();
  };

  async function playKannada(text: string) {
    setKnError(null);
    setKnLoading(true);
    stopKannada();
    window.speechSynthesis.cancel();
    try {
      const url = await fetchKannadaAudio(text);
      objectUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        setSpeaking(false);
        revokeAudioUrl();
      };
      audio.onerror = () => {
        setKnError("Could not play Kannada audio.");
        setSpeaking(false);
      };
      await audio.play();
      setSpeaking(true);
    } catch (e) {
      setKnError(
        (e as Error).message ||
          "Kannada voice unavailable. Install gTTS on the backend and restart the server."
      );
    } finally {
      setKnLoading(false);
    }
  }

  useEffect(() => {
    const id = setInterval(
      () =>
        setSpeaking(
          window.speechSynthesis.speaking || Boolean(audioRef.current && !audioRef.current.paused)
        ),
      200
    );
    return () => {
      clearInterval(id);
      stopKannada();
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const kannadaText =
    result?.voice_text_kn ||
    (result ? result.recommendation_kn : "");

  return (
    <GlassCard delay={0.08}>
      <motion.div className="flex items-center gap-2">
        <motion.div
          animate={speaking ? { scale: [1, 1.15, 1] } : {}}
          transition={{ repeat: Infinity, duration: 0.6 }}
          className="rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 p-3 shadow-lg shadow-cyan-500/40"
        >
          <Mic className="h-5 w-5 text-white" />
        </motion.div>
        <motion.div
          animate={speaking ? { scale: [1, 1.1, 1] } : {}}
          transition={{ repeat: Infinity, duration: 0.8 }}
        >
          <Volume2 className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
        </motion.div>
        <motion.div>
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">
            Voice briefing
          </h3>
          <p className="text-xs text-slate-500">
            English: browser · Kannada: server gTTS
          </p>
        </motion.div>
      </motion.div>

      <motion.div className="mt-4 flex h-12 items-end justify-center gap-1 rounded-xl bg-navy/30 px-4 py-2 dark:bg-black/30">
        {bars.map((h, i) => (
          <motion.div
            key={i}
            className="w-1.5 rounded-full bg-gradient-to-t from-cyan-600 to-cyan-300"
            style={{ height: speaking ? h * 32 : 8 }}
            animate={
              speaking
                ? { height: [8, h * 32, 12], opacity: [0.5, 1, 0.5] }
                : { height: 8, opacity: 0.4 }
            }
            transition={{ duration: 0.4, repeat: speaking ? Infinity : 0, delay: i * 0.05 }}
          />
        ))}
      </motion.div>

      {knError && (
        <p className="mt-3 text-xs text-rose-600 dark:text-rose-300">{knError}</p>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-4 flex flex-col gap-2"
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          disabled={!result}
          onClick={() => {
            stopKannada();
            if (result) speakEnglish(result.voice_text_en);
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white disabled:opacity-40 dark:bg-gradient-to-r dark:from-cyan-600 dark:to-blue-600"
        >
          Speak English
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          type="button"
          disabled={!result || knLoading}
          onClick={() => kannadaText && void playKannada(kannadaText)}
          className="flex items-center justify-center gap-2 rounded-xl border border-cyan-500/40 py-2.5 text-sm font-semibold text-cyan-800 dark:text-cyan-200 disabled:opacity-40"
        >
          {knLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
          {knLoading ? "Loading Kannada…" : "Speak Kannada"}
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          type="button"
          disabled={!result}
          onClick={() =>
            result &&
            window.open(
              `/api/tts?text=${encodeURIComponent(kannadaText)}&lang=kn`,
              "_blank"
            )
          }
          className="flex items-center justify-center gap-2 rounded-xl border border-indigo-500/30 py-2.5 text-sm text-indigo-700 dark:text-indigo-300 disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          Download MP3 (Kannada)
        </motion.button>
      </motion.div>
    </GlassCard>
  );
}
