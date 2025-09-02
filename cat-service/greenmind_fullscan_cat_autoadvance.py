# greenmind_fullscan_cat_autoadvance.py
# GreenMind Full-Scan CAT — one-flow, auto-advance (Streamlit, MAP, no Skip)
# NOTE: Educational demo only. Not a medical diagnosis or treatment tool.

import math
import json
import random
from io import StringIO
import streamlit as st

# -----------------------------------------
# ITEM BANK (6 domains × 15 = 90) • binary (Yes=1/No=0)
# 2PL parameters: a=discrimination, b=difficulty (D=1.7)
# -----------------------------------------
ITEMS = [
    # -------- Depression --------
    {"id": "DEP1","domain": "depression","text": "Over the past 2 weeks, have you often felt down, depressed, or hopeless?","a": 1.20,"b": -0.2},
    {"id": "DEP2","domain": "depression","text": "Have you lost interest or pleasure in things you usually enjoy?","a": 1.15,"b": 0.0},
    {"id": "DEP3","domain": "depression","text": "Do you experience changes in appetite (eating too much or too little)?","a": 1.00,"b": 0.2},
    {"id": "DEP4","domain": "depression","text": "Have you noticed changes in your weight without trying?","a": 0.95,"b": 0.4},
    {"id": "DEP5","domain": "depression","text": "Do you have trouble sleeping (difficulty falling, staying asleep, or oversleeping)?","a": 1.05,"b": 0.1},
    {"id": "DEP6","domain": "depression","text": "Do you often feel tired or have little energy?","a": 0.95,"b": -0.1},
    {"id": "DEP7","domain": "depression","text": "Do you feel slowed down in your movements or speech, noticed by others?","a": 1.10,"b": 0.6},
    {"id": "DEP8","domain": "depression","text": "Do you feel restless or unable to sit still most days?","a": 1.00,"b": 0.3},
    {"id": "DEP9","domain": "depression","text": "Do you often feel worthless or excessively guilty?","a": 1.25,"b": 0.7},
    {"id": "DEP10","domain": "depression","text": "Do you have difficulty concentrating on tasks like reading or watching TV?","a": 1.05,"b": 0.2},
    {"id": "DEP11","domain": "depression","text": "Do you struggle to make decisions, even about small matters?","a": 1.00,"b": 0.4},
    {"id": "DEP12","domain": "depression","text": "Do you feel a lack of motivation to complete daily activities?","a": 1.10,"b": 0.5},
    {"id": "DEP13","domain": "depression","text": "Do you feel that life is not worth living?","a": 1.30,"b": 1.1},
    {"id": "DEP14","domain": "depression","text": "Have you thought about harming yourself or that you would be better off dead?","a": 1.40,"b": 1.3,"critical": True},
    {"id": "DEP15","domain": "depression","text": "Have your depressive symptoms interfered with work, studies, or relationships?","a": 1.10,"b": 0.8},

    # -------- Anxiety --------
    {"id": "ANX1","domain": "anxiety","text": "Over the past 2 weeks, have you felt nervous, anxious, or on edge?","a": 1.15,"b": -0.2},
    {"id": "ANX2","domain": "anxiety","text": "Do you find it difficult to control or stop worrying?","a": 1.20,"b": 0.1},
    {"id": "ANX3","domain": "anxiety","text": "Do you often worry about many different things at once?","a": 1.10,"b": 0.3},
    {"id": "ANX4","domain": "anxiety","text": "Do you find it hard to relax, even in calm situations?","a": 1.00,"b": 0.2},
    {"id": "ANX5","domain": "anxiety","text": "Do you feel restless, as if you cannot sit still?","a": 1.00,"b": 0.0},
    {"id": "ANX6","domain": "anxiety","text": "Do you become easily annoyed or irritable?","a": 0.95,"b": -0.1},
    {"id": "ANX7","domain": "anxiety","text": "Do you experience muscle tension (shoulders, jaw, neck)?","a": 1.05,"b": 0.3},
    {"id": "ANX8","domain": "anxiety","text": "Do you often feel dizzy, sweaty, or shaky when anxious?","a": 1.15,"b": 0.5},
    {"id": "ANX9","domain": "anxiety","text": "Do you experience sudden surges of intense fear or panic?","a": 1.30,"b": 0.7},
    {"id": "ANX10","domain": "anxiety","text": "Do you fear losing control during panic episodes?","a": 1.25,"b": 0.9},
    {"id": "ANX11","domain": "anxiety","text": "Do you avoid certain places or situations because of anxiety?","a": 1.10,"b": 0.6},
    {"id": "ANX12","domain": "anxiety","text": "Do you have trouble sleeping because of worry?","a": 1.00,"b": 0.2},
    {"id": "ANX13","domain": "anxiety","text": "Do you frequently anticipate the worst outcome in situations?","a": 1.10,"b": 0.5},
    {"id": "ANX14","domain": "anxiety","text": "Do your worries interfere with work, study, or relationships?","a": 1.15,"b": 0.8},
    {"id": "ANX15","domain": "anxiety","text": "Have others noticed your anxiety affecting your daily functioning?","a": 1.05,"b": 0.7},

    # -------- ADHD --------
    {"id": "ADH1","domain": "adhd","text": "Do you often fail to pay close attention to details or make careless mistakes?","a": 1.05,"b": 0.1},
    {"id": "ADH2","domain": "adhd","text": "Do you find it difficult to sustain attention on tasks or conversations?","a": 1.10,"b": 0.2},
    {"id": "ADH3","domain": "adhd","text": "Do you frequently avoid or delay tasks that require long mental effort?","a": 1.05,"b": 0.3},
    {"id": "ADH4","domain": "adhd","text": "Do you often leave tasks unfinished once started?","a": 1.00,"b": 0.4},
    {"id": "ADH5","domain": "adhd","text": "Are you easily distracted by external noises or activities?","a": 1.00,"b": 0.2},
    {"id": "ADH6","domain": "adhd","text": "Do you often forget daily obligations (appointments, deadlines)?","a": 1.00,"b": 0.3},
    {"id": "ADH7","domain": "adhd","text": "Do you frequently misplace items like keys, phone, or documents?","a": 0.95,"b": 0.2},
    {"id": "ADH8","domain": "adhd","text": "Do you find it hard to stay organized in work or personal life?","a": 1.10,"b": 0.5},
    {"id": "ADH9","domain": "adhd","text": "Do you often fidget, tap hands/feet, or feel restless?","a": 1.00,"b": 0.1},
    {"id": "ADH10","domain": "adhd","text": "Do you often interrupt others when they are speaking?","a": 1.05,"b": 0.5},
    {"id": "ADH11","domain": "adhd","text": "Do you blurt out answers before questions are completed?","a": 1.05,"b": 0.6},
    {"id": "ADH12","domain": "adhd","text": "Do you find it difficult to wait your turn in group situations?","a": 1.00,"b": 0.4},
    {"id": "ADH13","domain": "adhd","text": "Do you often feel driven by a motor or ‘always on the go’?","a": 1.10,"b": 0.6},
    {"id": "ADH14","domain": "adhd","text": "Do you act impulsively without considering consequences?","a": 1.15,"b": 0.7},
    {"id": "ADH15","domain": "adhd","text": "Have these symptoms affected your work, studies, or relationships?","a": 1.10,"b": 0.8},

    # -------- OCD --------
    {"id": "OCD1","domain": "ocd","text": "Do you have repeated, unwanted thoughts that cause distress (obsessions)?","a": 1.20,"b": 0.3},
    {"id": "OCD2","domain": "ocd","text": "Do you feel compelled to repeat certain actions (checking, washing, ordering)?","a": 1.25,"b": 0.5},
    {"id": "OCD3","domain": "ocd","text": "Do you try to resist these thoughts or actions, but fail?","a": 1.10,"b": 0.6},
    {"id": "OCD4","domain": "ocd","text": "Do your obsessions/compulsions take up more than 1 hour per day?","a": 1.25,"b": 0.9},
    {"id": "OCD5","domain": "ocd","text": "Do you feel anxious if you don’t complete your rituals or routines?","a": 1.10,"b": 0.7},
    {"id": "OCD6","domain": "ocd","text": "Do you wash your hands or clean excessively due to contamination fears?","a": 1.15,"b": 0.5},
    {"id": "OCD7","domain": "ocd","text": "Do you check things repeatedly (doors, appliances, locks)?","a": 1.10,"b": 0.4},
    {"id": "OCD8","domain": "ocd","text": "Do you need things to be arranged in a particular order or symmetry?","a": 1.05,"b": 0.6},
    {"id": "OCD9","domain": "ocd","text": "Do you count, repeat words, or pray to neutralize unwanted thoughts?","a": 1.00,"b": 0.4},
    {"id": "OCD10","domain": "ocd","text": "Do you experience intrusive thoughts about harm coming to you or others?","a": 1.10,"b": 0.8},
    {"id": "OCD11","domain": "ocd","text": "Do you avoid situations that trigger your obsessions?","a": 1.00,"b": 0.6},
    {"id": "OCD12","domain": "ocd","text": "Do compulsions interfere with your work, studies, or relationships?","a": 1.20,"b": 1.0},
    {"id": "OCD13","domain": "ocd","text": "Do you feel ashamed or embarrassed about your thoughts/behaviors?","a": 0.95,"b": 0.5},
    {"id": "OCD14","domain": "ocd","text": "Do others notice or comment on your repetitive behaviors?","a": 0.95,"b": 0.7},
    {"id": "OCD15","domain": "ocd","text": "Do you believe your rituals are excessive, but feel unable to stop?","a": 1.10,"b": 0.9},

    # -------- PTSD --------
    {"id": "PTSD1","domain": "ptsd","text": "Do you experience repeated, distressing memories of a traumatic event?","a": 1.20,"b": 0.5},
    {"id": "PTSD2","domain": "ptsd","text": "Do you have nightmares related to the trauma?","a": 1.15,"b": 0.7},
    {"id": "PTSD3","domain": "ptsd","text": "Do you sometimes feel or act as if the traumatic event is happening again (flashbacks)?","a": 1.30,"b": 1.0},
    {"id": "PTSD4","domain": "ptsd","text": "Do reminders of the trauma cause intense emotional distress?","a": 1.15,"b": 0.8},
    {"id": "PTSD5","domain": "ptsd","text": "Do reminders of the trauma trigger physical reactions (sweating, heart racing)?","a": 1.10,"b": 0.8},
    {"id": "PTSD6","domain": "ptsd","text": "Do you avoid thoughts, feelings, or conversations about the event?","a": 1.10,"b": 0.6},
    {"id": "PTSD7","domain": "ptsd","text": "Do you avoid people, places, or activities that remind you of the trauma?","a": 1.10,"b": 0.7},
    {"id": "PTSD8","domain": "ptsd","text": "Do you struggle to remember important parts of the traumatic event?","a": 1.00,"b": 0.9},
    {"id": "PTSD9","domain": "ptsd","text": "Do you feel detached or estranged from others since the trauma?","a": 1.05,"b": 0.7},
    {"id": "PTSD10","domain": "ptsd","text": "Do you experience persistent negative beliefs about yourself or the world?","a": 1.15,"b": 0.9},
    {"id": "PTSD11","domain": "ptsd","text": "Do you feel excessive blame or guilt related to the event?","a": 1.05,"b": 0.8},
    {"id": "PTSD12","domain": "ptsd","text": "Do you often feel irritable or have angry outbursts?","a": 1.00,"b": 0.6},
    {"id": "PTSD13","domain": "ptsd","text": "Do you feel constantly on guard, watchful, or easily startled?","a": 1.05,"b": 0.7},
    {"id": "PTSD14","domain": "ptsd","text": "Do you have trouble sleeping due to trauma-related thoughts?","a": 1.05,"b": 0.6},
    {"id": "PTSD15","domain": "ptsd","text": "Have these symptoms lasted for more than one month and interfered with daily life?","a": 1.10,"b": 1.1},

    # -------- Addiction --------
    {"id": "ADD1","domain": "addiction","text": "Have you often consumed alcohol or drugs in larger amounts or longer than intended?","a": 1.15,"b": 0.4},
    {"id": "ADD2","domain": "addiction","text": "Do you find it difficult to cut down or stop using substances once started?","a": 1.20,"b": 0.6},
    {"id": "ADD3","domain": "addiction","text": "Do you spend a lot of time obtaining, using, or recovering from substance use?","a": 1.05,"b": 0.5},
    {"id": "ADD4","domain": "addiction","text": "Do you often experience strong cravings or urges to use substances?","a": 1.10,"b": 0.6},
    {"id": "ADD5","domain": "addiction","text": "Has your use led you to neglect responsibilities at work, school, or home?","a": 1.15,"b": 0.8},
    {"id": "ADD6","domain": "addiction","text": "Have you continued to use substances despite causing social or relationship problems?","a": 1.15,"b": 0.9},
    {"id": "ADD7","domain": "addiction","text": "Have you reduced or given up important activities because of substance use?","a": 1.10,"b": 0.9},
    {"id": "ADD8","domain": "addiction","text": "Have you used substances in physically hazardous situations (e.g., driving)?","a": 1.10,"b": 1.0},
    {"id": "ADD9","domain": "addiction","text": "Have you continued to use even when it caused health problems?","a": 1.15,"b": 1.0},
    {"id": "ADD10","domain": "addiction","text": "Do you need larger amounts of substances to get the same effect (tolerance)?","a": 1.00,"b": 0.7},
    {"id": "ADD11","domain": "addiction","text": "Do you experience withdrawal symptoms (shaking, sweating, irritability) when not using?","a": 1.10,"b": 0.9},
    {"id": "ADD12","domain": "addiction","text": "Have you lied to others to hide the extent of your substance use?","a": 1.05,"b": 0.8},
    {"id": "ADD13","domain": "addiction","text": "Have you spent money you couldn’t afford on alcohol or drugs?","a": 1.05,"b": 0.8},
    {"id": "ADD14","domain": "addiction","text": "Have others expressed concern about your drinking or drug use?","a": 1.00,"b": 0.7},
    {"id": "ADD15","domain": "addiction","text": "Have you ever felt your life was unmanageable because of substances?","a": 1.30,"b": 1.2,"critical": True},
]
SUPPORTED_DOMAINS = ["anxiety", "depression", "adhd", "ocd", "ptsd", "addiction"]  # fixed display order

# -----------------------------------------
# IRT / CAT helpers (2PL with D=1.7) — MAP (N(0,1)) for better accuracy
# -----------------------------------------
D = 1.7
PRIOR_MU = 0.0
PRIOR_SIGMA2 = 1.0          # N(0,1) prior
CONF_Z = 1.96               # 95% CI for has_condition decision

def logistic_p(theta: float, a: float, b: float) -> float:
    z = D * a * (theta - b)
    if z >= 0:
        ez = math.exp(-z)
        return 1 / (1 + ez)
    else:
        ez = math.exp(z)
        return ez / (1 + ez)

def item_information(theta: float, a: float, b: float) -> float:
    p = logistic_p(theta, a, b)
    return (D * a) ** 2 * p * (1 - p)

def map_update_theta(theta: float, answered_items, responses_map) -> float:
    """Newton–Raphson on log posterior: logL(theta) + log N(0,1). Stable with few items."""
    if not answered_items:
        return theta
    for _ in range(30):
        grad = 0.0; hess = 0.0
        for it in answered_items:
            y = responses_map[it["id"]]
            p = logistic_p(theta, it["a"], it["b"])
            grad += D * it["a"] * (y - p)
            hess -= (D * it["a"]) ** 2 * p * (1 - p)
        # add N(0,1) prior
        grad += -(theta - PRIOR_MU) / PRIOR_SIGMA2
        hess += -(1.0 / PRIOR_SIGMA2)
        if abs(hess) < 1e-9:
            break
        step = grad / hess
        theta_next = theta - step
        if abs(theta_next - theta) < 1e-3:
            theta = theta_next
            break
        theta = theta_next
    return float(theta)

def test_se(theta: float, answered_items) -> float:
    # posterior SE ≈ 1/sqrt(sum info + 1/prior_var)
    info = sum(item_information(theta, it["a"], it["b"]) for it in answered_items)
    info += 1.0 / PRIOR_SIGMA2
    if info <= 1e-8:
        return 999.0
    return float(1.0 / math.sqrt(info))

def classify_theta(theta: float) -> str:
    if theta <= -0.5: return "None/Minimal"
    if theta <= 0.5:  return "Mild"
    if theta <= 1.5:  return "Moderate"
    return "Severe"

def norm_cdf(z: float) -> float:
    return 0.5 * (1 + math.erf(z / math.sqrt(2.0)))

def choose_next_item(theta: float, domain: str, administered_ids, rng: random.Random, asked_count: int):
    """Max Fisher information; ensure domain critical item is asked by ~3rd question if not seen yet."""
    # if there is a critical item not asked yet, ask it after two items to avoid missing risk
    if asked_count >= 2:
        crit_pool = [it for it in ITEMS if it["domain"] == domain and it.get("critical") and it["id"] not in administered_ids]
        if crit_pool:
            # among critical ones, pick the most informative at current theta
            return max(crit_pool, key=lambda it: item_information(theta, it["a"], it["b"]))
    pool = [it for it in ITEMS if it["domain"] == domain and it["id"] not in administered_ids]
    if not pool:
        return None
    best_info = -1.0
    best = []
    for it in pool:
        info = item_information(theta, it["a"], it["b"])
        if info > best_info + 1e-12:
            best_info = info; best = [it]
        elif abs(info - best_info) <= 1e-12:
            best.append(it)
    return rng.choice(best)

# -----------------------------------------
# CAT engine (per-domain) • no skip / with undo
# -----------------------------------------
class CATEngine:
    def __init__(self, domain: str, target_se=0.32, max_items=12, min_items=6, seed=42):
        self.domain = domain
        self.target_se = target_se
        self.max_items = max_items
        self.min_items = min_items
        self.theta = 0.0
        self.se = 999.0
        self.administered = []     # item ids (acts as a stack for undo)
        self.responses = {}        # item_id -> 0/1
        self.finished = False
        self.crisis = False
        self.current_item_id = None
        self.rng = random.Random(seed)

    def _answered_items(self):
        return [it for it in ITEMS if it["id"] in self.administered]

    def ensure_item(self):
        if self.finished or self.current_item_id is not None:
            return
        nxt = choose_next_item(self.theta, self.domain, self.administered, self.rng, len(self.administered))
        self.current_item_id = nxt["id"] if nxt else None
        if nxt is None:
            self.finished = True

    def _recompute(self):
        """Recompute theta/se from current responses (used after undo)."""
        answered = self._answered_items()
        self.theta = map_update_theta(self.theta, answered, self.responses)
        self.se = test_se(self.theta, answered)

    def answer(self, y: int):
        if self.finished or self.current_item_id is None:
            return
        iid = self.current_item_id
        self.responses[iid] = int(y)
        self.administered.append(iid)
        it = next(x for x in ITEMS if x["id"] == iid)
        if it.get("critical") and y == 1:
            self.crisis = True

        answered = self._answered_items()
        self.theta = map_update_theta(self.theta, answered, self.responses)
        self.se = test_se(self.theta, answered)

        stop_precision = (self.se <= self.target_se and len(self.administered) >= self.min_items)
        stop_length = len(self.administered) >= self.max_items
        nxt = choose_next_item(self.theta, self.domain, self.administered, self.rng, len(self.administered))
        if stop_precision or stop_length or nxt is None:
            self.finished = True
            self.current_item_id = None
        else:
            self.current_item_id = nxt["id"]

    def undo(self):
        """Undo the last response (to fix mis-clicks)."""
        if not self.administered:
            return
        last = self.administered.pop()
        if last in self.responses:
            del self.responses[last]
        self.finished = False
        self.current_item_id = None
        self._recompute()

    def stats(self):
        sev = classify_theta(self.theta)
        z = max(-3.0, min(3.0, self.theta))
        pct = int(round(100 * norm_cdf(z)))
        # 95% CI lower bound; flag only if we are confident the person is above minimal band
        lb = self.theta - CONF_Z * self.se
        has_condition = (lb > -0.5) and (len(self.administered) >= self.min_items)
        return {
            "theta": self.theta, "se": self.se, "severity": sev, "percentile": pct,
            "items": len(self.administered), "has_condition": has_condition, "crisis": self.crisis,
            "ci95_lower": lb, "ci95_upper": self.theta + CONF_Z * self.se,
        }

# -----------------------------------------
# Multi-domain runner
# -----------------------------------------
class MultiCAT:
    def __init__(self, domains, target_se=0.32, max_items=12, min_items=6, seed=42):
        self.domains = list(domains)
        self.engines = {d: CATEngine(d, target_se, max_items, min_items, seed=seed+hash(d)%10000) for d in domains}
        self.order = list(domains)
        self.active = self.order[0] if self.order else None
        self.finished = False

    def current_engine(self):
        return self.engines[self.active] if self.active else None

    def step_to_next_needed(self):
        if self.finished:
            return
        eng = self.current_engine()
        if eng is None:
            self.finished = True
            return
        if not eng.finished:
            eng.ensure_item()
            return
        for d in self.order:
            if not self.engines[d].finished:
                self.active = d
                self.engines[d].ensure_item()
                return
        self.finished = True
        self.active = None

    def all_stats(self):
        return {d: self.engines[d].stats() for d in self.domains}

    def crisis_any(self):
        return any(self.engines[d].crisis for d in self.domains)

# -----------------------------------------
# UI helpers
# -----------------------------------------
def yesno(flag: bool) -> str:
    return "✅ **NO**" if not flag else "⚠️ **YES**"

def verdict_line(domain: str, s: dict) -> str:
    return (f"- **{domain.capitalize()}**: {yesno(s['has_condition'])} · Severity: **{s['severity']}** · "
            f"Items: {s['items']} · θ={s['theta']:.2f}, SE={s['se']:.2f} · CI95=[{s['ci95_lower']:.2f}, {s['ci95_upper']:.2f}]")

# -----------------------------------------
# Streamlit UI (single flow)
# -----------------------------------------
st.set_page_config(page_title="GreenMind Full-Scan CAT", page_icon="🧠", layout="centered")
st.title("🧠 GreenMind CAT Screener — Full Scan (MAP, no Skip)")
st.caption("Educational demo. Not a medical diagnosis or treatment tool. If you are in crisis, contact local emergency services.")

with st.sidebar:
    st.header("Settings")
    target_se = st.slider("Target SE (precision)", 0.20, 0.60, 0.32, 0.01)
    max_items = st.slider("Max items per domain", 5, 20, 12, 1)
    min_items = st.slider("Min items to decide", 2, 12, 6, 1)
    seed = st.number_input("Random seed", value=42, step=1)
    st.markdown("---")
    st.write("Domains: " + ", ".join(d.capitalize() for d in SUPPORTED_DOMAINS))

if "multi" not in st.session_state:
    st.session_state.multi = None

start_col, clear_col = st.columns([1,1])
if start_col.button("Start"):
    st.session_state.multi = MultiCAT(SUPPORTED_DOMAINS, target_se, max_items, min_items, seed)
    st.rerun()
if clear_col.button("Clear"):
    st.session_state.multi = None
    st.rerun()

st.markdown("---")

multi = st.session_state.multi

if multi is None:
    st.info("Press **Start** to begin. Answer YES or NO; the test auto-advances. No skip. Use **Undo last** to correct mis-clicks.")
else:
    multi.step_to_next_needed()
    eng = multi.current_engine()

    if not multi.finished and eng is not None and eng.current_item_id is not None:
        answered_ct = len(eng.administered)
        st.write(f"**Domain:** {eng.domain.capitalize()} • **Answered:** {answered_ct} / {eng.max_items} • **Target SE ≤ {eng.target_se:.2f}**")
        st.progress(min(answered_ct / eng.max_items, 1.0))

        current = next(it for it in ITEMS if it["id"] == eng.current_item_id)
        st.subheader(current["text"])

        # BIG buttons: YES / NO —> auto-advance
        b_yes, b_no, b_undo = st.columns([2,2,1])
        if b_yes.button("YES", use_container_width=True):
            eng.answer(1)
            st.rerun()
        if b_no.button("NO", use_container_width=True):
            eng.answer(0)
            st.rerun()
        if b_undo.button("Undo last", use_container_width=True):
            eng.undo()
            st.rerun()

        st.caption("Tip: click **YES** or **NO**. To fix a mis-click, use **Undo last**.")

    if multi.finished or eng is None:
        all_stats = multi.all_stats()
        st.success("✅ Full scan complete")

        st.markdown("### Quick verdict (YES/NO per domain)")
        flagged = []
        for d in SUPPORTED_DOMAINS:
            s = all_stats[d]
            st.markdown(verdict_line(d, s))
            if s["has_condition"]:
                flagged.append(d.capitalize())

        st.markdown("---")
        if flagged:
            st.warning("**Overall:** Possible concern in → " + ", ".join(flagged))
        else:
            st.success("**Overall:** No domain crossed the demo threshold with 95% confidence.")

        if multi.crisis_any():
            st.error(
                "⚠️ You endorsed at least one critical risk item. If you are in immediate danger, call your local emergency number. "
                "In India, you may contact AASRA (24×7) at +91-9820466726."
            )

        # Downloads
        st.markdown("### Downloads")
        csv_buf = StringIO()
        csv_buf.write("domain,item_id,answer,theta_final,se_final,severity,percentile,ci95_lower,ci95_upper\n")
        for d in SUPPORTED_DOMAINS:
            eng_d = multi.engines[d]
            s = all_stats[d]
            for iid in eng_d.administered:
                csv_buf.write(f"{d},{iid},{eng_d.responses[iid]},{s['theta']:.4f},{s['se']:.4f},{s['severity']},{s['percentile']},{s['ci95_lower']:.4f},{s['ci95_upper']:.4f}\n")
        st.download_button("⬇️ Download all responses (CSV)", csv_buf.getvalue(), file_name="full_scan_responses.csv", mime="text/csv")

        st.download_button(
            "⬇️ Download summary (JSON)",
            json.dumps({"summary": all_stats, "crisis_any": multi.crisis_any()}, indent=2),
            file_name="full_scan_summary.json",
            mime="application/json",
        )

        if st.button("Run again"):
            st.session_state.multi = MultiCAT(SUPPORTED_DOMAINS, target_se, max_items, min_items, seed)
            st.rerun()

st.markdown("---")
st.caption(
    "This demo uses a 2PL IRT CAT with MAP estimation (N(0,1) prior). Next item = max Fisher information "
    "with early safety exposure to any critical items. Stopping by precision/length/exhaustion. "
    "‘Has condition’ requires the 95% CI lower bound to exceed the minimal threshold."
)
