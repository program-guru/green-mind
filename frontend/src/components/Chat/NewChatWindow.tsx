// components/Chat/NewChatWindow.tsx
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import ChatInput from "@/components/Chat/ChatInput";
import { createSession, sendMessage } from "@/services/chat";

export default function NewChatWindow() {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>("");
    const router = useRouter();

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
        "Remember: it's okay to not be okay."
    ];

    // Select a random prompt on component mount
    useEffect(() => {
        const randomIndex = Math.floor(Math.random() * welcomePrompts.length);
        setPrompt(welcomePrompts[randomIndex]);
    }, []);

    const handleSend = async (content: string) => {
        setIsLoading(true);
        setError(null);

        try {
            // Step 1: Create a new session
            const sessionTitle =
                content.substring(0, 30) +
                (content.length > 30 ? "..." : "");
            const newSession = await createSession(sessionTitle);

            // Step 2: Send the message to the new session
            await sendMessage(newSession.id, content);

            // Step 3: Redirect to the new session page
            router.push(`/chat/${newSession.id}`);
        } catch (err) {
            console.error("Error creating chat session:", err);
            setError(
                typeof err === "string"
                    ? err
                    : "Failed to create chat session"
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Welcome Section */}
            <div className="flex-grow flex flex-col items-center justify-center px-4 mb-8">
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
                    <h1 className="text-2xl font-bold text-green-700 mb-3">Welcome to Green Mind</h1>
                    <p className="text-xl text-green-600 font-medium mb-6">{prompt}</p>
                    <p className="text-gray-600 mb-4">
                        Start a conversation by typing your message below. We're here to support your mental wellbeing journey.
                    </p>
                    
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4">
                            {error}
                        </div>
                    )}
                    
                    {isLoading && (
                        <div className="flex justify-center items-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
                        </div>
                    )}
                </div>
            </div>
            
            {/* Input */}
            <ChatInput onSend={handleSend} disabled={isLoading} />
        </div>
    );
}