-- Schéma de Flamel, décisions D-012 (profil et journal des réponses) et D-016 (protection des élèves).
-- Chaque table a ses règles d'accès (RLS), un élève ne voit et ne modifie que ses propres lignes.
-- L'effacement du compte (auth.users) efface en cascade toutes les données de l'élève.

-- Profil de l'élève, sous pseudonyme, sans nom, e-mail ni date de naissance.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  pseudonym text not null check (char_length(pseudonym) between 2 and 24),
  age smallint not null check (age between 6 and 99),
  level text not null check (char_length(level) between 1 and 40),
  xp integer not null default 0 check (xp >= 0),
  created_at timestamptz not null default now()
);

-- Pack de cours généré par l'IA, écrit seulement par le serveur après validation contre le contrat.
-- L'empreinte du fichier évite de régénérer un cours déjà transformé par le même élève (D-013).
create table public.course_packs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  fingerprint text not null check (fingerprint ~ '^[0-9a-f]{64}$'),
  schema_version smallint not null,
  title text not null,
  content jsonb not null,
  created_at timestamptz not null default now(),
  unique (owner_id, fingerprint)
);

-- Une partie jouée avec un pack, dans un univers.
create table public.adventures (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  pack_id uuid not null references public.course_packs (id) on delete cascade,
  world text not null check (world ~ '^[a-z0-9-]{1,40}$'),
  status text not null default 'in_progress' check (status in ('in_progress', 'won', 'lost')),
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

-- Journal de chaque réponse, jamais modifié ni supprimé à la main, effacé seulement avec le compte.
create table public.answers (
  id bigint generated always as identity primary key,
  adventure_id uuid not null references public.adventures (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  notion_id text not null check (char_length(notion_id) between 1 and 40),
  question_id text not null check (char_length(question_id) between 1 and 40),
  is_correct boolean not null,
  answered_at timestamptz not null default now()
);

-- Compteur des générations IA, lu et écrit seulement par le serveur, pour la limite d'appels (D-013).
create table public.generation_events (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index course_packs_owner_idx on public.course_packs (owner_id);
create index adventures_profile_idx on public.adventures (profile_id);
create index adventures_pack_idx on public.adventures (pack_id);
create index answers_profile_notion_idx on public.answers (profile_id, notion_id);
create index answers_adventure_idx on public.answers (adventure_id);
create index generation_events_profile_time_idx on public.generation_events (profile_id, created_at);
create index generation_events_time_idx on public.generation_events (created_at);

alter table public.profiles enable row level security;
alter table public.course_packs enable row level security;
alter table public.adventures enable row level security;
alter table public.answers enable row level security;
alter table public.generation_events enable row level security;

-- Profil, l'élève lit, crée et modifie le sien. L'effacement passe par la suppression du compte.
create policy profiles_select_own on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Pack, l'élève lit les siens. Aucune écriture depuis le navigateur, le serveur écrit après validation.
create policy course_packs_select_own on public.course_packs
  for select to authenticated using (owner_id = (select auth.uid()));

-- Aventure, l'élève lit, crée et met à jour les siennes, seulement avec un pack qui lui appartient.
create policy adventures_select_own on public.adventures
  for select to authenticated using (profile_id = (select auth.uid()));
create policy adventures_insert_own on public.adventures
  for insert to authenticated with check (
    profile_id = (select auth.uid())
    and exists (select 1 from public.course_packs p where p.id = pack_id and p.owner_id = (select auth.uid()))
  );
create policy adventures_update_own on public.adventures
  for update to authenticated using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));

-- Réponse, l'élève lit les siennes et en ajoute, seulement dans une de ses aventures.
create policy answers_select_own on public.answers
  for select to authenticated using (profile_id = (select auth.uid()));
create policy answers_insert_own on public.answers
  for insert to authenticated with check (
    profile_id = (select auth.uid())
    and exists (select 1 from public.adventures a where a.id = adventure_id and a.profile_id = (select auth.uid()))
  );

-- generation_events, aucune règle, donc aucun accès depuis le navigateur.

-- Maîtrise par notion, calculée à la volée, avec les droits de celui qui lit (RLS respectée).
create view public.notion_mastery with (security_invoker = true) as
select
  a.profile_id,
  adv.pack_id,
  a.notion_id,
  count(*)::integer as attempts,
  count(*) filter (where a.is_correct)::integer as correct,
  round(100.0 * count(*) filter (where a.is_correct) / count(*))::integer as mastery_percent
from public.answers a
join public.adventures adv on adv.id = a.adventure_id
group by a.profile_id, adv.pack_id, a.notion_id;

-- Le rôle anonyme (visiteur sans session) n'a aucun droit sur les données des élèves.
revoke all on public.profiles, public.course_packs, public.adventures, public.answers, public.generation_events from anon;
revoke all on public.notion_mastery from anon;
revoke insert, update, delete on public.course_packs from authenticated;
revoke all on public.generation_events from authenticated;
revoke update, delete on public.answers from authenticated;
revoke delete on public.profiles, public.adventures from authenticated;

-- L'XP n'est modifiée que par le serveur, le navigateur ne change que pseudonyme, âge et niveau.
revoke update on public.profiles from authenticated;
grant update (pseudonym, age, level) on public.profiles to authenticated;
