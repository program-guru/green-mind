export interface Question {
    id: string;
    text: string;
    disorder: string;
}

export const ALL_QUESTIONS: Question[] = [
    // Depression questions
    { id: "phq1", text: "Little interest or pleasure in doing things", disorder: "depression" },
    { id: "phq2", text: "Feeling down, depressed, or hopeless", disorder: "depression" },
    { id: "phq3", text: "Trouble falling or staying asleep or sleeping too much", disorder: "depression" },
    { id: "phq4", text: "Feeling tired or having little energy", disorder: "depression" },
    { id: "phq5", text: "Poor appetite or overeating", disorder: "depression" },
    { id: "phq6", text: "Feeling bad about yourself, that you are a failure, or that you have let yourself or your family down", disorder: "depression" },
    { id: "phq7", text: "Trouble concentrating on things, such as reading or watching television", disorder: "depression" },
    { id: "phq8", text: "Moving or speaking so slowly that other people could have noticed", disorder: "depression" },
    { id: "phq9", text: "Thoughts that you would be better off dead or of hurting yourself in some way", disorder: "depression" },
    { id: "dass3", text: "I couldn't seem to experience any positive feeling at all", disorder: "depression" },
    { id: "dass5", text: "I just couldn't seem to get going", disorder: "depression" },
    { id: "dass10", text: "I felt that I had nothing to look forward to", disorder: "depression" },
    { id: "dass13", text: "I felt sad and depressed", disorder: "depression" },
    { id: "dass16", text: "I felt that I had lost interest in just about everything", disorder: "depression" },
    { id: "dass17", text: "I felt I wasn't worth much as a person", disorder: "depression" },
    { id: "dass21", text: "I felt that life wasn't worthwhile", disorder: "depression" },
    { id: "dass24", text: "I couldn't seem to get any enjoyment out of the things I did", disorder: "depression" },
    { id: "dass26", text: "I felt down-hearted and blue", disorder: "depression" },
    { id: "dass31", text: "I was unable to become enthusiastic about anything", disorder: "depression" },
    { id: "dass34", text: "I felt I was pretty worthless", disorder: "depression" },
    { id: "dass37", text: "I could see nothing in the future to be hopeful about", disorder: "depression" },
    { id: "dass38", text: "I felt that life was meaningless", disorder: "depression" },
    { id: "dass42", text: "I found it difficult to work up the initiative to do things", disorder: "depression" },

    // Anxiety questions
    { id: "dass2", text: "I was aware of dryness of my mouth", disorder: "anxiety" },
    { id: "dass4", text: "I experienced breathing difficulty (eg, excessively rapid breathing, breathlessness in the absence of physical exertion)", disorder: "anxiety" },
    { id: "dass7", text: "I had a feeling of shakiness (eg, legs going to give way)", disorder: "anxiety" },
    { id: "dass9", text: "I found myself in situations that made me so anxious I was most relieved when they ended", disorder: "anxiety" },
    { id: "dass15", text: "I had a feeling of faintness", disorder: "anxiety" },
    { id: "dass19", text: "I perspired noticeably (eg, hands sweaty) in the absence of high temperatures or physical exertion", disorder: "anxiety" },
    { id: "dass20", text: "I felt scared without any good reason", disorder: "anxiety" },
    { id: "dass23", text: "I had difficulty in swallowing", disorder: "anxiety" },
    { id: "dass25", text: "I was aware of the action of my heart in the absence of physical exertion (eg, sense of heart rate increase, heart missing a beat)", disorder: "anxiety" },
    { id: "dass28", text: "I felt I was close to panic", disorder: "anxiety" },
    { id: "dass30", text: "I feared that I would be 'thrown' by some trivial but unfamiliar task", disorder: "anxiety" },
    { id: "dass36", text: "I felt terrified", disorder: "anxiety" },
    { id: "dass40", text: "I was worried about situations in which I might panic and make a fool of myself", disorder: "anxiety" },
    { id: "dass41", text: "I experienced trembling (eg, in the hands)", disorder: "anxiety" },
    { id: "gad1", text: "Feeling nervous, anxious, or on edge", disorder: "anxiety" },
    { id: "gad2", text: "Not being able to stop or control worrying", disorder: "anxiety" },
    { id: "gad3", text: "Worrying too much about different things", disorder: "anxiety" },
    { id: "gad4", text: "Trouble relaxing", disorder: "anxiety" },
    { id: "gad5", text: "Being so restless that it is hard to sit still", disorder: "anxiety" },
    { id: "gad6", text: "Becoming easily annoyed or irritable", disorder: "anxiety" },
    { id: "gad7", text: "Feeling afraid as if something awful might happen", disorder: "anxiety" },

    // Stress questions
    { id: "dass1", text: "I found myself getting upset by quite trivial things", disorder: "stress" },
    { id: "dass6", text: "I tended to over-react to situations", disorder: "stress" },
    { id: "dass8", text: "I found it difficult to relax", disorder: "stress" },
    { id: "dass11", text: "I found myself getting upset rather easily", disorder: "stress" },
    { id: "dass12", text: "I felt that I was using a lot of nervous energy", disorder: "stress" },
    { id: "dass14", text: "I found myself getting impatient when I was delayed in any way (eg, elevators, traffic lights, being kept waiting)", disorder: "stress" },
    { id: "dass18", text: "I felt that I was rather touchy", disorder: "stress" },
    { id: "dass22", text: "I found it hard to wind down", disorder: "stress" },
    { id: "dass27", text: "I found that I was very irritable", disorder: "stress" },
    { id: "dass29", text: "I found it hard to calm down after something upset me", disorder: "stress" },
    { id: "dass32", text: "I found it difficult to tolerate interruptions to what I was doing", disorder: "stress" },
    { id: "dass33", text: "I was in a state of nervous tension", disorder: "stress" },
    { id: "dass35", text: "I was intolerant of anything that kept me from getting on with what I was doing", disorder: "stress" },
    { id: "dass39", text: "I found myself getting agitated", disorder: "stress" },

    // Wellbeing questions
    { id: "swl1", text: "In most ways my life is close to my ideal", disorder: "wellbeing" },
    { id: "swl2", text: "The conditions of my life are excellent", disorder: "wellbeing" },
    { id: "swl3", text: "I am satisfied with my life", disorder: "wellbeing" },
    { id: "swl4", text: "So far I have gotten the important things I want in life", disorder: "wellbeing" },
    { id: "swl5", text: "If I could live my life over, I would change almost nothing", disorder: "wellbeing" }
];
