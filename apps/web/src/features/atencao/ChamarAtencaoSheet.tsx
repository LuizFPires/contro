import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ATALHOS_RECADO,
  GRUPOS_CHAMADO,
  MAX_RECADO,
  idsDoGrupo,
  rotuloDestino,
  textoEnvioChamado,
} from '@contro/core';
import { BottomSheet, Icon, useToast } from '@contro/ui';
import { useObras } from '../obras/useObras';
import { useChamarAtencao, usePessoasChamaveis } from './api';
import styles from './ChamarAtencaoSheet.module.css';

/**
 * Chamar atenção (Gestor e Coordenador, 08/12/2026): uma ou mais pessoas, com
 * "Selecionar todos" e grupos prontos. Com `atividade`, é o botão vermelho da
 * ficha (recado opcional, com atalhos); sem, é o assunto livre (recado
 * obrigatório e obra opcional).
 */
export function ChamarAtencaoSheet({
  open,
  onClose,
  euId,
  atividade,
  preSelecionados = [],
}: {
  open: boolean;
  onClose: () => void;
  euId: string;
  atividade?: { id: string; nome: string; obraNome: string } | null;
  preSelecionados?: string[];
}) {
  const pessoasQ = usePessoasChamaveis();
  const pessoas = useMemo(
    () => (pessoasQ.data ?? []).filter((p) => p.id !== euId),
    [pessoasQ.data, euId],
  );
  const { data: obras } = useObras();
  const chamar = useChamarAtencao();
  const { showToast } = useToast();
  const [sel, setSel] = useState<string[]>([]);
  const [recado, setRecado] = useState('');
  const [obraId, setObraId] = useState<string | null>(null);
  // Zera só ao abrir (uma nova busca das tarefas não apaga o que se digita).
  const preRef = useRef(preSelecionados);
  preRef.current = preSelecionados;
  const estavaAberto = useRef(false);
  useEffect(() => {
    if (open && !estavaAberto.current) {
      setSel(preRef.current.filter((id) => id !== euId));
      setRecado('');
      setObraId(null);
    }
    estavaAberto.current = open;
  }, [open, euId]);

  const validos = sel.filter((id) => pessoas.some((p) => p.id === id));
  const nomes = pessoas.filter((p) => sel.includes(p.id)).map((p) => p.nome);
  const tudo = pessoas.length > 0 && pessoas.every((p) => sel.includes(p.id));
  const livre = !atividade;
  const texto = recado.trim();
  const podeEnviar = validos.length > 0 && (!livre || texto.length > 0) && !chamar.isPending;
  const destino = rotuloDestino(nomes, pessoas.length);

  const alternar = (id: string) =>
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const enviar = () => {
    if (!podeEnviar) return;
    chamar.mutate(
      {
        para: validos,
        mensagem: texto || null,
        atividadeId: atividade?.id ?? null,
        obraId: livre ? obraId : null,
      },
      {
        onSuccess: (r) => {
          onClose();
          showToast({ message: textoEnvioChamado(r) });
        },
        onError: () =>
          showToast({ message: 'Não deu para enviar agora. Confira a conexão e tente de novo.' }),
      },
    );
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Chamar atenção">
      <div className={styles.corpo}>
        {atividade ? (
          <p className={styles.sobre}>
            {atividade.nome} · {atividade.obraNome}
          </p>
        ) : null}

        <div className={styles.cabecalhoLista}>
          <span className={styles.rotulo}>
            Para quem · {validos.length} de {pessoas.length}
          </span>
          <button
            type="button"
            className={styles.link}
            onClick={() => setSel(tudo ? [] : pessoas.map((p) => p.id))}
          >
            {tudo ? 'Limpar' : 'Selecionar todos'}
          </button>
        </div>
        <div className={styles.grupos}>
          {GRUPOS_CHAMADO.map((g) => (
            <button
              key={g.grupo}
              type="button"
              className={styles.chip}
              onClick={() => setSel(idsDoGrupo(pessoas, g.grupo, euId))}
            >
              {g.rotulo}
            </button>
          ))}
        </div>
        <div className={styles.lista}>
          {pessoasQ.isLoading ? <p className={styles.vazio}>Carregando…</p> : null}
          {pessoas.map((p) => {
            const on = sel.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                className={`${styles.pessoa} ${on ? styles.pessoaOn : ''}`}
                onClick={() => alternar(p.id)}
              >
                <span className={styles.inicial} aria-hidden="true">
                  {p.nome.charAt(0)}
                </span>
                <span className={styles.pessoaTexto}>
                  <b>{p.nome}</b>
                  <span>{p.gestor ? 'Gestor ou Coordenador' : 'Equipe'}</span>
                </span>
                <span className={`${styles.caixa} ${on ? styles.caixaOn : ''}`} aria-hidden="true">
                  {on ? <Icon name="check" size={16} strokeWidth={3} /> : null}
                </span>
              </button>
            );
          })}
        </div>

        {atividade ? (
          <div className={styles.grupos}>
            {ATALHOS_RECADO.map((t) => (
              <button key={t} type="button" className={styles.atalho} onClick={() => setRecado(t)}>
                {t}
              </button>
            ))}
          </div>
        ) : null}
        <label className={styles.campo}>
          <span className={styles.rotulo}>
            {livre ? 'Sobre o quê (assunto livre)' : 'Recado (opcional)'}
          </span>
          <textarea
            rows={2}
            maxLength={MAX_RECADO}
            value={recado}
            onChange={(e) => setRecado(e.target.value)}
            className={styles.texto}
          />
        </label>

        {livre && obras?.length ? (
          <div className={styles.grupos}>
            <span className={styles.obraRotulo}>Obra (opcional):</span>
            {obras.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={obraId === o.id}
                className={`${styles.chip} ${obraId === o.id ? styles.chipOn : ''}`}
                onClick={() => setObraId((v) => (v === o.id ? null : o.id))}
              >
                {o.nome}
              </button>
            ))}
          </div>
        ) : null}

        <button type="button" className={styles.enviar} disabled={!podeEnviar} onClick={enviar}>
          <Icon name="megafone" size={20} strokeWidth={2} />
          {chamar.isPending ? 'Enviando…' : `Chamar atenção de ${destino}`}
        </button>
        <p className={styles.nota}>
          Cada pessoa recebe o aviso no celular e, ao abrir o app, a tela treme. Uma vez a cada 30
          min por pessoa.
        </p>
      </div>
    </BottomSheet>
  );
}
