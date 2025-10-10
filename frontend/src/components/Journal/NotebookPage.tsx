"use client";

import React, { useState, useEffect, useRef } from "react";
import { Journal } from "@/lib/types";
import {
  getAllJournals,
  createJournal,
  updateJournal,
  deleteJournal,
} from "@/services/journal";
import { format, isYesterday, isToday, parseISO, set } from "date-fns";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Eye, Trash2, Save } from "lucide-react";
import { toast } from "@/components/Layout/Toast";
import { Patrick_Hand } from "next/font/google";
import { Input } from "@/components/ui/input";

const patrickHand = Patrick_Hand({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const NotebookPage = () => {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeJournal, setActiveJournal] = useState<Journal | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editContent, setEditContent] = useState("");

  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchJournals();
  }, []);

  const fetchJournals = async () => {
    setLoading(true);
    try {
      const data = await getAllJournals();
      const sortedJournals = data.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setJournals(sortedJournals);
    } catch (err: any) {
      toast.error("Failed to load journals");
    } finally {
      setLoading(false);
    }
  };

  const canEdit = (journal: Journal) => {
    const date = parseISO(journal.createdAt);
    return isToday(date) || isYesterday(date);
  };

  const handleEdit = (journal: Journal) => {
    if (!canEdit(journal)) return;

    setActiveJournal(journal);
    setEditTitle(journal.title);
    setEditContent(journal.content);
    setIsEditing(true);
    setIsCreating(false);
  };

  const handleView = (journal: Journal) => {
    setActiveJournal(journal);
    setEditTitle(journal.title);
    setEditContent(journal.content);
    setIsEditing(false);
    setIsCreating(false);
  };

  const handleSave = async () => {
    if (!activeJournal) return;
    try {

      const updatedJournal = await updateJournal(
        activeJournal.id,
        editTitle || "Untitled",
        contentRef.current?.innerHTML || ""
      );

      setJournals(
        journals.map((j) => (j.id === updatedJournal.id ? updatedJournal : j))
      );

      setActiveJournal(updatedJournal);
      setIsEditing(false);
      toast.success("Journal updated successfully");
    } catch (err: any) {
      toast.error("Failed to update journal");
    }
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

  const handleCreateNew = () => {
    setIsCreating(true);
    setActiveJournal(null);
    setEditTitle("");
    setEditContent("");
    setIsEditing(false);
  };

  const handleSaveNew = async () => {
    try {
      const newJournal = await createJournal(editTitle, contentRef.current?.innerHTML || "");
      setJournals([newJournal, ...journals]);
      setActiveJournal(newJournal);
      setIsCreating(false);
      toast.success("Journal created successfully");
    } catch (err: any) {
      toast.error(err || "Failed to create journal");
    }
  };

  const formatDate = (dateString: string) => {
    const date = parseISO(dateString);
    if (isToday(date)) return "Today";
    if (isYesterday(date)) return "Yesterday";
    return format(date, "MMMM d, yyyy");
  };

  if (loading) {
    return (
      <div className="w-full h-full flex justify-center items-center">
        <div className="text-2xl">Loading your journals...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl h-full min-h-[80vh] bg-white dark:bg-zinc-900 rounded-xl shadow-xl overflow-hidden flex flex-col md:flex-row">
      {/* Journal List Sidebar */}
      <div className="w-full md:w-1/3 border-r border-zinc-200 dark:border-zinc-700 bg-amber-50 dark:bg-zinc-800 p-4 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100">
            My Journal
          </h2>
          <Button
            onClick={handleCreateNew}
            variant="default"
            className="bg-teal-600 hover:bg-teal-700"
          >
            <Plus size={18} className="mr-1" /> New Entry
          </Button>
        </div>

        <div className="space-y-3">
          {journals.length === 0 && !isCreating ? (
            <div className="text-center py-8 text-zinc-500">
              <p className="text-lg">No journal entries yet.</p>
              <p>Start writing today!</p>
            </div>
          ) : (
            journals.map((journal) => (
              <div
                key={journal.id}
                className={`p-3 rounded-lg transition-all cursor-pointer ${activeJournal?.id === journal.id
                  ? "bg-teal-100 dark:bg-teal-900/40"
                  : "bg-white dark:bg-zinc-900 hover:bg-gray-100 dark:hover:bg-zinc-700"
                  } border border-zinc-200 dark:border-zinc-700`}
                onClick={() =>
                  canEdit(journal) ? handleEdit(journal) : handleView(journal)
                }
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-lg text-zinc-800 dark:text-zinc-100 line-clamp-1">
                    {journal.title}
                  </h3>
                  <div className="flex gap-1">
                    {canEdit(journal) ? (
                      <Pencil size={16} className="text-teal-600" />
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
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  {formatDate(journal.createdAt)}
                </p>
                <p className="text-zinc-600 dark:text-zinc-300 mt-2 text-sm line-clamp-2">
                  {journal.content.replace(/<[^>]+>/g, "")}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Notebook Canvas */}
      <div className="flex-1 flex flex-col p-6 bg-[url('/images/paper-texture.png')] bg-cover relative">
        {(isCreating || isEditing) && (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100">
                {isCreating ? "New Journal Entry" : "Edit Journal"}
              </h2>
              <div className="flex gap-2">
                {!isCreating && (
                  <Button
                    onClick={() => {
                      setIsEditing(false);
                      setEditTitle(activeJournal!.title);
                      setEditContent(activeJournal!.content);
                    }}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  onClick={isCreating ? handleSaveNew : handleSave}
                  className="bg-teal-600 hover:bg-teal-700"
                >
                  <Save size={18} className="mr-1" /> Save
                </Button>
              </div>
            </div>
            <p className="text-zinc-500 mb-6">
              Today, {format(new Date(), "MMMM d, yyyy")}
            </p>
            <Input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Entry Title"
              className={`!w-full mb-4 !py-2 !text-2xl !font-bold !border-none !outline-none text-zinc-800 dark:text-zinc-100 ${patrickHand.className}`}
            />
            {/* Editable Notebook Page */}
            <div
              ref={contentRef}
              contentEditable
              suppressContentEditableWarning
              className="flex-1 w-full border-r-2 border-stone-300 dark:border-zinc-700
                bg-[repeating-linear-gradient(transparent,transparent_38px,#cbd5e1_39px)] 
                outline-none text-[1.35rem] leading-[2.4rem] text-[#2c2c2c] dark:text-stone-100
                font-[Patrick_Hand] tracking-[0.015em] caret-teal-600 whitespace-pre-wrap overflow-y-auto"
              dangerouslySetInnerHTML={{ __html: editContent }}
            />
          </>
        )}

        {!isCreating && !isEditing && activeJournal && (
          <div className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl text-zinc-800 dark:text-zinc-100">
                Journal Entry
              </h2>
              {canEdit(activeJournal) && (
                <Button
                  onClick={() => handleEdit(activeJournal)}
                  variant="outline"
                >
                  <Pencil size={18} className="mr-1" /> Edit
                </Button>
              )}
            </div>
            <p className="text-zinc-600 dark:text-zinc-400 mb-6">
              {formatDate(activeJournal.createdAt)}
            </p>
            <h3 className="text-2xl font-semibold mb-4 text-zinc-800 dark:text-zinc-100">
              {activeJournal.title}
            </h3>
            <div
              className="flex-1 w-full border-r-2 border-stone-300 dark:border-zinc-700
                bg-[repeating-linear-gradient(transparent,transparent_38px,#cbd5e1_39px)] 
                outline-none text-[1.35rem] leading-[2.4rem] text-[#2c2c2c] dark:text-stone-100
                font-[Patrick_Hand] tracking-[0.015em] caret-teal-600 whitespace-pre-wrap overflow-y-auto"
              dangerouslySetInnerHTML={{ __html: activeJournal.content }}
            />
          </div>
        )}

        {!isCreating && !isEditing && !activeJournal && (
          <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500">
            <h3 className="text-2xl font-semibold mb-4">
              Select a journal or create a new one
            </h3>
            <p className="mb-6">
              Click on an entry from the sidebar or create a new entry to start writing
            </p>
            <Button
              onClick={handleCreateNew}
              className="bg-teal-600 hover:bg-teal-700"
            >
              <Plus size={18} className="mr-1" /> New Journal Entry
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotebookPage;
