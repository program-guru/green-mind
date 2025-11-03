"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessions } from "@/services/chat";
import { ChatSession, Journal } from "@/lib/types";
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
import SimpleWordcloud from "@/components/Dashboard/Cloud";
// Temporary data for demonstration
interface Stat {
	title: string;
	value: string;
	icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
	description: string;
}


const DashboardPage = () => {
	const [sessions, setSessions] = useState<ChatSession[]>([]);
	const [loading, setLoading] = useState<boolean>(true);
	const [journals, setJournals] = useState<Journal[]>([]);
	const [journalStreak,setJournalStreak] = useState<Number>(0)
	useEffect(() => {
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
		fetchJournals();
		fetchSessions();
		getJournalStreak();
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
			title: "Mood Score",
			value: "8.5",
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
			value: "15",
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
							Track your mental wellness journey, chat and journal
							history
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
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
									{journals.map(
										(journal, index) => (
											<div
												key={index}
												className="p-4 rounded-lg bg-green-50/50 dark:bg-gray-700/50"
											>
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
													{journal.createdAt}
												</span>
												</Link>
											</div>
										)
									)}
								</div>
							</CardContent>
						</Card>
					</div>
				</div>
				<SimpleWordcloud />
			</div>
		</ProtectedRoute>
	);
};

export default DashboardPage;
