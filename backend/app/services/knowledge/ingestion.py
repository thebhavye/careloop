"""Transactional Markdown ingestion into PostgreSQL and pgvector."""

from dataclasses import dataclass

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.config import settings
from app.models.knowledge_chunk import KnowledgeChunk
from app.models.knowledge_document import KnowledgeDocument
from app.services.knowledge.chunking import CHUNKER_VERSION, split_document
from app.services.knowledge.documents import DOCS_ROOT, SourceDocument, load_markdown_documents
from app.services.knowledge.embeddings import EmbeddingProvider, get_embedding_provider


@dataclass(frozen=True)
class IngestionSummary:
    discovered: int
    created: int
    updated: int
    unchanged: int
    chunks_written: int


def ingest_documents(
    session: Session,
    *,
    documents: list[SourceDocument] | None = None,
    provider: EmbeddingProvider | None = None,
    docs_root=DOCS_ROOT,
) -> IngestionSummary:
    sources = documents if documents is not None else load_markdown_documents(docs_root)
    embedder = provider or get_embedding_provider()
    embedding_metadata = {
        "embedding_provider": settings.embedding_provider,
        "embedding_model": settings.embedding_model,
        "embedding_dimensions": embedder.dimensions,
    }
    created = updated = unchanged = chunks_written = 0
    try:
        for source in sources:
            existing = session.scalar(
                select(KnowledgeDocument).where(KnowledgeDocument.source_path == source.source_path)
            )
            if (
                existing
                and existing.content_hash == source.content_hash
                and existing.metadata_json.get("chunker_version") == CHUNKER_VERSION
                and existing.metadata_json.get("embedding_provider") == settings.embedding_provider
                and existing.metadata_json.get("embedding_model") == settings.embedding_model
                and existing.metadata_json.get("embedding_dimensions") == embedder.dimensions
            ):
                unchanged += 1
                continue
            chunks = split_document(
                source.content,
                source=source.source_path,
                chunk_size=settings.knowledge_chunk_size,
                chunk_overlap=settings.knowledge_chunk_overlap,
            )
            vectors = embedder.embed([chunk.content for chunk in chunks])
            if len(vectors) != len(chunks):
                raise RuntimeError("Embedding provider returned an unexpected vector count")
            if existing:
                document = existing
                document.title = source.title
                document.content = source.content
                document.content_hash = source.content_hash
                document.metadata_json = {
                    **source.metadata,
                    "chunker_version": CHUNKER_VERSION,
                    **embedding_metadata,
                }
                session.flush()
                session.execute(delete(KnowledgeChunk).where(KnowledgeChunk.document_id == document.id))
                updated += 1
            else:
                document = KnowledgeDocument(
                    id=source.id,
                    source_path=source.source_path,
                    title=source.title,
                    content_hash=source.content_hash,
                    content=source.content,
                    metadata_json={
                        **source.metadata,
                        "chunker_version": CHUNKER_VERSION,
                        **embedding_metadata,
                    },
                )
                session.add(document)
                session.flush()
                created += 1
            session.add_all(
                [
                    KnowledgeChunk(
                        document_id=document.id,
                        chunk_index=chunk.index,
                        content=chunk.content,
                        section=chunk.section,
                        metadata_json=chunk.metadata,
                        embedding=vector,
                    )
                    for chunk, vector in zip(chunks, vectors, strict=True)
                ]
            )
            chunks_written += len(chunks)
        session.commit()
    except Exception:
        session.rollback()
        raise
    return IngestionSummary(len(sources), created, updated, unchanged, chunks_written)
