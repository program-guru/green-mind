"use client"
import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { getAssessmentById } from '@/services/assessment'
import { AssessmentSession, QuestionSequence } from '@/lib/types'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { formatDistanceToNow, format, differenceInMinutes, differenceInSeconds } from 'date-fns'
import { Loader2, Clock, HelpCircle, LineChart } from 'lucide-react'
import { toast } from '@/components/Layout/Toast'
import QuestionGraph from '@/components/Dashboard/QuestionGraph'
import ThetaGraph from '@/components/Dashboard/ThetaGraph'
import StandardErrorGraph from '@/components/Dashboard/StandardErrorGraph'
import QuestionResponses from '@/components/Dashboard/QuestionResponses'

const AssessmentPage = () => {
    const { id } = useParams()
    const [session, setSession] = useState<AssessmentSession | null>(null)
    const [questionSequence, setQuestionSequence] = useState<QuestionSequence[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchSession = async () => {
            try {
                const data = await getAssessmentById(id as string)
                setSession(data)
                setQuestionSequence(data.question_sequence)
            } catch (err) {
                toast.error(err as string || 'Failed to load assessment')
            } finally {
                setLoading(false)
            }
        }
        fetchSession()
    }, [id])

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            </div>
        )
    }

    if (!session) return null

    const getRiskLevelColor = (risk: string, domain: string) => {
        // Normalize the risk level by converting to lowercase and replacing underscores with spaces
        const normalizedRisk = risk.toLowerCase().replace(/_/g, ' ');

        // For wellbeing domain
        if (domain === 'wellbeing') {
            const wellbeingColors = {
                'very low': 'bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-200',
                'low': 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200',
                'average': 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200',
                'good': 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200',
                'excellent': 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200'
            }
            return wellbeingColors[normalizedRisk as keyof typeof wellbeingColors] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
        }

        // For distress domains (depression, anxiety, stress)
        const distressColors = {
            'severe': 'bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-200',
            'moderate': 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200',
            'mild': 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200',
            'normal': 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200'
        }
        return distressColors[normalizedRisk as keyof typeof distressColors] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
    }

    const calculateActualDuration = () => {
        if (!session?.started_at || !session?.completed_at) return 'N/A'
        const start = new Date(session.started_at)
        const end = new Date(session.completed_at)
        const totalSeconds = differenceInSeconds(end, start)
        const hours = Math.floor(totalSeconds / 3600)
        const minutes = Math.floor((totalSeconds % 3600) / 60)
        const seconds = totalSeconds % 60

        if (hours > 0) {
            return `${hours}h ${minutes}m ${seconds}s`
        }
        if (minutes > 0) {
            return `${minutes}m ${seconds}s`
        }
        return `${seconds}s`
    }

    return (
        <div className="container max-w-7xl mx-auto p-6 mt-[100px]">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Assessment Results</h1>
            </div>

            {/* Time Information Card */}
            <Card className="mb-6 bg-white/80 dark:bg-gray-800/50 border-none shadow-md hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                        <Clock className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                        Time Statistics
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Started At</p>
                            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mt-1">
                                {new Date(session!.started_at).toLocaleString('en-IN', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: 'numeric',
                                    hour12: true,
                                    timeZone: 'Asia/Kolkata'
                                })}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Completed At</p>
                            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mt-1">
                                {session?.completed_at
                                    ? new Date(session.completed_at).toLocaleString('en-IN', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                        hour: 'numeric',
                                        minute: 'numeric',
                                        hour12: true,
                                        timeZone: 'Asia/Kolkata'
                                    })
                                    : 'In Progress'}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Duration</p>
                            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mt-1">
                                {calculateActualDuration()}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Avg. Time per Question</p>
                            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mt-1">
                                {session?.avg_time_per_question
                                    ? `${session.avg_time_per_question.toFixed(1)}s`
                                    : 'N/A'}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Questions Card */}
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 mb-6">
                <Card className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md hover:shadow-lg transition-shadow duration-300">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                            <HelpCircle className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                            Questions Overview
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">
                                {session?.total_questions}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                Total Questions Answered
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Domain Results */}
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Domain Analysis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(session!.per_disorder).map(([domain, data]) => (
                    <Card key={domain} className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md hover:shadow-lg transition-shadow duration-300">
                        <CardHeader>
                            <CardTitle className="capitalize text-lg text-gray-900 dark:text-gray-100">
                                {domain}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Theta Score</p>
                                    <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                        {data.theta.toFixed(2)}
                                    </p>
                                </div>
                                <div className="flex justify-between items-center">
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Standard Error</p>
                                    <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                        {data.se.toFixed(2)}
                                    </p>
                                </div>
                                <div className="pt-2">
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskLevelColor(data.risk_level, domain)}`}>
                                        {data.risk_level.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Interpretation Guide */}
            <Card className="mt-6 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700 border border-emerald-200 dark:border-gray-600 shadow-md hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                        <LineChart className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        Understanding Your Results
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                                What do Theta and SE mean?
                            </h3>
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                <span className="font-medium text-emerald-700 dark:text-emerald-400">Theta</span> is your estimated score on the trait being measured.
                                <span className="font-medium text-teal-700 dark:text-teal-400 ml-2">SE (Standard Error)</span> indicates how precise that estimate is (lower is better).
                            </p>
                        </div>

                        <div className="border-t border-gray-300 dark:border-gray-600 pt-4">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
                                How are risk levels determined?
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white/60 dark:bg-gray-800/40 p-3 rounded-lg">
                                    <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">For Distress Domains (Depression, Anxiety, Stress):</p>
                                    <ul className="text-xs text-gray-700 dark:text-gray-300 space-y-1">
                                        <li className="flex items-start gap-2">
                                            <span className="inline-block w-16 px-2 py-0.5 rounded text-center bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200 font-medium">Normal</span>
                                            <span>Theta ≤ 1.0</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="inline-block w-16 px-2 py-0.5 rounded text-center bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200 font-medium">Mild</span>
                                            <span>1.0 &lt; Theta ≤ 2.0</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="inline-block w-16 px-2 py-0.5 rounded text-center bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 font-medium">Moderate</span>
                                            <span>2.0 &lt; Theta ≤ 3.0</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="inline-block w-16 px-2 py-0.5 rounded text-center bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-200 font-medium">Severe</span>
                                            <span>Theta &gt; 3.0</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="bg-white/60 dark:bg-gray-800/40 p-3 rounded-lg">
                                    <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">For Wellbeing Domain:</p>
                                    <ul className="text-xs text-gray-700 dark:text-gray-300 space-y-1">
                                        <li className="flex items-start gap-2">
                                            <span className="inline-block w-20 px-2 py-0.5 rounded text-center bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200 font-medium">Excellent</span>
                                            <span>Theta ≥ 2.0</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="inline-block w-20 px-2 py-0.5 rounded text-center bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200 font-medium">Good</span>
                                            <span>1.0 ≤ Theta &lt; 2.0</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="inline-block w-20 px-2 py-0.5 rounded text-center bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200 font-medium">Average</span>
                                            <span>-1.0 ≤ Theta &lt; 1.0</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="inline-block w-20 px-2 py-0.5 rounded text-center bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 font-medium">Low</span>
                                            <span>-2.0 ≤ Theta &lt; -1.0</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="inline-block w-20 px-2 py-0.5 rounded text-center bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-200 font-medium">Very Low</span>
                                            <span>Theta &lt; -2.0</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-gray-300 dark:border-gray-600 pt-3">
                            <p className="text-xs text-gray-600 dark:text-gray-400 italic">
                                💡 SE values below 0.3 indicate high precision. The assessment adapts to your responses to efficiently estimate your scores.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="mt-8">
                <QuestionGraph sequences={questionSequence} />
            </div>
            <div className="mt-8">
                <ThetaGraph perDisorder={session!.per_disorder} />
            </div>
            <div className="mt-8">
                <StandardErrorGraph perDisorder={session!.per_disorder} />
            </div>
            <div className='my-8'>
                <QuestionResponses sequences={questionSequence} />
            </div>

            {/* Explanation Cards: Theta & Standard Error */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <Card className="bg-white/90 dark:bg-gray-800/60 border-none shadow-md hover:shadow-lg transition-shadow duration-300">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                            <LineChart className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            What is Theta?
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            Theta is the estimated latent trait measured by the CAT for this domain — think of it as a "score" on the underlying characteristic (e.g. anxiety, wellbeing).
                        </p>
                        <ul className="mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-200 list-inside list-disc">
                            <li>
                                Typical range: approximately -4 to +4. Higher values indicate more of the trait being measured.
                            </li>
                            <li>
                                Interpretation is relative: for many domains, values near 0 are average for the reference population; positive/negative indicate higher/lower trait levels respectively.
                            </li>
                            <li>
                                In CAT, Theta is estimated adaptively — the algorithm chooses questions to quickly refine this value.
                            </li>
                        </ul>
                        <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                            Example: Theta = 1.5 — the algorithm estimates a higher-than-average level of the trait; the exact meaning depends on the domain and thresholds shown below.
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white/90 dark:bg-gray-800/60 border-none shadow-md hover:shadow-lg transition-shadow duration-300">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                            <HelpCircle className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                            What is Standard Error (SE)?
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            Standard Error is a measure of how precise the Theta estimate is. It reflects uncertainty: smaller SE means more confidence in the estimated Theta.
                        </p>
                        <ul className="mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-200 list-inside list-disc">
                            <li>
                                SE depends on which questions were asked and how informative they were at the estimated Theta.
                            </li>
                            <li>
                                Use SE to form a confidence interval: Theta ± 1.96 * SE gives an approximate 95% interval for the true latent trait.
                            </li>
                            <li>
                                In practice: SE &lt; 0.3 is typically considered precise, while larger SEs suggest more uncertainty and that further items could improve the estimate.
                            </li>
                        </ul>
                        <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                            Example: Theta = 0.5, SE = 0.2 → 95% CI ≈ [0.1, 0.9], so the true trait is likely within that range.
                        </div>
                    </CardContent>
                </Card>
            </div>

        </div>
    )
}

export default AssessmentPage