import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}
export function formatDate(
	input: string | undefined,
	options?: Intl.DateTimeFormatOptions
): string {
	if (!input) return "";

	const date = new Date(input);

	if (isNaN(date.getTime())) {
		return input; // fallback if invalid date
	}

	// Default formatting options
	const defaultOptions: Intl.DateTimeFormatOptions = {
		year: "numeric",
		month: "long", // "short" for "Oct", "long" for "October"
		day: "numeric",
	};

	return date.toLocaleDateString(undefined, options || defaultOptions);
}
