"use client"

import React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ChartOptions
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { QuestionSequence } from '@/lib/types';
import { format } from 'date-fns';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

interface QuestionGraphProps {
    sequences: QuestionSequence[];
}

const QuestionGraph: React.FC<QuestionGraphProps> = ({ sequences }) => {
    // Sort sequences by timestamp
    const sortedSequences = [...sequences].sort((a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    // Format the data for the chart
    const chartData = {
        labels: sortedSequences.map((_, index) => `Q${index + 1}`),
        datasets: [
            {
                label: 'Time per Question',
                data: sortedSequences.map(seq => seq.time_spent),
                borderColor: 'rgb(16, 185, 129)', // Emerald-500
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0, // Makes the line curved
                pointRadius: 4,
                pointBackgroundColor: 'rgb(16, 185, 129)',
                pointBorderColor: 'white',
                pointBorderWidth: 2,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: 'rgb(16, 185, 129)',
                pointHoverBorderColor: 'white',
                pointHoverBorderWidth: 2,
            },
        ],
    };

    const options: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
                labels: {
                    font: {
                        size: 14,
                    },
                    usePointStyle: true,
                },
            },
            title: {
                display: true,
                text: 'Response Time Analysis',
                font: {
                    size: 16,
                    weight: 'bold',
                },
                padding: {
                    top: 10,
                    bottom: 30,
                },
                color: '#ffff',
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleFont: {
                    size: 14,
                },
                bodyFont: {
                    size: 13,
                },
                callbacks: {
                    title: function (context) {
                        const index = context[0].dataIndex;
                        const sequence = sortedSequences[index];
                        return `${context[0].label} - ${sequence.question_id}`;
                    },
                    label: function (context) {
                        const index = context.dataIndex;
                        const sequence = sortedSequences[index];
                        return [
                            `Domain: ${sequence.domain}`,
                            `Answer: ${sequence.answer}`,
                            `Time Spent: ${sequence.time_spent.toFixed(1)}s`
                        ];
                    },
                },
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    maxRotation: 45,
                    minRotation: 45,
                },
                title: {
                    display: true,
                    text: 'Question Number',
                    font: {
                        size: 14,
                        weight: 'bold',
                    },
                },
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.1)',
                },
                title: {
                    display: true,
                    text: 'Time Taken (seconds)',
                    font: {
                        size: 14,
                        weight: 'bold',
                    },
                },
            },
        },
        interaction: {
            mode: 'nearest',
            axis: 'x',
            intersect: false,
        },
    };

    return (
        <div className="w-full h-[400px] p-4 bg-white/80 dark:bg-gray-800/50 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
            <Line data={chartData} options={options} />
        </div>
    );
};

export default QuestionGraph;
