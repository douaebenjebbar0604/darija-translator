"""Command-line interface."""
from __future__ import annotations

import argparse
import sys
from typing import Optional, Sequence

from .client import TranslatorClient, TranslatorError
from .config import Config


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="darija_client", description="Translate text to Moroccan Darija"
    )
    parser.add_argument("text", nargs="*", help="text to translate (omit for interactive mode)")
    parser.add_argument("--source", help="source language hint, for example English")
    parser.add_argument("--gui", action="store_true", help="open a small desktop window")
    return parser


def one_shot(client: TranslatorClient, text: str, source: Optional[str]) -> int:
    try:
        print(client.translate(text, source))
        return 0
    except TranslatorError as exc:
        print("Error:", exc, file=sys.stderr)
        return 1


def interactive(client: TranslatorClient, source: Optional[str]) -> int:
    print("Interactive mode. Press Enter on an empty line to quit.")
    while True:
        try:
            line = input("> ").strip()
        except (EOFError, KeyboardInterrupt):
            break
        if not line:
            break
        try:
            print(client.translate(line, source))
        except TranslatorError as exc:
            print("Error:", exc, file=sys.stderr)
    return 0


def main(argv: Optional[Sequence[str]] = None) -> int:
    # Windows consoles default to cp1252, which cannot print Arabic
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    args = build_parser().parse_args(argv)
    client = TranslatorClient(Config.from_env())

    if args.gui:
        from .gui import TranslatorWindow  # imported here so the CLI works without Tk

        TranslatorWindow(client).run()
        return 0
    if args.text:
        return one_shot(client, " ".join(args.text), args.source)
    return interactive(client, args.source)