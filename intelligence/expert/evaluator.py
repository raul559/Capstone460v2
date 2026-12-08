"""Forward-chaining rule evaluation with MYCIN certainty factors."""

from collections.abc import Mapping, Sequence

from intelligence.expert.certainty_factors import (
    apply_rule,
    cf_and,
    cf_combine,
    cf_or,
    clamp_cf,
)
from intelligence.expert.types import Rule, TraceStep


def evaluate_rules(
    evidence: Mapping[str, float], rules: Sequence[Rule]
) -> tuple[dict[str, float], tuple[TraceStep, ...]]:
    """Runs each rule once, in order, and returns the final facts and a trace.

    A rule fires only if every premise is already a fact, even for OR (V1
    behavior KI-4, kept in cf-rules-v1). A conclusion reached by several rules
    combines their contributions with cf_combine.
    """
    facts = {name: clamp_cf(cf) for name, cf in evidence.items()}
    trace: list[TraceStep] = []

    for rule in rules:
        if not all(premise in facts for premise in rule.premises):
            continue
        premise_cfs = [facts[premise] for premise in rule.premises]
        premise_cf = (
            cf_and(premise_cfs) if rule.operator == "AND" else cf_or(premise_cfs)
        )
        contrib_cf = apply_rule(premise_cf, rule.rule_cf)

        previous = facts.get(rule.conclusion)
        new = contrib_cf if previous is None else cf_combine(previous, contrib_cf)
        facts[rule.conclusion] = new
        trace.append(TraceStep(rule.id, premise_cf, contrib_cf, previous, new))

    return facts, tuple(trace)
