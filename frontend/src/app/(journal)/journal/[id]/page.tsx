"use client";
import React, { useState, useEffect } from "react";
import { getJournalById } from "@/services/journal";
import { Journal } from "@/lib/types";
import NotebookPage from "@/components/Journal/NotebookPage";
import { useParams, useRouter } from "next/navigation";
import { isToday, isYesterday } from "date-fns";
import { toast } from "@/components/Layout/Toast";
import { useJournals } from "@/context/JournalContext";

export default function page() {
	const [loading, setLoading] = useState(true);
	const [canEdit, setCanEdit] = useState(false);
	const [activeJournal, setActiveJournal] = useState<Journal | null>(null);
	const [isRedirecting, setIsRedirecting] = useState(false);
	const { id } = useParams();
	const router = useRouter();
	const { journals } = useJournals();

	useEffect(() => {
		const fetchJournal = async () => {
			setLoading(true);
			try {
				const journal = await getJournalById(Number(id));
				setActiveJournal(journal);
			} catch (error) {
				setIsRedirecting(true);
				router.push("/journal");
			} finally {
				setLoading(false);
			}
		};
		fetchJournal();
	}, [id, router]);

	// Check if the current journal still exists in the context
	useEffect(() => {
		if (!loading && activeJournal && !isRedirecting) {
			const journalExists = journals.some(
				(j) => j.id === activeJournal.id
			);
			if (!journalExists) {
				// Journal was deleted, redirect to journal page
				setIsRedirecting(true);
				router.push("/journal");
			}
		}
	}, [journals, activeJournal, loading, router, isRedirecting]);

	const canEditFunction = () => {
		if (!activeJournal) return false;
		const date = new Date(activeJournal.createdAt);
		return isToday(date) || isYesterday(date);
	};

	useEffect(() => {
		setCanEdit(canEditFunction());
	}, [activeJournal]);

	if (loading || isRedirecting) {
		return (
			<div className="w-full h-screen flex items-center justify-center bg-white dark:bg-gray-900">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
					<p className="text-gray-600 dark:text-gray-300">
						{isRedirecting ? "Redirecting..." : "Loading..."}
					</p>
				</div>
			</div>
		);
	}
	if (!activeJournal) {
		return (
			<div className="w-full h-screen flex items-center justify-center bg-white dark:bg-gray-900">
				<div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow text-center max-w-md border border-gray-200 dark:border-gray-700">
					<h2 className="text-2xl font-semibold mb-2 text-gray-900 dark:text-gray-100">
						Journal Not Found
					</h2>
					<p className="text-gray-600 dark:text-gray-300">
						The journal you're looking for doesn't exist.
					</p>
				</div>
			</div>
		);
	}

	return <NotebookPage journal={activeJournal} canEdit={canEdit} />;
}
