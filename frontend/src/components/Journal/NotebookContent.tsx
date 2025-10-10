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
  isEditing,
  onSave,
  onCancel,
}: {
  activeJournal: Journal | null;
  editContent: string;
  onChangeContent: (html: string) => void;
  isEditing: boolean;
  onSave: () => void;
  onCancel?: () => void;
}) {
  const contentRef = useRef<HTMLDivElement>(null);

  const handleInput = () => {
    if (contentRef.current) {
      onChangeContent(contentRef.current.innerHTML);
    }
  };

  if (!activeJournal && !isEditing) {
    return <div className="flex justify-center items-center h-full text-zinc-500">Select a journal to view</div>;
  }

  return (
    <div className="flex-1 flex flex-col p-6 bg-[url('/images/paper-texture.png')] bg-cover relative">
      <NotebookHeader
        title={activeJournal?.title || "Untitled"}
        onSave={onSave}
        onCancel={onCancel}
        isCreating={isEditing && !activeJournal}
      />

      <div
        ref={contentRef}
        contentEditable={isEditing}
        suppressContentEditableWarning
        onInput={handleInput}
        className={`flex-1 w-full bg-[repeating-linear-gradient(transparent,transparent_38px,#93c5fd_39px)] outline-none text-[1.35rem] leading-[2.4rem] text-[#2c2c2c] dark:text-stone-100 font-[Patrick_Hand] tracking-[0.015em] caret-teal-600 whitespace-pre-wrap overflow-y-auto`}
        dangerouslySetInnerHTML={{ __html: editContent }}
      />
    </div>
  );
}