"use client";
import React, { useState, useEffect } from "react"
import {getJournalById} from "@/services/journal"
import { Journal } from "@/lib/types";
import NotebookPage from "@/components/Journal/NotebookPage";
import { useParams } from "next/navigation";
import { isToday, isYesterday } from "date-fns";
import { toast } from "@/components/Layout/Toast";

export default function page() {
  const [loading, setLoading] = useState(true);
  const [canEdit, setCanEdit] = useState(false);
  const [activeJournal, setActiveJournal] = useState<Journal | null>(null);
  const { id } = useParams();
  useEffect(() => {
    setLoading(true);
    try{
      const fetchJournal = async () => {
        const journal = await getJournalById(Number(id));
        setActiveJournal(journal);
      };
      fetchJournal(); 
    } catch (error) {
      toast.error("Failed to load journal");
    } finally {
      setLoading(false);
    }
  }, []);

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
