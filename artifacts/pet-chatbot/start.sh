#!/bin/sh
set -e
cd /home/runner/workspace/artifacts/pet-chatbot
python manage.py makemigrations --noinput 2>/dev/null || true
python manage.py migrate --noinput 2>/dev/null || true
python manage.py runserver "0.0.0.0:${PORT:-8000}" --noreload
