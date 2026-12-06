-- Contrôle positif : A crée son profil, le serveur journalise la partie, A lit sa propre maîtrise.
-- Sans ce contrôle, un test d'intrusion qui bloque tout passerait aussi, sans rien prouver.
-- Résultat attendu, une erreur « CONTRÔLE POSITIF » avec une aventure finie en won, 2 réponses lues et une maîtrise de 50 pour cent.

do $$
declare
  a uuid := gen_random_uuid();
  pack_a uuid; adv_a uuid; n integer; m integer; s text;
begin
  insert into auth.users (id, aud, role) values (a, 'authenticated', 'authenticated');
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  insert into public.profiles (id, pseudonym, age, level) values (a, 'EleveA', 13, '4e');
  reset role;
  insert into public.course_packs (owner_id, fingerprint, schema_version, title, content) values (a, repeat('a', 64), 1, 'Pythagore', '{}') returning id into pack_a;
  set local role service_role;
  insert into public.adventures (profile_id, pack_id, world) values (a, pack_a, 'fantasy-toon') returning id into adv_a;
  insert into public.answers (adventure_id, profile_id, notion_id, question_id, is_correct) values (adv_a, a, 'n1', 'n1_q1', true), (adv_a, a, 'n1', 'n1_q2', false);
  update public.adventures set status = 'won', finished_at = now() where id = adv_a;
  reset role;
  set local role authenticated;
  update public.profiles set level = '3e' where id = a;
  select status into s from public.adventures where id = adv_a;
  select count(*) into n from public.answers;
  select mastery_percent into m from public.notion_mastery where notion_id = 'n1';
  raise exception 'CONTRÔLE POSITIF, A crée son profil, joue, finit en %, lit % réponses, maîtrise n1 = % pour cent', s, n, m;
end $$;
