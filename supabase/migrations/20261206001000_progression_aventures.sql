-- Reprise exacte d'une aventure et journal idempotent. Les nouvelles écritures passent par le serveur.
alter table public.adventures
  add column checkpoint jsonb,
  add column revision bigint not null default 0 check (revision >= 0),
  add column earned_xp integer not null default 0 check (earned_xp >= 0),
  add column updated_at timestamptz not null default now(),
  add constraint adventures_checkpoint_object check (checkpoint is null or jsonb_typeof(checkpoint) = 'object');

alter table public.answers
  add column event_id uuid,
  add column attempt_id uuid,
  add constraint answers_adventure_event_unique unique (adventure_id, event_id);

create index adventures_profile_updated_idx on public.adventures (profile_id, updated_at desc);

-- Les anciens droits par colonne survivent à REVOKE INSERT/UPDATE sur la table.
-- Le navigateur conserve la lecture RLS ; tout journal et toute issue passent maintenant par le serveur.
revoke insert, update on public.adventures from authenticated;
revoke insert (profile_id, pack_id, world), update (status, finished_at) on public.adventures from authenticated;
revoke insert on public.answers from authenticated;
revoke insert (adventure_id, profile_id, notion_id, question_id, is_correct) on public.answers from authenticated;

-- Service seulement : l'API vérifie le jeton, le pack propriétaire et toutes les réponses avant cet appel.
-- Le verrou inclut la création pour que deux premières sauvegardes concurrentes ne doublent jamais l'XP.
create function public.save_adventure_progress(
  p_profile_id uuid,
  p_adventure_id uuid,
  p_pack_id uuid,
  p_world text,
  p_checkpoint jsonb,
  p_expected_revision bigint,
  p_earned_xp integer
) returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  previous public.adventures%rowtype;
  existing boolean;
  new_revision bigint;
  new_checkpoint jsonb;
  old_answers jsonb;
  new_answers jsonb;
  old_encounters jsonb;
  new_encounters jsonb;
  item jsonb;
  i integer;
  total_xp integer;
begin
  if p_profile_id is null or p_adventure_id is null or p_pack_id is null
    or p_expected_revision is null or p_expected_revision < 0
    or p_earned_xp is null or p_earned_xp < 0
    or jsonb_typeof(p_checkpoint) is distinct from 'object'
    or p_checkpoint->>'id' is distinct from p_adventure_id::text
    or p_checkpoint->>'ownerId' is distinct from p_profile_id::text
    or p_checkpoint->>'packId' is distinct from p_pack_id::text
    or jsonb_typeof(p_checkpoint->'answers') is distinct from 'array'
    or jsonb_typeof(p_checkpoint->'encounters') is distinct from 'array'
  then
    return jsonb_build_object('ok', false, 'code', 'invalid_progress');
  end if;

  if not exists (select 1 from public.course_packs where id = p_pack_id and owner_id = p_profile_id) then
    return jsonb_build_object('ok', false, 'code', 'forbidden');
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_adventure_id::text, 0));
  select * into previous from public.adventures where id = p_adventure_id for update;
  existing := found;
  if existing and (previous.profile_id <> p_profile_id or previous.pack_id <> p_pack_id) then
    return jsonb_build_object('ok', false, 'code', 'forbidden');
  end if;

  -- Un acquittement perdu peut être redemandé avec l'ancienne révision, sans recompter les réponses.
  if existing and previous.checkpoint is not null
    and (previous.checkpoint - 'cloudRevision') = (p_checkpoint - 'cloudRevision')
    and previous.earned_xp = p_earned_xp then
    select xp into total_xp from public.profiles where id = p_profile_id;
    return jsonb_build_object('ok', true, 'checkpoint', previous.checkpoint,
      'cloudRevision', previous.revision, 'profileXp', total_xp);
  end if;

  if p_expected_revision <> case when existing then previous.revision else 0 end then
    return jsonb_build_object('ok', false, 'code', 'conflict');
  end if;

  old_answers := coalesce(previous.checkpoint->'answers', '[]'::jsonb);
  new_answers := p_checkpoint->'answers';
  old_encounters := coalesce(previous.checkpoint->'encounters', '[]'::jsonb);
  new_encounters := p_checkpoint->'encounters';
  if jsonb_array_length(new_answers) > 10000 or jsonb_array_length(new_encounters) > 5
    or jsonb_array_length(old_answers) > jsonb_array_length(new_answers)
    or jsonb_array_length(old_encounters) > jsonb_array_length(new_encounters)
    or (existing and p_earned_xp < previous.earned_xp) then
    return jsonb_build_object('ok', false, 'code', 'invalid_progress');
  end if;

  if jsonb_array_length(old_answers) > 0 then
    for i in 0..jsonb_array_length(old_answers) - 1 loop
      if old_answers->i is distinct from new_answers->i then
        return jsonb_build_object('ok', false, 'code', 'invalid_progress');
      end if;
    end loop;
  end if;
  if jsonb_array_length(old_encounters) > 0 then
    for i in 0..jsonb_array_length(old_encounters) - 1 loop
      if old_encounters->i is distinct from new_encounters->i then
        return jsonb_build_object('ok', false, 'code', 'invalid_progress');
      end if;
    end loop;
  end if;

  new_revision := case when existing then previous.revision else 0 end + 1;
  new_checkpoint := jsonb_set(jsonb_set(p_checkpoint, '{xp}', to_jsonb(p_earned_xp)), '{cloudRevision}', to_jsonb(new_revision));
  if not existing then
    insert into public.adventures (id, profile_id, pack_id, world)
      values (p_adventure_id, p_profile_id, p_pack_id, p_world);
  end if;

  -- Le préfixe est immuable ; seules les nouvelles réponses sont ajoutées, avec les dates de la base.
  if jsonb_array_length(new_answers) > jsonb_array_length(old_answers) then
    for i in jsonb_array_length(old_answers)..jsonb_array_length(new_answers) - 1 loop
      item := new_answers->i;
      insert into public.answers (adventure_id, profile_id, notion_id, question_id, is_correct, event_id, attempt_id)
        values (p_adventure_id, p_profile_id, item->>'notionId', item->>'questionId',
          (item->>'correct')::boolean, (item->>'eventId')::uuid, (item->>'attemptId')::uuid);
    end loop;
  end if;

  update public.profiles
    set xp = xp + p_earned_xp - case when existing then previous.earned_xp else 0 end
    where id = p_profile_id returning xp into total_xp;
  update public.adventures set checkpoint = new_checkpoint, revision = new_revision, earned_xp = p_earned_xp, world = p_world,
    status = case when p_checkpoint->>'screen' = 'victory' then 'won' else 'in_progress' end,
    finished_at = case when p_checkpoint->>'screen' = 'victory' then coalesce(finished_at, now()) else null end,
    updated_at = now()
    where id = p_adventure_id;

  return jsonb_build_object('ok', true, 'checkpoint', new_checkpoint,
    'cloudRevision', new_revision, 'profileXp', total_xp);
end;
$$;

revoke all on function public.save_adventure_progress(uuid, uuid, uuid, text, jsonb, bigint, integer) from public, anon, authenticated;
grant execute on function public.save_adventure_progress(uuid, uuid, uuid, text, jsonb, bigint, integer) to service_role;
