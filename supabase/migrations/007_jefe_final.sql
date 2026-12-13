-- Jefe Final (andresrendon.com/jefefinal): visitas, análisis y cómo acaba cada partida.
-- Sin datos personales. Los contactos (rescates, comunidad, Pro) van a public.leads con source 'jefefinal'.
create table if not exists public.jefe_final_partidas (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  tipo text not null check (tipo in ('visita','analisis','auditoria','win','quit')),
  fase text,
  ia text,
  senales text not null default '',
  dias int not null default 0,
  ayuda text,
  kit text,
  truco text
);
create index if not exists jefe_final_partidas_fase_idx on public.jefe_final_partidas (fase, tipo);
create index if not exists jefe_final_partidas_creado_idx on public.jefe_final_partidas (creado desc);

alter table public.jefe_final_partidas enable row level security;
-- Sin políticas: solo el servidor (service role) lee y escribe.
