"""Recursive boundary-aware splitter preserving source positions and headings."""

import re
from dataclasses import dataclass

from app.services.knowledge.documents import clean_text

CHUNKER_VERSION = "boundary-v4"


@dataclass(frozen=True)
class TextChunk:
    index: int
    content: str
    section: str | None
    metadata: dict[str, str | int | None]


def _find_boundary(text: str, start: int, limit: int, separators: tuple[str, ...], depth: int = 0) -> int:
    """Find the strongest available boundary, recursively falling back to finer ones."""
    if depth >= len(separators):
        return limit
    separator = separators[depth]
    boundary = text.rfind(separator, start + 1, limit)
    if boundary > start:
        return boundary + len(separator)
    return _find_boundary(text, start, limit, separators, depth + 1)


def split_document(
    text: str, *, source: str, chunk_size: int = 900, chunk_overlap: int = 120
) -> list[TextChunk]:
    if chunk_size < 1 or chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError("chunk_size must be positive and overlap must be in [0, chunk_size)")
    cleaned = clean_text(text)
    if not cleaned:
        return []

    heading_matches = list(
        re.finditer(r"^#{1,6}[ \t]+([^\r\n]+?)[ \t]*$", cleaned, re.MULTILINE)
    )
    chunks: list[TextChunk] = []
    start = 0
    separators = ("\n\n", "\n", ". ", " ")
    while start < len(cleaned):
        limit = min(start + chunk_size, len(cleaned))
        end = limit if limit == len(cleaned) else _find_boundary(cleaned, start, limit, separators)
        if end - start < max(1, chunk_size // 2):
            end = limit
        if end <= start:
            end = limit
        raw = cleaned[start:end].strip()
        actual_start = start + (len(cleaned[start:end]) - len(cleaned[start:end].lstrip()))
        actual_end = actual_start + len(raw)
        if raw:
            section = None
            for heading in heading_matches:
                if heading.start() > actual_end:
                    break
                if heading.start() < actual_end:
                    section = heading.group(1).strip()
            chunks.append(
                TextChunk(
                    index=len(chunks),
                    content=raw,
                    section=section,
                    metadata={"source": source, "section": section, "chunk_index": len(chunks)},
                )
            )
        if end >= len(cleaned):
            break
        next_start = max(start + 1, end - chunk_overlap)
        while next_start < end and cleaned[next_start].isspace():
            next_start += 1
        start = next_start
    return chunks
