-- StudyCircle: kopmuş çalışma oturumlarının ve üyeliklerin zamanlanmış temizliği
--
-- Ön koşullar:
-- * 20261128130000_create_study_rooms.sql uygulanmış olmalı.
-- * pg_cron eklentisi etkin olmalı: Supabase panelinde Database → Extensions → "pg_cron".
--
-- Neden gerekli?
-- Temizlik normalde RPC çağrıları sırasında yapılır. Lobide kimse işlem yapmazsa
-- (ör. son kullanıcı tarayıcıyı kapattıysa) kopmuş oturum veritabanında "active" kalır.
-- Bu görev dakikada bir çalışır ve 150 sn'den uzun süredir sinyal göndermeyen oturumları
-- son sinyal anında, 10 dk'dan uzun süredir sinyal göndermeyen üyelikleri de kapatır.
-- Böylece oturumlar en geç yaklaşık 150 sn + 1 dk içinde gerçekten kapanır.
--
-- Görev postgres rolüyle çalışır; kullanıcı kilitlerini beklemez (bkz. cleanup_stale_users).

do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise exception
      'pg_cron eklentisi etkin değil. Supabase panelinde Database → Extensions bölümünden pg_cron''u etkinleştirip bu dosyayı tekrar çalıştırın.';
  end if;

  -- Aynı adlı görev varsa yeniden oluşturulur (dosya tekrar çalıştırılabilir).
  perform cron.unschedule(jobid) from cron.job where jobname = 'studycircle-cleanup-stale';
  perform cron.schedule('studycircle-cleanup-stale', '* * * * *', 'select private.cleanup_stale_all()');
end;
$$;
