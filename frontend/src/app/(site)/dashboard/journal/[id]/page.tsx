"use client";
import React, { useEffect, useState, useRef } from "react";
import { getJournalById } from "@/services/journal";
import { useParams } from "next/navigation";
import { toast } from "@/components/Layout/Toast";
import { Journal } from "@/lib/types";
import { getEmotionsData } from "@/services/emotion";
import NotebookPage from "@/components/Journal/NotebookPage";
import {
	Chart as ChartJS,
	CategoryScale,
	LinearScale,
	BarElement,
	Title,
	Tooltip,
	Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { emotionColors } from "@/lib/utils";
import { JournalProvider } from "@/context/JournalContext";

// Register ChartJS components
ChartJS.register(
	CategoryScale,
	LinearScale,
	BarElement,
	Title,
	Tooltip,
	Legend
);

const page = () => {
	const { id } = useParams();
	const [loading, setLoading] = useState<boolean>(true);
	const [journal, setJournal] = useState<Journal | null>(null);
	const [emotions, setEmotions] = useState<Record<string, number> | null>(
		null
	);
	const notebookRef = useRef<HTMLDivElement>(null);
	const [topEmotionsData, setTopEmotionsData] = useState<{
		labels: string[];
		datasets: {
			label: string;
			data: number[];
			backgroundColor: string[];
			borderColor: string[];
			borderWidth: number;
		}[];
	}>({
		labels: [],
		datasets: [
			{
				label: "Emotions",
				data: [],
				backgroundColor: [],
				borderColor: [],
				borderWidth: 1,
			},
		],
	});

	// Dynamic chart options based on data
	const chartOptions = React.useMemo(() => {
		const maxValue = Math.max(...topEmotionsData.datasets[0].data, 0);
		// Add some padding to the max value (10% extra space at the top)
		const yMax = maxValue > 0 ? Math.ceil(maxValue * 1.1 * 10) / 10 : 1;
		// Calculate appropriate step size based on the max value
		const stepSize =
			yMax <= 0.5 ? 0.1 : yMax <= 2 ? 0.2 : yMax <= 5 ? 0.5 : 1;

		return {
			responsive: true,
			maintainAspectRatio: false,
			plugins: {
				legend: {
					display: false,
				},
				title: {
					display: true,
					text: "Top Emotions",
				},
			},
			scales: {
				y: {
					beginAtZero: true,
					max: yMax,
					ticks: {
						stepSize: stepSize,
					},
				},
			},
		};
	}, [topEmotionsData]);

	useEffect(() => {
		const fetchJournal = async () => {
			setLoading(true);
			try {
				const journal = await getJournalById(Number(id));
				setJournal(journal);
			} catch (error) {
				toast.error("Failed to load journal");
			} finally {
				setLoading(false);
			}
		};
		fetchJournal();
	}, [id]);

	useEffect(() => {
		const fetchEmotions = async () => {
			if (journal) {
				setLoading(true);
				try {
					const emotionContent = journal.content.replace(
						/<[^>]+>/g,
						""
					);
					console.log(emotionContent);
					const emotionsData = await getEmotionsData(
						journal.content
					);
					setEmotions(emotionsData);

					// Process emotions for chart
					if (emotionsData) {
						// Get top 3 emotions by score
						const topEmotions = Object.entries(emotionsData)
							.sort(([, a], [, b]) => b - a)
							.slice(0, 4);

						// Prepare data for the bar chart
						setTopEmotionsData({
							labels: topEmotions.map(
								([emotion]) =>
									emotion.charAt(0).toUpperCase() +
									emotion.slice(1)
							),
							datasets: [
								{
									label: "Emotions",
									data: topEmotions.map(
										([, value]) => value
									),
									backgroundColor: topEmotions.map(
										([emotion]) =>
											emotionColors[emotion]
												?.background ||
											"rgba(107, 114, 128, 0.2)"
									),
									borderColor: topEmotions.map(
										([emotion]) =>
											emotionColors[emotion]
												?.border ||
											"rgb(107, 114, 128)"
									),
									borderWidth: 1,
								},
							],
						});
					}
				} catch (error) {
					toast.error("Failed to load emotions data");
				} finally {
					setLoading(false);
				}
			}
		};
		fetchEmotions();
	}, [journal]);

	if (loading) {
		return <div>Loading...</div>;
	}

	if (!journal) {
		return <div>Journal not found</div>;
	}

	return (
		<>
			<JournalProvider>
				<div className="mt-20 px-4 py-8">
					<h1 className="text-2xl font-bold mb-4 text-center">
						Journal Entry
					</h1>

					<div className="flex flex-col md:flex-row gap-6 max-w-6xl mx-auto">
						{emotions && Object.keys(emotions).length > 0 && (
							<div className="w-full md:w-1/3 bg-white/80 dark:bg-gray-800/50 p-4 rounded-lg shadow-md">
								<h2 className="text-xl font-semibold mb-4">
									Emotional Analysis
								</h2>
								<div className="h-[300px]">
									<Bar
										options={chartOptions}
										data={topEmotionsData}
									/>
								</div>
								<div className="mt-4">
									<h3 className="font-medium text-sm mb-2">
										Top emotions in this journal:
									</h3>
									<ul className="space-y-1">
										{topEmotionsData.labels.map(
											(emotion, index) => (
												<li
													key={emotion}
													className="flex items-center"
												>
													<span
														className="w-3 h-3 rounded-full mr-2"
														style={{
															backgroundColor:
																topEmotionsData
																	.datasets[0]
																	.borderColor[
																	index
																] as string,
														}}
													></span>
													<span>
														{emotion}:{" "}
														{Math.round(
															topEmotionsData
																.datasets[0]
																.data[
																index
															] *
																100
														)}
														%
													</span>
												</li>
											)
										)}
									</ul>
								</div>
							</div>
						)}
						<div
							ref={notebookRef}
							className="flex justify-center items-start max-w-4xl w-full border-2 border-gray-700 rounded-lg shadow-xl"
						>
							<NotebookPage
								journal={journal}
								canEdit={false}
							/>
						</div>
					</div>
				</div>
			</JournalProvider>
		</>
	);
};

export default page;
