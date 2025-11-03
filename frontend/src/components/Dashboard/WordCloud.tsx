"use client";

import dynamic from "next/dynamic";
import React, { useCallback } from "react";
import { scaleOrdinal } from "d3-scale";
import { schemeCategory10 } from "d3-scale-chromatic";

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
    const fontSize = useCallback((word: WordData) => Math.log2(word.value) * 5, []);
    const rotate = useCallback(() => ~~(Math.random() * 2) * 90, []);
    const fill = useCallback((_: any, i: number) => scaleOrdinal(schemeCategory10)(String(i)), []);

    return (
        <div className="w-full h-fit flex justify-center items-center">
            <div style={{ width: '100%', height: '100%' }}>
                <WordCloud
                    data={data}
                    width={window.innerWidth * 0.8}
                    height={400}
                    font="Inter"
                    fontWeight="bold"
                    fontSize={fontSize}
                    rotate={rotate}
                    fill={fill}
                    padding={5}
                />
            </div>
        </div>
    );
};

export default WordCloudClient;
