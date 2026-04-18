# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Project: PET Engineering College AI Chatbot

A full-stack AI chatbot web application for PET Engineering College (petengg.ac.in) that uses RAG (Retrieval-Augmented Generation) to answer student queries.

### Features
- Chat UI with typing indicator, chat history, and streaming responses
- Quick action buttons: Courses, Admissions, Fees, Placements, Contact
- FAQ suggestions on startup
- TF-IDF based knowledge retrieval (no external embedding API needed)
- OpenAI GPT integration via Replit AI Integrations (no API key required)
- PostgreSQL storage for chat message history
- Comprehensive knowledge base about PET Engineering College

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS
- **AI**: OpenAI gpt-5-mini via Replit AI Integrations

## Artifacts

- `artifacts/pet-chatbot` — React frontend chatbot UI (at `/`)
- `artifacts/api-server` — Express backend API server (at `/api`)

## Key Files

- `artifacts/api-server/src/routes/chat.ts` — Chat API endpoint with RAG
- `artifacts/api-server/src/lib/knowledge.ts` — PET College knowledge base + TF-IDF retrieval
- `artifacts/pet-chatbot/src/pages/Chat.tsx` — Main chatbot UI component
- `lib/db/src/schema/chat_messages.ts` — Chat message storage schema
- `lib/db/src/schema/knowledge_base.ts` — Knowledge base schema (for future DB-backed KB)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
