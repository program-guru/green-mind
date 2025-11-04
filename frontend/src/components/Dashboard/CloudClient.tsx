import WordCloudClient from "@/components/Dashboard/WordCloud";
import { useEffect, useState } from "react";

export default function Home() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);
    const data = [
        { text: "Mindfulness", value: 1000 },
        { text: "Meditation", value: 800 },
        { text: "Peace", value: 750 },
        { text: "Wellness", value: 900 },
        { text: "Balance", value: 850 },
        { text: "Growth", value: 700 },
        { text: "Healing", value: 600 },
        { text: "Harmony", value: 550 },
        { text: "Calm", value: 500 },
        { text: "Positivity", value: 450 },
        { text: "Focus", value: 400 },
        { text: "Energy", value: 350 },
        { text: "Health", value: 300 },
        { text: "Joy", value: 250 },
        { text: "Gratitude", value: 200 },
    ];

    return (
        <div className="w-full py-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Wellness Keywords</h2>
            {mounted && (
                <div className="min-h-[500px] w-full border rounded-lg bg-white/80 dark:bg-gray-800/50">
                    <WordCloudClient data={data} />
                </div>
            )}
        </div>
    );
}
