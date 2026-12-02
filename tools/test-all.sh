#!/bin/sh
# Run every check. Needs: game served on :8766 (python3 -m http.server 8766) and the room server on :8787 (cd server && npx wrangler dev --port 8787)
set -e
cd "$(dirname "$0")/.."
python3 tools/build.py
echo "== menu flow";            python3 tools/t30.py | grep FAILS
echo "== 4 players, teams";     python3 tools/t31.py | tail -4
echo "== 1v1, three matches";   python3 tools/t32.py | tail -7
echo "== room waits until full";python3 tools/t33.py | tail -1
echo "== disconnect: wait, resume, forfeit"; python3 tools/t34.py | grep -v "before\\|after drop"
