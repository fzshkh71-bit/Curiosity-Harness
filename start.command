#!/bin/sh
# Mac and Linux: double-click this file. First time on a Mac: right-click it, choose Open, then Open again.
cd "$(dirname "$0")"
if command -v python3 >/dev/null 2>&1; then exec python3 serve.py
elif command -v node >/dev/null 2>&1; then exec node serve.js
else
  echo "Curiosity Harness needs Python 3 or Node.js to start its local server."
  echo "Install Python from https://www.python.org/downloads/ and open this file again."
  printf "Press Return to close. "; read x
fi
