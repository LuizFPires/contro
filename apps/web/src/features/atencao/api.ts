// Chamar atenção (08/12/2026): alertas não vistos da pessoa, "Entendi" e o
// envio pelo Gestor e Coordenador. Regras e textos em @contro/core (atencao.ts).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { nomeCurto, type AlertaAtencao, type ItemAtraso, type PessoaChamavel } from '@contro/core';
import { supabase } from '../../lib/supabase';

const KEY = ['atencao'];

interface LinhaAlerta {
  id: string;
  tipo: 'chamado' | 'atrasos';
  criado_em: string;
  mensagem: string | null;
  obra_id: string | null;
  atividade_id: string | null;
  itens: ItemAtraso[] | null;
  de: { nome: string } | null;
  obra: { nome: string } | null;
  atividade: { nome: string } | null;
}

const SELECT =
  'id,tipo,criado_em,mensagem,obra_id,atividade_id,itens,' +
  'de:pessoa!de_id(nome),obra(nome),atividade:obra_atividade(nome)';

function paraAlerta(r: LinhaAlerta): AlertaAtencao {
  return {
    id: r.id,
    tipo: r.tipo,
    criadoEm: r.criado_em,
    deNome: r.de ? nomeCurto(r.de.nome) : null,
    mensagem: r.mensagem,
    obraId: r.obra_id,
    obraNome: r.obra?.nome ?? null,
    atividadeId: r.atividade_id,
    atividadeNome: r.atividade?.nome ?? null,
    itens: r.itens,
  };
}

/** Alertas ainda não vistos pela pessoa (busca de novo ao voltar ao app). */
export function useAlertasAtencao(pessoaId: string | undefined) {
  return useQuery<AlertaAtencao[]>({
    queryKey: [...KEY, 'meus', pessoaId],
    enabled: Boolean(supabase && pessoaId),
    refetchOnWindowFocus: true,
    refetchInterval: 5 * 60_000,
    queryFn: async () => {
      if (!supabase || !pessoaId) return [];
      const { data, error } = await supabase
        .from('chamado_atencao')
        .select(SELECT)
        .eq('para_id', pessoaId)
        .is('visto_em', null)
        .order('criado_em', { ascending: false })
        .limit(50);
      if (error) throw error;
      return ((data ?? []) as unknown as LinhaAlerta[]).map(paraAlerta);
    },
  });
}

/** "Entendi": marca como vistos (some na hora; o servidor confirma depois). */
export function useMarcarVistos() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      if (!supabase || ids.length === 0) return;
      const { error } = await supabase.rpc('marcar_atencao_vista', { p_ids: ids });
      if (error) throw error;
    },
    onMutate: (ids) => {
      qc.setQueriesData<AlertaAtencao[]>({ queryKey: [...KEY, 'meus'] }, (old) =>
        (old ?? []).filter((a) => !ids.includes(a.id)),
      );
    },
    onSettled: () => qc.invalidateQueries({ queryKey: [...KEY, 'meus'] }),
  });
}

/** Pessoas da Contorno que podem ser chamadas (ativas), com o perfil. */
export function usePessoasChamaveis() {
  return useQuery<PessoaChamavel[]>({
    queryKey: [...KEY, 'pessoas'],
    enabled: Boolean(supabase),
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await supabase
        .from('pessoa')
        .select('id,nome,perfil')
        .eq('ativo', true)
        .eq('acesso_contorno', true)
        .is('deleted_at', null)
        // Só quem tem login recebe o aviso.
        .not('user_id', 'is', null)
        .order('nome');
      if (error) throw error;
      return ((data ?? []) as { id: string; nome: string; perfil: string }[]).map((p) => ({
        id: p.id,
        nome: nomeCurto(p.nome),
        gestor: p.perfil === 'gestor',
      }));
    },
  });
}

export interface ChamadoDoItem {
  id: string;
  criadoEm: string;
  deNome: string;
  paraNome: string;
  mensagem: string | null;
  vistoEm: string | null;
}

/** Chamados feitos sobre uma atividade (ficha), do mais recente. */
export function useChamadosDoItem(atividadeId: string | null, ativo: boolean) {
  return useQuery<ChamadoDoItem[]>({
    queryKey: [...KEY, 'item', atividadeId],
    enabled: Boolean(supabase && atividadeId && ativo),
    queryFn: async () => {
      if (!supabase || !atividadeId) return [];
      const { data, error } = await supabase
        .from('chamado_atencao')
        .select('id,criado_em,mensagem,visto_em,de:pessoa!de_id(nome),para:pessoa!para_id(nome)')
        .eq('atividade_id', atividadeId)
        .eq('tipo', 'chamado')
        .order('criado_em', { ascending: false })
        .limit(20);
      if (error) throw error;
      return (
        (data ?? []) as unknown as {
          id: string;
          criado_em: string;
          mensagem: string | null;
          visto_em: string | null;
          de: { nome: string } | null;
          para: { nome: string } | null;
        }[]
      ).map((r) => ({
        id: r.id,
        criadoEm: r.criado_em,
        deNome: nomeCurto(r.de?.nome ?? ''),
        paraNome: nomeCurto(r.para?.nome ?? ''),
        mensagem: r.mensagem,
        vistoEm: r.visto_em,
      }));
    },
  });
}

export interface PedidoChamado {
  para: string[];
  mensagem: string | null;
  atividadeId?: string | null;
  obraId?: string | null;
}

/** Envia o chamado (precisa de conexão: o aviso sai na hora pelo servidor). */
export function useChamarAtencao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: PedidoChamado) => {
      if (!supabase) throw new Error('Sem conexão');
      const { data, error } = await supabase.rpc('chamar_atencao', {
        p_para: p.para,
        p_mensagem: p.mensagem,
        p_atividade_id: p.atividadeId ?? null,
        p_obra_id: p.obraId ?? null,
        p_client_op_id: crypto.randomUUID(),
      });
      if (error) throw error;
      const r = (data ?? {}) as { enviados?: number; pulados?: number };
      return { enviados: r.enviados ?? 0, pulados: r.pulados ?? 0 };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [...KEY, 'item'] }),
  });
}
