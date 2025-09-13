"use client";
import { useState, useEffect, useRef } from "react";
import { Message } from "@/lib/types";
import ChatInput from "@/components/Chat/ChatInput";
import { getSessionMessages, sendMessage } from "@/services/chat";

export default function ChatWindow({
    sessionId,
    initialMessages = [],
}: {
    sessionId: number;
    initialMessages?: Message[];
}) {
    const [messages, setMessages] = useState<Message[]>(initialMessages);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isReplying, setIsReplying] = useState<boolean>(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Smooth scroll to bottom when messages change
    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ 
                behavior: "smooth",
                block: "end"
            });
        }, 100);
    };

    // Scroll to bottom when messages change or when replying state changes
    useEffect(() => {
        scrollToBottom();
    }, [messages, isReplying]);

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                setLoading(true);
                const fetchedMessages = await getSessionMessages(sessionId);
                setMessages(fetchedMessages);
                setError(null);
            } catch (err) {
                console.error("Error fetching messages:", err);
                setError(
                    typeof err === "string"
                        ? err
                        : "Failed to load messages"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchMessages();
    }, [sessionId]);

    const handleSend = async (content: string) => {
        try {
            // Add user message to UI immediately
            const tempMessage: Message = {
                id: Date.now(), // Temporary ID
                role: "user",
                content,
            };
            setMessages((prev) => [...prev, tempMessage]);
            setIsReplying(true); // Show assistant typing indicator
      
            // Send message to API
            const response = await sendMessage(sessionId, content);

            // Re-fetch messages to get the assistant response
            const updatedMessages = await getSessionMessages(sessionId);
            setMessages(updatedMessages);
            setIsReplying(false); // Hide assistant typing indicator
        } catch (err) {
            console.error("Error sending message:", err);
            setError(
                typeof err === "string" ? err : "Failed to send message"
            );
            setIsReplying(false); // Hide assistant typing indicator on error
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto">
                <div className="min-h-full flex flex-col justify-end p-4 space-y-3">
                    {loading ? (
                        <div className="flex justify-center items-center h-full">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-teal-500"></div>
                        </div>
                    ) : error ? (
                        <div className="text-red-500 text-center">{error}</div>
                    ) : messages.length === 0 ? (
                        <div className="text-gray-500 text-center">
                            No messages yet
                        </div>
                    ) : (
                        <>
                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`p-2 rounded-lg max-w-lg break-words whitespace-pre-wrap ${
                                        msg.role === "user"
                                            ? "bg-teal-600 text-white ml-auto"
                                            : "bg-white text-black mr-auto"
                                    }`}
                                >
                                    {msg.content}
                                </div>
                            ))}

                            {/* Assistant Typing Indicator */}
                            {isReplying && (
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

                            {/* Invisible div for scrolling reference */}
                            <div ref={messagesEndRef} />
                        </>
                    )}
                </div>
            </div>

            {/* Input */}
            <ChatInput onSend={handleSend} disabled={loading || isReplying} />
        </div>
    );
}