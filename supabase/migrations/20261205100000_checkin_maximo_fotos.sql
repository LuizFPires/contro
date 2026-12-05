-- Check-in (05/12/2026): máximo de 30 fotos por check-in (pedido da equipe:
-- 10 não cobria todas as atividades de obra grande). O resto de
-- registrar_checkin não muda. Espelha MAXIMO_FOTOS_CHECKIN do core.
create or replace function registrar_checkin_maximo_fotos() returns integer
language sql immutable set search_path = '' as $$ select 30 $$;
grant execute on function registrar_checkin_maximo_fotos() to authenticated;

do $$
declare
  v_def text;
begin
  select pg_get_functiondef(p.oid) into v_def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'registrar_checkin';
  if position('jsonb_array_length(p_fotos) > 10 then' in v_def) = 0 then
    raise exception 'registrar_checkin: trecho do máximo de fotos não encontrado';
  end if;
  v_def := replace(
    v_def,
    'jsonb_array_length(p_fotos) > 10 then',
    'jsonb_array_length(p_fotos) > public.registrar_checkin_maximo_fotos() then'
  );
  execute v_def;
end;
$$;
