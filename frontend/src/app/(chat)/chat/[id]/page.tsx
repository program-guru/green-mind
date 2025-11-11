// /chat/[id]/page.tsx
"use client";
import ChatWindow from "@/components/Chat/ChatWindow";
import { useEffect } from "react";
import { useParams } from "next/navigation";

export default function ChatPage() {
	const { id } = useParams();
	if (!id) return;

	useEffect(() => {
		const sendSummary = () => {
			console.log("Sending session summary...");
			// Use fetch with keepalive instead of sendBeacon to include credentials
			fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/chat-service/session/${id}/summary`,
				{
					method: "POST",
					credentials: "include",
					headers: {
						"Content-Type": "application/json",
					},
					keepalive: true, // Ensures the request continues even if the page is unloading
				}
			).catch((err) => {
				console.error("Failed to send summary:", err);
			});
		};

		// Only detect browser unload (tab close, refresh, navigate away from domain)
		const handleBeforeUnload = () => {
			sendSummary();
		};

		window.addEventListener("beforeunload", handleBeforeUnload);

		return () => {
			window.removeEventListener("beforeunload", handleBeforeUnload);
		};
	}, [id]);

	return <ChatWindow sessionId={Number(id)} />;
}
