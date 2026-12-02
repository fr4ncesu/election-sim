#!/bin/bash
# Double-click to play (Mac): starts the game's local server in this folder and opens it in your browser.
# Needs Python 3 (python.org). The first time, macOS may ask: right-click this file, choose Open, then Open.
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then exec python3 serve.py; fi
echo "Python 3 is needed: install it from https://www.python.org/downloads/ and double-click again."; read -r
