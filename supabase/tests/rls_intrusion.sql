-- Test d'intrusion entre deux élèves (docs/methode.md §5).
-- L'élève B tente de lire et d'écrire dans les données de l'élève A, chaque tentative doit échouer.
-- Tout se passe dans un bloc qui s'annule à la fin, la base n'en garde aucune trace.
-- Résultat attendu, une erreur « TEST RLS OK » qui liste les vérifications passées.

do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  c uuid := gen_random_uuid();
  pack_a uuid;
  pack_b uuid;
  adv_b uuid;
  adv_a uuid;
  n integer;
  blocked boolean;
begin
  insert into auth.users (id, aud, role) values (a, 'authenticated', 'authenticated'), (b, 'authenticated', 'authenticated'), (c, 'authenticated', 'authenticated');
  insert into public.profiles (id, pseudonym, age, level) values (a, 'EleveA', 13, '4e'), (b, 'EleveB', 13, '4e');
  insert into public.course_packs (owner_id, fingerprint, schema_version, title, content)
    values (a, repeat('a', 64), 1, 'Pythagore', '{}') returning id into pack_a;
  insert into public.adventures (profile_id, pack_id, world) values (a, pack_a, 'fantasy-toon') returning id into adv_a;
  insert into public.answers (adventure_id, profile_id, notion_id, question_id, is_correct) values (adv_a, a, 'n1', 'n1_q1', true);
  insert into public.course_packs (owner_id, fingerprint, schema_version, title, content)
    values (b, repeat('b', 64), 1, 'Thalès', '{}') returning id into pack_b;
  insert into public.adventures (profile_id, pack_id, world) values (b, pack_b, 'pirate') returning id into adv_b;

  -- Même avec la clé secrète, une réponse ne peut pas mêler l'aventure de A et l'élève B.
  blocked := false;
  begin
    insert into public.answers (adventure_id, profile_id, notion_id, question_id, is_correct) values (adv_a, b, 'n1', 'n1_q1', true);
  exception when foreign_key_violation then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC, le serveur range une réponse de B dans l''aventure de A'; end if;

  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;

  select count(*) into n from public.profiles where id = a;
  if n <> 0 then raise exception 'ÉCHEC, B lit le profil de A'; end if;
  select count(*) into n from public.course_packs where owner_id = a;
  if n <> 0 then raise exception 'ÉCHEC, B lit le pack de A'; end if;
  select count(*) into n from public.adventures where profile_id = a;
  if n <> 0 then raise exception 'ÉCHEC, B lit l''aventure de A'; end if;
  select count(*) into n from public.answers;
  if n <> 0 then raise exception 'ÉCHEC, B lit les réponses de A'; end if;
  select count(*) into n from public.notion_mastery;
  if n <> 0 then raise exception 'ÉCHEC, B lit la maîtrise de A'; end if;

  blocked := false;
  begin
    insert into public.answers (adventure_id, profile_id, notion_id, question_id, is_correct) values (adv_a, b, 'n1', 'n1_q1', true);
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC, B écrit une réponse dans l''aventure de A'; end if;

  blocked := false;
  begin
    insert into public.adventures (profile_id, pack_id, world) values (b, pack_a, 'pirate');
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC, B joue avec le pack de A'; end if;

  blocked := false;
  begin
    insert into public.course_packs (owner_id, fingerprint, schema_version, title, content) values (b, repeat('c', 64), 1, 'Faux', '{}');
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC, le navigateur écrit un pack sans passer par le serveur'; end if;

  blocked := false;
  begin
    update public.profiles set xp = 99999 where id = b;
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC, B se donne de l''XP'; end if;

  blocked := false;
  begin
    update public.adventures set pack_id = pack_a where id = adv_b;
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC, B rebranche son aventure sur le pack de A'; end if;

  update public.profiles set level = '3e' where id = a;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'ÉCHEC, B modifie le profil de A'; end if;

  blocked := false;
  begin
    select count(*) into n from public.generation_events;
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC, le navigateur lit le compteur de générations'; end if;

  -- Un nouvel élève C crée son profil en s'offrant de l'XP.
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  blocked := false;
  begin
    insert into public.profiles (id, pseudonym, age, level, xp) values (c, 'EleveC', 13, '4e', 999999);
  exception when insufficient_privilege then blocked := true;
  end;
  if not blocked then raise exception 'ÉCHEC, C crée son profil avec de l''XP'; end if;

  raise exception 'TEST RLS OK, 14 vérifications passées, B ne lit ni n''écrit rien chez A, et personne ne forge son XP';
end $$;
