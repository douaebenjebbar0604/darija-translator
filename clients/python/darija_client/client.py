"""HTTP client for the translation endpoint."""
from __future__ import annotations

from typing import Optional

import requests

from .config import Config


class TranslatorError(Exception):
    """Any failure while translating, with a message that is safe to show to the user."""


class TranslatorClient:
    def __init__(self, config: Config, session: Optional[requests.Session] = None):
        self._config = config
        self._session = session or requests.Session()
        self._session.auth = (config.user, config.password)

    def translate(self, text: str, source: Optional[str] = None) -> str:
        """Return the Darija translation of `text`. Raises TranslatorError on failure."""
        payload = {"text": text}
        if source:
            payload["source"] = source
        try:
            response = self._session.post(
                self._config.url, json=payload, timeout=self._config.timeout
            )
        except requests.Timeout:
            raise TranslatorError("The server took too long to answer") from None
        except requests.ConnectionError:
            raise TranslatorError(
                "Cannot reach the server at %s. Is it running?" % self._config.url
            ) from None
        except requests.RequestException as exc:
            raise TranslatorError("Request failed: %s" % exc) from None

        if response.status_code == 401:
            raise TranslatorError("Authentication failed (401): check API_USER and API_PASS")
        if not response.ok:
            raise TranslatorError(self._error_message(response))
        return response.json()["translation"]

    @staticmethod
    def _error_message(response: requests.Response) -> str:
        try:
            detail = response.json().get("error", response.text)
        except ValueError:
            detail = response.text
        return "Server error %d: %s" % (response.status_code, detail)