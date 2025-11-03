import { mockJournalEmotions } from "@/lib/mockData";
import { StartResponse, SubmitAnswerResponse } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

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

export const startAssessment = async (): Promise<StartResponse> => {
    try {
        const res = await fetch(`${API_BASE_URL}/assessment-service/start`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include"
        });
        return await handleResponse<StartResponse>(res);
    } catch (err: any) {
        return Promise.reject(
            err?.toString() || "Could not start assessment"
        );
    }
};

export const submitAnswer = async (
    questionId: string,
    answer: string
): Promise<SubmitAnswerResponse> => {
    try {
        const res = await fetch(`${API_BASE_URL}/assessment-service/answer`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ question_id: questionId, answer })
        });
        return await handleResponse<SubmitAnswerResponse>(res);
    } catch (err: any) {
        return Promise.reject(
            err?.toString() || "Could not submit answer"
        );
    }
}

export const forceCompleteAssessment = async (): Promise<SubmitAnswerResponse> => {
    try {
        const res = await fetch(`${API_BASE_URL}/assessment-service/complete`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include"
        });
        return await handleResponse<SubmitAnswerResponse>(res);
    } catch (err: any) {
        return Promise.reject(
            err?.toString() || "Could not force complete assessment"
        );
    }
};