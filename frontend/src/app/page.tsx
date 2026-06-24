"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Zap, Activity, Shield } from "lucide-react";

const AREAS = [
  { icon: "🦴", label: "Neck",             sub: "Trapezius & cervical" },
  { icon: "💪", label: "Shoulder",         sub: "Mobility & rotation"  },
  { icon: "🦵", label: "Hip & lower limb", sub: "Strength & neuro"     },
];

const FEATURES = [
  {
    Icon: Activity,
    title: "Real-time pose analysis",
    desc:  "Intel RealSense D435 depth data + MediaPipe tracks every joint angle as you move.",
  },
  {
    Icon: Zap,
    title: "Instant corrective feedback",
    desc:  "Color-coded cues tell you exactly what to adjust — knee angle, trunk lean, arc depth.",
  },
  {
    Icon: Shield,
    title: "Clinically grounded exercises",
    desc:  "5 evidence-based physiotherapy exercises across neck, shoulder, and hip/neurological rehab.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg overflow-hidden">

      {/* Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute w-[700px] h-[700px] rounded-full top-[-200px] left-1/2
                        -translate-x-1/2"
             style={{ background: "radial-gradient(circle,rgba(124,95,245,0.13) 0%,transparent 70%)" }} />
        <div className="absolute w-[400px] h-[400px] rounded-full bottom-24 right-[-80px]"
             style={{ background: "radial-gradient(circle,rgba(20,184,166,0.07) 0%,transparent 70%)" }} />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between
                      px-10 py-5 border-b border-border">
        <span className="font-display text-[22px] font-bold tracking-tight">
          Mir<span className="text-brand-purple-lt">age</span>
        </span>
        <div className="flex items-center gap-7">
          <a href="#exercises" className="text-[13px] text-white/50 hover:text-white transition-colors">
            Exercises
          </a>
          <a href="#how" className="text-[13px] text-white/50 hover:text-white transition-colors">
            How it works
          </a>
        </div>
        <div className="flex gap-2.5">
          <Link href="/auth" className="btn-ghost text-[13px] px-5 py-2">Sign in</Link>
          <Link href="/auth?tab=register" className="btn-primary text-[13px] px-5 py-2">
            Get started free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center
                          text-center pt-24 pb-16 px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 bg-brand-purple/10 border
                          border-brand-purple/20 rounded-full px-3.5 py-1.5 text-[12px]
                          text-brand-purple-lt mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-purple-lt" />
            Powered by Intel RealSense depth sensing
          </div>

          <h1 className="font-display text-[clamp(42px,6vw,76px)] font-bold
                         leading-[1.04] tracking-[-2px] text-white max-w-[760px] mx-auto mb-6">
            Your recovery,{" "}
            <span className="text-transparent bg-clip-text"
                  style={{ backgroundImage: "linear-gradient(135deg,#a78bfa,#38bdf8)" }}>
              guided by vision.
            </span>
          </h1>

          <p className="text-[16px] text-white/50 max-w-[480px] mx-auto leading-[1.7] mb-10">
            Mirage uses a 3D depth camera to track your movements in real time —
            correcting form, counting reps, and keeping you on track to full recovery.
          </p>

          <div className="flex items-center justify-center gap-3">
            <Link href="/auth?tab=register"
                  className="btn-primary flex items-center gap-2 px-7 py-3.5 text-[15px] rounded-xl">
              Start your recovery
              <ArrowRight size={16} />
            </Link>
            <a href="#how" className="btn-ghost px-7 py-3.5 text-[15px] rounded-xl">
              See how it works
            </a>
          </div>
        </motion.div>
      </section>

      {/* Body areas */}
      <section id="exercises" className="relative z-10 px-10 pb-16">
        <p className="section-label text-center mb-6">Target areas</p>
        <div className="grid grid-cols-3 gap-4 max-w-[680px] mx-auto">
          {AREAS.map((a, i) => (
            <motion.div
              key={a.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card p-5 text-center hover:-translate-y-1 transition-transform cursor-default"
            >
              <div className="text-[30px] mb-3">{a.icon}</div>
              <p className="font-display text-[14px] font-semibold mb-1">{a.label}</p>
              <p className="text-[11px] text-white/35">{a.sub}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="how" className="relative z-10 px-10 pb-20 max-w-[900px] mx-auto">
        <p className="section-label text-center mb-3">How it works</p>
        <h2 className="font-display text-[28px] font-bold text-center mb-12 tracking-tight">
          Depth camera → AI → real-time coaching
        </h2>
        <div className="grid grid-cols-3 gap-5">
          {FEATURES.map(({ Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.12 }}
              className="card p-5"
            >
              <div className="w-9 h-9 rounded-lg bg-brand-purple/10 flex items-center
                              justify-center mb-4">
                <Icon size={18} className="text-brand-purple-lt" />
              </div>
              <h3 className="font-display text-[14px] font-semibold mb-2">{title}</h3>
              <p className="text-[12px] text-white/40 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats bar */}
      <div className="relative z-10 border-t border-border">
        <div className="grid grid-cols-4 divide-x divide-border max-w-none">
          {[
            { num: "5",        label: "Evidence-based exercises" },
            { num: "3",        label: "Target body areas"        },
            { num: "Intel D435", label: "Depth sensor"          },
            { num: "Real-time", label: "Form feedback"           },
          ].map(({ num, label }) => (
            <div key={label} className="py-7 text-center">
              <p className="font-display text-[26px] font-bold">{num}</p>
              <p className="text-[12px] text-white/30 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
