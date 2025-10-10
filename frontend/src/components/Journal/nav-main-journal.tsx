"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Journal } from "@/lib/types";
import { SidebarGroup, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Eye, Trash2 } from "lucide-react";
import { format, isYesterday, isToday, parseISO } from "date-fns";
import {
  getAllJournals,
  createJournal,
  updateJournal,
  deleteJournal,
} from "@/services/journal";
import { toast } from "@/components/Layout/Toast";

export function NavMain() {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeJournal, setActiveJournal] = useState<Journal | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editContent, setEditContent] = useState("");
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchJournals = async () => {
      const data = await getAllJournals();
      setJournals(data);
      setLoading(false);
    };
    fetchJournals();
  }, []);

  const canEdit = (journal: Journal) => {
    const date = parseISO(journal.createdAt);
    return isToday(date) || isYesterday(date);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this journal entry?")) return;
    try {
      await deleteJournal(id);
      setJournals(journals.filter((j) => j.id !== id));
      if (activeJournal?.id === id) {
        setActiveJournal(null);
        setIsEditing(false);
      }
      toast.success("Journal deleted successfully");
    } catch (err: any) {
      toast.error("Failed to delete journal");
    }
  };

  return (
    <SidebarGroup>
      <SidebarMenu>
        <SidebarMenuItem className="my-3">
          <Link href="/journal"
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white"
          >
            <Plus size={18} /> New Journal
          </Link>
        </SidebarMenuItem>

        {journals.length === 0 ? (
          <SidebarMenuItem>
            <div className="text-center py-8 text-zinc-500">
              <p className="text-lg">No journal entries yet.</p>
              <p>Start writing today!</p>
            </div>
          </SidebarMenuItem>
        ) : (
          journals.map((journal) => (
            <SidebarMenuItem key={journal.id} className="flex">
              <SidebarMenuButton
                asChild
                className="flex-1 h-auto items-start"
              >
                <Link href={`/journal/${journal.id}`}
                  className={`flex flex-col gap-2 border rounded-lg cursor-pointer transition-all duration-200
        ${activeJournal?.id === journal.id
                      ? "bg-teal-50 dark:bg-teal-900/40 border-teal-300 dark:border-teal-600 shadow-sm"
                      : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 hover:bg-teal-50 dark:hover:bg-teal-900/20"
                    }`}
                >
                  {/* Title and icons */}
                  <div className="flex w-full justify-between">
                    <h3 className="w-fit text-left font-semibold text-lg text-zinc-800 dark:text-zinc-100 line-clamp-1">
                      {journal.title || "Untitled"}
                    </h3>
                    <div className="flex items-center gap-2">
                      {canEdit(journal) ? (
                        <Pencil size={16} className="text-teal-600 hover:text-teal-700" />
                      ) : (
                        <Eye size={16} className="text-zinc-400" />
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(journal.id);
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Date */}
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {format(parseISO(journal.createdAt), "MMMM d, yyyy")}
                  </p>

                  {/* Snippet */}
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 line-clamp-3">
                    {journal.content.replace(/<[^>]+>/g, "")}
                  </p>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))
        )}
      </SidebarMenu>
    </SidebarGroup>
  );
}