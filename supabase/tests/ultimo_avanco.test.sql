-- Última atualização do % (pgTAP): sem avanço, a obra volta com data nula; um
-- avanço parcial preenche a data; quem não é da equipe não vê a obra (RLS).
-- Requer o seed de homologação (Modelo 1 + unidades Contorno).

begin;
select plan(3);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'gestor@ultimoavanco.contro'),
  ('00000000-0000-0000-0000-0000000000c2', 'estranho@ultimoavanco.contro');
insert into pessoa (user_id, nome, perfil) values
  ('00000000-0000-0000-0000-0000000000c1', 'Gestor Último Avanço', 'gestor')
  on conflict (user_id) do update set nome = excluded.nome, perfil = excluded.perfil, ativo = true, deleted_at = null;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}';
select gerar_obra(
  (select id from unidade where nome like 'Contorno%' order by nome limit 1),
  '2026-11-02',
  'Obra Último Avanço',
  (select id from modelo where nome = 'Modelo 1 · CDC completo')
);
reset role;

create temp table alvo as
  select o.id as obra_id,
    (select oa.id from obra_atividade oa join obra_fase f on f.id = oa.fase_id
      where oa.obra_id = o.id and oa.pai_id is null and oa.mapa_antecedencia_du is null
        and oa.deleted_at is null and not f.preliminar
      order by f.ordem, oa.ordem limit 1) as atv_id
  from obra o where o.nome = 'Obra Último Avanço';
grant select on alvo to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}';

select is(
  (select em from contro_ultimo_avanco('contorno') u where u.obra_id = (select obra_id from alvo)),
  null,
  'obra sem avanço volta com data nula'
);

select definir_avanco((select atv_id from alvo), 50, null);
select isnt(
  (select em from contro_ultimo_avanco('contorno') u where u.obra_id = (select obra_id from alvo)),
  null,
  'avanço parcial preenche a data da última atualização'
);

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}';
select is(
  (select count(*)::int from contro_ultimo_avanco('contorno') u where u.obra_id = (select obra_id from alvo)),
  0,
  'quem não é da equipe não vê a obra'
);

reset role;
select * from finish();
rollback;
