import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, Lock, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  BACKEND_NOT_RUNNING,
  isNetworkishError,
  responseLooksLikeProxyFailure,
} from "../apiHint";
import { apiFetch, useAuth, type User as AuthUser } from "../auth";
import { ParticlesBackground } from "../components/dashboard/ParticlesBackground";

export default function LoginPage() {
  const { token, setAuth } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (token) nav("/");
    document.documentElement.classList.add("dark");
  }, [token, nav]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      const body = new URLSearchParams();
      body.set("username", name.trim());
      body.set("password", password);
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });
      if (!res.ok) {
        if (responseLooksLikeProxyFailure(res.status)) {
          setErr(BACKEND_NOT_RUNNING);
          return;
        }
        if (res.status === 401) {
          setErr("Wrong name or password.");
          return;
        }
        setErr(`Sign-in failed (HTTP ${res.status}).`);
        return;
      }
      const data = (await res.json()) as { access_token: string };
      const me = await apiFetch("/api/auth/me", { token: data.access_token });
      setAuth(data.access_token, me as AuthUser);
      nav("/");
    } catch (e) {
      if (isNetworkishError(e)) setErr(BACKEND_NOT_RUNNING);
      else setErr("Something went wrong. Try again.");
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-mesh-dark px-4">
      <ParticlesBackground />
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="gradient-border relative z-10 w-full max-w-md"
      >
        <motion.div className="gradient-border-inner p-8 sm:p-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.1 }}
            className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-600 shadow-lg shadow-cyan-500/40"
          >
            <Activity className="h-7 w-7 text-white" />
          </motion.div>
          <h1 className="text-center font-display text-2xl font-bold text-white">
            Wound Intelligence
          </h1>
          <p className="mt-2 text-center text-sm text-slate-400">
            Secure AI clinical monitoring
          </p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                <User className="h-3.5 w-3.5" />
                Name
              </span>
              <input
                className="w-full rounded-xl border border-cyan-500/25 bg-navy/80 px-4 py-3 text-ice outline-none ring-cyan-400/30 focus:ring-2"
                type="text"
                autoComplete="username"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                <Lock className="h-3.5 w-3.5" />
                Password
              </span>
              <input
                className="w-full rounded-xl border border-cyan-500/25 bg-navy/80 px-4 py-3 text-ice outline-none ring-cyan-400/30 focus:ring-2"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {err && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-rose-400"
              >
                {err}
              </motion.p>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="glow-btn w-full"
            >
              Enter dashboard
            </motion.button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            New user?{" "}
            <Link
              className="font-semibold text-cyan-400 hover:text-cyan-300"
              to="/signup"
            >
              Create account
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
