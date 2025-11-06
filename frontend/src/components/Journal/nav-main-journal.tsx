"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Journal } from "@/lib/types";
import { SidebarGroup, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { Pencil, Eye, Trash2, PenLine } from "lucide-react";
import { format, isYesterday, isToday, parseISO } from "date-fns";
import {
  getAllJournals,
  deleteJournal,
  createJournal,
} from "@/services/journal";
import { toast } from "@/components/Layout/Toast";
import { useRouter } from "next/navigation";

export function NavMain() {

  const [journals, setJournals] = useState<Journal[]>([]);
  const [loading, setLoading] = useState(true);
  const [todaysJournal, setTodaysJournal] = useState<Journal | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchJournals = async () => {
      setLoading(true);
      try{
        const data = await getAllJournals();
        setJournals(data);
        const today = data.find(journal => journal.createdAt == new Date().toISOString().slice(0, 10));
        setTodaysJournal(today || null);
      } catch (err) {
        // toast.error(err?.toString() ?? "error")
      } finally {
        setLoading(false);
      }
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
      // If deleting today's journal, reset todaysJournal
      if (todaysJournal?.id === id) {
        setTodaysJournal(null);
      }
      toast.success("Journal deleted successfully");
    } catch (err: any) {
      toast.error("Failed to delete journal");
    }
  };

  const handleCreateTodaysJournal = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const newJournal = await createJournal("untitled", " ");
      setTodaysJournal(newJournal)
      setJournals([newJournal, ...journals]);
      router.push(`/journal/${newJournal.id}`);
    } catch (err: any) {
      toast.error("Failed to create today's journal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarGroup>
      <SidebarMenu>
        <SidebarMenuItem className="my-3">
          {todaysJournal ? (
            <Link href={`/journal/${todaysJournal.id}`}
              className="w-full flex flex-col py-2 border px-3 rounded-lg cursor-pointer transition-all duration-200 bg-gradient-to-r from-emerald-200 to-teal-200 dark:from-emerald-800 dark:to-teal-800 text-white font-medium shadow-sm hover:shadow-md"
            >
              <div className="flex w-full justify-between">
                <h3 className="w-fit text-left font-semibold text-lg text-black dark:text-white line-clamp-1">
                  {todaysJournal.title || "Untitled"}
                </h3>
                <div className="flex items-center gap-2">
                  {canEdit(todaysJournal) ? (
                    <Pencil size={16} className="text-black" />
                  ) : (
                    <Eye size={16} className="text-black" />
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(todaysJournal.id);
                    }}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              {/* Date */}
              <p className="text-sm dark:text-white text-black">
                Today's Journal
              </p>

              {/* Snippet */}
              <p className="text-sm text-zinc-600 dark:text-zinc-300 line-clamp-3">
                {todaysJournal.content.replace(/<[^>]+>/g, "")}
              </p>
            </Link>
          ) : (
            <a href="#"
              onClick={handleCreateTodaysJournal}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-medium shadow-sm hover:shadow-md transition-all"
            >
              <PenLine size={18} />
              Start Today's Journal
            </a>
          )}
        </SidebarMenuItem>

        <SidebarMenuItem className="px-2 py-1">
          <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Previous Entries</h3>
        </SidebarMenuItem>

        {journals.length === 0 || (journals.length === 1 && todaysJournal) ? (
          <SidebarMenuItem>
            <div className="text-center py-8 text-zinc-500">
              <p className="text-lg">No previous journal entries.</p>
              <p>Start building your journal history!</p>
            </div>
          </SidebarMenuItem>
        ) : (
          journals
            .filter(journal => !isToday(parseISO(journal.createdAt))) // Filter out today's journal
            .map((journal) => (
              <SidebarMenuItem key={journal.id} className="flex">
                <SidebarMenuButton
                  asChild
                  className="flex-1 h-auto items-start"
                >
                  <Link href={`/journal/${journal.id}`}
                    className={`flex flex-col gap-2 border rounded-lg cursor-pointer transition-all duration-200
                  bg-white dark:bg-zinc-900 border-zinc-200
                  dark:border-zinc-700 hover:bg-teal-50 dark:hover:bg-teal-900/20
                      `}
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