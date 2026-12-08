-- Data da última atualização do % de avanço de cada obra ativa (08/12/2026,
-- pedido do usuário): aparece sob o % no card de "Minhas obras", com alerta
-- depois de 7 dias sem avanço.
--
-- Conta só o que mexe no % da obra: atividades de topo fora das fases
-- preliminares (o pré-obra e os subitens não entram no %). Eventos que mudam
-- o %: avanço parcial, conclusão, reabertura, medição (lançada, editada,
-- excluída, restaurada) e mudança do quantitativo (recalcula o avanço medido).
--
-- security invoker: a RLS das tabelas (contro_ve_obra) vale como numa
-- consulta direta; quem não vê a obra não recebe a linha dela.

create or replace function contro_ultimo_avanco(p_ambiente text)
returns table (obra_id uuid, em timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select o.id,
    greatest(
      (select max(e.em)
         from public.obra_atividade_evento e
         join public.obra_atividade a on a.id = e.atividade_id
         join public.obra_fase f on f.id = a.fase_id
        where a.obra_id = o.id
          and a.deleted_at is null
          and a.pai_id is null
          and not f.preliminar
          and e.tipo in ('avanco', 'concluida', 'reaberta', 'medicao', 'medicao_editada',
                         'medicao_excluida', 'medicao_restaurada', 'quantitativo')),
      (select max(a.concluida_em)
         from public.obra_atividade a
         join public.obra_fase f on f.id = a.fase_id
        where a.obra_id = o.id
          and a.deleted_at is null
          and a.pai_id is null
          and not f.preliminar)
    )
  from public.obra o
  where o.ambiente = p_ambiente
    and o.status = 'ativa'
    and o.deleted_at is null;
$$;

revoke execute on function contro_ultimo_avanco(text) from public, anon;
grant execute on function contro_ultimo_avanco(text) to authenticated;
