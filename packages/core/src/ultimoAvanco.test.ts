import { describe, expect, it } from 'vitest';
import { DIAS_ALERTA_SEM_AVANCO, formatarDataTraco, ultimoAvanco } from './ultimoAvanco';

describe('última atualização do avanço', () => {
  it('formata a data como 08-dez-2026', () => {
    expect(formatarDataTraco('2026-12-08')).toBe('08-dez-2026');
    expect(formatarDataTraco('2027-01-03')).toBe('03-jan-2027');
    expect(formatarDataTraco('2026-05-21')).toBe('21-mai-2026');
  });

  it('alerta com 7 dias corridos sem avanço', () => {
    expect(DIAS_ALERTA_SEM_AVANCO).toBe(7);
    expect(ultimoAvanco('2026-12-02', '2026-10-01', '2026-12-08', 0.4)).toEqual({
      dia: '2026-12-02',
      diasParado: 6,
      alerta: false,
    });
    expect(ultimoAvanco('2026-12-01', '2026-10-01', '2026-12-08', 0.4)).toEqual({
      dia: '2026-12-01',
      diasParado: 7,
      alerta: true,
    });
  });

  it('obra concluída (100%) não alerta', () => {
    expect(ultimoAvanco('2026-10-01', '2026-09-01', '2026-12-08', 1).alerta).toBe(false);
    // 99,6% aparece como 100% no card: também não alerta.
    expect(ultimoAvanco('2026-10-01', '2026-09-01', '2026-12-08', 0.996).alerta).toBe(false);
  });

  it('sem nenhum avanço conta a partir do início da obra', () => {
    expect(ultimoAvanco(null, '2026-12-03', '2026-12-08', 0)).toEqual({
      dia: null,
      diasParado: 5,
      alerta: false,
    });
    expect(ultimoAvanco(null, '2026-11-20', '2026-12-08', 0).alerta).toBe(true);
    // Obra que ainda vai começar não alerta.
    expect(ultimoAvanco(null, '2026-12-14', '2026-12-08', 0)).toMatchObject({
      diasParado: 0,
      alerta: false,
    });
  });
});
