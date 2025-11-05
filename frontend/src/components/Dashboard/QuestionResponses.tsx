"use client";

import { QuestionSequence } from "@/lib/types";
import { ALL_QUESTIONS } from "@/lib/assessmentQuestionBank";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Clock, Filter, Search, Timer } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface QuestionResponsesProps {
    sequences: QuestionSequence[];
}

export default function QuestionResponses({ sequences }: QuestionResponsesProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedDomain, setSelectedDomain] = useState<string>("all");

    // Get unique domains from the sequences
    const domains = Array.from(new Set(sequences.map(seq => seq.domain)));

    // Find question text from ALL_QUESTIONS
    const getQuestionText = (questionId: string) => {
        const question = ALL_QUESTIONS.find(q => q.id === questionId);
        return question ? question.text : "Unknown Question";
    };

    // Format time spent in seconds to a readable format
    const formatTimeSpent = (seconds: number) => {
        if (seconds < 60) {
            return `${seconds.toFixed(1)}s`;
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}m ${remainingSeconds.toFixed(0)}s`;
    };

    // Get answer label based on the domain and answer value
    const getAnswerLabel = (domain: string, answer: number) => {
        if (domain === "wellbeing") {
            const wellbeingLabels = [
                "Strongly disagree",
                "Disagree",
                "Slightly disagree",
                "Neither agree nor disagree",
                "Slightly agree",
                "Agree",
                "Strongly agree"
            ];
            return wellbeingLabels[answer] || answer.toString();
        } else {
            const distressLabels = [
                "Not at all",
                "Several days",
                "More than half the days",
                "Nearly everyday"
            ];
            return distressLabels[answer] || answer.toString();
        }
    };

    // Get answer background color based on the domain and answer value
    const getAnswerBackground = (domain: string, answer: number) => {
        if (domain === "wellbeing") {
            const colors = [
                "bg-rose-100 dark:bg-rose-900/50",     // Strongly disagree
                "bg-rose-100 dark:bg-rose-900/50",     // Disagree
                "bg-amber-100 dark:bg-amber-900/50",   // Slightly disagree
                "bg-yellow-100 dark:bg-yellow-900/50", // Neither agree nor disagree
                "bg-lime-100 dark:bg-lime-900/50",     // Slightly agree
                "bg-green-100 dark:bg-green-900/50",   // Agree
                "bg-emerald-100 dark:bg-emerald-900/50" // Strongly agree
            ];
            return colors[answer] || "bg-gray-100 dark:bg-gray-800/50";
        } else {
            const colors = [
                "bg-green-100 dark:bg-green-900/50",    // Not at all
                "bg-yellow-100 dark:bg-yellow-900/50",  // Several days
                "bg-amber-100 dark:bg-amber-900/50",    // More than half the days
                "bg-rose-100 dark:bg-rose-900/50"       // Nearly everyday
            ];
            return colors[answer] || "bg-gray-100 dark:bg-gray-800/50";
        }
    };

    // Filter sequences based on search query and selected domain
    const filteredSequences = sequences.filter(seq => {
        const questionText = getQuestionText(seq.question_id).toLowerCase();
        const searchMatch = questionText.includes(searchQuery.toLowerCase());
        const domainMatch = selectedDomain === "all" || seq.domain === selectedDomain;
        return searchMatch && domainMatch;
    });

    return (
        <Card className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md">
            <CardHeader>
                <CardTitle className="text-xl text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    Question Responses
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {/* Filters */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500 dark:text-gray-400" />
                            <Input
                                placeholder="Search questions..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <div className="relative">
                            <Filter className="absolute left-3 top-2.5 h-4 w-4 text-gray-500 dark:text-gray-400" />
                            <select
                                className="pl-10 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={selectedDomain}
                                onChange={(e) => setSelectedDomain(e.target.value)}
                            >
                                <option value="all">All Domains</option>
                                {domains.map(domain => (
                                    <option key={domain} value={domain}>
                                        {domain.charAt(0).toUpperCase() + domain.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Questions Cards */}
                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-4 -mr-4">
                        <AnimatePresence>
                            {filteredSequences.map((seq, index) => (
                                <motion.div
                                    key={seq.timestamp}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.2, delay: index * 0.05 }}
                                >
                                    <Card className={`${getAnswerBackground(seq.domain, seq.answer)} border-none transition-all duration-200 hover:shadow-md`}>
                                        <CardContent className="pt-6">
                                            <div className="space-y-4">
                                                {/* Time and Domain */}
                                                <div className="flex justify-between items-start">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-mono text-gray-500 dark:text-gray-400">
                                                            {new Date(seq.timestamp).toLocaleString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                                second: '2-digit',
                                                                hour12: true
                                                            })}
                                                        </span>
                                                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 capitalize">
                                                            {seq.domain}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                                                        <Timer className="w-4 h-4" />
                                                        {formatTimeSpent(seq.time_spent)}
                                                    </div>
                                                </div>

                                                {/* Question Text */}
                                                <div>
                                                    <p className="text-gray-900 dark:text-gray-100">
                                                        {getQuestionText(seq.question_id)}
                                                    </p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                                        {seq.question_id}
                                                    </p>
                                                </div>

                                                {/* Answer */}
                                                <div className="flex justify-end">
                                                    <div className="text-sm font-medium">
                                                        {getAnswerLabel(seq.domain, seq.answer)}
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        {filteredSequences.length === 0 && (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                No questions match your filters.
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
