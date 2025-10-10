"use client";
import React, { useState, useEffect } from "react"
import {getJournalById} from "@/services/journal"
import { Journal } from "@/lib/types";
import NotebookPage from "@/components/Journal/NotebookPage";
import { useParams } from "next/navigation";

export default function page() {
  const [loading, setLoading] = useState(true);
  const [activeJournal, setActiveJournal] = useState<Journal | null>(null);
  const { id } = useParams();
  useEffect(() => {
    const fetchJournal = async () => {
      const journal = await getJournalById(Number(id));
      setActiveJournal(journal);
      setLoading(false);
    };
    fetchJournal(); 
  }, []);
  if (loading) {
    return <div>Loading...</div>;
  }
  if (!activeJournal) {
    return <div>Journal not found</div>;
  }
  
  return (
    <NotebookPage journal={activeJournal} />
  )
}
