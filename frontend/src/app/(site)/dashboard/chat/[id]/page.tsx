"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionById } from "@/services/chat";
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
import { emotionColors } from '@/lib/utils'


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


// Helper function to get emotion color with fallback
const getEmotionColor = (emotion: string) => {
	return (
		emotionColors[emotion] || {
			border: "rgb(107, 114, 128)",
			background: "rgba(107, 114, 128, 0.2)",
		}
	);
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
	const params = useParams();
	const sessionId = Number(params.id);

	useEffect(() => {
		// Add validation for sessionId
		if (isNaN(sessionId) || sessionId <= 0) {
			setError("Invalid session ID");
			setLoading(false);
			return;
		}

		const fetchData = async () => {
			try {
				setLoading(true);

				// Fetch session summary which includes messages and emotions
				const sessionData = await getSessionById(sessionId);
				console.log("Fetched session data:", sessionData);
				// Validate sessionData structure
				if (!sessionData) {
					throw new Error("No session data received");
				}

				// Set messages with fallback
				setMessages(sessionData.messages || []);
				setSummary(sessionData.summary || "No summary available");

				// Check if emotions data exists and has proper structure
				if (
					!sessionData.emotions ||
					sessionData.emotions.length === 0
				) {
					setEmotionData({ labels: [], datasets: [] });
					setError(null);
					setLoading(false);
					return;
				}

				// Validate emotions data structure
				const firstEmotion = sessionData.emotions[0];
				console.log("First emotion entry:", firstEmotion);

				if (
					!firstEmotion?.scores ||
					typeof firstEmotion.scores !== "object"
				) {
					setEmotionData({ labels: [], datasets: [] });
					setError(null);
					setLoading(false);
					return;
				}

				// Aggregate emotions per type across all messages
				const emotionSums: Record<string, number> = {};

				// Initialize all emotions with 0
				Object.keys(firstEmotion.scores).forEach((emotion) => {
					emotionSums[emotion] = 0;
				});

				// Sum up emotion scores across all messages
				sessionData.emotions.forEach((msgEmotion) => {
					if (
						msgEmotion?.scores &&
						typeof msgEmotion.scores === "object"
					) {
						Object.entries(msgEmotion.scores).forEach(
							([emotion, value]) => {
								if (
									typeof value === "number" &&
									!isNaN(value)
								) {
									emotionSums[emotion] += value;
								}
							}
						);
					}
				});

				// Get top 5 emotions by total score
				const topEmotions = Object.entries(emotionSums)
					.sort(([, a], [, b]) => b - a)
					.slice(0, 5)
					.map(([emotion]) => emotion);

				// Build chart data for top 5 emotions
				const chartData: ChartData<"line"> = {
					labels: sessionData.messages.map(
						(_, index) => `Message ${index + 1}`
					),
					datasets: topEmotions.map((emotion) => {
						const colors = getEmotionColor(emotion);
						return {
							label:
								emotion.charAt(0).toUpperCase() +
								emotion.slice(1),
							data: sessionData.emotions.map(
								(e) => e?.scores?.[emotion] || 0
							),
							borderColor: colors.border,
							backgroundColor: colors.background,
							tension: 0.4,
						};
					}),
				};

				setEmotionData(chartData);
				setError(null);
			} catch (err) {
				console.error("Error fetching session data:", err);
				const errorMessage =
					err instanceof Error
						? err.message
						: "Failed to load session data";
				setError(errorMessage);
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
				<div className="text-center">
					<div className="text-red-500 text-xl mb-4">
						{error}
					</div>
					<Link
						href="/dashboard"
						className="inline-flex items-center text-teal-600 hover:text-teal-800 transition-colors"
					>
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Dashboard
					</Link>
				</div>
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
								{summary ||
									"No summary available for this session."}
							</p>
						</CardContent>
					</Card>

					{/* Emotion Analysis Chart */}
					{emotionData.datasets &&
						emotionData.datasets.length > 0 && (
							<Card className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md">
								<CardHeader>
									<CardTitle className="text-xl text-gray-900 dark:text-gray-100">
										Emotional Journey (Top 5
										Emotions)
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
						)}

					{/* Message History */}
					<Card className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md">
						<CardHeader>
							<CardTitle className="text-xl text-gray-900 dark:text-gray-100">
								Conversation History
							</CardTitle>
						</CardHeader>
						<CardContent>
							{messages.length > 0 ? (
								<div className="space-y-4">
									{messages.map((message, index) => (
										<div
											key={message.id || index}
											className={`p-4 rounded-lg ${
												message.role ===
												"user"
													? "bg-teal-600 text-white ml-auto max-w-[80%]"
													: "bg-gray-100 dark:bg-gray-700/50 text-gray-900 dark:text-gray-100 mr-auto max-w-[80%]"
											}`}
										>
											<div className="text-xs mb-1 text-gray-200 dark:text-gray-400">
												{message.role ===
												"user"
													? "You"
													: "GreenMind"}
											</div>
											<div className="whitespace-pre-wrap">
												{message.content}
											</div>
										</div>
									))}
								</div>
							) : (
								<p className="text-gray-600 dark:text-gray-400 text-center py-4">
									No messages found for this session.
								</p>
							)}
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
