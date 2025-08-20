// components/Chat/ChatInput.tsx
"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ChatInput({ onSend }: { onSend: (message: string) => void }) {
  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text.trim()) return;
    onSend(text);
    setText("");
  };

  return (
    <div className="bg-transparent p-4 flex items-center gap-2 sticky bottom-0">
      <Input
        placeholder="Type your message..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSend()}
        className="flex-1 border-teal-900 "
      />
      <Button onClick={handleSend} className="bg-teal-600 hover:bg-teal-700 cursor-pointer text-white">
        Send
      </Button>
    </div>
  );
}
