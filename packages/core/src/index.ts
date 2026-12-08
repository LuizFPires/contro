// @contro/core — REGRAS DE DOMÍNIO puras e testadas.
// Telas e pdf-service importam daqui e nunca recalculam por conta própria.
// O motor de cronograma (calendar, schedule) entra no M1.

export * from './calendar';
export * from './schedule';
export * from './obra';
export * from './providencias';
export * from './textoProvidencia';
export * from './atividadesAcoes';
export * from './pendencias';
export * from './indicadores';
export * from './tarefas';
export * from './semana';
export * from './atribuicoes';
export * from './ata';
export * from './boletim';
export * from './boletimAgenda';
export * from './outbox';
export * from './trilha';
export * from './previaModelo';
export * from './ajusteObra';
export * from './inicioObra';
export * from './pautaReuniao';
export * from './agendaDia';
export * from './preObra';
export * from './nomes';
export * from './recuperacao';
export * from './dependencias';
export * from './avanco';
export * from './ultimoAvanco';
export * from './atencao';
export * from './busca';
export * from './agendaReuniao';
export * from './acoes';
export * from './log';
export * from './score';
export * from './scoreEvolucao';
export * from './papelContorno';
export * from './reordenar';

export type Perfil = 'gestor' | 'equipe';

/** Rótulo curto do perfil, em pt-BR. */
export function rotuloPerfil(perfil: Perfil): string {
  return perfil === 'gestor' ? 'Gestor' : 'Equipe de obra';
}

/** Só o gestor apaga obra (espelhado em excluir_obra no banco). */
export function podeApagarObra(perfil: Perfil): boolean {
  return perfil === 'gestor';
}

/**
 * Concluir e reabrir obra (28/11/2026): Gestor e Coordenador da Contorno (os dois
 * têm perfil `gestor`; o Coordenador é marcado por `coordenador_contorno`).
 */
export function podeConcluirObra(perfil: Perfil): boolean {
  return perfil === 'gestor';
}

/** Só o gestor edita modelos de obra (regra de domínio, espelhada na RLS). */
export function podeEditarModelos(perfil: Perfil): boolean {
  return perfil === 'gestor';
}
export * from './loteFotos';
export * from './preparo';
export * from './whatsapp';
export * from './ambiente';
export * from './obraGeral';
export * from './obraGeralSemana';
export * from './obraGeralLog';
export * from './avaliacao';
export * from './medicao';
export * from './avancoFisico';
export * from './scoreAnalise';
export * from './checkin';
