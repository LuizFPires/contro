-- Chamar atenção (08/12/2026, protótipo aprovado pelo usuário).
--
-- 1) Automático: uma vez por dia útil, no horário dos avisos do dia
--    (config_avisos.acoes_hora; desligado com acoes_ativo), cada pessoa recebe a lista das atividades
--    que ENTRARAM em atraso desde o último dia útil (fim previsto no dia útil
--    anterior até ontem). Vai para quem tem a tarefa aberta vinculada à
--    atividade; sem tarefa, para os Gestores e Coordenadores da Contorno.
-- 2) Manual: Gestor e Coordenador chamam a atenção de uma ou mais pessoas,
--    sobre uma atividade (botão vermelho na ficha) ou sobre um assunto livre.
--    Uma vez a cada 30 min por pessoa (o resto é pulado, sem erro).
--
-- O app mostra os chamados não vistos ao abrir (tela treme, celular vibra) e
-- marca como vistos no "Entendi". O push manual sai na hora pelo
-- aviso_disparo com tipo 'atribuicao' (o gatilho de envio imediato e o índice
-- único diário já tratam esse tipo como "um por evento"); o automático usa o
-- tipo novo 'atrasos', um por pessoa por dia.

create table chamado_atencao (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('chamado', 'atrasos')),
  para_id uuid not null references pessoa (id),
  -- Quem chamou (nulo no automático).
  de_id uuid references pessoa (id),
  obra_id uuid references obra (id),
  atividade_id uuid references obra_atividade (id),
  mensagem text check (mensagem is null or char_length(mensagem) <= 280),
  -- Automático: [{obra_id, obra, atividade_id, nome, prazo}].
  itens jsonb,
  -- Automático: dia do aviso (um por pessoa por dia).
  dia date,
  criado_em timestamptz not null default now(),
  visto_em timestamptz,
  check (tipo = 'atrasos' or de_id is not null),
  check (tipo = 'chamado' or (itens is not null and dia is not null))
);
create unique index chamado_atencao_atrasos_dia on chamado_atencao (para_id, dia)
  where tipo = 'atrasos';
create index chamado_atencao_nao_visto on chamado_atencao (para_id) where visto_em is null;
create index chamado_atencao_de on chamado_atencao (de_id, para_id, criado_em);
create index chamado_atencao_atividade on chamado_atencao (atividade_id) where atividade_id is not null;

-- Gestor ou Coordenador da Contorno (perfil gestor; o Coordenador é gestor
-- com coordenador_contorno).
create or replace function contro_e_gestor_contorno()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.pessoa p
    where p.user_id = auth.uid() and p.deleted_at is null and p.ativo
      and p.acesso_contorno and p.perfil = 'gestor'
  );
$$;
revoke execute on function contro_e_gestor_contorno() from public, anon;
grant execute on function contro_e_gestor_contorno() to authenticated;

-- Lê quem recebeu, quem chamou e, para os chamados de uma obra, o Gestor e o
-- Coordenador que veem a obra ("Chamados deste item" na ficha). Escrita só
-- pelas funções abaixo.
alter table chamado_atencao enable row level security;
create policy chamado_atencao_sel on chamado_atencao for select to authenticated
  using (
    -- contro_pessoa_atual() não é executável por authenticated: a pessoa
    -- de quem lê sai direto da tabela (a RLS de pessoa deixa ler a própria).
    para_id = (select p.id from public.pessoa p where p.user_id = auth.uid() and p.deleted_at is null)
    or de_id = (select p.id from public.pessoa p where p.user_id = auth.uid() and p.deleted_at is null)
    or (obra_id is not null and public.contro_e_gestor_contorno()
        and public.contro_ve_obra(obra_id))
  );

-- Tipos de aviso: o resumo diário de atrasos (mantém todos os de 20261106330000).
alter table public.aviso_disparo drop constraint aviso_disparo_tipo_check;
alter table public.aviso_disparo add constraint aviso_disparo_tipo_check
  check (tipo in ('reuniao_manha','reuniao_antes','acoes','acoes_equipe','providencias','atribuicao',
                  'acoes_geral','equipe_geral','reuniao_manha_geral','reuniao_antes_geral',
                  'boletim_geral','atrasos'));

-- ---------- Manual: chamar a atenção de uma ou mais pessoas ----------
-- Devolve {enviados, pulados}: pulados = já chamados por mim há menos de 30 min.
create or replace function chamar_atencao(
  p_para uuid[],
  p_mensagem text default null,
  p_atividade_id uuid default null,
  p_obra_id uuid default null,
  p_client_op_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_eu public.pessoa;
  v_msg text := nullif(btrim(coalesce(p_mensagem, '')), '');
  v_obra uuid := p_obra_id;
  v_obra_nome text;
  v_atv_nome text;
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_corpo text;
  v_enviados int := 0;
  v_pulados int := 0;
  r record;
begin
  if not public.contro_e_gestor_contorno() then
    raise exception 'Só Gestor e Coordenador chamam atenção' using errcode = '42501';
  end if;
  if not public.contro_op_nova(p_client_op_id) then
    return jsonb_build_object('enviados', 0, 'pulados', 0, 'repetida', true);
  end if;
  select * into v_eu from public.pessoa where id = public.contro_pessoa_atual();
  if v_msg is not null and char_length(v_msg) > 280 then
    raise exception 'Recado de até 280 caracteres' using errcode = '22023';
  end if;
  if p_atividade_id is null and v_msg is null then
    raise exception 'Escreva o assunto' using errcode = '22023';
  end if;
  if coalesce(cardinality(p_para), 0) = 0 then
    raise exception 'Escolha pelo menos uma pessoa' using errcode = '22023';
  end if;

  if p_atividade_id is not null then
    select a.obra_id, a.nome into v_obra, v_atv_nome
    from public.obra_atividade a
    where a.id = p_atividade_id and a.deleted_at is null;
    if not found then
      raise exception 'Atividade inválida' using errcode = '23503';
    end if;
  end if;
  if v_obra is not null then
    select o.nome into v_obra_nome from public.obra o
    where o.id = v_obra and o.deleted_at is null and o.ambiente = 'contorno'
      and public.contro_ve_obra(o.id);
    if not found then
      raise exception 'Obra inválida' using errcode = '23503';
    end if;
  end if;

  v_corpo := concat_ws(' · ', v_obra_nome, v_atv_nome);
  if v_msg is not null then
    v_corpo := case when v_corpo = '' then '“' || v_msg || '”'
                    else v_corpo || ': “' || v_msg || '”' end;
  end if;

  for r in
    select distinct p.id, p.user_id
    from public.pessoa p
    where p.id = any (p_para) and p.id <> v_eu.id
      and p.ativo and p.deleted_at is null and p.acesso_contorno and p.user_id is not null
  loop
    if exists (
      select 1 from public.chamado_atencao c
      where c.de_id = v_eu.id and c.para_id = r.id and c.tipo = 'chamado'
        and c.criado_em > now() - interval '30 minutes'
    ) then
      v_pulados := v_pulados + 1;
      continue;
    end if;
    insert into public.chamado_atencao (tipo, para_id, de_id, obra_id, atividade_id, mensagem)
    values ('chamado', r.id, v_eu.id, v_obra, p_atividade_id, v_msg);
    insert into public.aviso_disparo (tipo, dia, user_id, titulo, corpo, url)
    values ('atribuicao', v_hoje, r.user_id,
            split_part(v_eu.nome, ' ', 1) || ' chamou sua atenção',
            left(v_corpo, 240), '/?ir=atencao');
    v_enviados := v_enviados + 1;
  end loop;

  return jsonb_build_object('enviados', v_enviados, 'pulados', v_pulados);
end;
$$;
revoke execute on function chamar_atencao(uuid[], text, uuid, uuid, uuid) from public, anon;
grant execute on function chamar_atencao(uuid[], text, uuid, uuid, uuid) to authenticated;

-- "Entendi": marca como vistos os chamados da própria pessoa.
create or replace function marcar_atencao_vista(p_ids uuid[])
returns void
language sql
security definer
set search_path = ''
as $$
  update public.chamado_atencao
  set visto_em = now()
  where id = any (p_ids) and para_id = public.contro_pessoa_atual() and visto_em is null;
$$;
revoke execute on function marcar_atencao_vista(uuid[]) from public, anon;
grant execute on function marcar_atencao_vista(uuid[]) to authenticated;

-- ---------- Automático: atividades que entraram em atraso ----------
-- Roda a cada 5 min (pg_cron); só faz algo em dia útil, a partir do horário
-- dos avisos do dia, uma vez por pessoa por dia. Usa o fim previsto gravado
-- pelo app (obra_atividade.fim_previsto_calc), com a mesma defasagem dos
-- outros avisos de ação.
create or replace function gerar_atencao_atrasos(p_agora timestamptz default now())
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoje date := (p_agora at time zone 'America/Sao_Paulo')::date;
  v_hora time := (p_agora at time zone 'America/Sao_Paulo')::time;
  v_dow int := extract(isodow from (p_agora at time zone 'America/Sao_Paulo'));
  v_desde date;
  v_hora_aviso time;
  v_ativo boolean;
  v_n int := 0;
  r record;
begin
  if v_dow > 5 then return 0; end if;
  select acoes_hora, acoes_ativo into v_hora_aviso, v_ativo from public.config_avisos where id;
  if not coalesce(v_ativo, true) then return 0; end if;
  if v_hora < coalesce(v_hora_aviso, '08:00') then return 0; end if;
  -- Último dia útil antes de hoje (na segunda, a sexta).
  v_desde := v_hoje - case when v_dow = 1 then 3 else 1 end;

  for r in
    with novas as (
      select a.id, a.nome, a.obra_id, o.nome as obra, a.fim_previsto_calc as prazo
      from public.obra_atividade a
      join public.obra o on o.id = a.obra_id
      where o.ambiente = 'contorno' and o.status = 'ativa' and o.deleted_at is null
        and a.deleted_at is null and a.pai_id is null and a.concluida_em is null
        and a.fim_previsto_calc >= v_desde and a.fim_previsto_calc < v_hoje
    ),
    donos as (
      -- Quem tem a tarefa aberta vinculada à atividade.
      select n.*, t.responsavel_id as para_id
      from novas n
      join public.tarefa t on t.vinculo_tipo = 'atividade' and t.vinculo_id = n.id
        and t.status = 'aberta' and t.deleted_at is null
      join public.pessoa rp on rp.id = t.responsavel_id
        and rp.ativo and rp.deleted_at is null and rp.acesso_contorno and rp.user_id is not null
      union
      -- Sem tarefa: Gestores e Coordenadores da Contorno.
      select n.*, g.id
      from novas n
      cross join public.pessoa g
      where g.perfil = 'gestor' and g.ativo and g.deleted_at is null and g.acesso_contorno
        and not exists (
          -- Sem tarefa com responsável que receba aviso (ativo, com login).
          select 1 from public.tarefa t
          join public.pessoa rp on rp.id = t.responsavel_id
          where t.vinculo_tipo = 'atividade' and t.vinculo_id = n.id
            and t.status = 'aberta' and t.deleted_at is null
            and rp.ativo and rp.deleted_at is null and rp.acesso_contorno and rp.user_id is not null
        )
    )
    select d.para_id, p.user_id,
      jsonb_agg(jsonb_build_object('obra_id', d.obra_id, 'obra', d.obra,
        'atividade_id', d.id, 'nome', d.nome, 'prazo', d.prazo)
        order by d.obra, d.prazo, d.nome) as itens,
      count(*) as n,
      string_agg(d.obra || ': ' || d.nome, ' · ' order by d.obra, d.prazo, d.nome) as resumo
    from donos d
    join public.pessoa p on p.id = d.para_id
    where p.ativo and p.deleted_at is null and p.acesso_contorno and p.user_id is not null
    group by d.para_id, p.user_id
  loop
    insert into public.chamado_atencao (tipo, para_id, itens, dia)
    values ('atrasos', r.para_id, r.itens, v_hoje)
    on conflict (para_id, dia) where tipo = 'atrasos' do nothing;
    if found then
      insert into public.aviso_disparo (tipo, dia, user_id, titulo, corpo, url)
      values ('atrasos', v_hoje, r.user_id,
              case when r.n = 1 then '1 atividade entrou em atraso'
                   else r.n || ' atividades entraram em atraso' end,
              left(r.resumo, 240), '/?ir=atencao')
      on conflict (tipo, dia, user_id) where tipo <> 'atribuicao' do nothing;
      v_n := v_n + 1;
    end if;
  end loop;
  return v_n;
end;
$$;
revoke execute on function gerar_atencao_atrasos(timestamptz) from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('atencao-atrasos', '*/5 * * * *', 'select public.gerar_atencao_atrasos();');
  end if;
end $$;
