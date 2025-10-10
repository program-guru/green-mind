// src/lib/types.ts

export interface User {
	id: string;
	name: string;
	email: string;
	mobileNumber: string;
	dob: string;
	emergencyContact: string;
}

export interface LoginPayload {
	email: string;
	password: string;
}

export interface RegisterPayload {
	name: string;
	email: string;
	password: string;
	mobileNumber: string;
	dob: string;
	emergencyContact: string;
}

export interface UpdateUserPayload {
	name: string;
	email: string;
	mobileNumber: string;
	dob: string;
	emergencyContact: string;
}

export interface AuthContextType {
	user: User | null;
	loading: boolean;
	login: (payload: LoginPayload) => Promise<void>;
	register: (payload: RegisterPayload) => Promise<void>;
	logout: () => Promise<void>;
	refreshUser: () => Promise<void>;
}

export type ChatSession = {
	id: number;
	title: string;
};

export type Message = {
	id: number;
	role: "assistant" | "user";
	content: string;
};

export interface MessageEmotion {
	messageId: number;
	scores: Record<string, number>;
}

export interface SessionSummary {
	sessionId: number;
	summary: string;
	messages: Message[];
	emotions: MessageEmotion[];
}

export interface Journal {
	id: number;
	title: string;
	content: string;
	createdAt: string;
}