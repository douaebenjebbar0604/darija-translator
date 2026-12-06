"""Small Tkinter window."""
from __future__ import annotations

import threading
import tkinter as tk
from tkinter import ttk

from .client import TranslatorClient, TranslatorError


class TranslatorWindow:
    def __init__(self, client: TranslatorClient):
        self._client = client
        self._root = tk.Tk()
        self._root.title("Darija Translator")
        self._root.geometry("560x460")
        self._root.minsize(420, 380)
        self._build()

    def _build(self) -> None:
        root = self._root

        ttk.Label(root, text="Text to translate").pack(anchor="w", padx=12, pady=(12, 4))
        self._input = tk.Text(root, height=6, wrap="word", font=("Segoe UI", 11))
        self._input.pack(fill="x", padx=12)
        self._input.bind("<Control-Return>", self._on_ctrl_enter)
        self._input.focus_set()

        buttons = ttk.Frame(root)
        buttons.pack(fill="x", padx=12, pady=10)
        self._translate_btn = ttk.Button(buttons, text="Translate", command=self._translate)
        self._translate_btn.pack(side="left")
        ttk.Button(buttons, text="Copy", command=self._copy).pack(side="left", padx=8)

        self._output = tk.Text(root, height=6, wrap="word", font=("Segoe UI", 16), state="disabled")
        self._output.tag_configure("rtl", justify="right")
        self._output.pack(fill="both", expand=True, padx=12)

        self._status = ttk.Label(root, text="")
        self._status.pack(anchor="w", padx=12, pady=8)

    def _on_ctrl_enter(self, _event) -> str:
        self._translate()
        return "break"

    def _translate(self) -> None:
        text = self._input.get("1.0", "end").strip()
        if not text:
            return
        self._translate_btn.config(state="disabled")
        self._status.config(text="Translating…")
        threading.Thread(target=self._work, args=(text,), daemon=True).start()

    def _work(self, text: str) -> None:
        # Runs off the UI thread so the window stays responsive
        try:
            result, error = self._client.translate(text), ""
        except TranslatorError as exc:
            result, error = "", str(exc)
        self._root.after(0, self._show, result, error)

    def _show(self, result: str, error: str) -> None:
        self._translate_btn.config(state="normal")
        self._output.config(state="normal")
        self._output.delete("1.0", "end")
        self._output.insert("1.0", result, "rtl")
        self._output.config(state="disabled")
        self._status.config(text=error)

    def _copy(self) -> None:
        text = self._output.get("1.0", "end").strip()
        if text:
            self._root.clipboard_clear()
            self._root.clipboard_append(text)
            self._status.config(text="Copied")

    def run(self) -> None:
        self._root.mainloop()