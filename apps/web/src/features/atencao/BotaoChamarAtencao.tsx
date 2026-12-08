import { Icon } from '@contro/ui';
import { formatarDataCurta } from '../../lib/datas';
import { dataLocal, hojeISO } from '../obras/api';
import { useChamadosDoItem } from './api';
import styles from './BotaoChamarAtencao.module.css';

/**
 * Botão vermelho da ficha da atividade (Gestor e Coordenador, 08/12/2026):
 * chama a atenção sobre a atividade, atrasada ou não. Embaixo, os chamados já
 * feitos sobre ela, com quem viu.
 */
export function BotaoChamarAtencao({
  atividadeId,
  onChamar,
}: {
  atividadeId: string;
  onChamar: () => void;
}) {
  const { data: chamados } = useChamadosDoItem(atividadeId, true);
  const hoje = hojeISO();
  return (
    <div className={styles.bloco}>
      <button type="button" className={styles.botao} onClick={onChamar}>
        <Icon name="megafone" size={22} strokeWidth={2} />
        Chamar atenção
      </button>
      {chamados?.length ? (
        <ul className={styles.lista} aria-label="Chamados desta atividade">
          {chamados.slice(0, 5).map((c) => {
            const dia = dataLocal(c.criadoEm);
            const hora = new Date(c.criadoEm).toTimeString().slice(0, 5);
            return (
              <li key={c.id} className={styles.item}>
                <span>
                  <b>{c.deNome}</b> chamou <b>{c.paraNome}</b>
                  {c.mensagem ? `: “${c.mensagem}”` : ''}
                </span>
                <span className={styles.meta}>
                  {dia === hoje ? 'hoje' : formatarDataCurta(dia)} {hora} ·{' '}
                  {c.vistoEm ? 'visto' : 'ainda não viu'}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
