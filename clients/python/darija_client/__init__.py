"""Python client for the Darija translation REST service."""
from .client import TranslatorClient, TranslatorError
from .config import Config

__all__ = ["Config", "TranslatorClient", "TranslatorError"]