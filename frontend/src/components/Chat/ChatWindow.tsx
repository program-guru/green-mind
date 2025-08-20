// components/Chat/ChatWindow.tsx
"use client";
import { useState } from "react";
import { Message } from "@/lib/types";
import ChatInput from "@/components/Chat/ChatInput";

export default function ChatWindow({ initialMessages }: { initialMessages: Message[] }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  const handleSend = (content: string) => {
    const newMessage: Message = {
      id: messages.length + 1,
      role: "user",
      content,
    };
    setMessages([...messages, newMessage]);

    // fake assistant reply
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          role: "assistant",
          content: "This is a dummy assistant reply.",
        },
      ]);
    }, 500);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-2 rounded-lg max-w-lg break-words whitespace-pre-wrap ${
              msg.role === "user"
                ? "bg-teal-600 text-white ml-auto"
                : "bg-white text-black mr-auto"
            }`}
          >
            {msg.content}
          </div>
        ))}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} />
    </div>
  );
}
