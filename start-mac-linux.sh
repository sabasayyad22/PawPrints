#!/usr/bin/env bash
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
(cd "$ROOT/backend" && npm install && npm run dev) &
BACK_PID=$!
(cd "$ROOT/frontend" && npm install && npm start) &
FRONT_PID=$!
cleanup() { kill "$BACK_PID" "$FRONT_PID" 2>/dev/null || true; }
trap cleanup EXIT INT TERM
printf "Paw Prints starting\nFrontend: http://localhost:3000\nBackend:  http://localhost:5000/api/health\n"
wait
