# Workspace

## Overview

pnpm workspace monorepo with a Python Django chatbot app. The chatbot frontend is served directly by Django (no React or TypeScript).

## Project: PET Engineering College AI Chatbot

A full-stack AI chatbot web application for PET Engineering College (petengg.ac.in) that uses RAG (Retrieval-Augmented Generation) to answer student queries.

### Features
- Chat UI with typing indicator, FAQ suggestions, quick action buttons (plain HTML/CSS/JS)
- Quick action buttons: Courses, Admissions, Fees, Placements, Contact
- TF-IDF based knowledge retrieval (no external embedding API needed)
- OpenAI GPT integration via Replit AI Integrations (uses AI_INTEGRATIONS_OPENAI_* env vars)
- PostgreSQL storage for chat message history (Django ORM)
- Comprehensive knowledge base about PET Engineering College

## Stack

### Frontend (artifacts/pet-chatbot)
- **Framework**: Django 5.2 (Python)
- **Templating**: Django HTML templates
- **Frontend**: Plain HTML + CSS + Vanilla JavaScript (no React, no TypeScript)
- **Static files**: Whitenoise

### Backend / API (artifacts/api-server — kept for other use)
- **Framework**: Express 5 (Node.js)
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: OpenAI gpt-4o-mini via Replit AI Integrations

## Artifacts

- `artifacts/pet-chatbot` — Django chatbot app (at `/`) — serves HTML + REST API
- `artifacts/api-server` — Express backend API server (at `/api`)

## Django App Structure (artifacts/pet-chatbot)

```
artifacts/pet-chatbot/
├── manage.py
├── start.sh                   # startup script (migrate + runserver)
├── petbot_project/            # Django project settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── chat/                      # Django chat app
│   ├── knowledge.py           # PET College knowledge base + TF-IDF retrieval
│   ├── models.py              # ChatMessage model (table: petbot_chat_messages)
│   ├── views.py               # index, chat_api, history_api views
│   └── urls.py
├── templates/chat/index.html  # Chat UI template
└── static/
    ├── css/style.css
    └── js/chat.js
```

## Key Files

- `artifacts/pet-chatbot/chat/views.py` — Chat API + page view
- `artifacts/pet-chatbot/chat/knowledge.py` — Knowledge base + TF-IDF retrieval
- `artifacts/pet-chatbot/templates/chat/index.html` — Chat UI HTML template
- `artifacts/pet-chatbot/static/css/style.css` — Styles
- `artifacts/pet-chatbot/static/js/chat.js` — Frontend JS (vanilla)

## Python Packages

Installed via uv/pip in `.pythonlibs`:
- `django==5.2`
- `openai`
- `psycopg2-binary`
- `dj-database-url`
- `whitenoise`

## Django API Endpoints

- `GET /` — Chat UI page
- `POST /api/chat/` — Send message, get AI reply
- `GET /api/chat/history/` — Fetch chat history
- `GET /api/health/` — Health check

## Key Commands

- `sh artifacts/pet-chatbot/start.sh` — Run Django dev server (migrate + runserver)
- `cd artifacts/pet-chatbot && python manage.py makemigrations` — Create migrations
- `cd artifacts/pet-chatbot && python manage.py migrate` — Apply migrations

See the `pnpm-workspace` skill for workspace structure details.
