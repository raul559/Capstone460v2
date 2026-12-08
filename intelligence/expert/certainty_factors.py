"""MYCIN certainty-factor arithmetic. Matches V1's certainty_factors.py exactly.

A certainty factor (CF) is a belief in [-1, 1]: 1 is certainly true, -1
certainly false, 0 unknown.
"""

from collections.abc import Sequence


def clamp_cf(value: float) -> float:
    return max(-1.0, min(1.0, value))


def cf_and(cfs: Sequence[float]) -> float:
    """AND of premises: as strong as the weakest one. Empty means 0."""
    return min(cfs) if cfs else 0.0


def cf_or(cfs: Sequence[float]) -> float:
    """OR of premises: as strong as the strongest one. Empty means 0."""
    return max(cfs) if cfs else 0.0


def apply_rule(premise_cf: float, rule_cf: float) -> float:
    """A rule passes on its premise belief, scaled by how reliable the rule is."""
    if not 0.0 <= rule_cf <= 1.0:
        raise ValueError(f"rule_cf must be in [0, 1], got {rule_cf}")
    return clamp_cf(premise_cf * rule_cf)


def cf_combine(cf1: float, cf2: float) -> float:
    """Combine two independent beliefs in the same conclusion.

    Agreeing evidence strengthens belief without passing 1; conflicting evidence
    cancels out in proportion. Zero counts as "mixed", as in V1.
    """
    if cf1 > 0 and cf2 > 0:
        return clamp_cf(cf1 + cf2 * (1 - cf1))
    if cf1 < 0 and cf2 < 0:
        return clamp_cf(cf1 + cf2 * (1 + cf1))
    denominator = 1.0 - min(abs(cf1), abs(cf2))
    if denominator == 0:
        # +1 combined with -1: undefined in MYCIN; V1 falls back to the sum.
        return clamp_cf(cf1 + cf2)
    return clamp_cf((cf1 + cf2) / denominator)
