#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
[ -d backend/.venv ] || python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
[ -d frontend/node_modules ] || (cd frontend && npm install)
(cd backend && .venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8000) &
(cd frontend && npm run dev)
