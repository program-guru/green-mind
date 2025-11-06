"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

interface ChatContextType {
	currentSessionId: number | null;
	currentSessionTitle: string | null;
	setCurrentSession: (id: number | null, title: string | null) => void;
	refreshSessions: () => void;
	sessionRefreshKey: number;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
	const [currentSessionId, setCurrentSessionId] = useState<number | null>(
		null
	);
	const [currentSessionTitle, setCurrentSessionTitle] = useState<
		string | null
	>(null);
	const [sessionRefreshKey, setSessionRefreshKey] = useState(0);

	const setCurrentSession = useCallback(
		(id: number | null, title: string | null) => {
			setCurrentSessionId(id);
			setCurrentSessionTitle(title);
		},
		[]
	);

	const refreshSessions = useCallback(() => {
		setSessionRefreshKey((prev) => prev + 1);
	}, []);

	return (
		<ChatContext.Provider
			value={{
				currentSessionId,
				currentSessionTitle,
				setCurrentSession,
				refreshSessions,
				sessionRefreshKey,
			}}
		>
			{children}
		</ChatContext.Provider>
	);
}

export function useChatContext() {
	const context = useContext(ChatContext);
	if (context === undefined) {
		throw new Error("useChatContext must be used within a ChatProvider");
	}
	return context;
}
