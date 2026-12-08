import { describe, expect, it } from 'vitest';
import {
  atrasosPorObra,
  chamadosManuais,
  idsDoGrupo,
  resumoAlerta,
  rotuloDestino,
  textoAtraso,
  textoEnvioChamado,
  type AlertaAtencao,
} from './atencao';

const it1 = {
  obra_id: 'o2',
  obra: 'CDC - Ressaca',
  atividade_id: 'a3',
  nome: 'Contrapiso',
  prazo: '2026-12-07',
};
const it2 = {
  obra_id: 'o1',
  obra: 'CDC - Sagrada Família',
  atividade_id: 'a2',
  nome: 'Pintura',
  prazo: '2026-12-07',
};
const it3 = {
  obra_id: 'o1',
  obra: 'CDC - Sagrada Família',
  atividade_id: 'a1',
  nome: 'Luminárias',
  prazo: '2026-12-04',
};

const alertas: AlertaAtencao[] = [
  { id: 'x', tipo: 'atrasos', criadoEm: '2026-12-08T11:00:00Z', itens: [it1, it2] },
  { id: 'y', tipo: 'atrasos', criadoEm: '2026-12-07T11:00:00Z', itens: [it3, it2] },
  {
    id: 'c1',
    tipo: 'chamado',
    criadoEm: '2026-12-08T11:12:00Z',
    deNome: 'Luiz Felipe',
    mensagem: 'Foto',
  },
  {
    id: 'c2',
    tipo: 'chamado',
    criadoEm: '2026-12-08T12:00:00Z',
    deNome: 'Luiz Felipe',
    mensagem: 'Liga',
  },
];

describe('chamar atenção', () => {
  it('junta os atrasos por obra, sem repetir atividade', () => {
    const g = atrasosPorObra(alertas);
    expect(g.map((x) => x.obra)).toEqual(['CDC - Ressaca', 'CDC - Sagrada Família']);
    expect(g[1].itens.map((i) => i.nome)).toEqual(['Luminárias', 'Pintura']);
  });

  it('chamados manuais do mais recente', () => {
    expect(chamadosManuais(alertas).map((c) => c.id)).toEqual(['c2', 'c1']);
  });

  it('resume atividades e pessoas', () => {
    expect(resumoAlerta(alertas)).toBe(
      '3 atividades entraram em atraso e 1 pessoa chamou sua atenção',
    );
    expect(resumoAlerta([alertas[2]])).toBe('1 pessoa chamou sua atenção');
    expect(resumoAlerta([{ ...alertas[0], itens: [it1] }])).toBe('1 atividade entrou em atraso');
  });

  it('texto do atraso em dias corridos', () => {
    expect(textoAtraso('2026-12-07', '2026-12-08')).toBe('Atrasada 1 dia');
    expect(textoAtraso('2026-12-04', '2026-12-08')).toBe('Atrasada 4 dias');
  });

  it('grupos sem a própria pessoa', () => {
    const p = [
      { id: 'g1', nome: 'Gil', gestor: true },
      { id: 'g2', nome: 'Rafael', gestor: true },
      { id: 'e1', nome: 'Matheus', gestor: false },
    ];
    expect(idsDoGrupo(p, 'todos', 'g1')).toEqual(['g2', 'e1']);
    expect(idsDoGrupo(p, 'gestores', 'g1')).toEqual(['g2']);
    expect(idsDoGrupo(p, 'equipe')).toEqual(['e1']);
  });

  it('rótulo de destino e confirmação', () => {
    expect(rotuloDestino([], 4)).toBe('ninguém');
    expect(rotuloDestino(['Rafael'], 4)).toBe('Rafael');
    expect(rotuloDestino(['a', 'b'], 4)).toBe('2 pessoas');
    expect(rotuloDestino(['a', 'b', 'c', 'd'], 4)).toBe('todos (4)');
    expect(textoEnvioChamado({ enviados: 3, pulados: 0 })).toBe('Chamado enviado a 3 pessoas');
    expect(textoEnvioChamado({ enviados: 1, pulados: 1 })).toBe(
      'Chamado enviado a 1 pessoa · 1 já foi chamada há menos de 30 min',
    );
  });
});
