import numpy as np
from typing import List, Dict, Any
from app.irt import grm


class IRTScoring:
    """
    Wrapper class for GRM-based scoring, Fisher information, and EAP estimation.
    Supports domain-specific theta estimation and precision tracking.
    """

    def __init__(self):
        pass

    def compute_eap(self, items: List[Any], responses: List[int]) -> Dict[str, float]:
        """
        Estimate theta (ability) and SE using EAP for a given domain.
        Each `item` must have .a and .b attributes.
        """
        if not items or not responses:
            return {"theta": 0.0, "se": 1.0}

        theta_hat, se, _, _ = grm.eap_estimate(items, responses)
        return {"theta": float(theta_hat), "se": float(se)}

    def fisher_information(self, theta: float, item: Any) -> float:
        """
        Compute Fisher information for a single item.
        """
        return grm.fisher_information(theta, item)

    def batch_information(self, thetas: np.ndarray, items: List[Any]) -> np.ndarray:
        """
        Vectorized Fisher information for efficiency.
        """
        return grm.batch_fisher_information(thetas, items)