"use client";

import React, { useRef, forwardRef, useImperativeHandle, useEffect } from "react";
import NotebookHeader from "./NotebookHeader";
import { Journal } from "@/lib/types";

interface NotebookContentProps {
	activeJournal: Journal | null;
	title: string;
	onChangeTitle: (title: string) => void;
	canEdit: boolean;
	onSave: () => void;
	initialContent: string;
}

// Forward ref so parent can access div content
const NotebookContent = forwardRef<HTMLDivElement, NotebookContentProps>(
	(
		{
			activeJournal,
			title,
			onChangeTitle,
			canEdit,
			onSave,
			initialContent,
		},
		ref
	) => {
		const contentRef = useRef<HTMLDivElement>(null);

		// Set initial content only once when the component mounts
		useEffect(() => {
			if (contentRef.current) {
				contentRef.current.innerHTML = initialContent;
			}
		}, [initialContent]);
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
							Select a journal or create a new one to begin
							writing.
						</p>
					</div>
				</div>
			);
		}

		return (
			<div className="h-full flex flex-col bg-white dark:bg-gray-900">
				{/* Fixed header with shadow */}
				<div className="sticky top-0 z-20 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
					<div className="px-6 py-4">
						<NotebookHeader
							title={title}
							onChangeTitle={onChangeTitle}
							onSave={onSave}
							createdAt={activeJournal.createdAt}
							canEdit={canEdit}
						/>
					</div>
				</div>

				{/* Scrollable content area */}
				<div className="flex-1 overflow-y-auto">
					<div className="px-6 py-6">
						<div
							ref={contentRef}
							contentEditable={canEdit}
							suppressContentEditableWarning
							className="w-full min-h-[calc(100vh-16rem)]
								bg-[repeating-linear-gradient(transparent,transparent_39px,#93c5fd_39px,#93c5fd_40px)]
								outline-none text-[1.35rem] leading-[40px] text-[#2c2c2c] dark:text-stone-100
								font-[Patrick_Hand] tracking-[0.015em] caret-teal-600 whitespace-pre-wrap"
						></div>
					</div>
				</div>
			</div>
		);
	}
);

NotebookContent.displayName = "NotebookContent";
export default NotebookContent;
