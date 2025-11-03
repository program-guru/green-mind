"use client";
import { toast } from "../Layout/Toast";
import {
    ArrowRight,
    Brain,
    Shield,
    Clock,
    Heart,
    BarChart,
    Lock,
    CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";


const AssessmentLanding = () => {
    const features = [
        {
            icon: Brain,
            title: "Comprehensive Analysis",
            description: "Get insights into your stress, anxiety, depression levels, and overall well-being in one assessment",
            color: "from-purple-500 to-blue-500"
        },
        {
            icon: Shield,
            title: "Privacy First",
            description: "Your responses are confidential and protected with enterprise-grade security",
            color: "from-blue-500 to-cyan-500"
        },
        {
            icon: Clock,
            title: "Quick & Efficient",
            description: "Complete the full assessment in 10-15 minutes with real-time progress tracking",
            color: "from-emerald-500 to-green-500"
        }
    ];

    return (
        <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-950 transition-colors duration-300">
            <div className="container mx-auto px-4 py-16 md:py-24">
                {/* Hero Section */}
                <div className="max-w-5xl mx-auto text-center mb-16">

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-4xl md:text-6xl font-bold leading-tight bg-gradient-to-r from-green-700 to-emerald-500 dark:from-green-400 dark:to-emerald-300 bg-clip-text text-transparent mb-6"
                    >
                        Your Mental Wellness Journey
                        <br />
                        Starts Here
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto"
                    >
                        Take our adaptive assessment to understand your mental well-being.
                        Using research-backed tools, we provide personalized insights for anxiety,
                        stress, and depression screening.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="flex items-center justify-center gap-4"
                    >
                        <Link href="/assessment/start">
                            <Button
                                size="lg"
                                className="bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white dark:text-gray-900 shadow-lg hover:shadow-xl transition-all duration-300 px-8 py-6 text-lg h-auto"
                            >
                                Begin Assessment
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </Link>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.6 }}
                        className="flex items-center justify-center gap-8 mt-12"
                    >
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                            <span className="text-sm text-gray-600 dark:text-gray-300">Free Assessment</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Lock className="h-5 w-5 text-green-500" />
                            <span className="text-sm text-gray-600 dark:text-gray-300">100% Private</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="h-5 w-5 text-green-500" />
                            <span className="text-sm text-gray-600 dark:text-gray-300">5-10 Minutes</span>
                        </div>
                    </motion.div>
                </div>

                {/* Assessment Overview */}
                <div className="max-w-6xl mx-auto mb-24">
                    <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl p-8 shadow-xl backdrop-blur-sm">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                                    Comprehensive Mental Health Assessment
                                </h2>
                                <p className="text-gray-600 dark:text-gray-300 mb-6">
                                    Our adaptive assessment provides a complete picture of your mental well-being by evaluating multiple aspects of your emotional health.
                                </p>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <div className="bg-green-100 dark:bg-green-900/50 rounded-lg p-2 mt-1">
                                            <Brain className="h-5 w-5 text-green-600 dark:text-green-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-medium text-gray-900 dark:text-gray-100">Mental State Evaluation</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">Measures stress, anxiety, and depression levels</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="bg-blue-100 dark:bg-blue-900/50 rounded-lg p-2 mt-1">
                                            <Heart className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-medium text-gray-900 dark:text-gray-100">Well-being Analysis</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">Assesses your overall emotional well-being</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="bg-purple-100 dark:bg-purple-900/50 rounded-lg p-2 mt-1">
                                            <BarChart className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-medium text-gray-900 dark:text-gray-100">Personalized Insights</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">Receive tailored recommendations based on your results</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 dark:from-green-500/20 dark:to-emerald-500/20 rounded-2xl transform rotate-3"></div>
                                <div className="relative bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                                    <div className="flex items-center justify-between mb-6">
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">Assessment Details</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">What to expect</p>
                                        </div>
                                        <Clock className="h-6 w-6 text-green-500" />
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600 dark:text-gray-300">Duration</span>
                                            <span className="font-medium text-gray-900 dark:text-gray-100">10-15 minutes</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600 dark:text-gray-300">Questions</span>
                                            <span className="font-medium text-gray-900 dark:text-gray-100">63 adaptive questions</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600 dark:text-gray-300">Results</span>
                                            <span className="font-medium text-gray-900 dark:text-gray-100">Immediate</span>
                                        </div>
                                        <Button
                                            className="w-full bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600"
                                        >
                                            <Link href="/assessment/start" className="flex items-center justify-center gap-2">
                                                Start Assessment
                                                <ArrowRight className="h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Features Grid */}
                <div className="max-w-6xl mx-auto mb-24">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 text-center mb-12">
                        Why Choose Our Assessment
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 * (index + 3) }}
                                className="group bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
                            >
                                <div className={`bg-gradient-to-br ${feature.color} p-3 w-12 h-12 rounded-xl flex items-center justify-center mb-4 transform group-hover:scale-110 transition-transform duration-300`}>
                                    <feature.icon className="h-6 w-6 text-white" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                                    {feature.title}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-300">
                                    {feature.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Information Section */}
                <div className="max-w-4xl mx-auto mb-16">
                    <div className="relative p-8 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-gray-800/50 dark:to-emerald-900/30 rounded-2xl shadow-lg backdrop-blur-sm overflow-hidden">
                        <div className="absolute inset-0 bg-grid-gray-900/[0.02] dark:bg-grid-white/[0.02]" />
                        <div className="relative">
                            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                                What to Expect
                            </h2>
                            <div className="space-y-6 text-gray-600 dark:text-gray-300">
                                <p className="text-lg">
                                    Our assessment uses evidence-based questions from standardized mental health screening tools, trusted by healthcare professionals worldwide:
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4">
                                        <h3 className="font-semibold mb-2 text-gray-900 dark:text-gray-100">Depression Screening</h3>
                                        <p className="text-sm">PHQ-9 questionnaire for depression severity assessment</p>
                                    </div>
                                    <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4">
                                        <h3 className="font-semibold mb-2 text-gray-900 dark:text-gray-100">Anxiety Assessment</h3>
                                        <p className="text-sm">GAD-7 scale for measuring anxiety symptoms</p>
                                    </div>
                                    <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4">
                                        <h3 className="font-semibold mb-2 text-gray-900 dark:text-gray-100">Stress Evaluation</h3>
                                        <p className="text-sm">DASS assessment for stress levels</p>
                                    </div>
                                </div>
                                <div className="bg-green-100/50 dark:bg-green-900/30 rounded-xl p-4 mt-6">
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        <strong>Important Note:</strong> This assessment is not a diagnostic tool. For medical advice, please consult with a qualified healthcare professional. Your responses are confidential and protected.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssessmentLanding;
