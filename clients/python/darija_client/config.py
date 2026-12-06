"""Configuration, read from environment variables."""
from __future__ import annotations

import os
from dataclasses import dataclass

DEFAULT_URL = "http://localhost:8080/api/translate"


@dataclass(frozen=True)
class Config:
    url: str = DEFAULT_URL
    user: str = "admin"
    password: str = "admin"
    timeout: float = 45.0

    @classmethod
    def from_env(cls) -> "Config":
        return cls(
            url=os.getenv("TRANSLATOR_URL") or DEFAULT_URL,
            user=os.getenv("API_USER") or "admin",
            password=os.getenv("API_PASS") or "admin",
        )