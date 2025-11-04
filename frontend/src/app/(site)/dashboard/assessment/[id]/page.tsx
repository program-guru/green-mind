"use client"
import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { getAssessmentById } from '@/services/assessment'
import { AssessmentSession } from '@/lib/types'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { formatDistanceToNow, format, differenceInMinutes, differenceInSeconds } from 'date-fns'
import { Loader2, Clock, HelpCircle } from 'lucide-react'
import { toast } from '@/components/Layout/Toast'

const AssessmentPage = () => {
    const { id } = useParams()
    const [session, setSession] = useState<AssessmentSession | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchSession = async () => {
            try {
                const data = await getAssessmentById(id as string)
                setSession(data)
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

    const getRiskLevelColor = (risk: string) => {
        const colors = {
            'low': 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200',
            'moderate': 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200',
            'high': 'bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-200'
        }
        return colors[risk as keyof typeof colors] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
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
            <Card className="mb-6 bg-white/80 dark:bg-gray-800/50 border-none shadow-md hover:shadow-lg transition-shadow duration-300">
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
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskLevelColor(data.risk_level)}`}>
                                        {data.risk_level.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}

export default AssessmentPage