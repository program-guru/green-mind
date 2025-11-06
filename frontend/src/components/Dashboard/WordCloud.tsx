import WordCloudClient from "@/components/Dashboard/CloudClient";
import { getTopEmotions, getCloudWordsByEmotion } from "@/services/emotion";
import { useEffect, useState } from "react";
import { WordCloudData } from "@/lib/types";

type Duration = "1d" | "7d" | "30d";

const durationLabels: Record<Duration, string> = {
	"1d": "Today",
	"7d": "Week",
	"30d": "Month",
};

export default function page() {
	const [mounted, setMounted] = useState(false);
	const [loading, setLoading] = useState(true);
	const [loadingCloud, setLoadingCloud] = useState(false);
	const [topEmotions, setTopEmotions] = useState<Record<string, number>>({});
	const [selectedEmotion, setSelectedEmotion] = useState<string>("");
	const [selectedDuration, setSelectedDuration] = useState<Duration>("1d");
	const [data, setData] = useState<WordCloudData[]>([]);

	// Convert duration to date string in yyyy-MM-dd format
	const getDurationDate = (duration: Duration): string => {
		const today = new Date();
		let targetDate: Date;

		switch (duration) {
			case "1d": // Today
				targetDate = today;
				break;
			case "7d": // 7 days ago
				targetDate = new Date(today);
				targetDate.setDate(today.getDate() - 7);
				break;
			case "30d": // 30 days ago (previous month)
				targetDate = new Date(today);
				targetDate.setDate(today.getDate() - 30);
				break;
			default:
				targetDate = today;
		}

		// Format as yyyy-MM-dd
		const year = targetDate.getFullYear();
		const month = String(targetDate.getMonth() + 1).padStart(2, "0");
		const day = String(targetDate.getDate()).padStart(2, "0");
		return `${year}-${month}-${day}`;
	};

	useEffect(() => {
		setMounted(true);
		fetchTopEmotions();
		fetchWordCloudData(selectedEmotion);
	}, [selectedDuration]); // Re-fetch when duration changes

	useEffect(() => {
		if (selectedEmotion) {
			fetchWordCloudData(selectedEmotion);
		}
	}, [selectedEmotion]);

	const fetchTopEmotions = async () => {
		try {
			setLoading(true);
			const durationDate = getDurationDate(selectedDuration);
			const emotions = await getTopEmotions(5, durationDate); // Get top 5 emotions for selected duration
			setTopEmotions(emotions);
		} catch (error) {
			console.error("Error fetching top emotions:", error);
		} finally {
			setLoading(false);
		}
	};

	const fetchWordCloudData = async (emotion: string) => {
		try {
			setLoadingCloud(true);
			const cloudData = await getCloudWordsByEmotion(emotion);
			setData(cloudData);
		} catch (error) {
			console.error("Error fetching word cloud data:", error);
		} finally {
			setLoadingCloud(false);
		}
	};
	return (
		<div className="w-full py-8">
			<div className="space-y-4">
				<div className="flex justify-between items-center">
					<h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
						Emotion Keywords
					</h2>
					<div>
						Choose Duration:
						<div className="flex gap-x-2 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
							{(
								Object.keys(
									durationLabels
								) as Duration[]
							).map((duration) => (
								<button
									key={duration}
									onClick={() =>
										setSelectedDuration(duration)
									}
									className={`px-3 py-1 rounded-md transition-colors ${
										selectedDuration === duration
											? "bg-blue-500 text-white"
											: "hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100"
									}`}
								>
									{durationLabels[duration]}
								</button>
							))}
						</div>
					</div>
				</div>
				{!loading && (
					<div className="flex gap-2 flex-wrap my-3">
						{Object.entries(topEmotions).map(
							([emotion, score]) => (
								<button
									key={emotion}
									onClick={() =>
										setSelectedEmotion(emotion)
									}
									className={`px-4 py-2 capitalize rounded-lg transition-colors ${
										selectedEmotion === emotion
											? "bg-blue-500 text-white"
											: "bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100"
									}`}
								>
									{emotion}
								</button>
							)
						)}
					</div>
				)}
			</div>
			{mounted && (
				<div className="min-h-[500px] w-full border rounded-lg bg-white/80 dark:bg-gray-800/50">
					{loading ? (
						<div className="flex items-center justify-center h-[500px]">
							<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
						</div>
					) : loadingCloud ? (
						<div className="flex items-center justify-center h-[500px]">
							<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
						</div>
					) : (
						<WordCloudClient data={data} />
					)}
				</div>
			)}
		</div>
	);
}
