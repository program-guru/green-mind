import WordCloudClient from "@/components/Dashboard/CloudClient";
import { getTopEmotions, getCloudWordsByEmotion } from "@/services/emotion";
import { useEffect, useState } from "react";
import { WordCloudData } from "@/lib/types";

type Duration = "1d" | "7d" | "30d";

const durationLabels: Record<Duration, string> = {
    "1d": "Today",
    "7d": "Week",
    "30d": "Month"
};

export default function page() {
    const [mounted, setMounted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadingCloud, setLoadingCloud] = useState(false);
    const [topEmotions, setTopEmotions] = useState<Record<string, number>>({});
    const [selectedEmotion, setSelectedEmotion] = useState<string>("");
    const [selectedDuration, setSelectedDuration] = useState<Duration>("7d");
    const [data, setData] = useState<WordCloudData[]>([]);

    useEffect(() => {
        setMounted(true);
        fetchTopEmotions();
<<<<<<< HEAD
=======
        fetchWordCloudData(selectedEmotion);
>>>>>>> origin/main
    }, [selectedDuration]); // Re-fetch when duration changes

    useEffect(() => {
        if (selectedEmotion) {
            fetchWordCloudData(selectedEmotion);
        }
    }, [selectedEmotion]);

    const fetchTopEmotions = async () => {
        try {
            setLoading(true);
            const emotions = await getTopEmotions(selectedDuration, 5); // Get top 5 emotions for selected duration
            setTopEmotions(emotions);
<<<<<<< HEAD
            // Set first emotion as default
            const firstEmotion = Object.keys(emotions)[0];
            if (firstEmotion) {
                setSelectedEmotion(firstEmotion);
            }
=======
>>>>>>> origin/main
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
<<<<<<< HEAD

=======
>>>>>>> origin/main
    return (
        <div className="w-full py-8">
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Emotion Keywords</h2>
                    <div >
                        Choose Duration:
                        <div className="flex gap-x-2 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">

                            {(Object.keys(durationLabels) as Duration[]).map((duration) => (
                                <button
                                    key={duration}
                                    onClick={() => setSelectedDuration(duration)}
                                    className={`px-3 py-1 rounded-md transition-colors ${selectedDuration === duration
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
                        {Object.entries(topEmotions).map(([emotion, score]) => (
                            <button
                                key={emotion}
                                onClick={() => setSelectedEmotion(emotion)}
                                className={`px-4 py-2 capitalize rounded-lg transition-colors ${selectedEmotion === emotion
                                    ? "bg-blue-500 text-white"
                                    : "bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100"
                                    }`}
                            >
                                {emotion}
                            </button>
                        ))}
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
