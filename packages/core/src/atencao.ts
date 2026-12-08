// Chamar atenção (08/12/2026, protótipo aprovado). Dois tipos de alerta que o
// app mostra ao abrir (a tela treme e o celular vibra):
// - 'atrasos': automático, as atividades da pessoa que entraram em atraso;
// - 'chamado': um Gestor ou Coordenador chamou a atenção dela (sobre uma
//   atividade ou um assunto livre).
import type { DataISO } from './calendar';

/** Recado de até 280 caracteres (o banco confere o mesmo). */
export const MAX_RECADO = 280;
/** Intervalo mínimo entre dois chamados da mesma pessoa para a mesma pessoa. */
export const MINUTOS_ENTRE_CHAMADOS = 30;
/** Atalhos do recado no botão vermelho. */
export const ATALHOS_RECADO = [
  'Preciso de foto',
  'Qual a previsão?',
  'Me liga',
  'Prioridade hoje',
] as const;

export interface ItemAtraso {
  obra_id: string;
  obra: string;
  atividade_id: string;
  nome: string;
  prazo: DataISO;
}

export interface AlertaAtencao {
  id: string;
  tipo: 'chamado' | 'atrasos';
  criadoEm: string;
  /** Chamado: quem chamou, recado, obra e atividade (se houver). */
  deNome?: string | null;
  mensagem?: string | null;
  obraId?: string | null;
  obraNome?: string | null;
  atividadeId?: string | null;
  atividadeNome?: string | null;
  /** Atrasos: as atividades que entraram em atraso. */
  itens?: ItemAtraso[] | null;
}

export interface ObraAtrasos {
  obraId: string;
  obra: string;
  itens: ItemAtraso[];
}

/**
 * Junta as atividades de todos os avisos de atraso ainda não vistos (a pessoa
 * pode ficar dias sem abrir), sem repetir atividade, agrupadas por obra (pelo
 * nome) e, dentro da obra, pelo prazo mais antigo.
 */
export function atrasosPorObra(alertas: AlertaAtencao[]): ObraAtrasos[] {
  const porAtv = new Map<string, ItemAtraso>();
  for (const a of alertas)
    if (a.tipo === 'atrasos') for (const it of a.itens ?? []) porAtv.set(it.atividade_id, it);
  const porObra = new Map<string, ObraAtrasos>();
  for (const it of porAtv.values()) {
    const g = porObra.get(it.obra_id) ?? { obraId: it.obra_id, obra: it.obra, itens: [] };
    g.itens.push(it);
    porObra.set(it.obra_id, g);
  }
  const out = [...porObra.values()].sort((a, b) => a.obra.localeCompare(b.obra, 'pt-BR'));
  for (const g of out)
    g.itens.sort((a, b) => a.prazo.localeCompare(b.prazo) || a.nome.localeCompare(b.nome, 'pt-BR'));
  return out;
}

/** Chamados manuais, do mais recente para o mais antigo. */
export function chamadosManuais(alertas: AlertaAtencao[]): AlertaAtencao[] {
  return alertas
    .filter((a) => a.tipo === 'chamado')
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
}

/** Subtítulo do alerta: "3 atividades entraram em atraso e 1 pessoa chamou sua atenção". */
export function resumoAlerta(alertas: AlertaAtencao[]): string {
  const nAtv = atrasosPorObra(alertas).reduce((s, g) => s + g.itens.length, 0);
  const pessoas = new Set(chamadosManuais(alertas).map((c) => c.deNome ?? '?')).size;
  const partes: string[] = [];
  if (nAtv)
    partes.push(
      nAtv === 1 ? '1 atividade entrou em atraso' : `${nAtv} atividades entraram em atraso`,
    );
  if (pessoas)
    partes.push(
      pessoas === 1 ? '1 pessoa chamou sua atenção' : `${pessoas} pessoas chamaram sua atenção`,
    );
  return partes.join(' e ');
}

/** Dias corridos de atraso de quem devia terminar em `prazo` (vista em `hoje`). */
function diasCorridos(prazo: DataISO, hoje: DataISO): number {
  return Math.round(
    (Date.parse(`${hoje}T00:00:00Z`) - Date.parse(`${prazo}T00:00:00Z`)) / 86_400_000,
  );
}

/** "Atrasada 1 dia" / "Atrasada 3 dias" (dias corridos desde o prazo). */
export function textoAtraso(prazo: DataISO, hoje: DataISO): string {
  const d = Math.max(1, diasCorridos(prazo, hoje));
  return d === 1 ? 'Atrasada 1 dia' : `Atrasada ${d} dias`;
}

// ---------- Escolher pessoas ----------

export interface PessoaChamavel {
  id: string;
  nome: string;
  /** Gestor e Coordenador (perfil gestor) ou Equipe. */
  gestor: boolean;
}

export type GrupoChamado = 'todos' | 'gestores' | 'equipe';

export const GRUPOS_CHAMADO: { grupo: GrupoChamado; rotulo: string }[] = [
  { grupo: 'gestores', rotulo: 'Gestores e coordenadores' },
  { grupo: 'equipe', rotulo: 'Equipe' },
];

/** Ids do grupo (sem a própria pessoa, que não chama a si mesma). */
export function idsDoGrupo(
  pessoas: PessoaChamavel[],
  grupo: GrupoChamado,
  euId?: string,
): string[] {
  return pessoas
    .filter((p) => p.id !== euId)
    .filter((p) => grupo === 'todos' || (grupo === 'gestores' ? p.gestor : !p.gestor))
    .map((p) => p.id);
}

/** Texto do botão e da confirmação: "Rafael", "3 pessoas", "todos (5)". */
export function rotuloDestino(nomes: string[], total: number): string {
  const n = nomes.length;
  if (n === 0) return 'ninguém';
  if (n === 1) return nomes[0];
  if (n === total) return `todos (${n})`;
  return `${n} pessoas`;
}

/** Toast depois de enviar: quantos foram e quantos já tinham sido chamados há pouco. */
export function textoEnvioChamado(r: { enviados: number; pulados: number }): string {
  const env =
    r.enviados === 0
      ? 'Nenhum chamado enviado'
      : r.enviados === 1
        ? 'Chamado enviado a 1 pessoa'
        : `Chamado enviado a ${r.enviados} pessoas`;
  if (!r.pulados) return env;
  const pul =
    r.pulados === 1
      ? `1 já foi chamada há menos de ${MINUTOS_ENTRE_CHAMADOS} min`
      : `${r.pulados} já foram chamadas há menos de ${MINUTOS_ENTRE_CHAMADOS} min`;
  return `${env} · ${pul}`;
}
