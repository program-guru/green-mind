import { mockJournalEmotions, mockTopEmotions, mockWordCloudDataAnger, mockWordCloudDataAnnoyance, mockWordCloudDataNervousness, mockWordCloudDataRemorse, mockWordCloudDataSadness } from "@/lib/mockData";
import { WordCloudData } from "@/lib/types";
import { mock } from "node:test";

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

export const getEmotionsData = async (
    content: string
): Promise<Record<string, number>> => {
        if (process.env.NODE_ENV === "development") {
        // Use mock data in development
        return Promise.resolve(mockJournalEmotions);
    }
    try {
        const res = await fetch(
            `${API_BASE_URL}/chat-service/emotion`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(content)
            }
        );
        return await handleResponse<Record<string, number>>(res);
    } catch (err: any) {
        return Promise.reject(
            err?.toString() || "Could not fetch session summary"
        );
    }
};

export const getTopEmotions = async (
    duration: string,
    topN: number
): Promise<Record<string, number>> => {
    if (process.env.NODE_ENV === "development") {
        // Use mock data in development
        return Promise.resolve(mockTopEmotions);
    }
    try {
        const res = await fetch(
            `${API_BASE_URL}/chat-service/emotion/top/${topN}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ duration })
            }
        );
        return await handleResponse<Record<string, number>>(res);
    } catch (err: any) {
        return Promise.reject(
            err?.toString() || "Could not fetch top emotions"
        );
    }
}

export const getCloudWordsByEmotion = async (
    emotion: string,
): Promise<WordCloudData[]> => {
    if (process.env.NODE_ENV === "development") {
      switch (emotion) {
        case "anger":
          return Promise.resolve(mockWordCloudDataAnger);
        case "sadness":
          return Promise.resolve(mockWordCloudDataSadness);
        case "nervousness":
          return Promise.resolve(mockWordCloudDataNervousness);
        case "remorse":
          return Promise.resolve(mockWordCloudDataRemorse);
        case "annoyance":
          return Promise.resolve(mockWordCloudDataAnnoyance);
        default:
          return Promise.resolve([]);
      }
    }
    try {
        const res = await fetch(
            `${API_BASE_URL}/chat-service/emotion/wordcloud/${emotion}`,
            {
                method: "GET",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
            }
        );
        return await handleResponse<WordCloudData[]>(res);
    } catch (err: any) {
        return Promise.reject(
            err?.toString() || "Could not fetch cloud words"
        );
    }
}