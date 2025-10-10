"use client";

import { AppSidebarJournal } from "@/components/Journal/app-sidebar-journal";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import NotebookContent from "./NotebookContent";
import { useState, useEffect } from "react";
import { Journal } from "@/lib/types";
import { getAllJournals } from "@/services/journal";

export default function NotebookPage() {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [activeJournal, setActiveJournal] = useState<Journal | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchJournals = async () => {
      const data = await getAllJournals();
      setJournals(data);
    };
    fetchJournals();
  }, []);

  const handleSave = () => {
    // placeholder: saving logic
    setIsEditing(false);
  };

  return (
    <SidebarProvider>
      <AppSidebarJournal />
      <SidebarInset>
        <NotebookContent
          activeJournal={activeJournal}
          editContent={editContent}
          onChangeContent={setEditContent}
          isEditing={isEditing}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}