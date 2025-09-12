// /chat/[id]/page.tsx
import { dummyChats } from "@/lib/dummyChats";
import ChatWindow from "@/components/Chat/ChatWindow";

export default function ChatPage({ params }: { params: { id: string } }) {
  const { id } = params;
  if (!id) return;
  if (id === "new") {
    return <ChatWindow initialMessages={[]} />;
  }

  const chat = dummyChats[id];

  if (!chat) {
    return (
      <div className="flex h-full items-center justify-center">
        No chat found
      </div>
    );
  }

  return <ChatWindow initialMessages={chat} />;
}
