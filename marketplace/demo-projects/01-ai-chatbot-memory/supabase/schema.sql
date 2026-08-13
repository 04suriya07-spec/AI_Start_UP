create table chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default 'anonymous',
  title text not null default 'New Chat',
  model text not null default 'gpt-4o-mini',
  message_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references chat_sessions(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default now()
);

create index on chat_messages(session_id, created_at);
