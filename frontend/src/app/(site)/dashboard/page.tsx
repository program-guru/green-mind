"use client";

import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessions } from "@/services/chat";
import { AssessmentSession, ChatSession, Journal } from "@/lib/types";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
	CalendarDays,
	MessageCircle,
	Brain,
	Activity,
	ArrowRight,
} from "lucide-react";
import ProtectedRoute from "@/components/Layout/ProtectedRoute";
import { toast } from "@/components/Layout/Toast";
import { getAllJournals, getStreak } from "@/services/journal";
import { getUserAssessments } from "@/services/assessment";
import SimpleWordcloud from "@/components/Dashboard/WordCloud";
<<<<<<< HEAD
=======
import TopEmotionsPieChart from "@/components/Dashboard/TopEmotionsPieChart";
import { getTopEmotions } from "@/services/emotion";
>>>>>>> origin/main
// Temporary data for demonstration
interface Stat {
	title: string;
	value: string;
	icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
	description: string;
}

const getRiskLevelBadgeColor = (risk: string, domain: string) => {
	// Normalize the risk level by converting to lowercase and replacing underscores with spaces
	const normalizedRisk = risk.toLowerCase().replace(/_/g, " ");

	// For wellbeing domain
	if (domain === "wellbeing") {
		const wellbeingColors = {
			"very low":
				"bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-200",
			low: "bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200",
			average: "bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200",
			good: "bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200",
			excellent:
				"bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200",
		};
		return (
			wellbeingColors[
				normalizedRisk as keyof typeof wellbeingColors
			] ||
			"bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200"
		);
	}

	// For distress domains (depression, anxiety, stress)
	const distressColors = {
		severe: "bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-200",
		moderate:
			"bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200",
		mild: "bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200",
		normal: "bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200",
	};
	return (
		distressColors[normalizedRisk as keyof typeof distressColors] ||
		"bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200"
	);
};

const getRiskLevelBadgeColor = (risk: string, domain: string) => {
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
};

const DashboardPage = () => {
	const [sessions, setSessions] = useState<ChatSession[]>([]);
	const [loading, setLoading] = useState<boolean>(true);
	const [journals, setJournals] = useState<Journal[]>([]);
	const [assessments, setAssessments] = useState<AssessmentSession[]>([]);
<<<<<<< HEAD
	const [journalStreak, setJournalStreak] = useState<Number>(0)
=======
	const [journalStreak, setJournalStreak] = useState<Number>(0);
	const [topEmotions, setTopEmotions] = useState<Record<string, number>>({});

	type Duration = "1d" | "7d" | "30d";
	const [selectedDuration] = useState<Duration>("7d");
	const top5 = useMemo(() => {
		return Object.entries(topEmotions)
			.sort((a, b) => b[1] - a[1])
			.slice(0, 5);
	}, [topEmotions]);

>>>>>>> origin/main
	useEffect(() => {
		const fetchTopEmotions = async () => {
			setLoading(true);
			try {
				const emotions = await getTopEmotions(selectedDuration, 5);
				setTopEmotions(emotions);
			} catch (error) {
				console.error("Error fetching top emotions:", error);
			} finally {
				setLoading(false);
			}
		}
		const fetchSessions = async () => {
			setLoading(true);
			try {
				const data = await getSessions();
				setSessions(data);
			} catch (error) {
				toast.error("Failed to load chat sessions");
			} finally {
				setLoading(false);
			}
		};
		const fetchJournals = async () => {
			setLoading(true);
			try {
				const data = await getAllJournals();
				setJournals(data);
			} catch (error) {
				toast.error("Failed to load journals");
			} finally {
				setLoading(false);
			}
		};
		const getJournalStreak = async () => {
			setLoading(true);
			try {
				const streak = await getStreak();
				setJournalStreak(streak);
			} catch (error) {
				toast.error("Failed to fetch journal streak");
			} finally {
				setLoading(false);
			}
		};
		const fetchAssessment = async () => {
			setLoading(true);
			try {
				const assessments = await getUserAssessments();
				setAssessments(assessments);
			} catch (error) {
				toast.error("Failed to fetch user assessments");
			} finally {
				setLoading(false);
			}
<<<<<<< HEAD
		}
=======
		};
>>>>>>> origin/main
		fetchJournals();
		fetchSessions();
		getJournalStreak();
		fetchAssessment();
<<<<<<< HEAD
=======
		fetchTopEmotions();
>>>>>>> origin/main
	}, []);

	if (loading) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-green-50 to-white dark:from-gray-900 dark:to-gray-950 transition-colors duration-300 flex items-center justify-center">
				<div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-teal-500"></div>
			</div>
		);
	}

	const stats: Stat[] = [
		{
			title: "Total Sessions",
			value: sessions.length.toString(),
			icon: MessageCircle,
			description: "Active chat conversations",
		},
		{
			title: "Your Emotion Recently",
			value: top5.length > 0 ? top5[0][0] : "N/A",
			icon: Brain,
			description: "Average emotional wellbeing",
		},
		{
			title: "Journal Streak",
			value: journalStreak?.toString() || "Couldnt Fetch",
			icon: Activity,
			description: "Days of continuous engagement",
		},
		{
			title: "Check-ins",
			value: assessments.length.toString() || "0",
			icon: CalendarDays,
			description: "Mental wellness assessments",
		},
	];

	return (
		<ProtectedRoute>
			<div className="pt-[100px] min-h-screen bg-gradient-to-br from-green-50 to-white dark:from-gray-900 dark:to-gray-950 transition-colors duration-300">
				<div className="container mx-auto px-4 py-8">
					<div className="mb-8">
						<h1 className="text-3xl font-bold bg-gradient-to-r from-green-700 to-emerald-500 dark:from-green-400 dark:to-emerald-300 bg-clip-text text-transparent">
							Welcome Back
						</h1>
						<p className="text-gray-600 dark:text-gray-400 mt-2">
							Track your mental wellness journey, chat and
							journal history
						</p>
					</div>
					{/* Stats Grid */}
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
						{stats.map((stat, index) => (
							<Card
								key={index}
								className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md hover:shadow-lg transition-shadow duration-300"
							>
								<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
									<CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-300">
										{stat.title}
									</CardTitle>
									<stat.icon className="h-4 w-4 text-teal-600 dark:text-teal-400" />
								</CardHeader>
								<CardContent>
									<div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
										{stat.value}
									</div>
									<p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
										{stat.description}
									</p>
								</CardContent>
							</Card>
						))}
					</div>

					{/* Main Content Grid */}
					<div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
						{/* Assessment History */}
						<Card className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md mb-6">
							<CardHeader>
								<CardTitle className="text-xl text-gray-900 dark:text-gray-100">
									Assessment History
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="space-y-4">
									<AnimatePresence>
										{assessments
<<<<<<< HEAD
											.filter(session => session.completed_at)
											.map((session, index) => (
												<motion.div
													key={session.id}
													initial={{ opacity: 0, y: 20 }}
													animate={{ opacity: 1, y: 0 }}
													transition={{ delay: index * 0.1 }}
													className="flex flex-col p-4 rounded-lg bg-green-50/50 dark:bg-gray-700/50 hover:bg-green-100/50 dark:hover:bg-gray-700/80 transition-colors"
												>
													<Link href={`/dashboard/assessment/${session.id}`} className="flex flex-col space-y-2">
														<div className="flex justify-between items-start">
															<span className="text-sm text-gray-500 dark:text-gray-400">
																Completed: {new Date(session.completed_at!).toLocaleString('en-US', {
																	weekday: 'long',
																	year: 'numeric',
																	month: 'long',
																	day: 'numeric',
																})}
															</span>
															<ArrowRight className="h-5 w-5 text-teal-600 dark:text-teal-400" />
														</div>
														<div className="grid grid-cols-2 gap-2 mt-2">
															{Object.entries(session.per_disorder).map(([disorder, data]) => (
																<div key={disorder} className="flex flex-col">
																	<span className="text-sm font-medium text-gray-900 dark:text-gray-100 capitalize">
																		{disorder.replace('_', ' ')}
																	</span>
																	<span className={`text-sm px-2 w-fit  py-0.5 my-2 rounded-full ${getRiskLevelBadgeColor(data.risk_level, disorder)}`}>
																		{data.risk_level.toUpperCase()}
																	</span>
																</div>
															))}
														</div>
													</Link>
												</motion.div>
											))}
									</AnimatePresence>
									{(!assessments || assessments.length === 0) && (
										<div className="text-center py-8 text-gray-500 dark:text-gray-400">
											No assessments completed yet.
											Start a new assessment to track your mental wellness!
=======
											.filter(
												(session) =>
													session.completed_at
											)
											.map(
												(
													session,
													index
												) => (
													<motion.div
														key={
															session.id
														}
														initial={{
															opacity: 0,
															y: 20,
														}}
														animate={{
															opacity: 1,
															y: 0,
														}}
														transition={{
															delay:
																index *
																0.1,
														}}
														className="flex flex-col p-4 rounded-lg bg-green-50/50 dark:bg-gray-700/50 hover:bg-green-100/50 dark:hover:bg-gray-700/80 transition-colors"
													>
														<Link
															href={`/dashboard/assessment/${session.id}`}
															className="flex flex-col space-y-2"
														>
															<div className="flex justify-between items-start">
																<span className="text-sm text-gray-500 dark:text-gray-400">
																	Completed:{" "}
																	{new Date(
																		session.completed_at!
																	).toLocaleString(
																		"en-US",
																		{
																			weekday: "long",
																			year: "numeric",
																			month: "long",
																			day: "numeric",
																		}
																	)}
																</span>
																<ArrowRight className="h-5 w-5 text-teal-600 dark:text-teal-400" />
															</div>
															<div className="grid grid-cols-2 gap-2 mt-2">
																{Object.entries(
																	session.per_disorder
																).map(
																	([
																		disorder,
																		data,
																	]) => (
																		<div
																			key={
																				disorder
																			}
																			className="flex flex-col"
																		>
																			<span className="text-sm font-medium text-gray-900 dark:text-gray-100 capitalize">
																				{disorder.replace(
																					"_",
																					" "
																				)}
																			</span>
																			<span
																				className={`text-sm px-2 w-fit  py-0.5 my-2 rounded-full ${getRiskLevelBadgeColor(
																					data.risk_level,
																					disorder
																				)}`}
																			>
																				{data.risk_level.toUpperCase()}
																			</span>
																		</div>
																	)
																)}
															</div>
														</Link>
													</motion.div>
												)
											)}
									</AnimatePresence>
									{(!assessments ||
										assessments.length === 0) && (
										<div className="text-center py-8 text-gray-500 dark:text-gray-400">
											No assessments completed
											yet. Start a new
											assessment to track your
											mental wellness!
>>>>>>> origin/main
										</div>
									)}
								</div>
							</CardContent>
						</Card>

						{/* Recent Chat Sessions */}
						<Card className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md">
							<CardHeader>
								<CardTitle className="text-xl text-gray-900 dark:text-gray-100">
									Recent Conversations
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="space-y-4">
									<AnimatePresence>
										{sessions
											.slice(0, 5)
											.map(
												(
													session,
													index
												) => (
													<motion.div
														key={
															session.id
														}
														initial={{
															opacity: 0,
															y: 20,
														}}
														animate={{
															opacity: 1,
															y: 0,
														}}
														transition={{
															delay:
																index *
																0.1,
														}}
														className="flex items-center justify-between p-4 rounded-lg bg-green-50/50 dark:bg-gray-700/50 hover:bg-green-100/50 dark:hover:bg-gray-700/80 transition-colors"
													>
														<div>
															<h3 className="font-medium text-gray-900 dark:text-gray-100">
																{
																	session.title
																}
															</h3>
															<p className="text-sm text-gray-500 dark:text-gray-400">
																Continue
																your
																conversation
															</p>
														</div>
														<Link
															href={`/dashboard/chat/${session.id}`}
															className="p-2 rounded-full hover:bg-green-200/50 dark:hover:bg-gray-600/50 transition-colors"
														>
															<ArrowRight className="h-5 w-5 text-teal-600 dark:text-teal-400" />
														</Link>
													</motion.div>
												)
											)}
									</AnimatePresence>
									{sessions.length === 0 && (
										<div className="text-center py-8 text-gray-500 dark:text-gray-400">
											No chat sessions yet.
											Start a new conversation!
										</div>
									)}
								</div>
							</CardContent>
						</Card>
						<Card className="bg-white/80 dark:bg-gray-800/50 border-none shadow-md ">
							<CardHeader>
								<CardTitle className="text-xl text-gray-900 dark:text-gray-100">
									Your Journalling History
								</CardTitle>
							</CardHeader>
							<CardContent className="overflow-auto">
								<div className="space-y-4">
									{journals.map((journal, index) => (
										<div
											key={index}
											className="p-4 rounded-lg bg-green-50/50 dark:bg-gray-700/50"
										>
											<Link
												href={`/dashboard/journal/${journal.id}`}
											>
<<<<<<< HEAD
												<Link href={`/dashboard/journal/${journal.id}`}>
													<h3 className="font-medium text-gray-900 dark:text-gray-100 mb-1">
														{journal.title}
													</h3>
													<p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
														{
															journal.content
														}
													</p>
													<span className="text-xs text-gray-500 dark:text-gray-400">
														{new Date(journal.createdAt).toLocaleString('en-US', {
															weekday: 'long',
															year: 'numeric',
															month: 'long',
															day: 'numeric'
														})}
													</span>
												</Link>
											</div>
										)
									)}
=======
												<h3 className="font-medium text-gray-900 dark:text-gray-100 mb-1">
													{journal.title}
												</h3>
												<p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
													{
														journal.content
													}
												</p>
												<span className="text-xs text-gray-500 dark:text-gray-400">
													{new Date(
														journal.createdAt
													).toLocaleString(
														"en-US",
														{
															weekday: "long",
															year: "numeric",
															month: "long",
															day: "numeric",
														}
													)}
												</span>
											</Link>
										</div>
									))}
>>>>>>> origin/main
								</div>
							</CardContent>
						</Card>
					</div>
<<<<<<< HEAD
					<SimpleWordcloud />
=======
					<SimpleWordcloud/>
					<TopEmotionsPieChart topEmotions={topEmotions}/>
>>>>>>> origin/main
				</div>
			</div>
		</ProtectedRoute>
	);
};

export default DashboardPage;
