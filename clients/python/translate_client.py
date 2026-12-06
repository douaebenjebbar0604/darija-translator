#!/usr/bin/env python3
"""Darija Translator - Python client (command line and small desktop window).

Usage:
    python translate_client.py "Where is the station?"    one-shot translation
    python translate_client.py                             interactive mode
    python translate_client.py --gui                       desktop window

Configuration through environment variables: TRANSLATOR_URL, API_USER, API_PASS
"""
import argparse
import os
import sys

import requests

URL = os.getenv("TRANSLATOR_URL", "http://localhost:8080/api/translate")
USER = os.getenv("API_USER", "admin")
PASSWORD = os.getenv("API_PASS", "admin")


def translate(text, source=None):
    """Call the REST endpoint and return the Darija translation."""
    payload = {"text": text}
    if source:
        payload["source"] = source
    try:
        r = requests.post(URL, json=payload, auth=(USER, PASSWORD), timeout=45)
    except requests.ConnectionError:
        raise RuntimeError("Cannot reach the server at " + URL + ". Is it running?")
    if r.status_code == 401:
        raise RuntimeError("Authentication failed (401): check API_USER and API_PASS")
    if not r.ok:
        try:
            message = r.json().get("error", r.text)
        except ValueError:
            message = r.text
        raise RuntimeError("Server error %d: %s" % (r.status_code, message))
    return r.json()["translation"]


def run_gui():
    import threading
    import tkinter as tk
    from tkinter import ttk

    root = tk.Tk()
    root.title("Darija Translator")
    root.geometry("520x380")

    ttk.Label(root, text="Text to translate:").pack(anchor="w", padx=10, pady=(10, 0))
    inp = tk.Text(root, height=6, wrap="word", font=("Segoe UI", 11))
    inp.pack(fill="x", padx=10)

    status = ttk.Label(root, text="")
    out = tk.Text(root, height=6, wrap="word", font=("Segoe UI", 15))
    out.tag_configure("rtl", justify="right")

    def show(result, error):
        out.delete("1.0", "end")
        if error:
            status.config(text=error)
        else:
            out.insert("1.0", result, "rtl")
            status.config(text="")

    def work(text):
        try:
            result, error = translate(text), ""
        except Exception as e:  # keep the message: 'e' is deleted when the except block ends
            result, error = "", str(e)
        root.after(0, lambda: show(result, error))

    def on_click():
        text = inp.get("1.0", "end").strip()
        if text:
            status.config(text="Translating...")
            threading.Thread(target=work, args=(text,), daemon=True).start()

    ttk.Button(root, text="Translate", command=on_click).pack(pady=8)
    out.pack(fill="x", padx=10)
    status.pack(pady=6)
    root.mainloop()


def main():
    # Windows consoles default to cp1252, which cannot print Arabic
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    ap = argparse.ArgumentParser(description="Translate text to Moroccan Darija")
    ap.add_argument("text", nargs="*", help="text to translate (leave empty for interactive mode)")
    ap.add_argument("--source", help="source language hint, for example English")
    ap.add_argument("--gui", action="store_true", help="open a small desktop window")
    args = ap.parse_args()

    if args.gui:
        run_gui()
    elif args.text:
        try:
            print(translate(" ".join(args.text), args.source))
        except RuntimeError as e:
            sys.exit("Error: " + str(e))
    else:
        print("Interactive mode. Press Enter on an empty line to quit.")
        while True:
            try:
                line = input("> ").strip()
            except (EOFError, KeyboardInterrupt):
                break
            if not line:
                break
            try:
                print(translate(line, args.source))
            except RuntimeError as e:
                print("Error:", e, file=sys.stderr)


if __name__ == "__main__":
    main()