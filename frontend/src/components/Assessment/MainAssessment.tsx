"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { startAssessment, submitAnswer, forceCompleteAssessment } from "@/services/assessment";
import { AssessmentQuestion, CompletedAssessment } from "@/lib/types";

interface AnswerOption {
  text: string;
  value: number;
}

const PHQ_DAS_GAD_OPTIONS: AnswerOption[] = [
  { text: "Not at all", value: 0 },
  { text: "Several days", value: 1 },
  { text: "More than half the days", value: 2 },
  { text: "Nearly everyday", value: 3 },
];

const SWL_OPTIONS: AnswerOption[] = [
  { text: "Strongly agree", value: 6 },
  { text: "Agree", value: 5 },
  { text: "Slightly agree", value: 4 },
  { text: "Neither agree nor disagree", value: 3 },
  { text: "Slightly disagree", value: 2 },
  { text: "Disagree", value: 1 },
  { text: "Strongly disagree", value: 0 },
];

const MainAssessment = () => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<AssessmentQuestion | null>(null);
  const [selectedValue, setSelectedValue] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState<CompletedAssessment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completedQuestions, setCompletedQuestions] = useState<number>(0);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  // Load initial question
  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await startAssessment();
        setSessionId(response.session_id);
        setCurrentQuestion(response.question);
      } catch (err) {
        setError("Failed to start assessment. Please try again.");
        console.error("Error starting assessment:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssessment();
  }, []);

  const getOptionsForQuestion = (itemId: string): AnswerOption[] => {
    if (itemId.toLowerCase().startsWith("swl")) {
      return SWL_OPTIONS;
    }
    return PHQ_DAS_GAD_OPTIONS;
  };

  const handleForceComplete = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await forceCompleteAssessment();
      if (response.completed && response.final_result) {
        setIsFinished(true);
        setAssessmentResult(response.final_result);
      }
    } catch (err) {
      setError("Failed to end assessment. Please try again.");
      console.error("Error ending assessment:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (selectedValue === null || !currentQuestion || !sessionId) return;

    try {
      setIsLoading(true);
      setError(null);

      const response = await submitAnswer(
        currentQuestion.item_id,
        selectedValue.toString()
      );

      if (response.completed) {
        setIsFinished(true);
        if (response.final_result) {
          setAssessmentResult(response.final_result);
        }
        return;
      }

      if (response.next_question) {
        setCurrentQuestion({
          item_id: response.item_id || "",
          domain: response.domain || "",
          text: response.next_question
        });
      }
      setCompletedQuestions(response.questionsCompleted);
      setSelectedValue(null);
    } catch (err) {
      setError("Failed to submit answer. Please try again.");
      console.error("Error submitting answer:", err);
    } finally {
      setIsLoading(false);
    }
  };
  console.log(assessmentResult)

  if (isFinished) {
    return (
      <div className="min-h-screen bg-white dark:bg-gradient-to-br from-gray-900 to-emerald-900 py-24 px-4 flex items-start justify-center text-gray-100">
        <div className="w-full max-w-5xl">
          <h2 className="text-2xl font-semibold mb-4">Assessment Complete</h2>

          {assessmentResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {Object.entries(assessmentResult.domains).map(([domain, scores]) => (
                <motion.div
                  key={domain}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl p-6 bg-gray-800/80 border border-emerald-600 shadow-lg backdrop-blur"
                >
                  <h3 className="text-xl font-semibold text-emerald-400 capitalize mb-3">
                    {domain}
                  </h3>
                  <div className="space-y-2">
                    <div className="text-sm text-gray-300">
                      Score (θ): <span className="font-medium text-emerald-300">{scores.theta.toFixed(2)}</span>
                    </div>
                    <div className="text-sm text-gray-300">
                      Standard Error: <span className="font-medium text-emerald-300">{scores.se.toFixed(2)}</span>
                    </div>
                  </div>
                </motion.div>
              ))}

              <div className="col-span-full text-sm text-gray-400">
                Average time per question: {assessmentResult.avg_time_per_question.toFixed(1)} seconds
              </div>
            </div>
          )}

          <Button
            variant="secondary"
            onClick={() => window.location.reload()}
          >
            Start New Assessment
          </Button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-gradient-to-br from-gray-900 to-emerald-900 py-24 px-4 flex items-start justify-center text-gray-100">
        <div className="w-full max-w-5xl text-center">
          <div className="text-rose-400 mb-4">{error}</div>
          <Button
            variant="secondary"
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 to bg-green-200 dark:bg-gradient-to-br dark:from-gray-900 dark:to-emerald-900 py-8 px-4 flex items-center justify-center text-gray-100">
      <div className="w-full max-w-3xl">
        <header className="mb-5">
          <h1 className="text-2xl font-semibold emerald-text">
            Mental Health Assessment
          </h1>
          <p className="text-sm gray-text mt-1">
            Please answer each question honestly based on your experiences.
          </p>
        </header>

        <div className="bg-gray-50 dark:bg-gray-800/80 rounded-2xl border border-emerald-600 shadow-lg p-6 backdrop-blur">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm gray-text flex items-center gap-2">
              <span>Session:</span>
              <code className="text-xs bg-gray-100 dark:bg-gray-700/50 px-1.5 py-0.5 rounded">
                {sessionId || '...'}
              </code>
            </div>
            <div className="text-xs gray-text">Over the last 2 weeks...</div>
          </div>

          <AnimatePresence mode="wait">
            {currentQuestion && (
              <motion.div
                key={currentQuestion.item_id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >

                <h2 className="text-lg font-medium text-emerald-800 dark:text-emerald-300">
                  {currentQuestion.text}
                </h2>

                <div className="mt-6">
                  <div className="flex flex-col items-center mb-8">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedValue ?? 'default'}
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        className="text-6xl select-none"
                      >
                        {selectedValue === null ? '🤔' :
                          currentQuestion.item_id.toLowerCase().startsWith('swl')
                            ? ['😞', '😕', '🙁', '😐', '🙂', '😊', '😄'][selectedValue - 1]
                            : ['😄', '🙂', '😐', '😔'][selectedValue]
                        }
                      </motion.div>
                    </AnimatePresence>

                    {currentQuestion.item_id.toLowerCase().startsWith('swl') ? (
                      <div className="mt-3 w-full text-center text-xs text-gray-500 dark:text-gray-400">
                        Rate how much you agree with this statement
                      </div>
                    ) : (
                      <div className="mt-3 w-full text-center text-xs text-gray-500 dark:text-gray-400">
                        How often have you been bothered by this over the past 2 weeks?
                      </div>
                    )}
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 mb-6">
                    <RadioGroup
                      value={selectedValue?.toString()}
                      onValueChange={(value: string) => setSelectedValue(Number(value))}
                      className="w-full flex flex-col divide-y divide-gray-100 dark:divide-gray-700"
                    >
                      {getOptionsForQuestion(currentQuestion.item_id).map((option, index) => (
                        <div
                          key={option.value}
                          className={`flex items-center w-full space-x-3 py-3 px-3 ${index === 0 ? '' : 'border-t'} hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer group rounded-lg`}
                        >
                          <RadioGroupItem
                            value={option.value.toString()}
                            id={`option-${option.value}`}
                            className="group-hover:border-emerald-500"
                          />
                          <Label
                            htmlFor={`option-${option.value}`}
                            className="text-gray-700 dark:text-gray-300 w-full cursor-pointer group-hover:text-emerald-600 dark:group-hover:text-emerald-400 font-medium"
                          >
                            {option.text}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
                      <span>Questions completed: {completedQuestions}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                          {currentQuestion.item_id}
                        </code>
                        <span className="capitalize">{currentQuestion.domain}</span>
                      </div>

                      <div className="flex gap-2">
                        {completedQuestions > 5 && (
                          <Button
                            variant="secondary"
                            onClick={handleForceComplete}
                            disabled={isLoading}
                          >
                            End Assessment
                          </Button>
                        )}
                        <Button
                          className="bg-emerald-500 hover:bg-emerald-600 min-w-[120px] transition-all"
                          onClick={handleSubmitAnswer}
                          disabled={selectedValue === null || isLoading}
                        >
                          {isLoading ? (
                            <span className="flex items-center gap-2">
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              Submitting...
                            </span>
                          ) : "Submit Answer"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!currentQuestion && !error && !isFinished && (
            <div className="py-12 text-center">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-12 h-12 border-3 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4"
              />
              <p className="text-emerald-600/60 dark:text-emerald-400/60 font-medium text-sm">
                Loading your assessment...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MainAssessment