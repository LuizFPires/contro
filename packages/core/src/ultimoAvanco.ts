// Última atualização do % de avanço da obra (pedido do usuário, 08/12/2026):
// a data aparece sob o % no card de "Minhas obras" ("08-dez-2026") e, depois
// de 7 dias sem avanço, ganha o sinal de alerta. Os 7 dias são corridos (uma
// semana parada), não dias úteis: é um aviso de ritmo, não o cronograma.
import type { DataISO } from './calendar';
import { diaLocal } from './datas';

/** Dias corridos sem avanço a partir dos quais o card mostra o alerta. */
export const DIAS_ALERTA_SEM_AVANCO = 7;

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "08-dez-2026" a partir de uma data ISO ou de um timestamp (dia local). */
export function formatarDataTraco(dataOuInstante: string): string {
  const [a, m, d] = diaLocal(dataOuInstante).split('-');
  return `${d}-${MESES[Number(m) - 1]}-${a}`;
}

function diasCorridos(de: DataISO, ate: DataISO): number {
  const ms = Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export interface UltimoAvanco {
  /** Dia (local) da última atualização do %; null se a obra nunca avançou. */
  dia: DataISO | null;
  /** Dias corridos desde a última atualização (ou desde o início da obra). */
  diasParado: number;
  /** Mostra o sinal de alerta: obra aberta parada há 7 dias ou mais. */
  alerta: boolean;
}

/**
 * Situação do avanço da obra. Sem nenhuma atualização, conta a partir do início
 * da obra (obra que ainda não começou não alerta). Obra a 100% (como aparece na tela) não alerta.
 */
export function ultimoAvanco(
  em: string | null | undefined,
  inicioObra: DataISO,
  hoje: DataISO,
  pct: number,
): UltimoAvanco {
  const dia = em ? diaLocal(em) : null;
  const desde = dia ?? inicioObra;
  const diasParado = Math.max(0, diasCorridos(desde, hoje));
  // Compara o que a tela mostra: 99,6% aparece como 100% e não alerta.
  const completa = Math.round(pct * 100) >= 100;
  return { dia, diasParado, alerta: !completa && diasParado >= DIAS_ALERTA_SEM_AVANCO };
}
