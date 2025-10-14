import {
	ChatSession,
	Message,
	SessionSummary,
} from "@/lib/types";

import { mockSessionData, mockSessions } from "@/lib/mockData";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const USE_MOCK_CHAT_SERVICE = process.env.NEXT_PUBLIC_CHATSERVICE === "false";

const handleResponse = async <T>(res: Response): Promise<T> => {
	let data: any;
	try {
		data = await res.json();
	} catch {
		return Promise.reject("Invalid server response");
	}

	if (!res.ok) {
		return Promise.reject(data?.message || "Something went wrong");
	}
	return data.data;
};

export const getSessions = async (): Promise<Array<ChatSession>> => {
	if (USE_MOCK_CHAT_SERVICE) {
		return Promise.resolve(mockSessions);
	}
	try {
		const res = await fetch(`${API_BASE_URL}/chat-service/sessions`, {
			method: "GET",
			headers: { "Content-Type": "application/json" },
			credentials: "include",
		});
		return await handleResponse<Array<ChatSession>>(res);
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not fetch sessions");
	}
};

export const getSessionMessages = async (
	id: number
): Promise<Array<Message>> => {
	if (USE_MOCK_CHAT_SERVICE) {
		// Use mock data in development
		return Promise.resolve(mockSessionData.messages);
	}
	try {
		const res = await fetch(
			`${API_BASE_URL}/chat-service/messages/${id}`,
			{
				method: "GET",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
			}
		);
		return await handleResponse<Array<Message>>(res);
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not fetch sessions");
	}
};

export const createSession = async (title: string): Promise<ChatSession> => {
	try {
		const res = await fetch(`${API_BASE_URL}/chat-service/sessions`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "include",
			body: JSON.stringify({ title }),
		});
		return await handleResponse<ChatSession>(res);
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not create session");
	}
};

export const deleteSession = async (id: number): Promise<void> => {
	try {
		const res = await fetch(
			`${API_BASE_URL}/chat-service/sessions/${id}`,
			{
				method: "DELETE",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
			}
		);
		return "Deleted successfully" as unknown as void;
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not delete session");
	}
};

export const sendMessage = async (
	sessionId: number,
	content: string
): Promise<Message> => {
	try {
		const res = await fetch(
			`${API_BASE_URL}/chat-service/messages/${sessionId}`,
			{
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({ content }),
			}
		);
		return await handleResponse<Message>(res);
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not send message");
	}
};

export const renameSession = async (
	id: number,
	title: string
): Promise<ChatSession> => {
	try {
		const res = await fetch(
			`${API_BASE_URL}/chat-service/sessions/${id}`,
			{
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({ title }),
			}
		);
		return await handleResponse<ChatSession>(res);
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not rename session");
	}
};

export const getSessionSummary = async (
	id: number
): Promise<SessionSummary> => {
		if (USE_MOCK_CHAT_SERVICE) {
		// Use mock data in development
		return Promise.resolve(mockSessionData);
	}
	try {
		const res = await fetch(
			`${API_BASE_URL}/chat-service/sessions/${id}/summary`,
			{
				method: "GET",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
			}
		);
		return await handleResponse<SessionSummary>(res);
	} catch (err: any) {
		return Promise.reject(
			err?.toString() || "Could not fetch session summary"
		);
	}
};