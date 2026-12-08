-- Data da última atualização do % de avanço de cada obra ativa (08/12/2026,
-- pedido do usuário): aparece sob o % no card de "Minhas obras", com alerta
-- depois de 7 dias sem avanço.
--
-- Conta como atualização do %: avanço parcial ('avanco'), conclusão e
-- reabertura de atividade ou subitem ('concluida', 'reaberta', 'subitem') e
-- medição lançada ou editada (atividade com quantitativo).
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
        where a.obra_id = o.id
          and a.deleted_at is null
          and e.tipo in ('avanco', 'concluida', 'reaberta', 'subitem')),
      (select max(a.concluida_em)
         from public.obra_atividade a
        where a.obra_id = o.id and a.deleted_at is null),
      (select max(coalesce(m.editado_em, m.criado_em))
         from public.obra_medicao m
        where m.obra_id = o.id and m.deleted_at is null)
    )
  from public.obra o
  where o.ambiente = p_ambiente
    and o.status = 'ativa'
    and o.deleted_at is null;
$$;

revoke execute on function contro_ultimo_avanco(text) from public, anon;
grant execute on function contro_ultimo_avanco(text) to authenticated;
