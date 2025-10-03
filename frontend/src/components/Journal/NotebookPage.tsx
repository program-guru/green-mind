"use client";

import { useState, useEffect } from "react";
import { JournalEntry, loadEntries, saveEntries } from "@/services/journal";

export default function NotebookPage() {
  const [entry, setEntry] = useState("");
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  useEffect(() => {
    setEntries(loadEntries());
  }, []);

  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const handleSave = () => {
    if (!entry.trim()) return;
    const newEntry = { text: entry, date };
    const updated = [newEntry, ...entries];
    setEntries(updated);
    saveEntries(updated);
    setEntry("");
  };

  return (
    <div className="mt-[100px] min-h-screen relative w-full max-w-6xl flex shadow-2xl rounded-3xl overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')] bg-stone-50 dark:bg-zinc-900">
      {/* Left Page */}
      <div className="w-full p-10 border-r-2 border-stone-300 dark:border-zinc-700 bg-[repeating-linear-gradient(transparent,transparent_38px,#cbd5e1_39px)] relative">
        <div className="absolute left-14 top-0 bottom-0 w-[2px] bg-red-500 opacity-60"></div>
        <textarea
          value={entry}
          onChange={(e) => setEntry(e.target.value)}
          placeholder={`${date} \n Dear Diary,\n\n`}
          className="w-full h-full resize-none bg-transparent outline-none text-xl leading-[2.6rem] text-stone-900 dark:text-stone-100 pl-16 font-[Caveat]"
        />
      </div>

      <button
        onClick={handleSave}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-full shadow-2xl text-lg transition-transform active:scale-95"
      >
        Save Entry
      </button>
    </div>
  );
}
