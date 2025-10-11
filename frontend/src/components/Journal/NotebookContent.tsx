"use client";

import React, { useRef, forwardRef, useImperativeHandle } from "react";
import NotebookHeader from "./NotebookHeader";
import { Journal } from "@/lib/types";

interface NotebookContentProps {
  activeJournal: Journal | null;
  title: string;
  onChangeTitle: (title: string) => void;
  canEdit: boolean;
  onSave: () => void;
  journalContent: string;
}

// Forward ref so parent can access div content
const NotebookContent = forwardRef<HTMLDivElement, NotebookContentProps>(
  ({ activeJournal, title, onChangeTitle, canEdit, onSave, journalContent }, ref) => {
    const contentRef = useRef<HTMLDivElement>(null);
    console.log("Rendering NotebookContent with canEdit:", canEdit);
    // Expose a method for parent to grab content
    useImperativeHandle(ref, () => contentRef.current!);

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
      <div className="flex-1 flex flex-col p-6 bg-cover relative">
        <NotebookHeader
          title={title}
          onChangeTitle={onChangeTitle}
          onSave={onSave}
          createdAt={activeJournal.createdAt}
          canEdit={canEdit}
        />
        <div
          ref={contentRef}
          contentEditable={canEdit}
          suppressContentEditableWarning
          className="flex-1 w-full
            bg-[repeating-linear-gradient(transparent,transparent_38px,#93c5fd_39px)]
            outline-none text-[1.35rem] leading-[2.4rem] text-[#2c2c2c] dark:text-stone-100
            font-[Patrick_Hand] tracking-[0.015em] caret-teal-600 whitespace-pre-wrap overflow-y-auto min-h-[20vh]"
          dangerouslySetInnerHTML={{ __html: journalContent }}
        />
      </div>
    );
  }
);

NotebookContent.displayName = "NotebookContent";
export default NotebookContent;