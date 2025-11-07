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
import { toast } from "@/components/Layout/Toast";
import { usePathname, useRouter } from "next/navigation";
import { useChatContext } from "@/context/ChatContext";

export function NavMain() {
	const { isMobile } = useSidebar();
	const [sessions, setSessions] = useState<ChatSession[]>([]);
	const [editingId, setEditingId] = useState<number | null>(null);
	const [newTitle, setNewTitle] = useState("");
	const [isLoading, setIsLoading] = useState(true); // Add loading state
	const pathname = usePathname();
	const router = useRouter();
	const { currentSessionId, sessionRefreshKey, setCurrentSession } =
		useChatContext();
	const fetchSessions = async () => {
		try {
			setIsLoading(true);
			const data = await getSessions();
			console.log("Fetched sessions:", data);
			setSessions(data);
		} catch (error) {
			toast.error("Could not load chat sessions. Please try again.");
			setSessions([]);
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchSessions();
	}, [sessionRefreshKey]); // Re-fetch when sessionRefreshKey changes

	// Refetch sessions when pathname changes (when navigating to new chat)
	useEffect(() => {
		if (pathname.startsWith("/chat/") && pathname !== "/chat") {
			fetchSessions();
		}
	}, [pathname]);

	const handleRename = async (id: number, title: string) => {
		if (!title.trim()) {
			alert("Title cannot be empty.");
			return;
		}
		setSessions((prev) =>
			prev.map((s) => (s.id === id ? { ...s, title } : s))
		);
		setEditingId(null);

		// Update the context if this is the current session
		if (currentSessionId === id) {
			setCurrentSession(id, title);
		}

		renameSession(id, title);
	};

	const handleDelete = async (id: number) => {
		try {
			await deleteSession(id);
			setSessions((prev) => prev.filter((s) => s.id !== id));
			toast.success("Chat session deleted successfully");

			// If the deleted session is the current session, redirect to /chat
			if (currentSessionId === id) {
				setCurrentSession(null, null);
				router.push("/chat");
			}
		} catch (error) {
			toast.error("Failed to delete chat session. Please try again.");
		}
	};

	const handleNewChat = async () => {
		router.push("/chat");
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
						<Plus size={18} /> New Chat
					</Button>
				</SidebarMenuItem>

				{/* Existing sessions */}
				{sessions.map((session) => {
					const isActive = currentSessionId === session.id;
					return (
						<SidebarMenuItem
							key={session.id}
							className={`flex h-fit py-2 items-center gap-2 rounded-lg transition-all ${
								isActive
									? "bg-teal-100 dark:bg-teal-900/30 border border-teal-300 dark:border-teal-700"
									: "hover:bg-sidebar-accent"
							}`}
						>
							<SidebarMenuButton
								asChild
								className={`flex-1 ${
									isActive
										? "text-teal-900 dark:text-teal-100 font-medium hover:bg-transparent hover:text-teal-900 dark:hover:text-teal-100"
										: "hover:bg-transparent"
								}`}
							>
								<Link href={`/chat/${session.id}`}>
									{session.title}
								</Link>
							</SidebarMenuButton>

							<DropdownMenu
								modal={false}
								onOpenChange={(open) => {
									if (!open) {
										setEditingId(null);
										setNewTitle("");
									}
								}}
							>
								<DropdownMenuTrigger asChild>
									<button
										className={`mr-2 p-1 rounded transition-colors ${
											isActive
												? "text-teal-700 dark:text-teal-300 hover:bg-teal-200 dark:hover:bg-teal-800/50"
												: "hover:bg-sidebar-accent"
										}`}
									>
										<MoreHorizontal size={18} />
									</button>
								</DropdownMenuTrigger>

								<DropdownMenuContent
									side={
										isMobile ? "bottom" : "right"
									}
									align={isMobile ? "end" : "start"}
									className="min-w-56 rounded-lg p-2"
								>
									{editingId === session.id ? (
										<form
											onSubmit={(e) => {
												e.preventDefault();
												handleRename(
													session.id,
													newTitle
												);
											}}
											className="flex flex-col gap-2"
										>
											<Input
												value={newTitle}
												onChange={(e) =>
													setNewTitle(
														e.target
															.value
													)
												}
												autoFocus
											/>
											<div className="flex justify-end gap-2">
												<Button
													type="button"
													variant="outline"
													size="sm"
													onClick={() =>
														setEditingId(
															null
														)
													}
												>
													Cancel
												</Button>
												<Button
													type="submit"
													size="sm"
												>
													Save
												</Button>
											</div>
										</form>
									) : (
										<>
											<DropdownMenuItem
												onSelect={(e) => {
													e.preventDefault();
													setEditingId(
														session.id
													);
													setNewTitle(
														session.title
													);
												}}
											>
												Rename
											</DropdownMenuItem>
											<DropdownMenuItem
												onSelect={(e) => {
													e.preventDefault();
													handleDelete(
														session.id
													);
												}}
												className="text-red-600 focus:text-red-700"
											>
												Delete
											</DropdownMenuItem>
										</>
									)}
								</DropdownMenuContent>
							</DropdownMenu>
						</SidebarMenuItem>
					);
				})}
			</SidebarMenu>
		</SidebarGroup>
	);
}
