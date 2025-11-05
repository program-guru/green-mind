from typing import List
from app.models.dto import Question


ALL_QUESTIONS: List[Question] = [
    Question(id="phq1", text="Little interest or pleasure in doing things", disorder="depression", a=2.843, b=[0.731, 1.459, 2.189]),
    Question(id="phq2", text="Feeling down, depressed, or hopeless", disorder="depression", a=3.456, b=[0.778, 1.444, 2.143]),
    Question(id="phq3", text="Trouble falling or staying asleep or sleeping too much", disorder="depression", a=2.651, b=[0.820, 1.490, 1.993]),
    Question(id="phq4", text="Feeling tired or having little energy", disorder="depression", a=3.320, b=[0.717, 1.426, 2.031]),
    Question(id="phq5", text="Poor appetite or overeating", disorder="depression", a=2.531, b=[0.946, 1.658, 2.237]),
    Question(id="phq6", text="Feeling bad about yourself, that you are a failure, or that you have let yourself or your family down", disorder="depression", a=2.813, b=[0.693, 1.362, 1.879]),
    Question(id="phq7", text="Trouble concentrating on things, such as reading or watching television", disorder="depression", a=1.927, b=[0.982, 1.722, 2.439]),
    Question(id="phq8", text="Moving or speaking so slowly that other people could have noticed", disorder="depression", a=2.467, b=[1.045, 1.688, 2.302]),
    Question(id="phq9", text="Thoughts that you would be better off dead or of hurting yourself in some way", disorder="depression", a=2.725, b=[1.167, 1.701, 2.318]),

    Question(id="dass3", text="I couldn't seem to experience any positive feeling at all", disorder="depression", a=2.96016520529847, b=[-0.626016000858439, 0.431221084603296, 1.11392798032852]),
    Question(id="dass5", text="I just couldn't seem to get going", disorder="depression", a=2.00158813122154, b=[-1.19946321547968, -0.226196279114075, 0.686163851673489]),
    Question(id="dass10", text="I felt that I had nothing to look forward to", disorder="depression", a=3.11831386121599, b=[-0.628922118037176, 0.168607437796976, 0.733273327924278]),
    Question(id="dass13", text="I felt sad and depressed", disorder="depression", a=3.34645014058075, b=[-1.01863192202019, -0.121943333182049, 0.364005228353396]),
    Question(id="dass16", text="I felt that I had lost interest in just about everything", disorder="depression", a=2.90656385524300, b=[-0.82890309669602, 0.0665686890784999, 0.911263377503466]),
    Question(id="dass17", text="I felt I wasn't worth much as a person", disorder="depression", a=2.95005971501909, b=[-0.742747459122929, 0.00787355703293238, 0.716597746701934]),
    Question(id="dass21", text="I felt that life wasn't worthwhile", disorder="depression", a=4.19718676174492, b=[-0.400479735920825, 0.159368655543034, 0.726400479270373]),
    Question(id="dass24", text="I couldn't seem to get any enjoyment out of the things I did", disorder="depression", a=2.74221747049558, b=[-0.886023014581427, 0.199101504549921, 0.882449124604889]),
    Question(id="dass26", text="I felt down-hearted and blue", disorder="depression", a=2.25900791065182, b=[-1.01755288411505, -0.184909947623602, 0.663763259839883]),
    Question(id="dass31", text="I was unable to become enthusiastic about anything", disorder="depression", a=2.89915772310697, b=[-0.704555570489018, 0.109163391627458, 0.790075628716067]),
    Question(id="dass34", text="I felt I was pretty worthless", disorder="depression", a=3.24454074362467, b=[-0.694018790474723, 0.151485621164725, 0.654488691737638]),
    Question(id="dass37", text="I could see nothing in the future to be hopeful about", disorder="depression", a=4.53662444694008, b=[-0.333190086443751, 0.259461598254301, 0.699657445941822]),
    Question(id="dass38", text="I felt that life was meaningless", disorder="depression", a=4.38270585856693, b=[-0.458025423604383, 0.262294138913766, 0.692493689196717]),
    Question(id="dass42", text="I found it difficult to work up the initiative to do things", disorder="depression", a=1.94391755384501, b=[-1.71903918558145, -0.587520900419149, 0.391042213962731]),

    # Anxiety
    Question(id="dass2", text="I was aware of dryness of my mouth", disorder="anxiety", a=1.4387, b=[0.0245, 0.9942, 1.5378]),
    Question(id="dass4", text="I experienced breathing difficulty (eg, excessively rapid breathing, breathlessness in the absence of physical exertion)", disorder="anxiety", a=2.3893, b=[0.0955, 0.7650, 1.4610]),
    Question(id="dass7", text="I had a feeling of shakiness (eg, legs going to give way)", disorder="anxiety", a=2.9746, b=[0.0732, 0.7295, 1.2665]),
    Question(id="dass9", text="I found myself in situations that made me so anxious I was most relieved when they ended", disorder="anxiety", a=2.1745, b=[-0.8524, 0.1163, 0.9575]),
    Question(id="dass15", text="I had a feeling of faintness", disorder="anxiety", a=1.9460, b=[0.0125, 1.0982, 1.6072]),
    Question(id="dass19", text="I perspired noticeably (eg, hands sweaty) in the absence of high temperatures or physical exertion", disorder="anxiety", a=1.5623, b=[-0.0929, 0.9285, 1.8060]),
    Question(id="dass20", text="I felt scared without any good reason", disorder="anxiety", a=2.2787, b=[-0.2745, 0.5250, 1.1716]),
    Question(id="dass23", text="I had difficulty in swallowing", disorder="anxiety", a=1.7933, b=[0.5658, 1.4258, 1.8782]),
    Question(id="dass25", text="I was aware of the action of my heart in the absence of physical exertion (eg, sense of heart rate increase, heart missing a beat)", disorder="anxiety", a=1.9041, b=[-0.4020, 0.6029, 1.2994]),
    Question(id="dass28", text="I felt I was close to panic", disorder="anxiety", a=3.1146, b=[-0.4133, 0.3635, 1.0676]),
    Question(id="dass30", text="I feared that I would be 'thrown' by some trivial but unfamiliar task", disorder="anxiety", a=1.5309, b=[-0.4605, 0.5882, 1.6699]),
    Question(id="dass36", text="I felt terrified", disorder="anxiety", a=2.0515, b=[-0.2184, 0.7684, 1.3881]),
    Question(id="dass40", text="I was worried about situations in which I might panic and make a fool of myself", disorder="anxiety", a=2.2268, b=[-0.5970, 0.1098, 0.8347]),
    Question(id="dass41", text="I experienced trembling (eg, in the hands)", disorder="anxiety", a=2.4851, b=[0.0198, 0.8271, 1.3647]),

    Question(id="gad1", text="Feeling nervous, anxious, or on edge", disorder="anxiety", a=2.4575, b=[-0.3497, 0.9545, 1.6770]),
    Question(id="gad2", text="Not being able to stop or control worrying", disorder="anxiety", a=3.8764, b=[0.0777, 0.9887, 1.6367]),
    Question(id="gad3", text="Worrying too much about different things", disorder="anxiety", a=2.7669, b=[-0.4217, 0.6921, 1.4681]),
    Question(id="gad4", text="Trouble relaxing", disorder="anxiety", a=1.8664, b=[-0.0122, 1.1537, 2.0095]),
    Question(id="gad5", text="Being so restless that it is hard to sit still", disorder="anxiety", a=0.9762, b=[0.8434, 2.2606, 3.3604]),
    Question(id="gad6", text="Becoming easily annoyed or irritable", disorder="anxiety", a=0.9300, b=[-0.6979, 1.3903, 2.8911]),
    Question(id="gad7", text="Feeling afraid as if something awful might happen", disorder="anxiety", a=1.8541, b=[0.3329, 1.3198, 2.1029]),

    # Stress
    Question(id="dass1", text="I found myself getting upset by quite trivial things", disorder="stress", a=2.3477, b=[-0.7822, 0.1917, 1.3174]),
    Question(id="dass6", text="I tended to over-react to situations", disorder="stress", a=2.1081, b=[-0.8843, 0.2532, 1.1154]),
    Question(id="dass8", text="I found it difficult to relax", disorder="stress", a=1.8592, b=[-1.0030, 0.2372, 1.0544]),
    Question(id="dass11", text="I found myself getting upset rather easily", disorder="stress", a=3.0429, b=[-0.9554, -0.0153, 0.9095]),
    Question(id="dass12", text="I felt that I was using a lot of nervous energy", disorder="stress", a=1.5058, b=[-0.7584, 0.2414, 1.2629]),
    Question(id="dass14", text="I found myself getting impatient when I was delayed in any way (eg, elevators, traffic lights, being kept waiting)", disorder="stress", a=1.3067, b=[-0.7649, 0.2912, 1.5206]),
    Question(id="dass18", text="I felt that I was rather touchy", disorder="stress", a=1.6969, b=[-0.7811, 0.3432, 1.1798]),
    Question(id="dass22", text="I found it hard to wind down", disorder="stress", a=2.1789, b=[-0.8551, 0.0887, 1.0002]),
    Question(id="dass27", text="I found that I was very irritable", disorder="stress", a=2.5843, b=[-1.0217, 0.1147, 0.8981]),
    Question(id="dass29", text="I found it hard to calm down after something upset me", disorder="stress", a=2.2122, b=[-0.9288, 0.1344, 1.0291]),
    Question(id="dass32", text="I found it difficult to tolerate interruptions to what I was doing", disorder="stress", a=1.7267, b=[-0.9152, 0.2215, 1.0990]),
    Question(id="dass33", text="I was in a state of nervous tension", disorder="stress", a=1.3953, b=[-1.0328, 0.1248, 1.0230]),
    Question(id="dass35", text="I was intolerant of anything that kept me from getting on with what I was doing", disorder="stress", a=1.3375, b=[-0.7348, 0.5453, 1.8541]),
    Question(id="dass39", text="I found myself getting agitated", disorder="stress", a=2.5498, b=[-1.1003, 0.0821, 0.9092]),

    # Well-being
    Question(id="swl1", text="In most ways my life is close to my ideal", disorder="wellbeing", a=3.1124, b=[-1.4755, -0.5066, -0.0502, 0.2934, 0.9763, 2.1425]),
    Question(id="swl2", text="The conditions of my life are excellent", disorder="wellbeing", a=1.9993, b=[-2.2476, -1.2976, -0.7207, -0.2634, 0.4272, 1.6617]),
    Question(id="swl3", text="I am satisfied with my life", disorder="wellbeing", a=3.2946, b=[-1.6116, -0.9055, -0.4500, -0.0924, 0.4669, 1.4982]),
    Question(id="swl4", text="So far I have gotten the important things I want in life", disorder="wellbeing", a=2.2959, b=[-1.4891, -0.5667, -0.0829, 0.3511, 0.9870, 1.9360]),
    Question(id="swl5", text="If I could live my life over, I would change almost nothing", disorder="wellbeing", a=1.5357, b=[-1.2210, -0.2859, 0.3533, 0.7482, 1.3537, 2.2485]),
]


# Source for PHQ9 Values -> https://pmc.ncbi.nlm.nih.gov/articles/PMC10807143/#Sec18
# Source for GAD7 & SWL5 Values -> https://www.kaggle.com/datasets/petalme/student-anxiety-dataset/data
