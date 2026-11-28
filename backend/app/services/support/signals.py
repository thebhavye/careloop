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

# ── Sentiment ──────────────────────────────────────────────────────────────
# A small, deterministic lexicon scorer. It is not a model: it exists so that
# sustained negativity escalates even when no single keyword above fires, and
# so the handoff brief can show the trend. Weights are deliberately coarse.

NEGATIVE_TERMS: dict[str, float] = {
    # broken product
    "broken": 1.0, "bug": 0.8, "buggy": 1.0, "crash": 1.0, "crashes": 1.0, "crashed": 1.0,
    "error": 0.7, "errors": 0.7, "fail": 0.9, "fails": 0.9, "failed": 0.9, "failing": 0.9,
    "wrong": 0.8, "lost": 0.9, "missing": 0.7, "slow": 0.6, "stuck": 0.8, "freezes": 0.9,
    "charged": 0.6, "overcharged": 1.2, "double-charged": 1.2,
    # feelings
    "terrible": 1.4, "awful": 1.4, "horrible": 1.4, "worst": 1.5, "hate": 1.4,
    "annoying": 1.0, "annoyed": 1.0, "disappointed": 1.1, "disappointing": 1.1,
    "confused": 0.6, "confusing": 0.7, "upset": 1.1, "sick": 0.9, "tired": 0.7,
    "furious": 1.6, "angry": 1.4, "frustrated": 1.3, "frustrating": 1.3,
    "unacceptable": 1.5, "ridiculous": 1.4, "useless": 1.4, "pointless": 1.2,
    # persistence: weak alone, meaningful in combination
    "still": 0.4, "again": 0.4, "nobody": 0.8, "never": 0.6, "waiting": 0.5, "ignored": 1.2,
}
NEGATIVE_PHRASES: dict[str, float] = {
    "doesn't work": 1.1, "does not work": 1.1, "not working": 1.1, "isn't working": 1.1,
    "stopped working": 1.2, "can't log in": 1.0, "cannot log in": 1.0, "no one": 0.8,
    "waste of time": 1.5, "fed up": 1.4, "not helping": 1.2, "makes no sense": 1.0,
}
POSITIVE_TERMS: dict[str, float] = {
    "thanks": 1.0, "thank": 1.0, "great": 1.0, "perfect": 1.2, "awesome": 1.2, "love": 1.1,
    "helpful": 1.0, "works": 0.6, "worked": 0.8, "solved": 1.1, "fixed": 1.0, "appreciate": 1.1,
    "nice": 0.8, "good": 0.6, "excellent": 1.2, "amazing": 1.2, "brilliant": 1.2,
}
NEGATORS = {"not", "no", "never", "isn't", "wasn't", "don't", "doesn't", "didn't", "hardly"}
_TOKEN = re.compile(r"[a-z][a-z'\-]*")


def sentiment_score(text: str) -> float:
    """Score text from -1 (very negative) to +1 (very positive); 0 is neutral."""
    lowered = text.lower()
    negative = sum(w for phrase, w in NEGATIVE_PHRASES.items() if phrase in lowered)
    positive = 0.0
    tokens = _TOKEN.findall(lowered)
    for index, token in enumerate(tokens):
        negated = any(t in NEGATORS for t in tokens[max(0, index - 2):index])
        if token in POSITIVE_TERMS:
            if negated:  # "not helpful", "doesn't work great"
                negative += POSITIVE_TERMS[token]
            else:
                positive += POSITIVE_TERMS[token]
        elif token in NEGATIVE_TERMS and not negated:
            negative += NEGATIVE_TERMS[token]
    if negative > 0:
        # Emphasis amplifies negativity: "!!", or shouting in capitals.
        shouted = sum(1 for word in text.split() if len(word) > 3 and word.isupper())
        negative *= 1 + min(0.5, 0.25 * text.count("!") + 0.25 * shouted)
    raw = positive - negative
    return max(-1.0, min(1.0, raw / 2.5))


def sentiment_label(score: float) -> str:
    if score <= -0.3:
        return "negative"
    if score >= 0.3:
        return "positive"
    return "neutral"
