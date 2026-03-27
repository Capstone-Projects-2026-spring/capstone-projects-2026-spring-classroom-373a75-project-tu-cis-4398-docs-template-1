#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [ ! -d ".venv" ]; then
  python3 -m venv .venv
fi

source .venv/bin/activate

export USE_LOCAL_SQLITE="${USE_LOCAL_SQLITE:-1}"
export DEBUG="${DEBUG:-1}"
export SECRET_KEY="${SECRET_KEY:-local-dev-secret-key}"
export PYTHONUNBUFFERED=1

REQUIREMENTS_STAMP=".venv/.requirements-installed"

if [ ! -f "$REQUIREMENTS_STAMP" ] || [ requirements.txt -nt "$REQUIREMENTS_STAMP" ]; then
  python -m pip install -r requirements.txt
  touch "$REQUIREMENTS_STAMP"
fi

python manage.py migrate
python manage.py runserver 0.0.0.0:8000
