"use client";

import { useMemo } from "react";
import { Pie } from "react-chartjs-2";
import {
	Chart as ChartJS,
	ArcElement,
	Tooltip,
	Legend
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

interface Props {
	topEmotions: Record<string, number>;
	title?: string;
}

export default function TopEmotionsPie({ topEmotions, title = "Top Emotions" }: Props) {

	const top5 = useMemo(() => {
		return Object.entries(topEmotions)
			.sort((a, b) => b[1] - a[1])
			.slice(0, 5);
	}, [topEmotions]);

	const chartData = {
		labels: top5.map(([emotion]) => emotion),
		datasets: [
			{
				data: top5.map(([_, value]) => value),
				backgroundColor: [
					"rgba(59,130,246,0.8)", // blue
					"rgba(239,68,68,0.8)", // red
					"rgba(245,158,11,0.8)", // amber
					"rgba(16,185,129,0.8)", // emerald
					"rgba(168,85,247,0.8)", // purple
				],
			},
		],
	};

	const isDark =
		typeof window !== "undefined" &&
		document.documentElement.classList.contains("dark");

	return (
		<div className="w-full py-8 flex flex-col items-center">
			<div className="w-full max-w-2xl bg-white dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
				<h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
					{title}
				</h2>

				<div className="relative h-[250px] w-full md:h-[300px]">
					<Pie
						data={chartData}
						options={{
							maintainAspectRatio: false,
							plugins: {
								legend: {
									position: "right",
									labels: {
										font: { size: 13 },
										color: isDark ? "#fff" : "#000"
									},
								},
							},
						}}
					/>
				</div>
			</div>
		</div>
	);
}
