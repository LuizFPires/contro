-- Ação de início x ação de término (28/12/2026). A tarefa criada na reunião para
-- a atividade COMEÇAR ("Mobilizar início", "Começar", "Confirmar o início") não
-- conclui a atividade: dar baixa nela fecha só a tarefa. A marca vem da seção da
-- pauta (não do texto, que é editável), por gatilho na resposta da reunião; assim
-- vale também para o app antigo ainda aberto no aparelho.
alter table public.tarefa add column if not exists vinculo_inicio boolean not null default false;

comment on column public.tarefa.vinculo_inicio is
  'Ação de início da atividade vinculada: concluir a tarefa não conclui a atividade.';

create or replace function public.contro_marcar_acao_inicio()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.tarefa_id is not null and new.secao in ('passada_comecar', 'semana_comecar') then
    update public.tarefa set vinculo_inicio = true
    where id = new.tarefa_id
      and vinculo_tipo = 'atividade' and vinculo_id = new.item_id
      and not vinculo_inicio;
  end if;
  return null;
end;
$$;
revoke all on function public.contro_marcar_acao_inicio() from public, anon, authenticated;

drop trigger if exists reuniao_resposta_acao_inicio on public.reuniao_resposta;
create trigger reuniao_resposta_acao_inicio
  after insert or update on public.reuniao_resposta
  for each row execute function public.contro_marcar_acao_inicio();

-- Ações já criadas nas reuniões anteriores.
update public.tarefa t set vinculo_inicio = true
from public.reuniao_resposta r
where r.tarefa_id = t.id
  and r.secao in ('passada_comecar', 'semana_comecar')
  and t.vinculo_tipo = 'atividade' and t.vinculo_id = r.item_id;
