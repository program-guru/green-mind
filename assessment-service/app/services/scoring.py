# app/services/scoring.py
import numpy as np
from typing import List, Dict, Any
from types import SimpleNamespace
from app.irt import grm


class IRTScoring:
    """
    Wrapper class for GRM-based scoring, Fisher information, and EAP estimation.
    Accepts items as pydantic models OR plain dicts.
    """

    def __init__(self):
        pass

    def _as_item_obj(self, item: Any) -> Any:
        """
        Convert item (dict or object) to an object with .a and .b attributes
        so grm functions work consistently.
        """
        if isinstance(item, dict):
            a = item.get("a") or item.get("discrimination") or item.get("d")  # flexible key checks
            b = item.get("b") or item.get("thresholds") or []
            return SimpleNamespace(a=a, b=b)
        # assume it already has .a and .b
        return item

    def compute_eap(self, items: List[Any], responses: List[int]) -> Dict[str, float]:
        """
        Estimate theta (ability) and SE using EAP for a given domain.
        Items can be dicts or objects; function will adapt.
        """
        if not items or not responses:
            return {"theta": 0.0, "se": 1.0}

        # convert to objects expected by grm.eap_estimate
        item_objs = [self._as_item_obj(it) for it in items]
        theta_hat, se, _, _ = grm.eap_estimate(item_objs, responses)
        return {"theta": float(theta_hat), "se": float(se)}

    def fisher_information(self, theta: float, item: Any) -> float:
        """
        Compute Fisher information for a single item.
        Accepts item as dict or object.
        """
        item_obj = self._as_item_obj(item)
        return grm.fisher_information(theta, item_obj)
    
    def calculate_risk_level(self, theta: float) -> str:
        """
        Calculate risk level based on theta value.
        Using standard deviations from mean (theta is already normalized):
        - Normal: within 1 SD
        - Mild: 1-2 SD
        - Moderate: 2-3 SD
        - Severe: > 3 SD
        """
        abs_theta = abs(theta)
        if abs_theta <= 1.0:
            return "normal"
        elif abs_theta <= 2.0:
            return "mild"
        elif abs_theta <= 3.0:
            return "moderate"
        else:
            return "severe"