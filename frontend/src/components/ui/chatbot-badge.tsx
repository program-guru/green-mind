import { RiRobot3Fill } from "react-icons/ri";
import Link from "next/link";

const ChatbotBadge = () => {
  return (
    <Link
      href="/chat"
      className="w-fit py-1 px-4 rounded-full bg-green-200 dark:bg-white/10 flex items-center justify-center font-bold text-[#0B3D3D] dark:text-[#E4F9F5] shadow-md hover:-translate-y-0.5 transition cursor-pointer gap-2"
    >
      <RiRobot3Fill className="text-lg" />
      <span className="text-sm">Chatbot</span>
    </Link>
  );
};

export default ChatbotBadge;
