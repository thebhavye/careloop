"""Provider contract and failure behavior tests."""

import unittest
from unittest.mock import Mock, patch

import httpx

from app.services.support.llm import (
    LLMProviderError,
    MockChatCompletionProvider,
    OpenAICompatibleChatProvider,
)


class ChatProviderTests(unittest.TestCase):
    def setUp(self):
        self.provider = OpenAICompatibleChatProvider(
            base_url="https://llm.example/v1/",
            api_key="secret-test-key",
            model="mock-model",
            timeout_seconds=0.5,
        )

    @patch("app.services.support.llm.httpx.post")
    def test_openai_compatible_request_and_response(self, post):
        response = Mock()
        response.json.return_value = {"choices": [{"message": {"content": "Grounded answer."}}]}
        post.return_value = response
        answer = self.provider.complete([{"role": "user", "content": "Question"}])
        self.assertEqual(answer, "Grounded answer.")
        args, kwargs = post.call_args
        self.assertEqual(args[0], "https://llm.example/v1/chat/completions")
        self.assertEqual(kwargs["headers"]["Authorization"], "Bearer secret-test-key")
        self.assertEqual(kwargs["json"]["model"], "mock-model")
        self.assertEqual(kwargs["json"]["max_completion_tokens"], 350)
        self.assertNotIn("max_tokens", kwargs["json"])
        self.assertEqual(kwargs["timeout"], 0.5)

    @patch("app.services.support.llm.httpx.post")
    def test_ollama_request_uses_supported_token_limit_field(self, post):
        response = Mock()
        response.json.return_value = {"choices": [{"message": {"content": "Local answer."}}]}
        post.return_value = response
        provider = OpenAICompatibleChatProvider(
            base_url="http://localhost:11434/v1",
            api_key="ollama-test-key",
            model="qwen3:4b",
            token_limit_field="max_tokens",
        )
        self.assertEqual(provider.complete([{"role": "user", "content": "Question"}]), "Local answer.")
        payload = post.call_args.kwargs["json"]
        self.assertEqual(payload["max_tokens"], 350)
        self.assertNotIn("max_completion_tokens", payload)

    @patch("app.services.support.llm.httpx.post")
    def test_rate_limit_does_not_expose_provider_response_or_secret(self, post):
        response = Mock()
        response.status_code = 429
        error = httpx.HTTPStatusError("raw secret-test-key body", request=Mock(), response=response)
        response.raise_for_status.side_effect = error
        post.return_value = response
        with self.assertRaisesRegex(LLMProviderError, "rate limited") as raised:
            self.provider.complete([{"role": "user", "content": "Question"}])
        self.assertNotIn("secret-test-key", str(raised.exception))

    @patch("app.services.support.llm.httpx.post")
    def test_payment_error_is_sanitized(self, post):
        response = Mock()
        response.status_code = 402
        error = httpx.HTTPStatusError("billing body with secret-test-key", request=Mock(), response=response)
        response.raise_for_status.side_effect = error
        post.return_value = response
        with self.assertRaisesRegex(LLMProviderError, "rejected") as raised:
            self.provider.complete([{"role": "user", "content": "Question"}])
        self.assertNotIn("secret-test-key", str(raised.exception))

    @patch("app.services.support.llm.httpx.post", side_effect=httpx.TimeoutException("internal endpoint"))
    def test_timeout_is_mapped_to_safe_provider_error(self, _post):
        with self.assertRaisesRegex(LLMProviderError, "unavailable") as raised:
            self.provider.complete([{"role": "user", "content": "Question"}])
        self.assertNotIn("internal endpoint", str(raised.exception))

    def test_mock_provider_is_deterministic(self):
        provider = MockChatCompletionProvider(["first", "second"])
        self.assertEqual(provider.complete([]), "first")
        self.assertEqual(provider.complete([]), "second")
        self.assertEqual(provider.complete([]), "second")


if __name__ == "__main__":
    unittest.main()
