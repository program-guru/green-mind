"use client";

import NotebookContent from "./NotebookContent";
import { useState, useEffect } from "react";
import { Journal } from "@/lib/types";
import { format, isYesterday, isToday, parseISO } from "date-fns";

export default function NotebookPage({ journal }: { journal: Journal | null }) {

  const [activeJournal, setActiveJournal] = useState<Journal | null>(journal);
  const [editContent, setEditContent] = useState("");
  const [canEdit, setCanEdit] = useState(false);
  const [title, setTitle] = useState("");

  const canEditFunction = (journal: Journal) => {
    const date = parseISO(journal.createdAt);
    return isToday(date) || isYesterday(date);
  };
  useEffect(() => {
      setEditContent(activeJournal?.content || "");
      setCanEdit(activeJournal ? canEditFunction(activeJournal) : false);
      setTitle(activeJournal?.title || "");

  }, [activeJournal]);

  const handleSave = () => {
  };

  return (
        <NotebookContent
          activeJournal={activeJournal}
          editContent={editContent}
          onChangeContent={setEditContent}
          canEdit={canEdit}
          onSave={handleSave}
          title={title}
          onChangeTitle={setTitle}
        />
  );
}