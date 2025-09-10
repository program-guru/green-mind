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
    <div className="py-8 mt-5 min-h-screen bg-gradient-to-br from-teal-50 via-teal-100 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-6">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6">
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
