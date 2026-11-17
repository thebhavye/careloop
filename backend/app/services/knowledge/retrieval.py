"""Vector similarity retrieval for the Flowbase knowledge base."""

from dataclasses import dataclass
import re
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.models.knowledge_chunk import KnowledgeChunk
from app.models.knowledge_document import KnowledgeDocument
from app.services.knowledge.embeddings import EmbeddingProvider, get_embedding_provider

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "do", "does", "for", "from",
    "how", "i", "in", "is", "it", "me", "of", "on", "or", "the", "to", "what", "when",
    "where", "which", "who", "why", "with", "many",
}


@dataclass(frozen=True)
class RetrievedChunk:
    content: str
    source: str
    metadata: dict[str, Any]
    score: float


def retrieve(
    session: Session,
    query: str,
    *,
    top_k: int | None = None,
    provider: EmbeddingProvider | None = None,
) -> list[RetrievedChunk]:
    normalized = query.strip()
    if not normalized:
        return []
    limit = top_k if top_k is not None else settings.knowledge_retrieval_top_k
    if limit < 1:
        raise ValueError("top_k must be at least 1")
    embedder = provider or get_embedding_provider()
    vectors = embedder.embed([normalized])
    if len(vectors) != 1:
        raise RuntimeError("Embedding provider returned an unexpected vector count")
    distance = KnowledgeChunk.embedding.cosine_distance(vectors[0])
    candidate_limit = min(max(limit * 20, 100), 300)
    rows = session.execute(
        select(KnowledgeChunk, KnowledgeDocument, distance.label("distance"))
        .join(KnowledgeDocument, KnowledgeDocument.id == KnowledgeChunk.document_id)
        .order_by(distance)
        .limit(candidate_limit)
    ).all()
    query_terms = {
        token for token in re.findall(r"[a-z0-9]+", normalized.lower()) if token not in STOP_WORDS
    }
    results = []
    for chunk, document, distance_value in rows:
        vector_score = 1.0 - float(distance_value)
        searchable = f"{chunk.content} {document.title}".lower()
        lexical_coverage = (
            sum(term in searchable for term in query_terms) / len(query_terms)
            if query_terms
            else 0.0
        )
        results.append(
            RetrievedChunk(
                content=chunk.content,
                source=document.source_path,
                metadata={**document.metadata_json, **chunk.metadata_json, "title": document.title},
                score=0.4 * vector_score + 0.6 * lexical_coverage,
            )
        )
    return sorted(results, key=lambda result: result.score, reverse=True)[:limit]
