# app/irt/grm.py
import math
from typing import List, Tuple, Optional, Sequence, Dict, Any

import numpy as np

_EPS = 1e-12


def p_ge_k(theta: np.ndarray, a: float, b: float) -> np.ndarray:
    """
    Probability of scoring >= category k (the cumulative probability) for GRM:
    logistic(a * (theta - b))
    theta: scalar or 1D np.ndarray
    returns same shape as theta
    """
    return 1.0 / (1.0 + np.exp(-a * (theta - b)))


def p_category(theta: np.ndarray, a: float, b_list: Sequence[float]) -> np.ndarray:
    """
    Return category probabilities P(Y = k | theta) for a graded response item.
    - theta: scalar or 1D array (shape (T,))
    - a: discrimination
    - b_list: thresholds [b1, b2, ..., b_m] where number of categories = m+1
    Returns: array shape (T, C) where C = len(b_list) + 1
    """
    theta = np.atleast_1d(theta)
    m = len(b_list)
    # compute P(>=k) for k = 1..m
    p_ge = np.zeros((m, theta.shape[0]))
    for i, b in enumerate(b_list):
        p_ge[i] = p_ge_k(theta, a, b)
    # categories: P0 = 1 - P>=1, Pk = P>=k - P>=(k+1), Pm = P>=m
    C = m + 1
    probs = np.zeros((theta.shape[0], C))
    if m == 0:
        probs[:, 0] = 1.0
        return probs
    probs[:, 0] = 1.0 - p_ge[0]
    for k in range(1, m):
        probs[:, k] = p_ge[k - 1] - p_ge[k]
    probs[:, m] = p_ge[-1]
    # numeric safety
    probs = np.clip(probs, _EPS, 1.0)
    # renormalize rows to sum to 1
    row_sums = probs.sum(axis=1, keepdims=True)
    probs = probs / row_sums
    return probs


def _normal_pdf(x: np.ndarray, mu: float = 0.0, sigma: float = 1.0) -> np.ndarray:
    coef = 1.0 / (sigma * math.sqrt(2 * math.pi))
    exp_term = np.exp(-0.5 * ((x - mu) / sigma) ** 2)
    return coef * exp_term


def eap_estimate(
    items: List[Any],
    answers: List[int],
    grid: Optional[np.ndarray] = None,
    prior_mu: float = 0.0,
    prior_sigma: float = 1.0,
) -> Tuple[float, float, np.ndarray, np.ndarray]:
    """
    Compute EAP estimate and SE for a single domain using the GRM.
    - items: list of Question-like objects; each must expose .a and .b (list)
    - answers: list of observed integer category responses (0..C-1), same length as items
    - grid: optional theta grid (1D numpy array). Default -4..4 step 0.1
    Returns: (theta_eap, se, grid, posterior)
    """
    if grid is None:
        grid = np.arange(-4.0, 4.001, 0.1)

    grid = np.asarray(grid)
    log_prior = np.log(_normal_pdf(grid, prior_mu, prior_sigma) + _EPS)

    # compute log-likelihood for each theta on grid
    log_likelihood = np.zeros_like(grid, dtype=float)
    for item, ans in zip(items, answers):
        a = float(item.a)
        b = list(item.b)
        probs = p_category(grid, a, b)  # shape (T, C)
        # ans might be out of range; safe-guard:
        C = probs.shape[1]
        if ans < 0 or ans >= C:
            # penalize impossible answer with tiny prob
            log_likelihood += np.log(_EPS)
        else:
            # add log prob of observed category across theta grid
            log_likelihood += np.log(probs[:, ans] + _EPS)

    # posterior (unnormalized) in log space: log_post = log_prior + log_likelihood
    log_post_unnorm = log_prior + log_likelihood
    # numeric stability: subtract max before exponentiating
    log_post_unnorm_shifted = log_post_unnorm - np.max(log_post_unnorm)
    post_unnorm = np.exp(log_post_unnorm_shifted)
    post_sum = np.sum(post_unnorm)
    if post_sum <= 0:
        posterior = np.ones_like(post_unnorm) / post_unnorm.size
    else:
        posterior = post_unnorm / post_sum

    theta_eap = float(np.sum(grid * posterior))
    var = float(np.sum(((grid - theta_eap) ** 2) * posterior))
    se = math.sqrt(max(var, 0.0))
    return theta_eap, se, grid, posterior


def fisher_information(theta: float, item: Any, delta: float = 1e-4) -> float:
    """
    Compute Fisher information for a single item at scalar theta.
    Uses numeric derivative of category probabilities (central difference).
    Formula: I(theta) = sum_k ( (dP_k/dtheta)^2 / P_k )
    """
    t = np.array([theta], dtype=float)
    probs = p_category(t, float(item.a), list(item.b))[0]  # shape (C,)
    # central difference derivative
    t_plus = np.array([theta + delta], dtype=float)
    t_minus = np.array([theta - delta], dtype=float)
    probs_plus = p_category(t_plus, float(item.a), list(item.b))[0]
    probs_minus = p_category(t_minus, float(item.a), list(item.b))[0]
    dpk = (probs_plus - probs_minus) / (2.0 * delta)
    # avoid division by zero
    info = 0.0
    for dp, pk in zip(dpk, probs):
        if pk <= _EPS:
            continue
        info += (dp ** 2) / pk
    return float(info)


def batch_fisher_information(thetas: np.ndarray, items: List[Any], delta: float = 1e-4) -> np.ndarray:
    """
    Compute Fisher information for each (theta, item) pair.
    Returns an array of shape (len(items), len(thetas)) with information values.
    """
    thetas = np.atleast_1d(thetas)
    infos = np.zeros((len(items), thetas.size), dtype=float)
    for i, item in enumerate(items):
        # compute probs at t, t+delta, t-delta in vectorized form
        probs = p_category(thetas, float(item.a), list(item.b))  # (T, C)
        probs_plus = p_category(thetas + delta, float(item.a), list(item.b))
        probs_minus = p_category(thetas - delta, float(item.a), list(item.b))
        dpk = (probs_plus - probs_minus) / (2.0 * delta)  # (T, C)
        # sum over categories
        with np.errstate(divide="ignore", invalid="ignore"):
            info_t = np.sum((dpk ** 2) / (probs + _EPS), axis=1)
        infos[i, :] = info_t
    return infos