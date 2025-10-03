export interface JournalEntry {
  text: string;
  date: string;
}

const STORAGE_KEY = "premiumJournal";

export const loadEntries = (): JournalEntry[] => {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
};

export const saveEntries = (entries: JournalEntry[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
};
