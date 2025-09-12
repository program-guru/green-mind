"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Plus } from "lucide-react";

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

interface ChatSession {
  id: string;
  title: string;
}

export function NavMain() {
  const { isMobile } = useSidebar();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => {
    const mockData: ChatSession[] = [
      { id: "1", title: "Project Brainstorm" },
      { id: "2", title: "Daily Standup" },
      { id: "3", title: "Client Meeting Notes" },
    ];
    setSessions(mockData);
  }, []);

  const handleRename = async (id: string, title: string) => {
    if (!title.trim()) {
      alert("Title cannot be empty.");
      return;
    }
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, title } : s)));
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleNewChat = async () => {
    const newSession: ChatSession = {
      id: String(Date.now()),
      title: "New Chat",
    };
    setSessions((prev) => [newSession, ...prev]); // insert on top
    console.log("Created new chat:", newSession);
    // TODO: if you want auto navigation:
    // router.push(`/chat/${newSession.id}`);
  };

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
        {sessions.map((session) => (
          <SidebarMenuItem key={session.id} className="flex items-center">
            <SidebarMenuButton asChild className="flex-1">
              <Link href={`/chat/${session.id}`}>{session.title}</Link>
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
                <button className="ml-2 p-1 rounded hover:bg-sidebar-accent">
                  <MoreHorizontal size={18} />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                side={isMobile ? "bottom" : "right"}
                align={isMobile ? "end" : "start"}
                className="min-w-56 rounded-lg p-2"
              >
                {editingId === session.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleRename(session.id, newTitle);
                    }}
                    className="flex flex-col gap-2"
                  >
                    <Input
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      autoFocus
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="sm">
                        Save
                      </Button>
                    </div>
                  </form>
                ) : (
                  <>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        setEditingId(session.id);
                        setNewTitle(session.title);
                      }}
                    >
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        handleDelete(session.id);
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
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
