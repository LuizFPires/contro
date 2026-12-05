import { useEffect, useRef, useState } from 'react';
import { Icon } from '@contro/ui';
import { segurarAtualizacao } from '../../lib/seguraAtualizacao';
import styles from './Camera.module.css';

export interface CameraProps {
  /** Foto do "antes" como ghost (40%) para alinhar o depois. */
  ghostUrl?: string | null;
  /** Rótulo turquesa acima do título ("Foto de conclusão", "Foto de depois"…). */
  kicker?: string;
  titulo: string;
  /** Orientação no rodapé do quadro. */
  dica?: string;
  /** Se presente, mostra "Concluir sem foto" abaixo do disparo (foto opcional). */
  onSemFoto?: () => void;
  pendente?: boolean;
  onCapturar: (file: File) => void;
  onCancelar: () => void;
  /**
   * Várias fotos seguidas (apontar no Check list): a câmera fica aberta, mostra
   * as miniaturas já tiradas e o botão "Pronto · N"; o ícone da galeria junta
   * várias fotos do aparelho de uma vez.
   */
  lote?: {
    miniaturas: string[];
    onPronto: () => void;
    onGaleria?: (files: File[]) => void;
    /** Check-in: só a câmera do app (sem o botão da galeria). */
    semGaleria?: boolean;
    /** Mínimo de fotos para liberar "Pronto" (mostra "Pronto · 2 de 4"). */
    minimo?: number;
    /** Máximo de fotos do lote: no limite, o disparo trava. */
    maximo?: number;
  };
  /** Carimbo ao vivo sobre o visor (check-in: hora do sistema, obra e pessoa). */
  carimbo?: string[];
}

/**
 * Câmera in-app via getUserMedia (traseira), com ghost do antes a 40%.
 * Quando getUserMedia não está disponível, cai para a captura nativa de arquivo
 * (sem ghost).
 */
export function Camera({
  ghostUrl,
  kicker,
  titulo,
  dica,
  onSemFoto,
  pendente,
  onCapturar,
  onCancelar,
  lote,
  carimbo,
}: CameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const galeriaRef = useRef<HTMLInputElement>(null);
  const [aoVivo, setAoVivo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Câmera aberta: o app não procura versão nova (recarregar perdia a foto).
  useEffect(() => segurarAtualizacao(), []);

  useEffect(() => {
    let cancelado = false;
    async function abrir() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setErro('sem-camera');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelado) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setAoVivo(true);
      } catch {
        setErro('sem-camera');
      }
    }
    void abrir();
    return () => {
      cancelado = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  const noLimite = lote?.maximo != null && lote.miniaturas.length >= lote.maximo;

  function capturarDoVideo() {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(v, 0, 0);
    canvas.toBlob(
      (b) => {
        if (b) onCapturar(new File([b], 'foto.jpg', { type: 'image/jpeg' }));
      },
      'image/jpeg',
      0.9,
    );
  }

  function escolherGaleria(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length) lote?.onGaleria?.(files);
  }

  function escolherArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) onCapturar(file);
  }

  return (
    <div className={styles.overlay} role="dialog" aria-label={titulo}>
      <div className={styles.topo}>
        <div className={styles.titulos}>
          {kicker ? <div className={styles.kicker}>{kicker}</div> : null}
          <div className={styles.titulo}>{titulo}</div>
        </div>
        <button
          type="button"
          className={styles.fechar}
          aria-label="Fechar câmera"
          onClick={onCancelar}
        >
          <Icon name="close" size={22} />
        </button>
      </div>

      <div className={styles.palco}>
        {erro ? (
          <div className={styles.semCamera}>
            <Icon name="camera" size={28} />
            <p>Câmera indisponível aqui. Use a foto do aparelho.</p>
          </div>
        ) : (
          <video ref={videoRef} className={styles.video} playsInline muted />
        )}
        {ghostUrl ? (
          <>
            <img src={ghostUrl} alt="" className={styles.ghost} />
            <div className={styles.moldura} aria-hidden="true" />
          </>
        ) : null}
        <div className={styles.grade} aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
        {dica ? <div className={styles.dica}>{dica}</div> : null}
        {carimbo?.length ? (
          <div className={styles.carimbo} aria-live="off">
            {carimbo.map((l, i) => (
              <span key={i} className={i === 0 ? styles.carimboHora : undefined}>
                {l}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {lote && lote.miniaturas.length > 0 ? (
        <div className={styles.miniaturas} aria-label={`${lote.miniaturas.length} fotos tiradas`}>
          {lote.miniaturas.map((url, i) => (
            <img key={url} src={url} alt={`Foto ${i + 1}`} className={styles.miniatura} />
          ))}
        </div>
      ) : null}

      <div className={`${styles.controles} ${lote ? styles.controlesLote : ''}`}>
        {lote && lote.semGaleria ? (
          <span className={styles.galeria} style={{ visibility: 'hidden' }} aria-hidden="true" />
        ) : null}
        {lote && !lote.semGaleria ? (
          <button
            type="button"
            className={styles.galeria}
            aria-label="Escolher fotos da galeria"
            onClick={() => galeriaRef.current?.click()}
          >
            <Icon name="galeria" size={24} />
          </button>
        ) : null}
        <button
          type="button"
          className={styles.disparo}
          aria-label={
            noLimite
              ? `Limite de ${lote?.maximo} fotos`
              : pendente
                ? 'Enviando foto'
                : erro
                  ? 'Escolher foto'
                  : 'Tirar foto'
          }
          disabled={noLimite || pendente || (!erro && !aoVivo)}
          onClick={() => (erro ? fileRef.current?.click() : capturarDoVideo())}
        />
        {lote ? (
          <button
            type="button"
            className={styles.pronto}
            disabled={lote.miniaturas.length < (lote.minimo ?? 1)}
            onClick={lote.onPronto}
          >
            Pronto · {lote.miniaturas.length}
            {lote.minimo && lote.miniaturas.length < lote.minimo ? ` de ${lote.minimo}` : ''}
          </button>
        ) : null}
        {onSemFoto ? (
          <button type="button" className={styles.semFoto} disabled={pendente} onClick={onSemFoto}>
            Concluir sem foto
          </button>
        ) : null}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className={styles.inputOculto}
          onChange={escolherArquivo}
        />
        {lote && !lote.semGaleria ? (
          <input
            ref={galeriaRef}
            type="file"
            accept="image/*"
            multiple
            className={styles.inputOculto}
            onChange={escolherGaleria}
          />
        ) : null}
      </div>
    </div>
  );
}
