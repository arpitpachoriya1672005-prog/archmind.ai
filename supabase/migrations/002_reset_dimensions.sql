-- Dimension fix: Resets the knowledge table to use 3072-dim embeddings.
-- WARNING: This drops all existing pattern data. Only run if vector dimension
-- errors are encountered (e.g., "expected 768 dimensions, not 3072").

-- Remove the old lookup function (both possible signatures)
drop function if exists match_architecture_patterns(vector(768), float, int);
drop function if exists match_architecture_patterns(vector(3072), float, int);

-- Rebuild the knowledge table from scratch
drop table if exists architecture_patterns;

create table architecture_patterns (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  embedding vector(3072),
  created_at timestamptz default now()
);

-- Note: HNSW/IVFFlat indexes have a 2000-dim ceiling on some Supabase plans.
-- With a small catalog, sequential scan performs adequately.

-- Restore the similarity lookup function
create or replace function match_architecture_patterns(
  query_embedding vector(3072),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  title text,
  description text,
  similarity float
)
language sql stable
as $$
  select
    architecture_patterns.id,
    architecture_patterns.title,
    architecture_patterns.description,
    1 - (architecture_patterns.embedding <=> query_embedding) as similarity
  from architecture_patterns
  where 1 - (architecture_patterns.embedding <=> query_embedding) > match_threshold
  order by (architecture_patterns.embedding <=> query_embedding) asc
  limit match_count;
$$;
