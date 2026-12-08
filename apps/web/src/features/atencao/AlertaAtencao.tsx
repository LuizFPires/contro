import { useEffect, useMemo, useRef } from 'react';
import { atrasosPorObra, chamadosManuais, resumoAlerta, textoAtraso } from '@contro/core';
import { Icon } from '@contro/ui';
import { hojeISO } from '../obras/api';
import { formatarDataCurta } from '../../lib/datas';
import { useAlertasAtencao, useMarcarVistos } from './api';
import styles from './AlertaAtencao.module.css';

/**
 * Alerta "na cara" ao abrir o app (08/12/2026): a folha sobe, a tela treme e o
 * celular vibra (onde o navegador deixa; o iPhone não vibra pelo navegador).
 * Mostra quem chamou a atenção da pessoa e as atividades dela que entraram em
 * atraso, por obra. "Entendi" e "Ver no Hoje" marcam tudo como visto.
 */
export function AlertaAtencao({
  pessoaId,
  nome,
  onAbrirAtividade,
  onVerHoje,
}: {
  pessoaId: string;
  nome: string;
  onAbrirAtividade: (obraId: string, atividadeId: string) => void;
  onVerHoje: () => void;
}) {
  const { data } = useAlertasAtencao(pessoaId);
  const marcar = useMarcarVistos();
  const alertas = useMemo(() => data ?? [], [data]);
  const chamados = useMemo(() => chamadosManuais(alertas), [alertas]);
  const obras = useMemo(() => atrasosPorObra(alertas), [alertas]);
  const aberto = alertas.length > 0;

  // Vibra uma vez por conjunto novo de alertas (não a cada nova busca).
  const chave = alertas.map((a) => a.id).join(',');
  const vibrou = useRef('');
  useEffect(() => {
    if (!aberto || vibrou.current === chave) return;
    vibrou.current = chave;
    try {
      navigator.vibrate?.([220, 90, 220]);
    } catch {
      // Sem vibração neste aparelho: a tela treme mesmo assim.
    }
  }, [aberto, chave]);

  if (!aberto) return null;
  const hoje = hojeISO();
  const fechar = () => marcar.mutate(alertas.map((a) => a.id));
  const primeiroNome = nome.split(' ')[0];

  return (
    <div className={styles.fundo}>
      <div
        key={chave}
        className={styles.folha}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="atencao-titulo"
        aria-describedby="atencao-resumo"
      >
        <div className={styles.topo}>
          <span className={styles.selo} aria-hidden="true">
            <Icon name="alert" size={26} strokeWidth={2} />
          </span>
          <div>
            <h2 id="atencao-titulo" className={styles.titulo}>
              Atenção, {primeiroNome}
            </h2>
            <p id="atencao-resumo" className={styles.resumo}>
              {resumoAlerta(alertas)}
            </p>
          </div>
        </div>

        {chamados.length ? (
          <section className={styles.secao}>
            <h3 className={styles.rotulo}>Chamaram sua atenção</h3>
            {chamados.map((c) => (
              <div key={c.id} className={styles.chamado}>
                <div className={styles.chamadoTopo}>
                  <b>{c.deNome}</b>
                  <span>{quando(c.criadoEm, hoje)}</span>
                </div>
                {c.mensagem ? <p className={styles.recado}>“{c.mensagem}”</p> : null}
                {c.obraNome ? (
                  <p className={styles.sobre}>
                    {[c.obraNome, c.atividadeNome].filter(Boolean).join(' · ')}
                  </p>
                ) : null}
                {c.obraId && c.atividadeId ? (
                  <button
                    type="button"
                    className={styles.secundario}
                    onClick={() => {
                      fechar();
                      onAbrirAtividade(c.obraId!, c.atividadeId!);
                    }}
                  >
                    Abrir a atividade
                  </button>
                ) : null}
              </div>
            ))}
          </section>
        ) : null}

        {obras.length ? (
          <section className={styles.secao}>
            <h3 className={styles.rotulo}>Entraram em atraso</h3>
            {obras.map((g) => (
              <div key={g.obraId} className={styles.obra}>
                <div className={styles.obraNome}>{g.obra}</div>
                {g.itens.map((it) => (
                  <button
                    key={it.atividade_id}
                    type="button"
                    className={styles.atraso}
                    onClick={() => {
                      fechar();
                      onAbrirAtividade(it.obra_id, it.atividade_id);
                    }}
                  >
                    <Icon name="relogio" size={18} strokeWidth={2} className={styles.atrasoIcone} />
                    <span className={styles.atrasoTexto}>
                      <b>{it.nome}</b>
                      <span className={styles.atrasoQuando}>
                        {textoAtraso(it.prazo, hoje)} · devia terminar {formatarDataCurta(it.prazo)}
                      </span>
                    </span>
                    <Icon name="chevronRight" size={18} />
                  </button>
                ))}
              </div>
            ))}
          </section>
        ) : null}

        <div className={styles.botoes}>
          {obras.length ? (
            <button
              type="button"
              className={styles.primario}
              onClick={() => {
                fechar();
                onVerHoje();
              }}
            >
              Ver no Hoje
            </button>
          ) : null}
          <button type="button" className={styles.terciario} onClick={fechar}>
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}

/** "hoje 08:12" ou "ter 07/12 17:40". */
function quando(ts: string, hoje: string): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  const dia = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  const hora = `${p(d.getHours())}:${p(d.getMinutes())}`;
  return dia === hoje ? `hoje ${hora}` : `${formatarDataCurta(dia)} ${hora}`;
}
