-- Durcissement après relecture de la migration schema_eleves, deux failles reproduites sur la vraie base le 2026-12-05.
-- 1. Un élève créait son profil avec l'XP de son choix, seul l'UPDATE était restreint par colonnes.
-- 2. Un élève rebranchait son aventure sur le pack d'un autre, l'UPDATE couvrait toutes les colonnes.
-- Les liens « une aventure joue un pack de son élève » et « une réponse appartient à l'élève de l'aventure »
-- deviennent des clés étrangères, ils tiennent même quand le serveur écrit avec la clé secrète.

-- Profil, le navigateur ne fournit que l'identité de jeu, l'XP et la date restent au serveur.
revoke insert on public.profiles from authenticated;
grant insert (id, pseudonym, age, level) on public.profiles to authenticated;

-- Aventure, le navigateur choisit pack et univers au départ, puis ne fait évoluer que l'issue de la partie.
-- Les dates de début et de réponse sont posées par la base, jamais fournies par le navigateur.
revoke insert, update on public.adventures from authenticated;
grant insert (profile_id, pack_id, world) on public.adventures to authenticated;
grant update (status, finished_at) on public.adventures to authenticated;

-- Réponse, le navigateur ne fournit ni l'identifiant ni la date.
revoke insert on public.answers from authenticated;
grant insert (adventure_id, profile_id, notion_id, question_id, is_correct) on public.answers to authenticated;

-- Une aventure ne peut jouer qu'un pack de son propre élève.
alter table public.course_packs add constraint course_packs_id_owner_uk unique (id, owner_id);
alter table public.adventures drop constraint adventures_pack_id_fkey;
alter table public.adventures add constraint adventures_pack_owner_fk
  foreign key (pack_id, profile_id) references public.course_packs (id, owner_id) on delete cascade;

-- Une réponse appartient forcément à l'élève de l'aventure.
alter table public.adventures add constraint adventures_id_profile_uk unique (id, profile_id);
alter table public.answers drop constraint answers_adventure_id_fkey;
alter table public.answers add constraint answers_adventure_profile_fk
  foreign key (adventure_id, profile_id) references public.adventures (id, profile_id) on delete cascade;

-- Droits résiduels laissés par défaut par Supabase, inutiles au navigateur.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

-- Une future table ne reçoit plus aucun droit par défaut, chaque droit s'accorde explicitement.
alter default privileges in schema public revoke all on tables from anon, authenticated;

-- Index en double, l'unicité (owner_id, fingerprint) sert déjà à chercher les packs d'un élève.
drop index public.course_packs_owner_idx;
