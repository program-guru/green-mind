import {mockTopEmotions, mockWordCloudCombined, mockWordCloudDataAnger, mockWordCloudDataAnnoyance, mockWordCloudDataNervousness, mockWordCloudDataRemorse, mockWordCloudDataSadness } from "@/lib/mockData";
import { WordCloudData } from "@/lib/types";
import WordCloud from "react-d3-cloud";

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

export const getEmotionsData = async (
    content: string
): Promise<Record<string, number>> => {
    if (USE_MOCK_CHAT_SERVICE) {
        return Promise.resolve(mockTopEmotions);
    }
    try {
        const res = await fetch(
            `${API_BASE_URL}/chat-service/insights/emotions`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({content})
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
    topN?: number,
    duration?: string,
): Promise<Record<string, number>> => {
    if (USE_MOCK_CHAT_SERVICE) {
        return Promise.resolve(mockTopEmotions);
    }
    try {
        let link = `${API_BASE_URL}/chat-service/insights/top-emotions`;
        if (topN) {
            link = `${API_BASE_URL}/chat-service/insights/top-emotions?limit=${topN}`;
        }
        if (duration) {
            link += `&start_date=${duration}`;
        }
        console.log("Fetching top emotions from:", link);
        const res = await fetch(
            link,
            {
                method: "GET",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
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
    duration?: string,
): Promise<WordCloudData[]> => {
    if (USE_MOCK_CHAT_SERVICE) {
        if (!emotion) {
            return Promise.resolve(mockWordCloudCombined);
        }
        switch (emotion) {
            case 'anger':
                return Promise.resolve(mockWordCloudDataAnger);
            case 'annoyance':
                return Promise.resolve(mockWordCloudDataAnnoyance);
            case 'nervousness':
                return Promise.resolve(mockWordCloudDataNervousness);
            case 'remorse':
                return Promise.resolve(mockWordCloudDataRemorse);
            case 'sadness':
                return Promise.resolve(mockWordCloudDataSadness);
            default:
                return Promise.resolve([]);
        }
    }
    try {
        let link = `${API_BASE_URL}/chat-service/insights/wordcloud`;
        if(emotion && duration){
            link = `${API_BASE_URL}/chat-service/insights/wordcloud?emotions=${emotion}&start_date=${duration}`;
        }
        else if (duration) {
            link += `?start_date=${duration}`;
        }
        console.log("Fetching cloud words from:", link);
        const res = await fetch(
            link,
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