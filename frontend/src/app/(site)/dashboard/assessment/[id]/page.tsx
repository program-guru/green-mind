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
        </div>
    )
}

export default AssessmentPage