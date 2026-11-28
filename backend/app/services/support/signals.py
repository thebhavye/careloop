"""Deterministic text signals shared by escalation rules and the handoff summary."""

import re

HUMAN_REQUEST = re.compile(
    r"\b(human|real person|support agent|talk to (?:someone|a person)|speak to (?:someone|a person)|representative)\b",
    re.IGNORECASE,
)
FRUSTRATION = re.compile(
    r"\b(furious|angry|frustrated|fed up|unacceptable|ridiculous|useless|not helping|waste of time)\b",
    re.IGNORECASE,
)
URGENT_TERMS = re.compile(r"\b(security|fraud|compromised|stolen|urgent|chargeback)\b", re.IGNORECASE)
ACCOUNT_ACTION = re.compile(
    r"\b(?:my|our)\s+(?:account|subscription|invoice|payment|billing|workspace|password|data|plan|renewal|seat|profile|login|organization)\b|"
    r"\b(?:cancel|refund|delete|change)\b.{0,45}\b(?:my|our)\b",
    re.IGNORECASE,
)
