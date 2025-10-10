"use client";

import { useRef } from "react";
import NotebookHeader from "./NotebookHeader";
import { Journal } from "@/lib/types";
import { Patrick_Hand } from "next/font/google";

const patrickHand = Patrick_Hand({ weight: "400", subsets: ["latin"], display: "swap" });

export default function NotebookContent({
  activeJournal,
  editContent,
  onChangeContent,
  canEdit,
  onSave,
  title,
  onChangeTitle,
}: {
  activeJournal: Journal | null;
  editContent: string;
  onChangeContent: (html: string) => void;
  canEdit: boolean;
  title: string;
  onChangeTitle: (title: string) => void;
  onSave: () => void;
}) {
  const contentRef = useRef<HTMLDivElement>(null);

  const handleInput = () => {
    if (contentRef.current) {
      onChangeContent(contentRef.current.innerHTML);
    }
  };

    if (!activeJournal) {
      return (
      <div className="w-full h-screen flex items-center justify-center bg-white dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow text-center max-w-md border border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-semibold mb-2 text-gray-900 dark:text-gray-100">No Journal Selected</h2>
        <p className="text-gray-600 dark:text-gray-300">
          Select a journal or create a new one to begin writing.
        </p>
        </div>
      </div>
      );
    }

  return (
    <div className="flex-1 flex flex-col p-6 bg-[url('/images/paper-texture.png')] bg-cover relative">
      <NotebookHeader
        title={activeJournal?.title || "Untitled"}
        onSave={onSave}
        onChangeTitle={onChangeTitle}
      />

      <div
        ref={contentRef}
        contentEditable={canEdit}
        suppressContentEditableWarning
        onInput={handleInput}
              className="flex-1 w-full
                bg-[repeating-linear-gradient(transparent,transparent_38px,#93c5fd_39px)]
                outline-none text-[1.35rem] leading-[2.4rem] text-[#2c2c2c] dark:text-stone-100
                font-[Patrick_Hand] tracking-[0.015em] caret-teal-600 whitespace-pre-wrap overflow-y-auto"
              dangerouslySetInnerHTML={{ __html: activeJournal.content }}
      />
    </div>
  );
}