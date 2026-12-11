-- Yerel PostgreSQL'de RLS yalıtım denemesi. Gerçek Supabase'de auth şeması hazır gelir;
-- burada yalnızca auth.uid() ve rolleri taklit ediyoruz. Çalıştırma: supabase/tests/run-local.sh
\set ON_ERROR_STOP on
\set A '\'11111111-1111-1111-1111-111111111111\''
\set B '\'22222222-2222-2222-2222-222222222222\''

insert into auth.users(id) values (:A), (:B);
insert into licenses(id, class, name) values ('UNKNOWN', 'UNKNOWN', 'Bilinmiyor');
insert into categories(id, title) values ('mind', 'Zihin ve Zekâ Gelişimi');
insert into categories(id, title, archived) values ('technology', 'Teknoloji (arşiv)', true);
insert into topics(id, category_id, title) values ('mind-memory', 'mind', 'Hafıza teknikleri');
insert into content_items(id, topic_id, title, level, minutes) values ('mind-memory-1', 'mind-memory', 'Gruplama', 'beginner', 3);

-- 1) Yayın kuralı: inceleme kaydı olmadan published olmaz
do $$ begin
  begin
    update content_items set status = 'published', published_at = now() where id = 'mind-memory-1';
    raise exception 'TEST BAŞARISIZ: incelemesiz yayın kabul edildi';
  exception when raise_exception then
    if sqlerrm like 'TEST BAŞARISIZ%' then raise; end if;
    raise notice 'GEÇTİ: incelemesiz yayın reddedildi (%)', sqlerrm;
  end;
end $$;

-- 2) Kullanıcı A veri yazar
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
insert into user_interests(user_id, category_id) values (auth.uid(), 'mind');
insert into review_schedule(user_id, card_id, interval_days) values (auth.uid(), 'c1', 3);
insert into sync_queue(user_id, client_op_id, op, payload, client_ts)
  values (auth.uid(), 'aaaaaaaa-0000-0000-0000-000000000001', 'review_card', '{}', now());
-- aynı işlem ikinci kez: yinelenmez
insert into sync_queue(user_id, client_op_id, op, payload, client_ts)
  values (auth.uid(), 'aaaaaaaa-0000-0000-0000-000000000001', 'review_card', '{}', now())
  on conflict (user_id, client_op_id) do nothing;
do $$ begin
  if (select count(*) from sync_queue) <> 1 then raise exception 'TEST BAŞARISIZ: sync_queue yinelendi'; end if;
  raise notice 'GEÇTİ: sync_queue idempotent';
  if (select count(*) from review_schedule) <> 1 then raise exception 'TEST BAŞARISIZ: A kendi kaydını göremiyor'; end if;
  raise notice 'GEÇTİ: A kendi kaydını görüyor';
end $$;

-- 3) Kullanıcı B, A'nın verisini göremez ve A adına yazamaz
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
do $$ begin
  if (select count(*) from review_schedule) <> 0 or (select count(*) from user_interests) <> 0 or (select count(*) from sync_queue) <> 0 then
    raise exception 'TEST BAŞARISIZ: B, A''nın verisini görüyor';
  end if;
  raise notice 'GEÇTİ: B, A''nın verisini göremiyor';
  begin
    insert into review_schedule(user_id, card_id) values ('11111111-1111-1111-1111-111111111111', 'x');
    raise exception 'TEST BAŞARISIZ: B, A adına yazabildi';
  exception when insufficient_privilege then
    raise notice 'GEÇTİ: B, A adına yazamıyor';
  end;
  update review_schedule set interval_days = 0;  -- görünür satır yok, etkisiz
end $$;

-- 4) Anonim: yalnızca yayınlanmış içerik ve arşivlenmemiş kategoriler; kullanıcı verisi yok
reset role;
set role anon;
do $$ begin
  if (select count(*) from content_items) <> 0 then raise exception 'TEST BAŞARISIZ: taslak içerik anonim görünüyor'; end if;
  raise notice 'GEÇTİ: taslak içerik anonim kullanıcıya görünmüyor';
  if (select count(*) from categories) <> 1 then raise exception 'TEST BAŞARISIZ: arşiv kategorisi görünüyor'; end if;
  raise notice 'GEÇTİ: arşiv kategorisi listede yok';
  -- Supabase'de anon rolünün tablo yetkisi vardır; RLS satır döndürmeyerek korur.
  if (select count(*) from review_schedule) <> 0 or (select count(*) from sync_queue) <> 0 then
    raise exception 'TEST BAŞARISIZ: anonim kullanıcı başkasının verisini görüyor';
  end if;
  raise notice 'GEÇTİ: anonim kullanıcı hiçbir kullanıcı verisini göremiyor';
end $$;
reset role;

-- 5) İnceleme kaydıyla yayın (sunucu tarafı)
insert into content_reviews(content_id, from_status, to_status, reviewer) values ('mind-memory-1', 'draft', 'published', 'test editörü');
update content_items set status = 'published', published_at = now() where id = 'mind-memory-1';
set role anon;
do $$ begin
  if (select count(*) from content_items) <> 1 then raise exception 'TEST BAŞARISIZ: yayınlanan içerik görünmüyor'; end if;
  raise notice 'GEÇTİ: incelenip yayınlanan içerik anonim görünüyor';
end $$;
reset role;
\echo 'RLS TESTLERİ TAMAM'
