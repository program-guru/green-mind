// Mock data for testing the chat analysis features
export const mockEmotionData = {
	emotions: [
		{
			timestamp: "2024-01-15T10:00:00Z",
			emotion: "anxiety",
			intensity: 0.8,
		},
		{
			timestamp: "2024-01-15T10:05:00Z",
			emotion: "anxiety",
			intensity: 0.7,
		},
		{
			timestamp: "2024-01-15T10:10:00Z",
			emotion: "calm",
			intensity: 0.3,
		},
		{
			timestamp: "2024-01-15T10:15:00Z",
			emotion: "calm",
			intensity: 0.5,
		},
		{
			timestamp: "2024-01-15T10:20:00Z",
			emotion: "hopeful",
			intensity: 0.6,
		},
		{
			timestamp: "2024-01-15T10:25:00Z",
			emotion: "hopeful",
			intensity: 0.7,
		},
	],
	dominantEmotions: ["anxiety", "calm", "hopeful"],
	emotionalShifts: [
		{ from: "anxiety", to: "calm", timestamp: "2024-01-15T10:10:00Z" },
		{ from: "calm", to: "hopeful", timestamp: "2024-01-15T10:20:00Z" },
	],
};

export const mockSessionSummary = {
	sessionId: 1,
	summary: "In this therapy session, the client discussed their anxiety around work and relationships. The conversation explored coping strategies, including mindfulness techniques and cognitive restructuring. Key insights were gained about identifying triggers and developing healthier thought patterns.",
	topics: [
		"Anxiety",
		"Work Stress",
		"Relationships",
		"Coping Strategies",
		"Mindfulness",
	],
	actionItems: [
		"Practice 5-minute mindfulness exercises daily",
		"Identify and challenge negative thought patterns",
		"Set boundaries at work",
		"Maintain a thought journal",
	],
	emotionalProgress: "Positive improvement noted in anxiety management",
	nextSteps:
		"Continue practicing mindfulness techniques and monitoring thought patterns",
};

// Mock emotion progression data (for timeline)
export const mockEmotionTimeline = {
	labels: ["Message 1", "Message 2", "Message 3", "Message 4", "Message 5"],
	datasets: [
		{
			label: "Joy",
			data: [0.2, 0.4, 0.6, 0.8, 0.85],
			borderColor: "rgb(34, 197, 94)",
			backgroundColor: "rgba(34, 197, 94, 0.2)",
			tension: 0.4,
		},
		{
			label: "Sadness",
			data: [0.7, 0.5, 0.4, 0.3, 0.35],
			borderColor: "rgb(59, 130, 246)",
			backgroundColor: "rgba(59, 130, 246, 0.2)",
			tension: 0.4,
		},
		{
			label: "Fear",
			data: [0.6, 0.45, 0.35, 0.3, 0.25],
			borderColor: "rgb(168, 85, 247)",
			backgroundColor: "rgba(168, 85, 247, 0.2)",
			tension: 0.4,
		},
		{
			label: "Trust",
			data: [0.3, 0.5, 0.6, 0.7, 0.75],
			borderColor: "rgb(249, 115, 22)",
			backgroundColor: "rgba(249, 115, 22, 0.2)",
			tension: 0.4,
		},
	],
};
