-- Chamar atenção (pgTAP): o Gestor chama uma ou mais pessoas (uma vez a cada
-- 30 min por pessoa), a Equipe não chama, cada um lê só o que é seu e marca
-- como visto; o automático junta, por pessoa, as atividades que entraram em
-- atraso (com tarefa: o responsável; sem tarefa: os Gestores).
-- Requer o seed de homologação (Modelo 1 + unidades Contorno).

begin;
select plan(12);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'gestor@atencao.contro'),
  ('00000000-0000-0000-0000-0000000000e2', 'equipe@atencao.contro'),
  ('00000000-0000-0000-0000-0000000000e3', 'outra@atencao.contro');
insert into pessoa (user_id, nome, perfil) values
  ('00000000-0000-0000-0000-0000000000e1', 'Gaspar Gestor', 'gestor'),
  ('00000000-0000-0000-0000-0000000000e2', 'Elisa Equipe', 'equipe'),
  ('00000000-0000-0000-0000-0000000000e3', 'Otávio Outro', 'equipe')
  on conflict (user_id) do update set nome = excluded.nome, perfil = excluded.perfil, ativo = true, deleted_at = null;

create temp table ids (k text primary key, id uuid);
insert into ids select 'g', id from pessoa where user_id = '00000000-0000-0000-0000-0000000000e1';
insert into ids select 'e', id from pessoa where user_id = '00000000-0000-0000-0000-0000000000e2';
insert into ids select 'o', id from pessoa where user_id = '00000000-0000-0000-0000-0000000000e3';

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';
select gerar_obra((select id from unidade where nome like 'Contorno%' order by nome limit 1),
  '2026-11-02', 'Obra Atenção', (select id from modelo where nome = 'Modelo 1 · CDC completo'));
reset role;

insert into ids select 'obra', id from obra where nome = 'Obra Atenção';
insert into ids
  select 'a1', oa.id from obra_atividade oa join obra_fase f on f.id = oa.fase_id
  where oa.obra_id = (select id from ids where k = 'obra') and oa.pai_id is null and not f.preliminar
  order by f.ordem, oa.ordem limit 1;
insert into ids
  select 'a2', oa.id from obra_atividade oa join obra_fase f on f.id = oa.fase_id
  where oa.obra_id = (select id from ids where k = 'obra') and oa.pai_id is null and not f.preliminar
  order by f.ordem, oa.ordem offset 1 limit 1;
grant select on ids to authenticated;

-- ---------- Manual ----------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';

select is(
  chamar_atencao(array[(select id from ids where k = 'e'), (select id from ids where k = 'o')],
    'Preciso da foto', (select id from ids where k = 'a1')) ->> 'enviados',
  '2',
  'gestor chama duas pessoas sobre uma atividade'
);
select is(
  chamar_atencao(array[(select id from ids where k = 'e')], 'De novo') ->> 'pulados',
  '1',
  'a mesma pessoa só de novo depois de 30 min'
);
select throws_ok(
  $$ select chamar_atencao(array[(select id from ids where k = 'e')], null) $$,
  '22023', NULL,
  'assunto livre exige o recado'
);
select is(
  (select count(*)::int from chamado_atencao where de_id = (select id from ids where k = 'g')),
  2,
  'quem chamou vê os chamados que fez'
);

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated"}';
select throws_ok(
  $$ select chamar_atencao(array[(select id from ids where k = 'o')], 'Oi') $$,
  '42501', NULL,
  'Equipe não chama atenção'
);
select is(
  (select count(*)::int from chamado_atencao where visto_em is null),
  1,
  'quem recebeu vê só o seu chamado'
);
select is(
  (select obra_id from chamado_atencao limit 1),
  (select id from ids where k = 'obra'),
  'o chamado sobre a atividade guarda a obra'
);
select marcar_atencao_vista(array(select id from chamado_atencao));
select is(
  (select count(*)::int from chamado_atencao where visto_em is null),
  0,
  'Entendi marca como visto'
);
reset role;

select is(
  (select count(*)::int from aviso_disparo
    where user_id = '00000000-0000-0000-0000-0000000000e2' and tipo = 'atribuicao'
      and url = '/?ir=atencao'),
  1,
  'o chamado vira push imediato'
);

-- ---------- Automático ----------
-- a1 venceu ontem (terça 08/12) e é da Elisa por tarefa; a2 venceu ontem, sem tarefa.
update obra_atividade set fim_previsto_calc = '2026-12-08', concluida_em = null
  where id in ((select id from ids where k = 'a1'), (select id from ids where k = 'a2'));
insert into tarefa (obra_id, texto, prazo, responsavel_id, vinculo_tipo, vinculo_id)
values ((select id from ids where k = 'obra'), 'Cuidar da a1', '2026-12-08',
        (select id from ids where k = 'e'), 'atividade', (select id from ids where k = 'a1'));

select gerar_atencao_atrasos('2026-12-09 12:00-03');
select is(
  (select jsonb_array_length(itens) from chamado_atencao
    where tipo = 'atrasos' and para_id = (select id from ids where k = 'e')
      and itens @> jsonb_build_array(jsonb_build_object('atividade_id', (select id from ids where k = 'a1')))),
  1,
  'o responsável recebe a atividade da tarefa dele'
);
select ok(
  exists (select 1 from chamado_atencao
    where tipo = 'atrasos' and para_id = (select id from ids where k = 'g')
      and itens @> jsonb_build_array(jsonb_build_object('atividade_id', (select id from ids where k = 'a2')))),
  'sem tarefa, o Gestor recebe'
);
select is(
  gerar_atencao_atrasos('2026-12-09 12:05-03') ,
  0,
  'um aviso por pessoa por dia'
);

select * from finish();
rollback;
