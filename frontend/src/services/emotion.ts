import { mockJournalEmotions } from "@/lib/mockData";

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