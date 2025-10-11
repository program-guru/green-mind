"use client";

import React, { useState, useRef, useEffect } from "react";
import NotebookContent from "./NotebookContent";
import { Journal } from "@/lib/types";
import { updateJournal } from "@/services/journal";
import { toast } from "@/components/Layout/Toast";
import { isToday, isYesterday } from "date-fns";  

interface NotebookPageProps {
  journal: Journal | null;
}

export default function NotebookPage({ journal }: NotebookPageProps) {
  const [activeJournal, setActiveJournal] = useState<Journal | null>(journal);
  const [editTitle, setEditTitle] = useState(journal?.title || "");
  const [canEdit, setCanEdit] = useState(true); 
  const [journalContent, setJournalContent] = useState(journal?.content || "");

  const contentRef = useRef<HTMLDivElement>(null);

  const handleSave = async () => {
    if (!activeJournal || !contentRef.current) return;

    const currentContent = contentRef.current.innerHTML;

    try {
      await updateJournal(
        activeJournal.id,
        editTitle || "Untitled",
        currentContent
      );
      toast.success("Journal saved successfully");
    } catch (err) {
      toast.error("Failed to save journal");
    }
  };

  const canEditFunction = () => {
    if (!activeJournal) return false;
    const date = new Date(activeJournal.createdAt);
    return isToday(date) || isYesterday(date);
  }

  useEffect(() => {
    setCanEdit(canEditFunction());
  }, []);

  if (!activeJournal) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-white dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow text-center max-w-md border border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold mb-2 text-gray-900 dark:text-gray-100">
            No Journal Selected
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Select a journal or create a new one to begin writing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <NotebookContent
      ref={contentRef}
      activeJournal={activeJournal}
      journalContent={journalContent}
      title={editTitle}
      onChangeTitle={setEditTitle}
      canEdit={canEdit}
      onSave={handleSave}
    />
  );
}