-- À exécuter après les trois migrations, dans l'éditeur SQL Supabase avec le rôle postgres.
-- Toutes les lignes de test sont annulées, même quand les assertions réussissent.
begin;
do $$
declare
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid();
  pack_a uuid; pack_b uuid; adventure uuid := gen_random_uuid();
  attempt_a uuid := gen_random_uuid(); attempt_b uuid := gen_random_uuid();
  event_a uuid := gen_random_uuid(); event_b uuid := gen_random_uuid();
  checkpoint jsonb; first_result jsonb; result jsonb; advanced jsonb;
  n integer; current_xp integer; blocked boolean;
begin
  insert into auth.users (id, aud, role) values (a, 'authenticated', 'authenticated'), (b, 'authenticated', 'authenticated');
  insert into public.profiles (id, pseudonym, age, level) values (a, 'EleveA', 13, '4e'), (b, 'EleveB', 13, '4e');
  insert into public.course_packs (owner_id, fingerprint, schema_version, title, content)
    values (a, repeat('a',64), 1, 'Pythagore', '{}') returning id into pack_a;
  insert into public.course_packs (owner_id, fingerprint, schema_version, title, content)
    values (b, repeat('b',64), 1, 'Autre cours', '{}') returning id into pack_b;
  checkpoint := jsonb_build_object('id', adventure, 'ownerId', a, 'packId', pack_a, 'worldId', 'hantee',
    'screen', 'map', 'completed', 1, 'revision', 1, 'xp', 60,
    'answers', jsonb_build_array(jsonb_build_object('eventId', event_a, 'attemptId', attempt_a,
      'notionId', 'n1', 'questionId', 'n1_q1', 'correct', true, 'selected', 1, 'answer', '')),
    'encounters', jsonb_build_array(jsonb_build_object('stage', 0, 'attemptId', attempt_a)));

  set local role service_role;
  first_result := public.save_adventure_progress(a, adventure, pack_a, 'hantee', checkpoint, 0, 60);
  if first_result->>'ok' <> 'true' or (first_result->>'cloudRevision')::integer <> 1
    or (first_result->>'profileXp')::integer <> 60 then raise exception 'ÉCHEC création ou crédit XP'; end if;

  -- Réponse réseau perdue : la même requête avec l'ancienne base CAS rend le même acquittement.
  result := public.save_adventure_progress(a, adventure, pack_a, 'hantee', checkpoint, 0, 60);
  if result is distinct from first_result then raise exception 'ÉCHEC retry non idempotent'; end if;
  select count(*) into n from public.answers where adventure_id = adventure;
  select xp into current_xp from public.profiles where id = a;
  if n <> 1 or current_xp <> 60 then raise exception 'ÉCHEC réponses ou XP comptées deux fois'; end if;

  -- Une révision obsolète différente ne remplace jamais le dernier checkpoint.
  advanced := jsonb_set(checkpoint, '{revision}', '2');
  result := public.save_adventure_progress(a, adventure, pack_a, 'hantee', advanced, 0, 60);
  if result->>'code' <> 'conflict' then raise exception 'ÉCHEC CAS'; end if;

  -- Même avec la bonne révision CAS, le journal et les résultats crédités sont immuables.
  advanced := jsonb_set(checkpoint, '{answers,0,correct}', 'false');
  result := public.save_adventure_progress(a, adventure, pack_a, 'hantee', advanced, 1, 60);
  if result->>'code' <> 'invalid_progress' then raise exception 'ÉCHEC journal réécrit'; end if;
  advanced := jsonb_set(checkpoint, '{encounters}', '[]');
  result := public.save_adventure_progress(a, adventure, pack_a, 'hantee', advanced, 1, 60);
  if result->>'code' <> 'invalid_progress' then raise exception 'ÉCHEC rencontres supprimées'; end if;

  advanced := checkpoint || jsonb_build_object('revision', 2, 'worldId', 'pirate', 'completed', 2, 'xp', 110,
    'answers', (checkpoint->'answers') || jsonb_build_array(jsonb_build_object('eventId', event_b, 'attemptId', attempt_b,
      'notionId', 'n2', 'questionId', 'n2_q1', 'correct', true, 'selected', 0, 'answer', '')),
    'encounters', (checkpoint->'encounters') || jsonb_build_array(jsonb_build_object('stage', 1, 'attemptId', attempt_b)));
  result := public.save_adventure_progress(a, adventure, pack_a, 'pirate', advanced, 1, 110);
  if result->>'ok' <> 'true' or (result->>'cloudRevision')::integer <> 2
    or (result->>'profileXp')::integer <> 110 then raise exception 'ÉCHEC delta XP'; end if;
  select count(*) into n from public.answers where adventure_id = adventure;
  if n <> 2 then raise exception 'ÉCHEC append journal'; end if;
  if (select world from public.adventures where id = adventure) <> 'pirate' then raise exception 'ÉCHEC univers non synchronisé'; end if;

  result := public.save_adventure_progress(b, adventure, pack_b, 'hantee',
    advanced || jsonb_build_object('ownerId', b, 'packId', pack_b), 2, 110);
  if result->>'code' <> 'forbidden' then raise exception 'ÉCHEC changement de propriétaire'; end if;
  result := public.save_adventure_progress(a, adventure, pack_b, 'hantee',
    advanced || jsonb_build_object('packId', pack_b), 2, 110);
  if result->>'code' <> 'forbidden' then raise exception 'ÉCHEC pack non propriétaire'; end if;
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.adventures where id = adventure;
  if n <> 0 then raise exception 'ÉCHEC B lit le checkpoint de A'; end if;
  blocked := false;
  begin
    perform public.save_adventure_progress(a, adventure, pack_a, 'hantee', checkpoint, 2, 99999);
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC navigateur appelle RPC serveur'; end if;
  blocked := false;
  begin
    update public.adventures set earned_xp = 99999 where id = adventure;
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC navigateur modifie earned_xp'; end if;
  reset role;

  -- Les anciennes permissions par colonne ne doivent pas contourner l'API, même chez soi.
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.adventures where id = adventure;
  if n <> 1 then raise exception 'ÉCHEC A ne lit plus son aventure'; end if;
  select count(*) into n from public.answers where adventure_id = adventure;
  if n <> 2 then raise exception 'ÉCHEC A ne lit plus son journal'; end if;
  blocked := false;
  begin
    insert into public.adventures (profile_id, pack_id, world) values (a, pack_a, 'hantee');
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC navigateur crée une aventure hors API'; end if;
  blocked := false;
  begin
    insert into public.answers (adventure_id, profile_id, notion_id, question_id, is_correct)
      values (adventure, a, 'n1', 'n1_q1', true);
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC navigateur falsifie son journal'; end if;
  blocked := false;
  begin
    update public.adventures set status = 'won', finished_at = now() where id = adventure;
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC navigateur falsifie sa victoire'; end if;
  reset role;
  raise notice 'PROGRESSION OK : retry, CAS, journal immuable, delta XP, propriété, lecture RLS et écritures serveur seules';
end $$;
rollback;
