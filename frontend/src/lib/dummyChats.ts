import { Message } from "./types";

export const dummyChats: Record<string, Message[]> = {
  "1": [
    { id: 1, role: "assistant", content: "Hello! How can I help you today?" },
    { id: 2, role: "user", content: "Tell me about sustainable living." },
  ],
  "2": [
    { id: 1, role: "assistant", content: "Hi, how are you feeling today?" },
  ],
};
