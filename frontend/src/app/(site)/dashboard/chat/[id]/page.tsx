"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	getSessionMessages,
	getSessionSummary,
	getSessionEmotions,
} from "@/services/chat";
import { Message } from "@/lib/types";
import {
	Chart as ChartJS,
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Title,
	Tooltip,
	Legend,
	ChartData,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
// Register ChartJS components
ChartJS.register(
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Title,
	Tooltip,
	Legend
);

// Chart options
const chartOptions = {
	responsive: true,
	maintainAspectRatio: false,
	plugins: {
		legend: {
			position: "top" as const,
		},
		title: {
			display: false,
		},
	},
	scales: {
		y: {
			beginAtZero: true,
			max: 1,
			ticks: {
				stepSize: 0.2,
			},
		},
	},
};

// Color palette for emotions
const emotionColors = {
	anxiety: {
		border: "rgb(239, 68, 68)",
		background: "rgba(239, 68, 68, 0.2)",
	},
	calm: { border: "rgb(34, 197, 94)", background: "rgba(34, 197, 94, 0.2)" },
	hopeful: {
		border: "rgb(59, 130, 246)",
		background: "rgba(59, 130, 246, 0.2)",
	},
	fear: {
		border: "rgb(168, 85, 247)",
		background: "rgba(168, 85, 247, 0.2)",
	},
	sadness: {
		border: "rgb(249, 115, 22)",
		background: "rgba(249, 115, 22, 0.2)",
	},
	joy: { border: "rgb(34, 197, 94)", background: "rgba(34, 197, 94, 0.2)" },
};

export default function ChatSessionPage() {
	const [messages, setMessages] = useState<Message[]>([]);
	const [summary, setSummary] = useState<string>("");
	const [emotionData, setEmotionData] = useState<ChartData<"line">>({
		labels: [],
		datasets: [],
	});
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
  const sessionId = Number(useParams().id);

	useEffect(() => {
		const fetchData = async () => {
			try {
				setLoading(true);

				// Fetch all data in parallel
				const [messagesData, summaryData, emotionsData] =
					await Promise.all([
						getSessionMessages(sessionId),
						getSessionSummary(sessionId),
						getSessionEmotions(sessionId),
					]);

				setMessages(messagesData);
				setSummary(summaryData.summary);

				// Process emotion data for the chart
				// Group emotions by type and create datasets
				const emotionsByType = emotionsData.emotions.reduce(
					(acc, curr) => {
						if (!acc[curr.emotion]) {
							acc[curr.emotion] = [];
						}
						acc[curr.emotion].push({
							timestamp: curr.timestamp,
							intensity: curr.intensity,
						});
						return acc;
					},
					{} as Record<
						string,
						{ timestamp: string; intensity: number }[]
					>
				);

				// Get all unique timestamps for x-axis
				const timestamps = Array.from(
					new Set(
						emotionsData.emotions.map((e) => {
							const date = new Date(e.timestamp);
							return date.toLocaleTimeString([], {
								hour: "2-digit",
								minute: "2-digit",
							});
						})
					)
				);

				// Create chart data
				const chartData = {
					labels: timestamps,
					datasets: Object.entries(emotionsByType).map(
						([emotion, data]) => ({
							label:
								emotion.charAt(0).toUpperCase() +
								emotion.slice(1),
							data: data.map((d) => d.intensity),
							borderColor:
								emotionColors[
									emotion as keyof typeof emotionColors
								]?.border || "rgb(107, 114, 128)",
							backgroundColor:
								emotionColors[
									emotion as keyof typeof emotionColors
								]?.background ||
								"rgba(107, 114, 128, 0.2)",
							tension: 0.4,
						})
					),
				};

				setEmotionData(chartData);
				setError(null);
			} catch (err) {
				console.error("Error fetching session data:", err);
				setError(
					typeof err === "string"
						? err
						: "Failed to load session data"
				);
			} finally {
				setLoading(false);
			}
		};

		fetchData();
	}, [sessionId]);

	if (loading) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-green-50 to-white dark:from-gray-900 dark:to-gray-950 transition-colors duration-300 flex items-center justify-center">
				<div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-teal-500"></div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-green-50 to-white dark:from-gray-900 dark:to-gray-950 transition-colors duration-300 flex items-center justify-center">
				<div className="text-red-500">{error}</div>
			</div>
		);
	}

	return (
		<div className="pt-[100px] min-h-screen bg-gradient-to-br from-green-50 to-white dark:from-gray-900 dark:to-gray-950 transition-colors duration-300">
			<div className="container mx-auto px-4 py-8">
				{/* Header with back button */}
				<div className="mb-8">
					<Link
						href="/dashboard"
						className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors mb-4"
					>
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Dashboard
					</Link>
					<h1 className="text-3xl font-bold bg-gradient-to-r from-green-700 to-emerald-500 dark:from-green-400 dark:to-emerald-300 bg-clip-text text-transparent">
						Chat Session Analysis
					</h1>
				</div>

				<div className="grid grid-cols-1 gap-6">
					{/* Session Summary */}
					<Card className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md">
						<CardHeader>
							<CardTitle className="text-xl text-gray-900 dark:text-gray-100">
								Session Summary
							</CardTitle>
						</CardHeader>
						<CardContent>
							<p className="text-gray-600 dark:text-gray-300">
								{summary}
							</p>
						</CardContent>
					</Card>

					{/* Emotion Analysis Chart */}
					<Card className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md">
						<CardHeader>
							<CardTitle className="text-xl text-gray-900 dark:text-gray-100">
								Emotional Journey
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="h-[400px]">
								<Line
									options={chartOptions}
									data={emotionData}
								/>
							</div>
						</CardContent>
					</Card>

					{/* Message History */}
					<Card className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md">
						<CardHeader>
							<CardTitle className="text-xl text-gray-900 dark:text-gray-100">
								Conversation History
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								{messages.map((message) => (
									<div
										key={message.id}
										className={`p-4 rounded-lg ${
											message.role === "user"
												? "bg-teal-600 text-white ml-auto max-w-[80%]"
												: "bg-gray-100 dark:bg-gray-700/50 text-gray-900 dark:text-gray-100 mr-auto max-w-[80%]"
										}`}
									>
										<div className="text-xs mb-1 text-gray-200 dark:text-gray-400">
											{message.role === "user"
												? "You"
												: "GreenMind"}
										</div>
										<div className="whitespace-pre-wrap">
											{message.content}
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
