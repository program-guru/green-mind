"use client"

import React, { useState } from 'react';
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
import { AssessmentDomain, ThetaHistory } from '@/lib/types';
import ThetaGraph from './ThetaGraph';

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

interface SEGraphProps {
    perDisorder: Record<string, AssessmentDomain>;
}

const SEGraph: React.FC<SEGraphProps> = ({ perDisorder }) => {
    const [selectedDomain, setSelectedDomain] = useState<string>(Object.keys(perDisorder)[0]);

    // Get all available domains
    const domains = Object.keys(perDisorder);

    // Get theta history for selected domain
    const selectedDomainData = perDisorder[selectedDomain];
    const thetaHistory = selectedDomainData?.theta_history || [];

    // Sort theta history by timestamp
    const sortedThetaHistory = [...thetaHistory].sort((a, b) => {
        return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    });

    // Format the data for the chart
    const chartData = {
        labels: sortedThetaHistory.map((_, index) => `Q${index + 1}`),
        datasets: [
            {
                label: `${selectedDomain} Standard Error`,
                data: sortedThetaHistory.map(item => item.se),
                borderColor: 'rgb(234, 88, 12)', // Orange-600
                backgroundColor: 'rgba(234, 88, 12, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: 'rgb(59, 130, 246)',
                pointBorderColor: 'white',
                pointBorderWidth: 2,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: 'rgb(59, 130, 246)',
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
                text: 'Standard Error Progression',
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
                        const thetaInfo = sortedThetaHistory[index];
                        return `${context[0].label} - ${thetaInfo.question_id}`;
                    },
                    label: function (context) {
                        const index = context.dataIndex;
                        const thetaInfo = sortedThetaHistory[index];
                        return [
                            `Domain: ${selectedDomain}`,
                            `Standard Error: ${thetaInfo.se.toFixed(3)}`,
                            `Theta: ${thetaInfo.theta.toFixed(3)}`,
                            `Time: ${new Date(thetaInfo.timestamp).toLocaleTimeString()}`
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
                grid: {
                    color: 'rgba(0, 0, 0, 0.1)',
                },
                title: {
                    display: true,
                    text: 'Standard Error',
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
        <div className="space-y-4">
            <div className="w-full h-[400px] p-4 bg-white/80 dark:bg-gray-800/50 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                <div className="flex gap-2 flex-wrap">
                    {domains.map((domain) => (
                        <button
                            key={domain}
                            onClick={() => setSelectedDomain(domain)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 capitalize ${selectedDomain === domain
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                                }`}
                        >
                            {domain}
                        </button>
                    ))}
                </div>
                <Line data={chartData} options={options} />
            </div>
        </div>
    );
};

export default SEGraph;
