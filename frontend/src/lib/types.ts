// src/lib/types.ts

export interface User {
	id: string;
	name: string;
	email: string;
	mobileNumber: string;
	dob: string;
	emergencyContact: string;
	maxJournalStreak: number;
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

export type SessionById = {
	id: number;
	user_id: number;
	title: string;
	messages: Message[];
	summary: string;
	emotions: MessageEmotion[];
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

export interface Journal {
	id: number;
	title: string;
	content: string;
	createdAt: string;
}

export interface AssessmentQuestion {
	item_id: string;
	domain: string;
	text: string;
}

export interface StartResponse {
	session_id: string;
	question: AssessmentQuestion;
}

export interface CompletedAssessment {
	session_id: string;
	total_questions: number;
	avg_time_per_question: number;
	domains: Record<
		string,
		{ theta: number; se: number; risk_level?: string }
	>; //e.g., {"stress": {"theta": 0.5, "se": 0.2, "risk_level": "normal"}}
}

export interface SubmitAnswerResponse {
	item_id?: string;
	domain?: string;
	next_question?: string;
	completed: boolean;
	final_result?: CompletedAssessment;
	questionsCompleted: number;
}

export interface ThetaHistory {
	timestamp: string | null;
	theta: number;
	se: number;
	question_id: string;
}

export interface QuestionSequence {
	timestamp: string;
	question_id: string;
	domain: string;
	answer: number;
	time_spent: number;
}

export interface AssessmentDomain {
	theta: number;
	se: number;
	risk_level: string;
	answers: Record<string, number>;
	asked_questions: string[];
	times: Record<string, number>;
	theta_history: Record<string, number>[];
}

export interface AssessmentSession {
	started_at: string;
	completed_at: string | null;
	id: string;
	disorders: string[];
	avg_time_per_question: number | null;
	per_disorder: Record<string, AssessmentDomain>;
	total_questions: number;
	question_sequence: QuestionSequence[];
}

export interface WordCloudData {
	text: string;
	value: number;
}

export interface SendEmailRequest {
	recipient: string;
	msgBody: string;
	subject: string;
	isHtml: boolean;
}

export interface RegisterEmailProps {
	userName: string;
	userEmail: string;
}

export interface SOSEmailProps {
	emergencyContactName: string;
	userName: string;
	domains: Record<string, string>; // { "Anxiety": "Severe", "Depression": "Moderate" }
}