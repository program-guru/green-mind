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

    Question("dass3", "I couldn't seem to experience any positive feeling at all", "depression", 2.5147, [-0.6311, 0.4097, 1.1060]),
    Question("dass5", "I just couldn't seem to get going", "depression", 2.0708, [-1.1646, -0.2184, 0.6415]),
    Question("dass10", "I felt that I had nothing to look forward to", "depression", 2.3640, [-0.6703, 0.1811, 0.7462]),
    Question("dass13", "I felt sad and depressed", "depression", 3.7911, [-0.9587, -0.1224, 0.2965]),
    Question("dass16", "I felt that I had lost interest in just about everything", "depression", 2.2661, [-0.8665, 0.0717, 0.9476]),
    Question("dass17", "I felt I wasn't worth much as a person", "depression", 2.4888, [-0.7541, 0.0197, 0.7263]),
    Question("dass21", "I felt that life wasn't worthwhile", "depression", 2.5962, [-0.4165, 0.1838, 0.7786]),
    Question("dass24", "I couldn't seem to get any enjoyment out of the things I did", "depression", 2.4973, [-0.8743, 0.1821, 0.8567]),
    Question("dass26", "I felt down-hearted and blue", "depression", 2.4791, [-0.9522, -0.1752, 0.6005]),
    Question("dass31", "I was unable to become enthusiastic about anything", "depression", 2.4431, [-0.7126, 0.0961, 0.7873]),
    Question("dass34", "I felt I was pretty worthless", "depression", 2.8864, [-0.6847, 0.1350, 0.6235]),
    Question("dass37", "I could see nothing in the future to be hopeful about", "depression", 3.0723, [-0.3371, 0.2339, 0.6808]),
    Question("dass38", "I felt that life was meaningless", "depression", 2.5735, [-0.4908, 0.2989, 0.7614]),
    Question("dass42", "I found it difficult to work up the initiative to do things", "depression", 2.0129, [-1.6761, -0.5548, 0.3543]),
    
    # Anxiety
    Question("dass2", "I was aware of dryness of my mouth", "anxiety", 1.0942, [0.0423, 1.1710, 1.8079]),
    Question("dass4", "I experienced breathing difficulty (eg, excessively rapid breathing, breathlessness in the absence of physical exertion)", "anxiety", 1.6053, [0.1424, 0.9156, 1.6998]),
    Question("dass7", "I had a feeling of shakiness (eg, legs going to give way)", "anxiety", 2.0673, [0.1343, 0.8517, 1.3979]),
    Question("dass9", "I found myself in situations that made me so anxious I was most relieved when they ended", "anxiety", 1.7091, [-0.9227, 0.1405, 1.0464]),
    Question("dass15", "I had a feeling of faintness", "anxiety", 1.6414, [0.0267, 1.1431, 1.6758]),
    Question("dass19", "I perspired noticeably (eg, hands sweaty) in the absence of high temperatures or physical exertion", "anxiety", 1.3389, [-0.0761, 1.0000, 1.9309]),
    Question("dass20", "I felt scared without any good reason", "anxiety", 2.1101, [-0.2350, 0.5464, 1.1741]),
    Question("dass23", "I had difficulty in swallowing", "anxiety", 1.6402, [0.6134, 1.4895, 1.9284]),
    Question("dass25", "I was aware of the action of my heart in the absence of physical exertion (eg, sense of heart rate increase, heart missing a beat)", "anxiety", 1.5648, [-0.4163, 0.6413, 1.4031]),
    Question("dass28", "I felt I was close to panic", "anxiety", 2.3860, [-0.3963, 0.4254, 1.1203]),
    Question("dass30", "I feared that I would be 'thrown' by some trivial but unfamiliar task", "anxiety", 1.4410, [-0.4509, 0.6100, 1.7134]),
    Question("dass36", "I felt terrified", "anxiety", 2.0156, [-0.1935, 0.7270, 1.3305]),
    Question("dass40", "I was worried about situations in which I might panic and make a fool of myself", "anxiety", 1.8842, [-0.5958, 0.1392, 0.8827]),
    Question("dass41", "I experienced trembling (eg, in the hands)", "anxiety", 1.8950, [0.0614, 0.9307, 1.4922]),

    Question("gad1", "Feeling nervous, anxious, or on edge", "anxiety", 2.4575, [-0.3497, 0.9545, 1.6770]),
    Question("gad2", "Not being able to stop or control worrying", "anxiety", 3.8764, [0.0777, 0.9887, 1.6367]),
    Question("gad3", "Worrying too much about different things", "anxiety", 2.7669, [-0.4217, 0.6921, 1.4681]),
    Question("gad4", "Trouble relaxing", "anxiety", 1.8664, [-0.0122, 1.1537, 2.0095]),
    Question("gad5", "Being so restless that it is hard to sit still", "anxiety", 0.9762, [0.8434, 2.2606, 3.3604]),
    Question("gad6", "Becoming easily annoyed or irritable", "anxiety", 0.9300, [-0.6979, 1.3903, 2.8911]),
    Question("gad7", "Feeling afraid as if something awful might happen", "anxiety", 1.8541, [0.3329, 1.3198, 2.1029]),

    # Stress
    Question("dass1", "I found myself getting upset by quite trivial things", "stress", 1.5583, [-0.9161, 0.2097, 1.5754]),
    Question("dass6", "I tended to over-react to situations", "stress", 1.3074, [-1.1215, 0.3020, 1.4169]),
    Question("dass8", "I found it difficult to relax", "stress", 2.1842, [-0.9399, 0.1767, 0.9388]),
    Question("dass11", "I found myself getting upset rather easily", "stress", 1.8213, [-1.1313, -0.0557, 1.0547]),
    Question("dass12", "I felt that I was using a lot of nervous energy", "stress", 1.6221, [-0.6943, 0.2378, 1.2171]),
    Question("dass14", "I found myself getting impatient when I was delayed in any way (eg, elevators, traffic lights, being kept waiting)", "stress", 0.9765, [-0.9236, 0.3534, 1.8440]),
    Question("dass18", "I felt that I was rather touchy", "stress", 1.1442, [-1.0003, 0.4034, 1.4676]),
    Question("dass22", "I found it hard to wind down", "stress", 1.8711, [-0.8958, 0.0589, 1.0404]),
    Question("dass27", "I found that I was very irritable", "stress", 1.5727, [-1.2472, 0.1165, 1.0822]),
    Question("dass29", "I found it hard to calm down after something upset me", "stress", 1.8523, [-0.9902, 0.1144, 1.0502]),
    Question("dass32", "I found it difficult to tolerate interruptions to what I was doing", "stress", 1.4826, [-0.9779, 0.2315, 1.1860]),
    Question("dass33", "I was in a state of nervous tension", "stress", 1.7109, [-0.9083, 0.1119, 0.9114]),
    Question("dass35", "I was intolerant of anything that kept me from getting on with what I was doing", "stress", 1.1848, [-0.7925, 0.5533, 1.9810]),
    Question("dass39", "I found myself getting agitated", "stress", 1.5604, [-1.3349, 0.0929, 1.1220]),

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