from typing import List
from ..model import Question


ALL_QUESTIONS: List[Question] = [
    
    # Depression 
    Question("phq1", "Little interest or pleasure in doing things", "depression", 2.843, [0.731, 1.459, 2.189, 1.459, 0.009, 0.724]),
    Question("phq2", "Feeling down, depressed, or hopeless", "depression", 3.456, [0.778, 1.444, 2.143, 1.455, 0.008, 0.711]),
    Question("phq3", "Trouble falling or staying asleep, or sleeping too much", "depression", 2.651, [0.820, 1.490, 1.993, 1.434, 0.008, 0.704]),
    Question("phq4", "Feeling tired or having little energy", "depression", 3.320, [0.717, 1.426, 2.031, 1.391, 0.007, 0.755]),
    Question("phq5", "Poor appetite or overeating", "depression", 2.531, [0.946, 1.658, 2.237, 1.613, 0.012, 0.672]),
    Question("phq6", "Feeling bad about yourself", "depression", 2.813, [0.693, 1.362, 1.879, 1.311, 0.008, 0.733]),
    Question("phq7", "Trouble concentrating on things", "depression", 1.927, [0.982, 1.722, 2.439, 1.714, 0.009, 0.595]),
    Question("phq8", "Moving or speaking so slowly that other people could have noticed", "depression", 2.467, [1.045, 1.688, 2.302, 1.678, 0.006, 0.664]),
    Question("phq9", "Thoughts that you would be better off dead or of hurting yourself", "depression", 2.725, [1.167, 1.701, 2.318, 1.728, 0.012, 0.671]),

    Question("dass3",  "I couldn't seem to experience any positive feeling at all","depression", 2.96016520529847, [-0.626016000858439, 0.431221084603296, 1.11392798032852]),
    Question("dass5",  "I just couldn't seem to get going","depression", 2.00158813122154, [-1.19946321547968, -0.226196279114075, 0.686163851673489]),
    Question("dass10", "I felt that I had nothing to look forward to", "depression", 3.11831386121599, [-0.628922118037176, 0.168607437796976, 0.733273327924278]),
    Question("dass13", "I felt sad and depressed", "depression", 3.34645014058075, [-1.01863192202019, -0.121943333182049, 0.364005228353396]),
    Question("dass16", "I felt that I had lost interest in just about everything", "depression", 2.90656385524300, [-0.82890309669602, 0.0665686890784999, 0.911263377503466]),
    Question("dass17", "I felt I wasn't worth much as a person", "depression", 2.95005971501909, [-0.742747459122929, 0.00787355703293238, 0.716597746701934]),
    Question("dass21", "I felt that life wasn't worthwhile", "depression", 4.19718676174492, [-0.400479735920825, 0.159368655543034, 0.726400479270373]),
    Question("dass24", "I couldn't seem to get any enjoyment out of the things I did", "depression", 2.74221747049558, [-0.886023014581427, 0.199101504549921, 0.882449124604889]),
    Question("dass26", "I felt down-hearted and blue", "depression", 2.25900791065182, [-1.01755288411505, -0.184909947623602, 0.663763259839883]),
    Question("dass31", "I was unable to become enthusiastic about anything", "depression", 2.89915772310697, [-0.704555570489018, 0.109163391627458, 0.790075628716067]),
    Question("dass34", "I felt I was pretty worthless", "depression", 3.24454074362467, [-0.694018790474723, 0.151485621164725, 0.654488691737638]),
    Question("dass37", "I could see nothing in the future to be hopeful about", "depression", 4.53662444694008, [-0.333190086443751, 0.259461598254301, 0.699657445941822]),
    Question("dass38", "I felt that life was meaningless", "depression", 4.38270585856693, [-0.458025423604383, 0.262294138913766, 0.692493689196717]),
    Question("dass42", "I found it difficult to work up the initiative to do things", "depression", 1.94391755384501, [-1.71903918558145, -0.587520900419149, 0.391042213962731]),

    # Anxiety
    Question("dass2", "I was aware of dryness of my mouth", "anxiety", 1.4387, [0.0245, 0.9942, 1.5378]),
    Question("dass4", "I experienced breathing difficulty (eg, excessively rapid breathing, breathlessness in the absence of physical exertion)", "anxiety", 2.3893, [0.0955, 0.7650, 1.4610]),
    Question("dass7", "I had a feeling of shakiness (eg, legs going to give way)", "anxiety", 2.9746, [0.0732, 0.7295, 1.2665]),
    Question("dass9", "I found myself in situations that made me so anxious I was most relieved when they ended", "anxiety", 2.1745, [-0.8524, 0.1163, 0.9575]),
    Question("dass15", "I had a feeling of faintness", "anxiety", 1.9460, [0.0125, 1.0982, 1.6072]),
    Question("dass19", "I perspired noticeably (eg, hands sweaty) in the absence of high temperatures or physical exertion", "anxiety", 1.5623, [-0.0929, 0.9285, 1.8060]),
    Question("dass20", "I felt scared without any good reason", "anxiety", 2.2787, [-0.2745, 0.5250, 1.1716]),
    Question("dass23", "I had difficulty in swallowing", "anxiety", 1.7933, [0.5658, 1.4258, 1.8782]),
    Question("dass25", "I was aware of the action of my heart in the absence of physical exertion (eg, sense of heart rate increase, heart missing a beat)", "anxiety", 1.9041, [-0.4020, 0.6029, 1.2994]),
    Question("dass28", "I felt I was close to panic", "anxiety", 3.1146, [-0.4133, 0.3635, 1.0676]),
    Question("dass30", "I feared that I would be 'thrown' by some trivial but unfamiliar task", "anxiety", 1.5309, [-0.4605, 0.5882, 1.6699]),
    Question("dass36", "I felt terrified", "anxiety", 2.0515, [-0.2184, 0.7684, 1.3881]),
    Question("dass40", "I was worried about situations in which I might panic and make a fool of myself", "anxiety", 2.2268, [-0.5970, 0.1098, 0.8347]),
    Question("dass41", "I experienced trembling (eg, in the hands)", "anxiety", 2.4851, [0.0198, 0.8271, 1.3647]),

    Question("gad1", "Feeling nervous, anxious, or on edge", "anxiety", 2.4575, [-0.3497, 0.9545, 1.6770]),
    Question("gad2", "Not being able to stop or control worrying", "anxiety", 3.8764, [0.0777, 0.9887, 1.6367]),
    Question("gad3", "Worrying too much about different things", "anxiety", 2.7669, [-0.4217, 0.6921, 1.4681]),
    Question("gad4", "Trouble relaxing", "anxiety", 1.8664, [-0.0122, 1.1537, 2.0095]),
    Question("gad5", "Being so restless that it is hard to sit still", "anxiety", 0.9762, [0.8434, 2.2606, 3.3604]),
    Question("gad6", "Becoming easily annoyed or irritable", "anxiety", 0.9300, [-0.6979, 1.3903, 2.8911]),
    Question("gad7", "Feeling afraid as if something awful might happen", "anxiety", 1.8541, [0.3329, 1.3198, 2.1029]),

    # Stress
    Question("dass1", "I found myself getting upset by quite trivial things", "stress", 2.3477, [-0.7822, 0.1917, 1.3174]),
    Question("dass6", "I tended to over-react to situations", "stress", 2.1081, [-0.8843, 0.2532, 1.1154]),
    Question("dass8", "I found it difficult to relax", "stress", 1.8592, [-1.0030, 0.2372, 1.0544]),
    Question("dass11", "I found myself getting upset rather easily", "stress", 3.0429, [-0.9554, -0.0153, 0.9095]),
    Question("dass12", "I felt that I was using a lot of nervous energy", "stress", 1.5058, [-0.7584, 0.2414, 1.2629]),
    Question("dass14", "I found myself getting impatient when I was delayed in any way (eg, elevators, traffic lights, being kept waiting)", "stress", 1.3067, [-0.7649, 0.2912, 1.5206]),
    Question("dass18", "I felt that I was rather touchy", "stress", 1.6969, [-0.7811, 0.3432, 1.1798]),
    Question("dass22", "I found it hard to wind down", "stress", 2.1789, [-0.8551, 0.0887, 1.0002]),
    Question("dass27", "I found that I was very irritable", "stress", 2.5843, [-1.0217, 0.1147, 0.8981]),
    Question("dass29", "I found it hard to calm down after something upset me", "stress", 2.2122, [-0.9288, 0.1344, 1.0291]),
    Question("dass32", "I found it difficult to tolerate interruptions to what I was doing", "stress", 1.7267, [-0.9152, 0.2215, 1.0990]),
    Question("dass33", "I was in a state of nervous tension", "stress", 1.3953, [-1.0328, 0.1248, 1.0230]),
    Question("dass35", "I was intolerant of anything that kept me from getting on with what I was doing", "stress", 1.3375, [-0.7348, 0.5453, 1.8541]),
    Question("dass39", "I found myself getting agitated", "stress", 2.5498, [-1.1003, 0.0821, 0.9092]),

    # Well-being
    Question("swl1", "In most ways my life is close to my ideal", "wellbeing", 3.1124, [-1.4755, -0.5066, -0.0502, 0.2934, 0.9763, 2.1425]),
    Question("swl2", "The conditions of my life are excellent", "wellbeing", 1.9993, [-2.2476, -1.2976, -0.7207, -0.2634, 0.4272, 1.6617]),
    Question("swl3", "I am satisfied with my life", "wellbeing", 3.2946, [-1.6116, -0.9055, -0.4500, -0.0924, 0.4669, 1.4982]),
    Question("swl4", "So far I have gotten the important things I want in life", "wellbeing", 2.2959, [-1.4891, -0.5667, -0.0829, 0.3511, 0.9870, 1.9360]),
    Question("swl5", "If I could live my life over, I would change almost nothing", "wellbeing", 1.5357, [-1.2210, -0.2859, 0.3533, 0.7482, 1.3537, 2.2485]),
]


# Source for PHQ9 Values -> https://pmc.ncbi.nlm.nih.gov/articles/PMC10807143/#Sec18
# Source for GAD7 & SWL5 Values -> https://www.kaggle.com/datasets/petalme/student-anxiety-dataset/data
# Source for DASS42 Values -> 