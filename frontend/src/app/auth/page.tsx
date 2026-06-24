"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import Link from "next/link";

function AuthForm() {
  const params      = useSearchParams();
  const router      = useRouter();
  const setAuth     = useAuthStore((s) => s.setAuth);

  const [tab, setTab]       = useState<"login" | "register">(
    params.get("tab") === "register" ? "register" : "login"
  );
  const [name, setName]     = useState("");
  const [email, setEmail]   = useState("");
  const [password, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = tab === "login"
        ? await authApi.login(email, password)
        : await authApi.register(name, email, password);
      setAuth(res.data.user, res.data.access_token);
      router.push("/app");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { detail?: string } } };
      setError(axiosErr.response?.data?.detail ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center relative overflow-hidden">
      {/* Glow */}
      <div className="absolute w-[600px] h-[600px] rounded-full top-[-100px] left-1/2
                      -translate-x-1/2 pointer-events-none"
           style={{ background: "radial-gradient(circle,rgba(124,95,245,0.1) 0%,transparent 70%)" }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-[400px] px-4"
      >
        <div className="bg-bg-2 border border-border-strong rounded-[20px] p-10">

          {/* Logo */}
          <div className="text-center mb-8">
            <Link href="/" className="font-display text-[26px] font-bold tracking-tight">
              Mir<span className="text-brand-purple-lt">age</span>
            </Link>
            <p className="text-[13px] text-white/40 mt-1">Your depth-sensing recovery guide</p>
          </div>

          {/* Tabs */}
          <div className="flex bg-bg rounded-lg p-1 mb-6">
            {(["login", "register"] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(""); }}
                className={`flex-1 py-2 text-[13px] rounded-md transition-all cursor-pointer border-0
                            ${tab === t
                              ? "bg-bg-2 text-white shadow-sm"
                              : "text-white/40 hover:text-white bg-transparent"}`}
              >
                {t === "login" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={submit} className="flex flex-col gap-4">
            {tab === "register" && (
              <div>
                <label className="text-[12px] text-white/45 block mb-1.5">Name</label>
                <input
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Miraz Hossain"
                  required
                />
              </div>
            )}
            <div>
              <label className="text-[12px] text-white/45 block mb-1.5">Email</label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="text-[12px] text-white/45 block mb-1.5">Password</label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPass(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <p className="text-[12px] text-red-400 bg-red-500/10 border border-red-500/20
                            rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 mt-1 rounded-xl text-[14px]
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? "Please wait…"
                : tab === "login"
                ? "Sign in"
                : "Create account"}
            </button>
          </form>

          <Link href="/" className="block text-center text-[12px] text-white/25
                                    hover:text-white/50 mt-6 transition-colors">
            ← Back to home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg" />}>
      <AuthForm />
    </Suspense>
  );
}
