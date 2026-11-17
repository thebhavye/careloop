"""Replaceable OpenAI-compatible chat completion providers."""

import logging
from collections.abc import Callable, Sequence
from typing import Literal, Protocol, TypedDict

import httpx

from app.config import settings

logger = logging.getLogger(__name__)


class ChatMessage(TypedDict):
    role: str
    content: str


class ChatCompletionProvider(Protocol):
    def complete(self, messages: Sequence[ChatMessage]) -> str: ...


class LLMProviderError(RuntimeError):
    """Safe provider error without request details, headers, or credentials."""


class OpenAICompatibleChatProvider:
    def __init__(
        self,
        *,
        base_url: str,
        api_key: str,
        model: str,
        timeout_seconds: float = 20,
        max_completion_tokens: int = 350,
        token_limit_field: Literal["max_tokens", "max_completion_tokens"] = "max_completion_tokens",
    ):
        self.base_url = base_url.rstrip("/")
        self.api_key = api_key
        self.model = model
        self.timeout_seconds = timeout_seconds
        self.max_completion_tokens = max_completion_tokens
        self.token_limit_field = token_limit_field

    def complete(self, messages: Sequence[ChatMessage]) -> str:
        try:
            payload = {
                "model": self.model,
                "messages": list(messages),
                self.token_limit_field: self.max_completion_tokens,
            }
            response = httpx.post(
                f"{self.base_url}/chat/completions",
                headers={"Authorization": f"Bearer {self.api_key}"},
                json=payload,
                timeout=self.timeout_seconds,
            )
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
            if not isinstance(content, str) or not content.strip():
                raise ValueError("empty completion")
            return content.strip()
        except httpx.HTTPStatusError as exc:
            code = exc.response.status_code
            logger.warning("chat_completion_http_error", extra={"status_code": code})
            if code == 429:
                raise LLMProviderError("LLM provider rate limited the request") from None
            raise LLMProviderError("LLM provider rejected the request") from None
        except (httpx.TimeoutException, httpx.RequestError):
            logger.warning("chat_completion_transport_error")
            raise LLMProviderError("LLM provider is unavailable") from None
        except (KeyError, IndexError, TypeError, ValueError):
            logger.warning("chat_completion_invalid_response")
            raise LLMProviderError("LLM provider returned an invalid response") from None


class MockChatCompletionProvider:
    """Deterministic provider for tests and local workflow exercises."""

    def __init__(
        self,
        response: str | Sequence[str] | Callable[[Sequence[ChatMessage]], str],
    ):
        self._response = response
        self._calls = 0

    def complete(self, messages: Sequence[ChatMessage]) -> str:
        self._calls += 1
        if callable(self._response):
            return self._response(messages)
        if isinstance(self._response, str):
            return self._response
        if not self._response:
            raise LLMProviderError("Mock provider has no responses")
        index = min(self._calls - 1, len(self._response) - 1)
        result = self._response[index]
        if isinstance(result, Exception):
            raise result
        return result


def get_chat_provider() -> ChatCompletionProvider:
    if settings.llm_provider == "ollama":
        api_key = settings.ollama_api_key
        token_limit_field: Literal["max_tokens", "max_completion_tokens"] = "max_tokens"
    elif settings.llm_provider in {"openai", "openai-compatible"}:
        api_key = settings.llm_api_key
        token_limit_field = "max_completion_tokens"
    else:
        raise RuntimeError(f"Unsupported LLM_PROVIDER: {settings.llm_provider}")
    if not api_key:
        variable = "OLLAMA_API_KEY" if settings.llm_provider == "ollama" else "LLM_API_KEY"
        raise RuntimeError(f"{variable} is required for the configured provider")
    return OpenAICompatibleChatProvider(
        base_url=settings.llm_base_url,
        api_key=api_key,
        model=settings.llm_model,
        timeout_seconds=settings.llm_timeout_seconds,
        token_limit_field=token_limit_field,
    )
