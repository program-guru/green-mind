"use client"
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Breathing Buddy — Green Mind module
 * Single-file React component (Tailwind + Framer Motion)
 * - Teal-first color styling
 * - Game modes (levels): Box, 4-7-8, Coherent, Custom
 * - Dark mode friendly
 *
 * Usage: place this file under /components and import into a client page
 * (either mark the page `"use client"` or use dynamic import with ssr: false).
 */

// ----------------------------- Types -----------------------------
interface PatternPhase {
  label: string;
  seconds: number;
  action: "inhale" | "hold" | "exhale" | "rest";
}
interface Pattern {
  id: string;
  name: string;
  description?: string;
  phases: PatternPhase[];
}

// ----------------------------- Presets -----------------------------
const PRESETS: Pattern[] = [
  {
    id: "box",
    name: "Box 4-4-4-4",
    description: "Balanced and grounding.",
    phases: [
      { label: "Inhale", seconds: 4, action: "inhale" },
      { label: "Hold", seconds: 4, action: "hold" },
      { label: "Exhale", seconds: 4, action: "exhale" },
      { label: "Hold", seconds: 4, action: "hold" },
    ],
  },
  {
    id: "478",
    name: "4-7-8",
    description: "Relax and release.",
    phases: [
      { label: "Inhale", seconds: 4, action: "inhale" },
      { label: "Hold", seconds: 7, action: "hold" },
      { label: "Exhale", seconds: 8, action: "exhale" },
    ],
  },
  {
    id: "coherent",
    name: "Coherent 6-6",
    description: "Smooth rhythm (≈5–6 breaths/min).",
    phases: [
      { label: "Inhale", seconds: 6, action: "inhale" },
      { label: "Exhale", seconds: 6, action: "exhale" },
    ],
  },
];

// ----------------------------- Helpers -----------------------------
function easeInOut(t: number) {
  return t * t * (3 - 2 * t);
}
function labelFor(action: PatternPhase["action"]) {
  switch (action) {
    case "inhale":
      return "Inhale";
    case "hold":
      return "Hold";
    case "exhale":
      return "Exhale";
    case "rest":
      return "Rest";
  }
}

function useLocalStorage<T>(key: string, initial: T) {
  // Start with the same initial value both on server and on first client render
  // to avoid hydration mismatches. Read from localStorage only after mount.
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      // ignore
    }
    // We intentionally run this once (on mount) and whenever the key changes.
  }, [key]);

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  }, [key, value]);

  return [value, setValue] as const;
}

// ----------------------------- Main Component -----------------------------
export default function BreathingBuddy() {
  // Patterns & state
  const [selectedId, setSelectedId] = useLocalStorage<string>("gm:preset", PRESETS[0].id);
  const [custom, setCustom] = useLocalStorage<Pattern>("gm:custom", {
    id: "custom",
    name: "Custom",
    description: "Design a rhythm that suits you.",
    phases: [
      { label: "Inhale", seconds: 4, action: "inhale" },
      { label: "Hold", seconds: 4, action: "hold" },
      { label: "Exhale", seconds: 6, action: "exhale" },
    ],
  });

  const preset = useMemo(() => PRESETS.find((p) => p.id === selectedId) || PRESETS[0], [selectedId]);
  const pattern: Pattern = selectedId === "custom" ? custom : preset;

  // runtime state
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [cycles, setCycles] = useLocalStorage<number>("gm:cycles", 0);
  const [streak, setStreak] = useLocalStorage<number>("gm:streak", 0);
  const [soundOn, setSoundOn] = useLocalStorage<boolean>("gm:sound", true);

  const raf = useRef<number | null>(null);
  const last = useRef<number | null>(null);
  const audioCtx = useRef<AudioContext | null>(null);

  const phase = pattern.phases[phaseIndex % pattern.phases.length];
  const remaining = Math.max(0, Math.ceil(phase.seconds - elapsed));

  const phaseColors: Record<PatternPhase["action"], string> = {
    inhale: "from-teal-300 to-teal-500",
    hold: "from-teal-200 to-teal-300",
    exhale: "from-teal-400 to-teal-600",
    rest: "from-teal-200 to-teal-300",
  };

  // Animation loop
  useEffect(() => {
    if (!running) {
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = null;
      last.current = null;
      return;
    }

    const tick = (ts: number) => {
      if (!last.current) last.current = ts;
      const dt = (ts - last.current) / 1000;
      last.current = ts;

      setElapsed((prev) => {
        const next = prev + dt;
        if (next >= phase.seconds) {
          if (soundOn) playChime(audioCtx, phase.action);
          const nextIndex = (phaseIndex + 1) % pattern.phases.length;
          if (nextIndex === 0) {
            setCycles((c) => c + 1);
            setStreak((s) => s + 1);
          }
          setPhaseIndex(nextIndex);
          return 0;
        }
        return next;
      });

      raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phaseIndex, pattern, soundOn]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setRunning((r) => !r);
      } else if (e.code === "ArrowRight") {
        nextPhase();
      } else if (e.code === "ArrowLeft") {
        prevPhase();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function nextPhase() {
    setPhaseIndex((i) => (i + 1) % pattern.phases.length);
    setElapsed(0);
  }
  function prevPhase() {
    setPhaseIndex((i) => (i - 1 + pattern.phases.length) % pattern.phases.length);
    setElapsed(0);
  }

  // Live region
  const liveRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!liveRef.current) return;
    liveRef.current.textContent = `${phase.label}. ${remaining} seconds.`;
  }, [phase.label, remaining]);

  // Orb scale
  const minScale = 0.62;
  const maxScale = 1.12;
  const progress = Math.min(1, elapsed / phase.seconds || 0);
  const scale = useMemo(() => {
    switch (phase.action) {
      case "inhale":
        return minScale + (maxScale - minScale) * easeInOut(progress);
      case "exhale":
        return maxScale - (maxScale - minScale) * easeInOut(progress);
      case "hold":
      case "rest":
        return maxScale - 0.03 * Math.sin(progress * Math.PI * 2);
      default:
        return 1;
    }
  }, [progress, phase.action]);

  return (
    <div className="py-8 mt-5 flex-col min-h-screen bg-gradient-to-br from-teal-50 via-teal-100 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-6">
      <div className="w-full mb-10 max-w-6xl grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6">
        {/* Left - Main Game */}
        <main className="rounded-3xl bg-white dark:bg-gray-900 shadow-lg p-8 lg:p-10">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl lg:text-3xl font-semibold text-teal-700 dark:text-teal-300">Breathing Buddy</h1>
              <p className="text-sm text-teal-600 dark:text-teal-400">Breathe your way back to calm — practice anytime, anywhere.</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-xs text-teal-700/80 dark:text-teal-300 px-3 py-2 rounded-xl bg-teal-100/60 dark:bg-gray-800 ring-1 ring-teal-200 dark:ring-gray-700">Cycles: <span className="font-medium">{cycles}</span></div>
              <div className="text-xs text-teal-700/80 dark:text-teal-300 px-3 py-2 rounded-xl bg-teal-100/60 dark:bg-gray-800 ring-1 ring-teal-200 dark:ring-gray-700">Streak: <span className="font-medium">{streak}</span></div>
              <button
                onClick={() => setRunning((r) => !r)}
                className={`px-4 py-2 rounded-xl font-medium transition shadow ${running ? "bg-teal-700 text-white" : "bg-white dark:bg-gray-800 ring-1 ring-teal-200 dark:ring-gray-700 text-teal-700 dark:text-teal-300"}`}>
                {running ? "Pause" : "Start"}
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-8 items-center">
            {/* Orb */}
            <div className="flex-1 grid place-items-center py-6">
              <motion.div
                key={`${phaseIndex}-${phase.label}`}
                className={`relative h-64 w-64 sm:h-72 sm:w-72 rounded-full bg-gradient-to-br ${phaseColors[phase.action]} shadow-2xl ring-1 ring-white/60`}
                animate={{ scale }}
                transition={{ type: "tween", ease: "easeInOut", duration: 0.25 }}
              >
                <div className="absolute inset-0 rounded-full bg-white/10 blur-2xl" />
                <AnimatePresence>
                  <motion.div key={phase.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="absolute inset-0 grid place-items-center text-center px-4">
                    <div>
                      <div className="text-xs uppercase tracking-widest text-teal-800/60 dark:text-teal-400/60">{pattern.name}</div>
                      <div className="text-3xl font-semibold text-teal-900 dark:text-teal-200 mt-1">{phase.label}</div>
                      <div className="mt-2 text-5xl tabular-nums font-light text-teal-900 dark:text-teal-100">{remaining}s</div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              <div className="mt-6 text-sm text-teal-700/80 dark:text-teal-300 text-center px-6">Follow the orb: it grows on inhale, shrinks on exhale. No pressure — pick what feels safe.</div>
            </div>

            {/* Controls & quick info */}
            <div className="w-full max-w-[360px]">
              <div className="rounded-2xl bg-teal-50 dark:bg-gray-800 ring-1 ring-teal-100 dark:ring-gray-700 p-5 mb-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-xs uppercase text-teal-700 dark:text-teal-400 tracking-wider">Now</div>
                    <div className="font-semibold text-teal-900 dark:text-teal-200">{phase.label} • {remaining}s</div>
                  </div>
                  <div className="text-xs text-teal-700/80 dark:text-teal-400">Mode: <span className="font-medium">{pattern.name}</span></div>
                </div>
                <div className="flex gap-2">
                  <button onClick={prevPhase} className="flex-1 px-3 py-2 rounded-lg ring-1 ring-teal-200 dark:ring-gray-700 bg-white/80 dark:bg-gray-700">Prev</button>
                  <button onClick={nextPhase} className="flex-1 px-3 py-2 rounded-lg ring-1 ring-teal-200 dark:ring-gray-700 bg-white/80 dark:bg-gray-700">Next</button>
                </div>

                <label className="mt-3 flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-white/50 dark:bg-gray-700 ring-1 ring-teal-200 dark:ring-gray-600 cursor-pointer">
                  <input type="checkbox" checked={soundOn} onChange={(e) => setSoundOn(e.target.checked)} className="accent-teal-600" />
                  Soft chime
                </label>
              </div>

              {/* Quick Tips */}
              <div className="rounded-2xl p-5 bg-white/60 dark:bg-gray-800 ring-1 ring-teal-100 dark:ring-gray-700">
                <div className="text-sm font-semibold text-teal-800 dark:text-teal-200 mb-2">Quick Tips</div>
                <ul className="text-xs text-teal-700/80 dark:text-teal-400 list-disc list-inside space-y-1">
                  <li>Breathe low — let your belly rise gently on inhale.</li>
                  <li>Stop or switch mode if you feel lightheaded.</li>
                  <li>Use short sessions (1–3 minutes) when anxious; longer for practice.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Evidence teaser */}
          <div className="mt-8 border-t border-teal-100 dark:border-gray-700 pt-6 text-sm text-teal-700/80 dark:text-teal-300">
            <div className="font-semibold">Science-backed</div>
            <div className="mt-2">Includes Box, 4-7-8, and Coherent breathing — each has clinical or physiological backing for reducing anxiety and improving HRV.</div>
          </div>
        </main>

        {/* Right - Side Panel */}
        <aside className="rounded-3xl bg-white dark:bg-gray-900 shadow-lg p-8 lg:p-10">
          <h3 className="text-lg font-semibold text-teal-800 dark:text-teal-200 mb-3">Modes & Levels</h3>

          <div className="grid gap-3">
            {[...PRESETS, { id: "custom", name: "Custom", description: "Design your own rhythm.", phases: [] as PatternPhase[] }].map((p) => (
              <button key={p.id} onClick={() => { setSelectedId(p.id); setPhaseIndex(0); setElapsed(0); }}
                className={`text-left p-3 rounded-xl ring-1 transition ${selectedId === p.id ? "bg-teal-600 text-white" : "bg-white/50 dark:bg-gray-800 text-teal-800 dark:text-teal-200 ring-teal-100 dark:ring-gray-700 hover:bg-teal-50 dark:hover:bg-gray-700"}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-teal-700/80 dark:text-teal-400">{p.description}</div>
                  </div>
                  <div className="text-sm text-teal-800 dark:text-teal-200">{p.id === 'custom' ? 'Edit' : 'Play'}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Custom editor */}
          {selectedId === "custom" && (
            <div className="mt-6">
              <h4 className="font-semibold text-teal-800 dark:text-teal-200 mb-2">Custom Timings</h4>
              <div className="space-y-2">
                {custom.phases.map((ph, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select value={ph.action} onChange={(e) => {
                      const action = e.target.value as PatternPhase['action'];
                      setCustom({ ...custom, phases: custom.phases.map((it, i) => i === idx ? { ...it, action, label: labelFor(action) } : it) });
                    }} className="px-2 py-2 rounded-lg ring-1 ring-teal-100 bg-white/60 dark:bg-gray-800 text-sm">
                      <option value="inhale">Inhale</option>
                      <option value="hold">Hold</option>
                      <option value="exhale">Exhale</option>
                      <option value="rest">Rest</option>
                    </select>
                    <input type="number" min={1} max={30} value={ph.seconds} onChange={(e) => {
                      const seconds = Math.max(1, Math.min(30, Number(e.target.value)));
                      setCustom({ ...custom, phases: custom.phases.map((it, i) => i === idx ? { ...it, seconds } : it) });
                    }} className="w-20 px-2 py-2 rounded-lg ring-1 ring-teal-100 bg-white/60 dark:bg-gray-800 text-sm" />
                    <button onClick={() => { setCustom({ ...custom, phases: custom.phases.filter((_, i) => i !== idx) }); setPhaseIndex(0); setElapsed(0); }} className="ml-auto text-xs px-2 py-1 rounded-lg bg-white/50 dark:bg-gray-800 ring-1 ring-teal-100 dark:ring-gray-700">Remove</button>
                  </div>
                ))}

                <div className="flex gap-2 mt-2">
                  <button onClick={() => setCustom({ ...custom, phases: [...custom.phases, { label: 'Hold', action: 'hold', seconds: 3 }] })} className="flex-1 px-3 py-2 rounded-lg bg-white/50 dark:bg-gray-800 ring-1 ring-teal-100 dark:ring-gray-700">+ Add phase</button>
                  <button onClick={() => { if (custom.phases.length === 0) setCustom({ ...custom, phases: [{ label: 'Inhale', action: 'inhale', seconds: 4 }] }); setPhaseIndex(0); setElapsed(0); }} className="px-3 py-2 rounded-lg bg-teal-600 text-white">Save</button>
                </div>
              </div>
            </div>
          )}


        </aside>
      </div>

      {/* Breathing Guide Cards - What to use when */}
      <div className="w-full max-w-7xl mt-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-teal-700 dark:text-teal-300 mb-3"
          >
            Find Your Perfect Breath
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-base sm:text-lg text-teal-600/90 dark:text-teal-400/90 max-w-2xl mx-auto"
          >
            Match your breathing technique to how you're feeling right now
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 mb-8">
          {/* Stress Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-amber-50/90 via-orange-50/80 to-amber-100/90 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-amber-900/40 backdrop-blur-sm border border-amber-200/50 dark:border-amber-800/30 shadow-lg hover:shadow-2xl transition-all duration-500"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-300/20 dark:bg-amber-600/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-orange-300/20 dark:bg-orange-600/10 rounded-full blur-3xl" />

            <div className="relative p-5 sm:p-6 lg:p-7">
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl sm:text-5xl filter drop-shadow-md">😰</div>
                <span className="px-3 py-1.5 rounded-full bg-amber-200/80 dark:bg-amber-800/60 text-xs font-semibold text-amber-900 dark:text-amber-100 backdrop-blur-sm">
                  Stress
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-amber-950 dark:text-amber-50 mb-3 leading-tight">
                Feeling Stressed
              </h3>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                  <span className="text-sm sm:text-base font-semibold text-amber-900 dark:text-amber-100">Box Breathing</span>
                </div>
                <p className="text-sm sm:text-base text-amber-900/80 dark:text-amber-100/80 leading-relaxed">
                  4-4-4-4 pattern creates balance and helps you regain control of your nervous system.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-200/50 dark:bg-amber-900/40 backdrop-blur-sm">
                <svg className="w-4 h-4 text-amber-700 dark:text-amber-300" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-xs sm:text-sm font-medium text-amber-800 dark:text-amber-200">
                  Evidence-based
                </span>
              </div>
            </div>
          </motion.div>

          {/* Anxiety/Panic Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-rose-50/90 via-pink-50/80 to-red-100/90 dark:from-rose-950/40 dark:via-pink-950/30 dark:to-red-900/40 backdrop-blur-sm border border-rose-200/50 dark:border-rose-800/30 shadow-lg hover:shadow-2xl transition-all duration-500"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-rose-300/20 dark:bg-rose-600/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-pink-300/20 dark:bg-pink-600/10 rounded-full blur-3xl" />

            <div className="relative p-5 sm:p-6 lg:p-7">
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl sm:text-5xl filter drop-shadow-md">😱</div>
                <span className="px-3 py-1.5 rounded-full bg-rose-200/80 dark:bg-rose-800/60 text-xs font-semibold text-rose-900 dark:text-rose-100 backdrop-blur-sm">
                  Anxiety
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-rose-950 dark:text-rose-50 mb-3 leading-tight">
                Feeling Anxious
              </h3>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-500 dark:bg-rose-400" />
                  <span className="text-sm sm:text-base font-semibold text-rose-900 dark:text-rose-100">4-7-8 Breathing</span>
                </div>
                <p className="text-sm sm:text-base text-rose-900/80 dark:text-rose-100/80 leading-relaxed">
                  Extended exhale activates your relaxation response quickly and naturally.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-200/50 dark:bg-rose-900/40 backdrop-blur-sm">
                <svg className="w-4 h-4 text-rose-700 dark:text-rose-300" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-xs sm:text-sm font-medium text-rose-800 dark:text-rose-200">
                  Fast-acting
                </span>
              </div>
            </div>
          </motion.div>

          {/* Sad/Low Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-blue-50/90 via-indigo-50/80 to-blue-100/90 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-blue-900/40 backdrop-blur-sm border border-blue-200/50 dark:border-blue-800/30 shadow-lg hover:shadow-2xl transition-all duration-500"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-300/20 dark:bg-blue-600/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-300/20 dark:bg-indigo-600/10 rounded-full blur-3xl" />

            <div className="relative p-5 sm:p-6 lg:p-7">
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl sm:text-5xl filter drop-shadow-md">😢</div>
                <span className="px-3 py-1.5 rounded-full bg-blue-200/80 dark:bg-blue-800/60 text-xs font-semibold text-blue-900 dark:text-blue-100 backdrop-blur-sm">
                  Sadness
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-blue-950 dark:text-blue-50 mb-3 leading-tight">
                Feeling Down
              </h3>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400" />
                  <span className="text-sm sm:text-base font-semibold text-blue-900 dark:text-blue-100">Coherent Breathing</span>
                </div>
                <p className="text-sm sm:text-base text-blue-900/80 dark:text-blue-100/80 leading-relaxed">
                  6-6 rhythm lifts your mood and improves heart rate variability naturally.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-200/50 dark:bg-blue-900/40 backdrop-blur-sm">
                <svg className="w-4 h-4 text-blue-700 dark:text-blue-300" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-xs sm:text-sm font-medium text-blue-800 dark:text-blue-200">
                  Mood-lifting
                </span>
              </div>
            </div>
          </motion.div>

          {/* Overwhelmed Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-purple-50/90 via-violet-50/80 to-purple-100/90 dark:from-purple-950/40 dark:via-violet-950/30 dark:to-purple-900/40 backdrop-blur-sm border border-purple-200/50 dark:border-purple-800/30 shadow-lg hover:shadow-2xl transition-all duration-500"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-300/20 dark:bg-purple-600/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-violet-300/20 dark:bg-violet-600/10 rounded-full blur-3xl" />

            <div className="relative p-5 sm:p-6 lg:p-7">
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl sm:text-5xl filter drop-shadow-md">😵</div>
                <span className="px-3 py-1.5 rounded-full bg-purple-200/80 dark:bg-purple-800/60 text-xs font-semibold text-purple-900 dark:text-purple-100 backdrop-blur-sm">
                  Overwhelm
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-purple-950 dark:text-purple-50 mb-3 leading-tight">
                Feeling Overwhelmed
              </h3>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500 dark:bg-purple-400" />
                  <span className="text-sm sm:text-base font-semibold text-purple-900 dark:text-purple-100">Box Breathing</span>
                </div>
                <p className="text-sm sm:text-base text-purple-900/80 dark:text-purple-100/80 leading-relaxed">
                  Equal timing creates structure and calm when everything feels chaotic.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-200/50 dark:bg-purple-900/40 backdrop-blur-sm">
                <svg className="w-4 h-4 text-purple-700 dark:text-purple-300" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-xs sm:text-sm font-medium text-purple-800 dark:text-purple-200">
                  Grounding
                </span>
              </div>
            </div>
          </motion.div>

          {/* Restless Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-50/90 via-teal-50/80 to-emerald-100/90 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-emerald-900/40 backdrop-blur-sm border border-emerald-200/50 dark:border-emerald-800/30 shadow-lg hover:shadow-2xl transition-all duration-500"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-emerald-300/20 dark:bg-emerald-600/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-teal-300/20 dark:bg-teal-600/10 rounded-full blur-3xl" />

            <div className="relative p-5 sm:p-6 lg:p-7">
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl sm:text-5xl filter drop-shadow-md">😤</div>
                <span className="px-3 py-1.5 rounded-full bg-emerald-200/80 dark:bg-emerald-800/60 text-xs font-semibold text-emerald-900 dark:text-emerald-100 backdrop-blur-sm">
                  Restless
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-emerald-950 dark:text-emerald-50 mb-3 leading-tight">
                Feeling Restless
              </h3>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                  <span className="text-sm sm:text-base font-semibold text-emerald-900 dark:text-emerald-100">Coherent Breathing</span>
                </div>
                <p className="text-sm sm:text-base text-emerald-900/80 dark:text-emerald-100/80 leading-relaxed">
                  Smooth, rhythmic breathing settles your mind and body naturally.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-200/50 dark:bg-emerald-900/40 backdrop-blur-sm">
                <svg className="w-4 h-4 text-emerald-700 dark:text-emerald-300" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-200">
                  Calming
                </span>
              </div>
            </div>
          </motion.div>

          {/* Tired/Fatigue Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-50/90 via-gray-50/80 to-slate-100/90 dark:from-slate-950/40 dark:via-gray-950/30 dark:to-slate-900/40 backdrop-blur-sm border border-slate-200/50 dark:border-slate-800/30 shadow-lg hover:shadow-2xl transition-all duration-500"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-slate-300/20 dark:bg-slate-600/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-gray-300/20 dark:bg-gray-600/10 rounded-full blur-3xl" />

            <div className="relative p-5 sm:p-6 lg:p-7">
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl sm:text-5xl filter drop-shadow-md">😴</div>
                <span className="px-3 py-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800/60 text-xs font-semibold text-slate-900 dark:text-slate-100 backdrop-blur-sm">
                  Tired
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-slate-950 dark:text-slate-50 mb-3 leading-tight">
                Feeling Tired
              </h3>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-500 dark:bg-slate-400" />
                  <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">4-7-8 Breathing</span>
                </div>
                <p className="text-sm sm:text-base text-slate-900/80 dark:text-slate-100/80 leading-relaxed">
                  Gentle rhythm promotes relaxation and prepares your body for rest.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-200/50 dark:bg-slate-900/40 backdrop-blur-sm">
                <svg className="w-4 h-4 text-slate-700 dark:text-slate-300" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                  Sleep-ready
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-teal-50/80 via-cyan-50/70 to-teal-100/80 dark:from-teal-950/30 dark:via-cyan-950/20 dark:to-teal-900/30 backdrop-blur-sm border border-teal-200/50 dark:border-teal-800/30 p-6 sm:p-8 lg:p-10"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-shrink-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 dark:from-teal-600 dark:to-cyan-700 flex items-center justify-center shadow-lg">
                <svg className="w-8 h-8 sm:w-9 sm:h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg sm:text-xl font-bold text-teal-900 dark:text-teal-100 mb-2">
                Not sure where to start?
              </h3>
              <p className="text-sm sm:text-base text-teal-800/90 dark:text-teal-200/90 leading-relaxed">
                Begin with <strong>Box Breathing</strong> — it's gentle, balanced, and works well for most situations. Listen to your body and switch techniques anytime you need. There's no wrong choice, only what feels right for you in this moment.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Visually hidden live region */}
      <div aria-live="polite" ref={liveRef} className="sr-only" />
    </div>
  );
}

// ----------------------------- Sound -----------------------------
function playChime(audioRef: React.MutableRefObject<AudioContext | null>, action: PatternPhase["action"]) {
  try {
    if (!audioRef.current) audioRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const ctx = audioRef.current as AudioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    // Gentle frequencies based on action
    const freq = action === "inhale" ? 440 : action === "exhale" ? 330 : 392; // A4, E4, G4

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  } catch (e) {
    // ignore audio errors (e.g. autoplay blocked)
    // console.warn(e);
  }
}
