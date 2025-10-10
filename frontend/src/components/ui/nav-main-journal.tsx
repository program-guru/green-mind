"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Plus } from "lucide-react";
import { getSessions, deleteSession, renameSession } from "@/services/chat";
import { ChatSession } from "@/lib/types";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	SidebarGroup,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { toast } from "@/components/Layout/Toast";
import { usePathname } from "next/navigation";

export function NavMain() {
	const { isMobile } = useSidebar();
	const [sessions, setSessions] = useState<ChatSession[]>([]);
	const [editingId, setEditingId] = useState<number | null>(null);
	const [newTitle, setNewTitle] = useState("");
	const [isLoading, setIsLoading] = useState(false); // Add loading state
	const pathname = usePathname();


	const handleRename = async (id: number, title: string) => {
		if (!title.trim()) {
			alert("Title cannot be empty.");
			return;
		}
		setSessions((prev) =>
			prev.map((s) => (s.id === id ? { ...s, title } : s))
		);
		setEditingId(null);
		renameSession(id, title);
	};

	const handleDelete = async (id: number) => {
		try {
			await deleteSession(id);
			setSessions((prev) => prev.filter((s) => s.id !== id));
			toast.success("Chat session deleted successfully");
		} catch (error) {
			toast.error("Failed to delete chat session. Please try again.");
		}
	};

	const handleNewChat = async () => {
		redirect("/chat");
	};

	if (isLoading) return <div className="p-4 text-center">Loading...</div>;

	return (
		<SidebarGroup>
			<SidebarMenu>
				<SidebarMenuItem className="my-3">
					<Button
						onClick={handleNewChat}
						className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 transition"
					>
						Today's Journal
					</Button>
				</SidebarMenuItem>


			</SidebarMenu>
		</SidebarGroup>
	);
}
