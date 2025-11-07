"use client";

import dynamic from "next/dynamic";
import React, { useCallback } from "react";


// Dynamically import react-d3-cloud to avoid SSR crash
const WordCloud = dynamic(() => import("react-d3-cloud"), {
    ssr: false,
    loading: () => <div className="flex items-center justify-center h-[400px]">Loading word cloud...</div>
});

interface WordData {
    text: string;
    value: number;
}

interface WordCloudClientProps {
    data: WordData[];
}

const WordCloudClient: React.FC<WordCloudClientProps> = ({ data }) => {
    // map value to a visible size range (otherwise it’ll be tiny)
    const fontSizeMapper = React.useMemo(() => {
        const len = Math.max(1, data?.length ?? 1);
        // find the largest value to normalize others
        const maxValue = data.reduce((m, w) => Math.max(m, w.value), 0) || 1;

        // Heuristic: baseMax decays slowly with len so fonts remain readable even for large datasets.
        // Using a fractional exponent makes the decay gentler than sqrt.
        const baseMax = Math.round(160 / Math.pow(len, 0.25)); // len=1 -> ~160, len=100 -> ~50
        const targetMax = Math.max(20, Math.min(140, baseMax)); // clamp to reasonable bounds
        const minSize = Math.max(10, Math.round(targetMax * 0.35));

        return (word: WordData) => {
            // sqrt on normalized value boosts medium/low values so they don't become too tiny
            const normalized = Math.sqrt(word.value / maxValue);
            return Math.round(minSize + normalized * (targetMax - minSize));
        };
    }, [data]);
    const rotate = useCallback(() => ~~(Math.random() * 2) * 90, []);
    const palette = [
        "#14b8a6", // TEAL (primary brand-ish)
        "#3b82f6", // BLUISH — compliments teal but brighter, neon feel
        "#ec4899", // PINK — brings energy
        "#ef4444", // RED — attention anchor
        "#f59e0b", // YELLOW/AMBER — warmth and contrast
        "#64748b", // SLATE — keeps it grounded, matches your gray UI elegantly
    ]

    const fill = useCallback((word: any, i: number) => {
        return palette[i % palette.length]
    }, []);
    console.log(data.length)
    return (
        <div style={{ width: '100%', height: '100%' }}>
            <WordCloud
                data={data}
                width={window.innerWidth * 0.8}
                height={700}
                font="Inter"
                fontWeight="bold"
                fontSize={fontSizeMapper}
                rotate={rotate}
                fill={fill}
                padding={5}
            />
        </div>
    );
};

export default WordCloudClient;
