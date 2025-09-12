// components/Chat/ChatWindow.tsx
"use client";
import { useState, useEffect } from "react";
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
      
			// Send message to API
			const response = await sendMessage(sessionId, content);

			// Replace the temp message with the real one from the API if needed
			// and wait for the assistant response which should come in the next fetch

			// Re-fetch messages to get the assistant response
			const updatedMessages = await getSessionMessages(sessionId);
			setMessages(updatedMessages);
		} catch (err) {
			console.error("Error sending message:", err);
			setError(
				typeof err === "string" ? err : "Failed to send message"
			);
		}
	};

	return (
		<div className="flex flex-col h-full">
			{/* Messages */}
			<div className="flex-1 overflow-y-auto p-4 space-y-3">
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
					messages.map((msg) => (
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
					))
				)}
			</div>

			{/* Input */}
			<ChatInput onSend={handleSend} disabled={loading} />
		</div>
	);
}
