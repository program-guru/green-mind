// /chat/[id]/page.tsx
import ChatWindow from "@/components/Chat/ChatWindow";

export default function ChatPage({ params }: { params: { id: number } }) {
  const { id } = params;
  if (!id) return;

  return <ChatWindow sessionId={id} />;
}
