"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import ChatInput from "@/components/Chat/ChatInput";
import { createSession, sendMessage } from "@/services/chat";
import { useRouter } from "next/navigation";

export default function NewChatWindow() {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>("");
    const [userMessage, setUserMessage] = useState<string | null>(null);
    const router = useRouter();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Array of welcoming prompts
    const welcomePrompts = [
        "How are you feeling today?",
        "What's on your mind?",
        "Need someone to talk to?",
        "How was your day?",
        "Looking for some peace of mind?",
        "Ready to share what's bothering you?",
        "Take a deep breath. What would you like to discuss?",
        "Every conversation is a step toward feeling better.",
        "What would make today better for you?",
        "Remember: it's okay to not be okay.",
    ];

    // Select a random prompt on component mount
    useEffect(() => {
        const randomIndex = Math.floor(Math.random() * welcomePrompts.length);
        setPrompt(welcomePrompts[randomIndex]);
    }, []);

    // Smooth scroll to bottom when messages change
    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ 
                behavior: "smooth",
                block: "end"
            });
        }, 100);
    };

    // Scroll to bottom when user message is added or loading state changes
    useEffect(() => {
        if (userMessage) {
            scrollToBottom();
        }
    }, [userMessage, isLoading]);

    const handleSend = async (content: string) => {
        setIsLoading(true);
        setError(null);
        setUserMessage(content); // Show user message immediately

        try {
            // Step 1: Create a new session
            const sessionTitle =
                content.substring(0, 30) +
                (content.length > 30 ? "..." : "");
            const newSession = await createSession(sessionTitle);
            // Step 2: Send the message to the new session
            await sendMessage(newSession.id, content);

            // Step 3: Redirect to the new session page
            router.refresh();
            router.push(`/chat/${newSession.id}`);
        } catch (err) {
            console.error("Error creating chat session:", err);
            setError(
                typeof err === "string"
                    ? err
                    : "Failed to create chat session"
            );
            setUserMessage(null); // Clear user message on error
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Welcome Section or Chat Messages */}
            <div className="flex-grow flex flex-col px-4 mb-8 overflow-hidden">
                {!userMessage ? (
                    // Welcome Section - Show when no message sent yet
                    <div className="flex-grow flex flex-col items-center justify-center">
                        <div className="text-center max-w-md">
                            <div className="mb-6 mx-auto w-24 h-24 relative">
                                <Image
                                    src="/images/logo.png"
                                    alt="Green Mind Logo"
                                    fill
                                    className="object-contain"
                                    priority
                                />
                            </div>
                            <h1 className="text-2xl font-bold text-green-700 mb-3">
                                Welcome to Green Mind
                            </h1>
                            <p className="text-xl text-green-600 font-medium mb-6">
                                {prompt}
                            </p>
                            <p className="text-gray-600 mb-4">
                                Start a conversation by typing your
                                message below. We're here to support
                                your mental wellbeing journey.
                            </p>

                            {error && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4">
                                    {error}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    // Chat Messages - Show when message sent, start from bottom
                    <div className="flex-1 overflow-y-auto">
                        <div className="min-h-full flex flex-col justify-end p-4 space-y-3">
                            {/* User Message */}
                            <div className="p-2 rounded-lg max-w-lg break-words whitespace-pre-wrap bg-teal-600 text-white ml-auto">
                                {userMessage}
                            </div>

                            {/* Assistant Loading */}
                            {isLoading && (
                                <div className="p-2 rounded-lg max-w-lg bg-white text-black mr-auto flex items-center space-x-2">
                                    <div className="flex space-x-1">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                        <div
                                            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                                            style={{
                                                animationDelay: "0.1s",
                                            }}
                                        ></div>
                                        <div
                                            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                                            style={{
                                                animationDelay: "0.2s",
                                            }}
                                        ></div>
                                    </div>
                                    <span className="text-gray-500 text-sm">
                                        Assistant is typing...
                                    </span>
                                </div>
                            )}

                            {/* Error Message */}
                            {error && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
                                    {error}
                                </div>
                            )}

                            {/* Invisible div for scrolling reference */}
                            <div ref={messagesEndRef} />
                        </div>
                    </div>
                )}
            </div>

            {/* Input */}
            <ChatInput onSend={handleSend} disabled={isLoading} />
        </div>
    );
}