"use client";

import React, { useState, useRef, useEffect } from "react";
import NotebookContent from "./NotebookContent";
import { Journal } from "@/lib/types";
import { updateJournal } from "@/services/journal";
import { toast } from "@/components/Layout/Toast";
import { useJournals } from "@/context/JournalContext";

interface NotebookPageProps {
	journal: Journal | null;
	canEdit: boolean;
}

export default function NotebookPage({ journal, canEdit }: NotebookPageProps) {
	const { updateJournalInList } = useJournals();
	const [activeJournal, setActiveJournal] = useState<Journal | null>(
		journal
	);
	const [editTitle, setEditTitle] = useState(journal?.title || "");
	const [journalContent, setJournalContent] = useState(
		journal?.content || ""
	);
	const contentRef = useRef<HTMLDivElement>(null);

	const handleSave = async () => {
		if (!activeJournal || !contentRef.current) return;

		const currentContent = contentRef.current.innerHTML;

		try {
			const updatedJournal = await updateJournal(
				activeJournal.id,
				editTitle || "Untitled",
				currentContent
			);
			// Update the journal in the context so NavMain gets the latest data
			updateJournalInList(updatedJournal);
			toast.success("Journal saved successfully");
		} catch (err) {
			toast.error("Failed to save journal");
		}
	};

	if (!activeJournal) {
		return (
			<div className="w-full h-screen flex items-center justify-center bg-teal-300 dark:bg-gray-900">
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
		<NotebookContent
			ref={contentRef}
			activeJournal={activeJournal}
			journalContent={journalContent}
			title={editTitle}
			onChangeTitle={setEditTitle}
			canEdit={canEdit}
			onSave={handleSave}
		/>
	);
}
