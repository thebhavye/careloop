"""Unit coverage for Markdown knowledge ingestion primitives."""

import unittest

from app.services.knowledge.chunking import split_document
from app.services.knowledge.documents import DOCS_ROOT, clean_text, load_markdown_documents
from app.services.knowledge.embeddings import HashingEmbeddingProvider, OpenAICompatibleEmbeddingProvider
from app.services.knowledge.retrieval import retrieve


class KnowledgeServiceTests(unittest.TestCase):
    def test_loads_all_markdown_with_stable_source_metadata(self):
        documents = load_markdown_documents()
        self.assertGreaterEqual(len(documents), 7)
        self.assertTrue(all(document.source_path.startswith("docs/flowbase/") for document in documents))
        self.assertEqual(len({document.id for document in documents}), len(documents))
        self.assertTrue(all(document.metadata["format"] == "markdown" for document in documents))
        self.assertEqual(len(documents), len(list(DOCS_ROOT.rglob("*.md"))))

    def test_cleaning_and_chunk_metadata_with_overlap(self):
        cleaned = clean_text("# Pricing\r\n\r\n  Annual billing saves money.  \r\n")
        self.assertEqual(cleaned, "# Pricing\n\nAnnual billing saves money.")
        source = "# Plans\n\n" + ("Team plan has unlimited projects and shared workspaces. " * 20)
        chunks = split_document(source, source="docs/flowbase/pricing.md", chunk_size=180, chunk_overlap=30)
        self.assertGreater(len(chunks), 1)
        self.assertTrue(all(len(chunk.content) <= 180 for chunk in chunks))
        self.assertTrue(all(chunk.metadata["source"] == "docs/flowbase/pricing.md" for chunk in chunks))
        self.assertTrue(all(chunk.section == "Plans" for chunk in chunks))
        self.assertEqual([chunk.index for chunk in chunks], list(range(len(chunks))))
        self.assertGreaterEqual(
            max(
                (size for size in range(1, 31) if chunks[0].content[-size:] == chunks[1].content[:size]),
                default=0,
            ),
            20,
        )

    def test_hashing_provider_is_repeatable_and_normalized(self):
        provider = HashingEmbeddingProvider(64)
        vectors = provider.embed(["Team plan supports unlimited projects", "Team plan supports unlimited projects"])
        self.assertEqual(vectors[0], vectors[1])
        self.assertEqual(len(vectors[0]), 64)
        self.assertAlmostEqual(sum(value * value for value in vectors[0]), 1.0)
        self.assertEqual(provider.embed([""])[0], [0.0] * 64)

    def test_openai_compatible_provider_surfaces_provider_failures(self):
        provider = OpenAICompatibleEmbeddingProvider(
            base_url="https://example.invalid/v1", api_key="test", model="test-model", dimensions=8, timeout=0.01
        )
        with self.assertRaisesRegex(RuntimeError, "Embedding provider failed"):
            provider.embed(["test"])

    def test_empty_retrieval_query_returns_without_embedding(self):
        class FailingProvider:
            dimensions = 384

            def embed(self, texts):
                raise AssertionError("Empty queries should not be embedded")

        self.assertEqual(retrieve(None, "  \n", provider=FailingProvider()), [])

    def test_invalid_chunk_settings_are_rejected(self):
        with self.assertRaises(ValueError):
            split_document("sample", source="sample.md", chunk_size=10, chunk_overlap=10)


if __name__ == "__main__":
    unittest.main()
