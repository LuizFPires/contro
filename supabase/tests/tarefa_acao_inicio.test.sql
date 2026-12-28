-- Ação de início (28/12/2026): a tarefa criada na reunião para a atividade
-- começar é marcada, e dar baixa nela não conclui a atividade.
begin;
select plan(8);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000007a0d1', 'g@acao-inicio.contro');
insert into pessoa (user_id, nome, perfil) values
  ('00000000-0000-0000-0000-00000007a0d1', 'Inicio G', 'gestor')
  on conflict (user_id) do update set perfil = 'gestor', ativo = true, deleted_at = null;
insert into obra (id, nome, inicio, modelo_rotulo, ambiente) values
  ('00000000-0000-0000-0000-00000007af01', 'Inicio K', '2033-03-07', 'x', 'contorno');
insert into obra_fase (id, obra_id, ordem, titulo) values
  ('00000000-0000-0000-0000-00000007af02', '00000000-0000-0000-0000-00000007af01', 1, 'Fase');
insert into obra_atividade (id, obra_id, fase_id, ordem, nome, duracao_du, avanco_pct) values
  ('00000000-0000-0000-0000-00000007aa01', '00000000-0000-0000-0000-00000007af01',
   '00000000-0000-0000-0000-00000007af02', 1, 'Drenos', 5, 25);
create temp table r (k text primary key, id uuid);
grant all on r to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000007a0d1","role":"authenticated"}';
insert into r select 'reuniao', abrir_reuniao('2033-03-07');
insert into r select k, salvar_tarefa(
  p_id => null, p_responsavel_id => null,
  p_obra_id => '00000000-0000-0000-0000-00000007af01', p_texto => k, p_prazo => '2033-03-08',
  p_vinculo_tipo => 'atividade', p_vinculo_id => '00000000-0000-0000-0000-00000007aa01')
from unnest(array['semana_comecar', 'passada_comecar', 'semana_concluir', 'avulsa']) k;

select responder_reuniao((select id from r where k = 'reuniao'), '00000000-0000-0000-0000-00000007af01',
  s.secao, '00000000-0000-0000-0000-00000007aa01', s.resposta, (select id from r where k = s.secao))
from (values ('semana_comecar', 'acao'), ('passada_comecar', 'nao_comecou'), ('semana_concluir', 'acao')) s(secao, resposta);

select ok((select vinculo_inicio from tarefa where id = (select id from r where k = 'semana_comecar')),
  'ação de "começar esta semana" é de início');
select ok((select vinculo_inicio from tarefa where id = (select id from r where k = 'passada_comecar')),
  'ação de "não começou" é de início');
select ok(not (select vinculo_inicio from tarefa where id = (select id from r where k = 'semana_concluir')),
  'ação de "concluir esta semana" não é de início');
select ok(not (select vinculo_inicio from tarefa where id = (select id from r where k = 'avulsa')),
  'tarefa fora da reunião não é de início');

select lives_ok($$ select concluir_tarefa((select id from r where k = 'semana_comecar')) $$, 'baixa na ação de início');
select is((select status::text from tarefa where id = (select id from r where k = 'semana_comecar')), 'feita', 'a tarefa fecha');
select ok((select concluida_em is null and avanco_pct = 25 from obra_atividade
  where id = '00000000-0000-0000-0000-00000007aa01'), 'a atividade segue aberta em 25%');
select is((select status::text from tarefa where id = (select id from r where k = 'semana_concluir')), 'aberta',
  'a ação de término continua aberta');

select * from finish();
rollback;
