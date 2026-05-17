import { useState } from "react";
import { motion } from "framer-motion";
import { Activity, Lock, UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  BACKEND_NOT_RUNNING,
  isNetworkishError,
  parseFastApiError,
  responseLooksLikeProxyFailure,
} from "../apiHint";
import { useAuth, apiFetch, type User } from "../auth";
import { ParticlesBackground } from "../components/dashboard/ParticlesBackground";

export default function SignupPage() {
  const { setAuth } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const trimmed = name.trim();
    if (!trimmed) {
      setErr("Enter a name.");
      return;
    }
    try {
      const r = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, password }),
      });
      const signupBody = await r.text();
      if (!r.ok) {
        if (responseLooksLikeProxyFailure(r.status)) {
          setErr(BACKEND_NOT_RUNNING);
          return;
        }
        setErr(parseFastApiError(signupBody));
        return;
      }
      const body = new URLSearchParams();
      body.set("username", trimmed);
      body.set("password", password);
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });
      const loginBody = await res.text();
      if (!res.ok) {
        if (responseLooksLikeProxyFailure(res.status)) {
          setErr(BACKEND_NOT_RUNNING);
          return;
        }
        setErr(parseFastApiError(loginBody));
        return;
      }
      const data = JSON.parse(loginBody) as { access_token: string };
      const me = await apiFetch("/api/auth/me", { token: data.access_token });
      setAuth(data.access_token, me as User);
      nav("/");
    } catch (e) {
      if (isNetworkishError(e)) setErr(BACKEND_NOT_RUNNING);
      else setErr("Signup failed. Check the form and try again.");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-mesh-dark px-4 py-12"
    >
      <ParticlesBackground />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-border relative z-10 w-full max-w-md"
      >
        <motion.div className="gradient-border-inner p-8">
          <motion.div className="mb-4 flex items-center gap-3">
            <motion.div className="rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 p-3">
              <Activity className="h-6 w-6 text-white" />
            </motion.div>
            <motion.div>
              <h1 className="font-display text-xl font-bold text-white">Patient account</h1>
              <p className="text-xs text-slate-400">AI wound monitoring for patients</p>
            </motion.div>
          </motion.div>
          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase text-cyan-400">
                <UserPlus className="h-3.5 w-3.5" />
                Your name
              </span>
              <input
                placeholder="Name"
                type="text"
                autoComplete="username"
                className="w-full rounded-xl border border-cyan-500/25 bg-navy/80 px-4 py-3 text-ice"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase text-cyan-400">
                <Lock className="h-3.5 w-3.5" />
                Password
              </span>
              <input
                placeholder="Password (min 6 characters)"
                type="password"
                autoComplete="new-password"
                className="w-full rounded-xl border border-cyan-500/25 bg-navy/80 px-4 py-3 text-ice"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </label>
            {err && <p className="text-sm text-rose-400">{err}</p>}
            <motion.button
              whileHover={{ scale: 1.02 }}
              type="submit"
              className="glow-btn flex w-full items-center justify-center gap-2"
            >
              Create account
            </motion.button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            <Link className="text-cyan-400 hover:underline" to="/login">
              Back to login
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
