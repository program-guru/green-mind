"use client";
import React, { useState, useEffect } from "react"
import { getJournalById } from "@/services/journal"
import { Journal } from "@/lib/types";
import NotebookPage from "@/components/Journal/NotebookPage";
import { redirect, useParams } from "next/navigation";
import { isToday, isYesterday } from "date-fns";
import { toast } from "@/components/Layout/Toast";

export default function page() {
  const [loading, setLoading] = useState(true);
  const [canEdit, setCanEdit] = useState(false);
  const [activeJournal, setActiveJournal] = useState<Journal | null>(null);
  const { id } = useParams();
  useEffect(() => {
    const fetchJournal = async () => {
      setLoading(true);
      try {
        const journal = await getJournalById(Number(id));
        setActiveJournal(journal);
      } catch (error) {
        toast.error("Journal not found");
        redirect("/journal");
      } finally {
        setLoading(false);
      }
    };
    fetchJournal();
  }, [id]);

  const canEditFunction = () => {
    if (!activeJournal) return false;
    const date = new Date(activeJournal.createdAt);
    return isToday(date) || isYesterday(date);
  }

  useEffect(() => {
    setCanEdit(canEditFunction());
  }, [activeJournal]);

  if (loading) {
    return <div>Loading...</div>;
  }
  if (!activeJournal) {
    return <div>Journal not found</div>;
  }

  return (
    <NotebookPage journal={activeJournal} canEdit={canEdit} />
  )
}
