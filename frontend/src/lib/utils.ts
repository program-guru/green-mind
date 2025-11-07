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


export const emotionColors: Record<string, { border: string; background: string }> = {
  admiration: { border: "rgb(236, 72, 153)", background: "rgba(236, 72, 153, 0.2)" },
  amusement: { border: "rgb(250, 204, 21)", background: "rgba(250, 204, 21, 0.2)" },
  anger: { border: "rgb(239, 68, 68)", background: "rgba(239, 68, 68, 0.2)" },
  annoyance: { border: "rgb(251, 146, 60)", background: "rgba(251, 146, 60, 0.2)" },
  approval: { border: "rgb(34, 197, 94)", background: "rgba(34, 197, 94, 0.2)" },
  caring: { border: "rgb(244, 63, 94)", background: "rgba(244, 63, 94, 0.2)" },
  confusion: { border: "rgb(168, 85, 247)", background: "rgba(168, 85, 247, 0.2)" },
  curiosity: { border: "rgb(234, 179, 8)", background: "rgba(234, 179, 8, 0.2)" },
  desire: { border: "rgb(219, 39, 119)", background: "rgba(219, 39, 119, 0.2)" },
  disappointment: { border: "rgb(100, 116, 139)", background: "rgba(100, 116, 139, 0.2)" },
  disapproval: { border: "rgb(239, 68, 68)", background: "rgba(239, 68, 68, 0.2)" },
  disgust: { border: "rgb(101, 163, 13)", background: "rgba(101, 163, 13, 0.2)" },
  embarrassment: { border: "rgb(251, 113, 133)", background: "rgba(251, 113, 133, 0.2)" },
  excitement: { border: "rgb(234, 179, 8)", background: "rgba(234, 179, 8, 0.2)" },
  fear: { border: "rgb(139, 92, 246)", background: "rgba(139, 92, 246, 0.2)" },
  gratitude: { border: "rgb(16, 185, 129)", background: "rgba(16, 185, 129, 0.2)" },
  grief: { border: "rgb(71, 85, 105)", background: "rgba(71, 85, 105, 0.2)" },
  joy: { border: "rgb(250, 204, 21)", background: "rgba(250, 204, 21, 0.2)" },
  love: { border: "rgb(244, 63, 94)", background: "rgba(244, 63, 94, 0.2)" },
  nervousness: { border: "rgb(167, 139, 250)", background: "rgba(167, 139, 250, 0.2)" },
  neutral: { border: "rgb(156, 163, 175)", background: "rgba(156, 163, 175, 0.2)" },
  optimism: { border: "rgb(52, 211, 153)", background: "rgba(52, 211, 153, 0.2)" },
  pride: { border: "rgb(236, 72, 153)", background: "rgba(236, 72, 153, 0.2)" },
  realization: { border: "rgb(147, 197, 253)", background: "rgba(147, 197, 253, 0.2)" },
  relief: { border: "rgb(74, 222, 128)", background: "rgba(74, 222, 128, 0.2)" },
  remorse: { border: "rgb(99, 102, 241)", background: "rgba(99, 102, 241, 0.2)" },
  sadness: { border: "rgb(59, 130, 246)", background: "rgba(59, 130, 246, 0.2)" },
  surprise: { border: "rgb(251, 146, 60)", background: "rgba(251, 146, 60, 0.2)" },
};

