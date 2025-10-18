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
			console.log("Sending session summary beacon...");
			navigator.sendBeacon(
				`${process.env.NEXT_PUBLIC_API_URL}/chat-service/session/${id}/summary`
			);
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
