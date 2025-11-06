"use client";

import React, {
	createContext,
	useContext,
	useState,
	useEffect,
	ReactNode,
} from "react";
import { Journal } from "@/lib/types";
import { getAllJournals } from "@/services/journal";

interface JournalContextType {
	journals: Journal[];
	loading: boolean;
	refreshJournals: () => Promise<void>;
	updateJournalInList: (updatedJournal: Journal) => void;
	addJournal: (journal: Journal) => void;
	removeJournal: (id: number) => void;
}

const JournalContext = createContext<JournalContextType | undefined>(undefined);

export const JournalProvider = ({ children }: { children: ReactNode }) => {
	const [journals, setJournals] = useState<Journal[]>([]);
	const [loading, setLoading] = useState(true);

	const fetchJournals = async () => {
		setLoading(true);
		try {
			const data = await getAllJournals();
			setJournals(data);
		} catch (err) {
			console.error("Failed to fetch journals:", err);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchJournals();
	}, []);

	const refreshJournals = async () => {
		await fetchJournals();
	};

	const updateJournalInList = (updatedJournal: Journal) => {
		setJournals((prev) =>
			prev.map((journal) =>
				journal.id === updatedJournal.id ? updatedJournal : journal
			)
		);
	};

	const addJournal = (journal: Journal) => {
		setJournals((prev) => [journal, ...prev]);
	};

	const removeJournal = (id: number) => {
		setJournals((prev) => prev.filter((journal) => journal.id !== id));
	};

	return (
		<JournalContext.Provider
			value={{
				journals,
				loading,
				refreshJournals,
				updateJournalInList,
				addJournal,
				removeJournal,
			}}
		>
			{children}
		</JournalContext.Provider>
	);
};

export const useJournals = () => {
	const context = useContext(JournalContext);
	if (!context) {
		throw new Error("useJournals must be used within a JournalProvider");
	}
	return context;
};
