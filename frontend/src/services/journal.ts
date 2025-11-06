import { Journal } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const handleResponse = async <T>(res: Response): Promise<T> => {
	let data: any;
	try {
		data = await res.json();
	} catch {
		return Promise.reject("Invalid server response");
	}

	if (!res.ok) {
		return Promise.reject(data?.message || "Something went wrong");
	}
	return data.data;
};

const getAllJournals = async (): Promise<Journal[]> => {
	try {
		const res = await fetch(
			`${API_BASE_URL}/user-service/api/user/journals`,
			{
				method: "GET",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
			}
		);
		return await handleResponse<Journal[]>(res);
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not fetch journals");
	}
};

const getJournalById = async (id: number): Promise<Journal> => {
	try {
		const res = await fetch(
			`${API_BASE_URL}/user-service/api/journal/${id}`,
			{
				method: "GET",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
			}
		);
		return await handleResponse<Journal>(res);
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not fetch journal");
	}
};

const createJournal = async (
	title: string,
	content: string
): Promise<Journal> => {
	try {
		const res = await fetch(`${API_BASE_URL}/user-service/api/journal`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "include",
			body: JSON.stringify({ title, content }),
		});
		return await handleResponse<Journal>(res);
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not create journal");
	}
};

const deleteJournal = async (id: number): Promise<void> => {
	try {
		const res = await fetch(
			`${API_BASE_URL}/user-service/api/journal/${id}`,
			{
				method: "DELETE",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
			}
		);
		return await handleResponse<void>(res);
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not delete journal");
	}
};

const updateJournal = async (
	id: number,
	title: string,
	content: string
): Promise<Journal> => {
	try {
		const emotionContent = content.replace(/<[^>]+>/g, "");
		const res = await fetch(
			`${API_BASE_URL}/user-service/api/journal/${id}`,
			{
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({ title, content: emotionContent }),
			}
		);
		const updatedJournal = await handleResponse<Journal>(res);
		// Return the journal with the full content (including HTML) for display purposes
		return { ...updatedJournal, content };
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not update journal");
	}
};

const getStreak = async (): Promise<number> => {
	try {
		const res = await fetch(
			`${API_BASE_URL}/user-service/api/user/journal/streak`,
			{
				method: "GET",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
			}
		);
		return await handleResponse<number>(res);
	} catch (err: any) {
		return Promise.reject(err?.toString() || "Could not fetch streak");
	}
};

export {
	getAllJournals,
	getJournalById,
	createJournal,
	deleteJournal,
	updateJournal,
	getStreak,
};
