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
<<<<<<< HEAD
    const fontSizeMapper = (word: WordData) => Math.sqrt(word.value) * 15;
=======
    const fontSizeMapper = (word: WordData) => word.value * 25;
>>>>>>> origin/main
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
    }, [])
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
