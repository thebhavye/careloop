"""Replaceable text embedding providers for knowledge indexing and search."""

import hashlib
import math
import re
from collections import Counter
from typing import Protocol

import httpx

from app.config import settings


class EmbeddingProvider(Protocol):
    dimensions: int

    def embed(self, texts: list[str]) -> list[list[float]]: ...


class HashingEmbeddingProvider:
    """Offline deterministic feature hashing provider; useful for dev, not production quality."""

    def __init__(self, dimensions: int = 384):
        if dimensions < 8:
            raise ValueError("Embedding dimensions must be at least 8")
        self.dimensions = dimensions

    def embed(self, texts: list[str]) -> list[list[float]]:
        vectors = []
        for text in texts:
            tokens = re.findall(r"[a-z0-9]+", text.lower())
            features = tokens + [f"{a}_{b}" for a, b in zip(tokens, tokens[1:])]
            counts = Counter(features)
            vector = [0.0] * self.dimensions
            for feature, count in counts.items():
                digest = hashlib.sha256(feature.encode("utf-8")).digest()
                index = int.from_bytes(digest[:4], "big") % self.dimensions
                sign = 1.0 if digest[4] & 1 else -1.0
                vector[index] += sign * (1.0 + math.log(count))
            norm = math.sqrt(sum(value * value for value in vector))
            vectors.append([value / norm for value in vector] if norm else vector)
        return vectors


class OpenAICompatibleEmbeddingProvider:
    """Calls an OpenAI-compatible embeddings endpoint without embedding credentials in code."""

    def __init__(self, *, base_url: str, api_key: str, model: str, dimensions: int, timeout: float = 30):
        self.base_url = base_url.rstrip("/")
        self.api_key = api_key
        self.model = model
        self.dimensions = dimensions
        self.timeout = timeout

    def embed(self, texts: list[str]) -> list[list[float]]:
        if not texts:
            return []
        try:
            response = httpx.post(
                f"{self.base_url}/embeddings",
                headers={"Authorization": f"Bearer {self.api_key}"},
                json={"model": self.model, "input": texts, "dimensions": self.dimensions},
                timeout=self.timeout,
            )
            response.raise_for_status()
            data = response.json()["data"]
            vectors = [entry["embedding"] for entry in sorted(data, key=lambda entry: entry["index"])]
            if len(vectors) != len(texts) or any(len(vector) != self.dimensions for vector in vectors):
                raise ValueError("Embedding provider returned an unexpected vector count or dimension")
            return vectors
        except (httpx.HTTPError, KeyError, TypeError, ValueError) as exc:
            raise RuntimeError(f"Embedding provider failed: {exc}") from exc


def get_embedding_provider() -> EmbeddingProvider:
    if settings.embedding_provider == "hashing":
        return HashingEmbeddingProvider(settings.embedding_dimensions)
    if settings.embedding_provider in {"openai", "openai-compatible"}:
        if not settings.embedding_api_key:
            raise RuntimeError("EMBEDDING_API_KEY is required for the configured embedding provider")
        return OpenAICompatibleEmbeddingProvider(
            base_url=settings.embedding_base_url,
            api_key=settings.embedding_api_key,
            model=settings.embedding_model,
            dimensions=settings.embedding_dimensions,
        )
    raise RuntimeError(f"Unsupported EMBEDDING_PROVIDER: {settings.embedding_provider}")
