"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

// --- Questions ---
const PHQ9 = [
  { id: "phq1", text: "Little interest or pleasure in doing things" },
  { id: "phq2", text: "Feeling down, depressed, or hopeless" },
  {
    id: "phq3",
    text: "Trouble falling or staying asleep, or sleeping too much",
  },
  { id: "phq4", text: "Feeling tired or having little energy" },
  { id: "phq5", text: "Poor appetite or overeating" },
  {
    id: "phq6",
    text: "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
  },
  {
    id: "phq7",
    text: "Trouble concentrating on things, such as reading or watching television",
  },
  {
    id: "phq8",
    text: "Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
  },
  {
    id: "phq9",
    text: "Thoughts that you would be better off dead or of hurting yourself in some way",
  },
] as const;

const GAD7 = [
  { id: "gad1", text: "Feeling nervous, anxious, or on edge" },
  { id: "gad2", text: "Not being able to stop or control worrying" },
  { id: "gad3", text: "Worrying too much about different things" },
  { id: "gad4", text: "Trouble relaxing" },
  { id: "gad5", text: "Being so restless that it's hard to sit still" },
  { id: "gad6", text: "Becoming easily annoyed or irritable" },
  { id: "gad7", text: "Feeling afraid as if something awful might happen" },
] as const;

const ALL = [...PHQ9, ...GAD7];
const IDX = Object.fromEntries(ALL.map((q, i) => [q.id, i]));

const EMOJI_STAGES = ["😄", "🙂", "😐", "😟", "😢"] as const;
const valueToStage = (v: number) =>
  Math.min(4, Math.max(0, Math.round((v / 3) * 4)));

function phqSeverity(score: number) {
  if (score >= 20)
    return { label: "Severe", color: "text-rose-400", emoji: "😢" };
  if (score >= 15)
    return { label: "Moderately severe", color: "text-red-400", emoji: "🧑‍⚕️" };
  if (score >= 10)
    return { label: "Moderate", color: "text-yellow-400", emoji: "🤝" };
  if (score >= 5)
    return { label: "Mild", color: "text-emerald-400", emoji: "🌤️" };
  return { label: "Minimal", color: "text-green-400", emoji: "🌿" };
}

function gadSeverity(score: number) {
  if (score >= 15)
    return { label: "Severe", color: "text-red-400", emoji: "😰" };
  if (score >= 10)
    return { label: "Moderate", color: "text-yellow-400", emoji: "🤝" };
  if (score >= 5)
    return { label: "Mild", color: "text-emerald-400", emoji: "🌤️" };
  return { label: "Minimal", color: "text-green-400", emoji: "🌿" };
}

export default function Page() {
  const [index, setIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<number[]>(() =>
    new Array(ALL.length).fill(0)
  );
  const [finished, setFinished] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const current = ALL[index];
  const currentValue = answers[index] ?? 0;
  const stage = valueToStage(currentValue);

  const phqSum = useMemo(
    () => PHQ9.reduce((s, q) => s + (answers[IDX[q.id]] ?? 0), 0),
    [answers]
  );
  const gadSum = useMemo(
    () => GAD7.reduce((s, q) => s + (answers[IDX[q.id]] ?? 0), 0),
    [answers]
  );

  const phq2 = (answers[IDX["phq1"]] ?? 0) + (answers[IDX["phq2"]] ?? 0);
  const safetyFlag = (answers[IDX["phq9"]] ?? 0) > 0;

  function setValue(val: number) {
    const copy = answers.slice();
    copy[index] = Math.max(0, Math.min(3, val));
    setAnswers(copy);
  }

  function next() {
    if (current.id === "phq2" && phq2 < 3) {
      setIndex(IDX["gad1"]);
      return;
    }
    if (index < ALL.length - 1) setIndex(index + 1);
    else setFinished(true);
  }

  function back() {
    if (index === IDX["gad1"] && phq2 < 3) {
      setIndex(IDX["phq2"]);
      return;
    }
    if (index > 0) setIndex(index - 1);
  }

  function restart() {
    setAnswers(new Array(ALL.length).fill(0));
    setIndex(0);
    setFinished(false);
    setShowDetails(false);
  }

  // ---------- RESULTS ----------
  if (finished) {
    const phq = phqSeverity(phqSum);
    const gad = gadSeverity(gadSum);

    return (
      <div className="min-h-screen bg-white dark:bg-gradient-to-br from-gray-900 to-emerald-900 py-24 px-4 flex items-start justify-center text-gray-100">
        <div className="w-full max-w-5xl">
          {safetyFlag && (
            <div className="mb-6 p-4 rounded-lg border border-rose-500 bg-rose-900/30 text-rose-300">
              <strong>Important:</strong> You indicated some thoughts of
              self-harm. Please reach out to a crisis helpline or local
              emergency services immediately.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Depression */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl p-6 bg-gray-800/80 border border-emerald-600 shadow-lg backdrop-blur"
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">{phq.emoji}</div>
                <div>
                  <h3 className={`text-2xl font-semibold ${phq.color}`}>
                    Depression (PHQ-9)
                  </h3>
                  <div className="text-sm text-gray-400 mt-1">{phq.label}</div>
                </div>
              </div>
              {showDetails && (
                <div className="mt-4 text-xs text-gray-400">
                  PHQ-9 score:{" "}
                  <strong className={phq.color}>{phqSum.toFixed(2)}</strong>
                </div>
              )}
            </motion.div>

            {/* Anxiety */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl p-6 bg-gray-800/80 border border-emerald-600 shadow-lg backdrop-blur"
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">{gad.emoji}</div>
                <div>
                  <h3 className={`text-2xl font-semibold ${gad.color}`}>
                    Anxiety (GAD-7)
                  </h3>
                  <div className="text-sm text-gray-400 mt-1">{gad.label}</div>
                </div>
              </div>
              {showDetails && (
                <div className="mt-4 text-xs text-gray-400">
                  GAD-7 score:{" "}
                  <strong className={gad.color}>{gadSum.toFixed(2)}</strong>
                </div>
              )}
            </motion.div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <Button variant="secondary" onClick={restart}>
              Restart
            </Button>
            <label className="ml-auto inline-flex items-center gap-2 text-sm text-gray-400">
              <input
                type="checkbox"
                className="rounded bg-gray-700"
                checked={showDetails}
                onChange={(e) => setShowDetails(e.target.checked)}
              />
              Show numeric details
            </label>
          </div>
        </div>
      </div>
    );
  }

  // ---------- QUESTIONS ----------
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 to bg-green-200 dark:bg-gradient-to-br dark:from-gray-900 dark:to-emerald-900 py-8 px-4 flex items-center justify-center text-gray-100">
      <div className="w-full max-w-3xl">
        <header className="mb-5">
          <h1 className="text-2xl font-semibold emerald-text">
            Wellness Check
          </h1>
          <p className="text-sm gray-text mt-1">
            Quick PHQ-9 & GAD-7 screening — based on your last 2 weeks.
          </p>
        </header>

        <div className="bg-gray-50 dark:bg-gray-800/80 rounded-2xl border border-emerald-600 shadow-lg p-6 backdrop-blur">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm gray-text">
              Question {index + 1} of {ALL.length}
            </div>
            <div className="text-xs gray-text">Over the last 2 weeks…</div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="text-lg font-medium text-emerald-800 dark:text-emerald-300">
                {current.text}
              </h2>

              <div className="mt-6 flex flex-col items-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={stage}
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="text-6xl select-none"
                  >
                    {EMOJI_STAGES[stage]}
                  </motion.div>
                </AnimatePresence>

                <div className="w-full mt-6">
                  <Slider
                    value={[currentValue]}
                    min={0}
                    max={3}
                    step={0.01}
                    onValueChange={(arr) => setValue(arr[0])}
                    className="bg-gradient-to-r from-green-400 via-yellow-400 to-rose-400 h-2 rounded-full"
                  />
                </div>

                <div className="mt-3 w-full grid grid-cols-4 text-xs gray-text">
                  <span>Not at all</span>
                  <span className="text-center">Several days</span>
                  <span className="text-center">More than half</span>
                  <span className="text-right">Nearly every day</span>
                </div>

                <div className="mt-3 text-xs gray-text">
                  Feeling intensity:{" "}
                  <span className="font-medium emerald-text">
                    {currentValue.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <Button
                  variant="secondary"
                  onClick={back}
                  disabled={index === 0}
                >
                  Back
                </Button>
                <Button
                  className="bg-emerald-500 hover:bg-emerald-600"
                  onClick={next}
                >
                  {index === ALL.length - 1 ? "See results" : "Continue"}
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
