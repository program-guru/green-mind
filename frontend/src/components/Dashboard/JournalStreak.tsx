"use client";

import { useAuth } from '@/context/AuthContext';
import React, { useState, useEffect } from 'react';
import { getStreak } from '@/services/journal';
import { Flame, Award, Sparkles, PenLine, TrendingUp, Target } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';

interface Badge {
    id: number;
    name: string;
    description: string;
    requiredStreak: number;
    icon: string;
    gradient: string;
}

const badges: Badge[] = [
    {
        id: 1,
        name: "Reflective Starter",
        description: "Your journey begins",
        requiredStreak: 7,
        icon: "🌱",
        gradient: "from-green-400 to-emerald-600"
    },
    {
        id: 2,
        name: "Mindful Writer",
        description: "Building the habit",
        requiredStreak: 15,
        icon: "🌟",
        gradient: "from-blue-400 to-indigo-600"
    },
    {
        id: 3,
        name: "Wisdom Keeper",
        description: "Master of reflection",
        requiredStreak: 30,
        icon: "👑",
        gradient: "from-purple-400 to-pink-600"
    }
];

const motivationalQuotes = [
    "Your thoughts deserve a home. Write them down today!",
    "Every word you write is a step towards clarity.",
    "Reflection is the seed of growth. Plant yours today!",
    "Your story matters. Continue writing it!",
    "A journal a day keeps the chaos away!",
    "Transform your thoughts into words of wisdom.",
    "Your future self will thank you for writing today!",
    "Capture this moment before it becomes a memory.",
    "Self-discovery starts with a single word.",
    "Write to understand, not to be understood."
];

const JournalStreak = () => {
    const [currentStreak, setCurrentStreak] = useState<number>(0);
    const [loading, setLoading] = useState(true);
    const [quote, setQuote] = useState<string>("");
    const { user } = useAuth();

    useEffect(() => {
        const fetchStreak = async () => {
            try {
                const streak = await getStreak();
                setCurrentStreak(streak);
            } catch (error) {
                console.error("Failed to fetch streak:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStreak();
        setQuote(motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]);
    }, []);

    const maxStreak = user?.maxJournalStreak || 0;

    // Check if user exists after all hooks are called
    if (!user) {
        return null;
    }

    const getNextBadge = () => {
        return badges.find(badge => maxStreak < badge.requiredStreak);
    };

    const getStreakEmoji = () => {
        if (currentStreak === 0) return "💤";
        if (currentStreak < 3) return "🔥";
        if (currentStreak < 7) return "🔥🔥";
        if (currentStreak < 15) return "🔥🔥🔥";
        return "🔥🔥🔥🔥";
    };

    const nextBadge = getNextBadge();
    const progressToNext = nextBadge ? (maxStreak / nextBadge.requiredStreak) * 100 : 100;

    if (loading) {
        return (
            <div className="w-full max-w-5xl mx-auto px-4 py-4">
                <Card className="border-2">
                    <CardContent className="p-6">
                        <div className="animate-pulse space-y-4">
                            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-lg w-2/3"></div>
                            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
      <section className="relative h-fit bg-gradient-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-950 transition-colors duration-300 flex flex-col justify-center items-center">

        <div className="w-full h-fit py-12 pt-[100px] flex justify-center items-center max-w-[70vw] mx-auto px-4">
            <Card className="border-2 w-full shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
                <CardContent className="p-6">
                    {/* Header Section with Streaks */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="relative p-2.5 bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/50 dark:to-red-900/50 rounded-xl shadow-md">
                                    <Flame className="w-8 h-8 text-orange-600 dark:text-orange-400" />
                                </div>
                            </div>
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                                    {currentStreak} Day Streak {getStreakEmoji()}
                                </h2>
                                <p className="text-gray-600 dark:text-gray-300 text-sm">
                                    Keep the momentum going!
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950 rounded-lg p-3 border border-orange-200 dark:border-orange-800 min-w-[100px]">
                                <div className="flex items-center gap-1.5 text-orange-600 dark:text-orange-400 mb-0.5">
                                    <Flame className="w-4 h-4" />
                                    <span className="text-xs font-medium">Current</span>
                                </div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {currentStreak}
                                </p>
                            </div>

                            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950 dark:to-amber-950 rounded-lg p-3 border border-yellow-200 dark:border-yellow-800 min-w-[100px]">
                                <div className="flex items-center gap-1.5 text-yellow-600 dark:text-yellow-400 mb-0.5">
                                    <Award className="w-4 h-4" />
                                    <span className="text-xs font-medium">Best</span>
                                </div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {maxStreak}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Progress to Next Badge */}
                    {nextBadge && (
                        <div className="mb-4 p-4 bg-white/70 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <Target className="w-4 h-4 text-green-600 dark:text-green-400" />
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                        Next: {nextBadge.icon} {nextBadge.name}
                                    </span>
                                </div>
                                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                    {maxStreak}/{nextBadge.requiredStreak} days
                                </span>
                            </div>
                            <div className="relative w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                                <div
                                    className={`h-full bg-gradient-to-r ${nextBadge.gradient} transition-all duration-700 ease-out rounded-full relative overflow-hidden`}
                                    style={{ width: `${Math.min(progressToNext, 100)}%` }}
                                >
                                    <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Badges Grid */}
                    <div className="mb-4">
                        <div className="flex items-center gap-2 mb-3">
                            <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                Badges
                            </h3>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            {badges.map((badge) => {
                                const isUnlocked = maxStreak >= badge.requiredStreak;
                                return (
                                    <div
                                        key={badge.id}
                                        className={`relative p-4 rounded-lg border transition-all duration-300 ${isUnlocked
                                                ? `bg-gradient-to-br ${badge.gradient} border-transparent shadow-md hover:shadow-lg hover:scale-105`
                                                : 'bg-gray-100/50 dark:bg-gray-800/50 border-gray-300 dark:border-gray-700 opacity-60'
                                            }`}
                                    >
                                        {isUnlocked && (
                                            <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1 shadow-md border border-white dark:border-gray-800">
                                                <Award className="w-3 h-3 text-white" />
                                            </div>
                                        )}
                                        <div className="text-center space-y-1.5">
                                            <div className="text-3xl">
                                                {isUnlocked ? badge.icon : '🔒'}
                                            </div>
                                            <div>
                                                <p className={`font-bold text-xs ${isUnlocked ? 'text-white' : 'text-gray-700 dark:text-gray-400'}`}>
                                                    {badge.name}
                                                </p>
                                                <p className={`text-[10px] mt-0.5 ${isUnlocked ? 'text-white/80' : 'text-gray-500'}`}>
                                                    {badge.requiredStreak} days
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Motivational CTA */}
                    <div className="relative p-5 bg-gradient-to-br from-green-100 via-emerald-50 to-teal-100 dark:from-green-900/30 dark:via-emerald-900/20 dark:to-teal-900/30 rounded-xl border border-green-200 dark:border-green-800 overflow-hidden">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-green-300/20 to-transparent rounded-full blur-2xl"></div>
                        <div className="relative flex flex-col items-center text-center space-y-4">
                            <p className="text-lg font-semibold text-gray-900 dark:text-white italic">
                                "{quote}"
                            </p>
                            <Link
                                href="/journal/new"
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold px-6 py-3 rounded-lg text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
                            >
                                <PenLine className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                Write Today's Journal
                            </Link>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
        </section>
    );
};

export default JournalStreak;