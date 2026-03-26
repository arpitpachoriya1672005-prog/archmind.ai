# Structura

AI-powered system architecture designer. Describe your application idea in natural language and receive a complete production-ready blueprint including architecture diagrams, database schemas, API definitions, and technology recommendations.

## Features

- **Instant Blueprints** — Get full system designs from a text description
- **Visual Diagrams** — Mermaid.js rendered architecture flows and ER diagrams
- **Knowledge-Augmented** — Vector search over a curated design pattern catalog enriches every generation
- **Audit Trail** — All generated designs are persisted for future reference

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| AI Engine | Google Gemini 2.0 Flash |
| Database | Supabase (PostgreSQL + pgvector) |
| UI | Shadcn UI + Tailwind CSS v4 |
| Diagrams | Mermaid.js |

## Project Structure

```
src/
├── app/                    # Next.js pages and API routes
│   ├── api/
│   │   ├── generate/       # Blueprint generation endpoint
│   │   └── history/        # Design audit log endpoint
│   ├── history/            # Audit log UI
│   ├── result/[id]/        # Blueprint viewer
│   ├── layout.tsx          # App shell
│   ├── page.tsx            # Landing page
│   └── globals.css         # Design tokens
├── core/                   # Core infrastructure
│   ├── ai/
│   │   ├── design-engine.ts    # Gemini integration + retry logic
│   │   └── vector-utility.ts   # Embedding generation
│   └── database/
│       └── provider.ts         # Supabase client + type definitions
├── features/               # Domain features
│   ├── knowledge/
│   │   └── catalog.ts          # Design pattern catalog
│   └── search/
│       └── vector-lookup.ts    # Similarity search over knowledge base
├── shared/                 # Shared utilities and components
│   ├── components/
│   │   └── MermaidRenderer.tsx  # Mermaid diagram renderer
│   └── utils/
│       └── classnames.ts       # Tailwind class merging utility
├── components/ui/          # Shadcn UI primitives
└── lib/
    └── utils.ts            # Bridge for shadcn compatibility
```

## Getting Started

### Prerequisites

- Node.js 18+
- A [Google AI Studio](https://aistudio.google.com/) API key
- A [Supabase](https://supabase.com/) project (optional, for persistence)

### Setup

1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` with your credentials:
   ```env
   GEMINI_API_KEY=your_gemini_key
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ENABLE_MOCK_FALLBACK=false
   ```

3. Run database migrations (in Supabase SQL Editor):
   - Execute `supabase/migrations/001_create_architecture_patterns.sql`

4. Seed the knowledge base:
   ```bash
   npm run db:seed
   ```

5. Start the dev server:
   ```bash
   npm run dev
   ```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Google Gemini API key |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Supabase anonymous key |
| `ENABLE_MOCK_FALLBACK` | No | Set to `true` for offline development |

## License

MIT
