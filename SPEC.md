# SPEC — CONTRO · especificação técnica

Versão 1.0 · 24/10/2026 · complementa o PRD.md. Em caso de conflito sobre comportamento, o PRD vale; sobre implementação, este SPEC.

---

## 1. Stack (proposta)

| Camada | Escolha | Por quê |
|---|---|---|
| App | **React 18 + TypeScript + Vite**, PWA com `vite-plugin-pwa` | Uma base para celular (campo e modelos) e desktop, instalável e sem loja |
| Estado do servidor | **TanStack Query** com atualização otimista | Feedback instantâneo ao toque |
| Estado local e offline | **Dexie (IndexedDB)** + fila de sincronização | Campo sem sinal |
| Estilo | CSS Modules + tokens CONTRO em CSS variables | Sem dependência de UI kit; tokens do design system |
| Backend | **Supabase**: Postgres, Auth, Storage, RLS, Edge Functions, `pg_cron` | Banco relacional para o cronograma; fotos no Storage; regras de acesso no banco |
| PDF | **Serviço Node + Playwright** (container) renderizando templates HTML | Mesmo método validado nos PDFs do protótipo (A4, Nunito Sans, ícones SVG) |
| Testes | Vitest (lógica), Playwright (E2E), testes de RLS em SQL | O motor de cronograma é o coração e precisa de testes |
| Observabilidade | Sentry (front e PDF), logs do Supabase | Erros de campo chegam sem depender do usuário |

> Se a equipe preferir outra base (por exemplo, a mesma do sistema "Obra"), o domínio e as regras deste SPEC continuam válidos. Só as seções 1, 9 e 10 mudam.

## 2. Arquitetura

```
[PWA React] ⇄ (TanStack Query + Dexie / fila offline) ⇄ [Supabase: Postgres + RLS + Storage]
                                                         ├─ Edge Function: gerar_obra, duplicar_modelo
                                                         ├─ pg_cron: snapshot semanal (seg 06:30), rotina diária (00:10)
                                                         └─ [pdf-service] boletim e ata (HTML → PDF)
```

- **A regra de domínio vive em um pacote compartilhado** (`/packages/core`, TypeScript puro e testado): cronograma, liberação, atrasos, %, semana, atribuições e textos do boletim e da ata. Front e pdf-service importam o mesmo código.
- O banco guarda **fatos** (concluído em, providenciado em, prazo, foto). **Derivados** (atrasada, lembretes pendentes, %, ritmo) são calculados pelo `core`. O que precisar ir para o PDF é materializado no snapshot semanal.

## 3. Modelo de dados

Convenções: `uuid` como PK, `created_at`/`updated_at`/`created_by` em tudo, `deleted_at` para exclusão lógica e datas em `date` (sem hora) quando são de calendário.

### 3.1 Cadastro
```
pessoa(id, nome, papel_texto, perfil: 'gestor'|'equipe', user_id → auth.users, ativo,   -- papel_texto (engenheiro, mestre, compras…) é só rótulo
       administrador bool default false,                    -- Obras gerais: vê todas as obras gerais e dá acesso
       acesso_contorno bool default true,                   -- false = pessoa só de Obras gerais
       papel_geral: 'coordenador'|'membro' null)            -- papel em Obras gerais; null = sem acesso
obra_participante(obra_id, pessoa_id)                       -- quem participa de cada obra geral (PK composta)
convite_geral(email, nome, papel, obra_ids uuid[], usado_em)   -- convite por e-mail; usado no cadastro, entra direto sem aprovação
unidade(id, nome, cidade text)                     -- unidade Contorno do Corpo
sugestao(id, ambiente: 'contorno'|'geral', tipo: 'pessoa'|'prestador'|'local', texto, usos int, ultimo_uso)   -- autocompletar alimentado pelo uso
-- Sem cadastro de feriados (decisão do produto). Uma pessoa pode ser criada na hora a partir de um nome digitado.
-- administrador, acesso_contorno, papel_geral e user_id só mudam por RPC (gatilho bloqueia update direto, inclusive de gestor).
-- Pessoa só de Obras gerais fica fora das listas da Contorno (pessoa_sel exige acesso_contorno).
```

### 3.2 Modelos de obra (vários, sem versões)
```
modelo(id, nome, subtitulo, ordem int, criado_de_id null → modelo, criado_por, atualizado_em, excluido_em null)
modelo_fase(id, modelo_id, ordem int, titulo)       -- editável: renomear, criar, excluir (cascata nas atividades)
modelo_atividade(id, modelo_id, fase_id, ordem, nome, duracao_du int ≥1,
                 pai_id null → modelo_atividade,      -- preenchido = subitem (um nível só)
                 em_sequencia bool default true)       -- subitem: depois do irmão anterior (true) ou no início do pai (false)
-- Atividade com subitens: duracao_du é DERIVADA (vão dos subitens); dependências e providências ficam só no nível da atividade.
modelo_dependencia(modelo_id, atividade_id, predecessora_id)    -- qualquer fase; proibido ciclo (validado no core e em trigger)
modelo_providencia(id, modelo_id, atividade_id, tipo: 'contratacao'|'locacao'|'compra', descricao, antecedencia_du int ≥0, duracao_du int ≥0 default 0)
```
Sem rascunho nem publicação: cada edição grava direto no modelo. `gerar_obra` copia o estado do modelo naquele instante, então obras existentes nunca mudam. "Novo modelo" = cópia profunda de um modelo (ou só as fases) com `criado_de_id`. Excluir é lógico (`excluido_em`) e exige que reste ao menos um modelo ativo. O cálculo do cronograma usa **ordenação topológica**, não a ordem das fases.

### 3.3 Obra (cópia independente)
```
obra(id, unidade_id, nome, inicio date, modelo_id, modelo_rotulo text,   -- rótulo = nome · subtítulo no momento da criação
      ambiente: 'contorno'|'geral' default 'contorno', cidade text null,   -- obra geral é criada pelo Administrador, sem modelo da Contorno
      engenheiro_id → pessoa, status: 'ativa'|'concluida'|'pausada', xp int default 0)
obra_fase(id, obra_id, ordem, titulo)
obra_atividade(id, obra_id, fase_id, ordem, nome, duracao_du, origem_modelo_atividade_id null,
               pai_id null, em_sequencia bool,                     -- subitens copiados do modelo
               inicio_manual date null,                            -- ajuste manual (feriado, imprevisto)
               concluida_em timestamptz null, concluida_por → pessoa, foto_conclusao_id → foto null,
               prestador text null)                                -- nome livre, opcional, com sugestões
obra_dependencia(obra_id, atividade_id, predecessora_id)
obra_providencia(id, obra_id, atividade_id, tipo, descricao, antecedencia_du, duracao_du,
                 na_obra_em date null,                             -- override; null = início da atividade
                 status: 'pendente'|'feito', feito_em, feito_por)
```

### 3.3-B Início previsto, motivo e anotação (24/11/2026)

Migration `20261124100000_inicio_anotacao_atividade.sql`, pgTAP `inicio_anotacao_atividade.test.sql`.

- `obra_atividade.data_inicio date null` (só obra geral, atividade de topo), protegida pelo gatilho `contro_protege_planejamento_atividade` (só muda por RPC).
- `definir_inicio_previsto(atividade, data, motivo?) → uuid` (quem vê a obra geral, desde 28/11/2026; antes, quem planeja): mesma data → null; aberta com início que recebe outro → evento `inicio_ajustado` (`antes.inicio`, `depois.inicio`, `depois.motivo` até 120); senão `inicio_definido`. Replanejar (aberta que já tinha início) sem motivo → 22023 "Informe o motivo da mudança". Aberta com início não volta a null (22023). Início depois do término (`contro_termino_atividade`: maior data dos subitens, senão a data prevista) → 22023 "O início fica depois do término". Subitem → 23503; obra da Contorno → 23505.
- `desfazer_inicio_previsto(evento)`: mesmas regras de `desfazer_data_prevista` (próprio evento, 10 min, último evento de início); grava `inicio_desfeito` com `depois.evento_id`.
- Gatilho `obra_atividade_confere_inicio_termino` (`contro_confere_inicio_termino`), quando muda a data prevista ou o início: na atividade de topo o término (maior data dos subitens, senão a dela) não fica antes do início (22023 "O término fica antes do início"); no subitem a data não fica antes do início da atividade (22023 "O subitem termina antes do início da atividade"). Vale para `definir_data_prevista` (recriada: replanejar atividade aberta que já tinha data sem motivo → 22023 "Informe o motivo da mudança"; motivo cortado em 120), criar/editar subitem e os dois Desfazer.
- Score da obra geral: `replanejamentosPorEventos` conta `replanejada` e `inicio_ajustado` (menos os desfeitos), como a Vida e o filtro Replanejadas do Log.
- `anotar_atividade(atividade, texto, client_op_id)`: quem vê a obra (`contro_ve_obra`, Contorno e geral), atividade de topo; texto aparado de 1 a 500 (senão 22023); idempotente; evento `anotacao` com `depois.texto` e `depois.pct` (avanço da hora, só aberta). Web: fila `anotar_atividade` (payload `refazerLog` refaz o `['log-score']` ativo depois de gravar).
- Core: `obraGeral.ts` (`AtividadeGeral.data_inicio`, `AtividadeGeralTrilha.inicio`, `conflitoInicioTermino`, `mudancaDeDataPedeMotivo`, `normalizarMotivoData`, `normalizarAnotacao`, `MOTIVO_DATA_MAX`, `ANOTACAO_MAX`); `log.ts`: `anotacao` (tipo novo do Log, "Anotação"), `inicio_definido` (como data alterada, "início qua 25/11"), `inicio_ajustado` com motivo e "desfeito", `inicio_desfeito` (como mudança desfeita); `eventosDesfeitos` também lê `inicio_desfeito`.

### 3.3-A Avanço por quantitativo (16/11/2026)
- `obra_atividade.quant_total` (numeric > 0), `quant_unidade` (m², m, m³, un, kg) e `quant_pessoas` (1..999, opcional desde `20261116110000`; o app não pede mais). Null em `quant_total` = sem quantitativo (passos 25 · 50 · 75 · 100).
- `obra_medicao`: `id` (uuid gerado no aparelho), `obra_id`, `atividade_id`, `tipo` ('dia' | 'periodo'; dia ⇒ de = ate), `de`, `ate` (dias úteis nas pontas), `quantidade` > 0, `pessoas` > 0 (média por dia), `prestador` (o da atividade na hora), `foto_id` opcional, `criado_por/em`, `editado_por/em`, `deleted_at` (exclusão lógica). Leitura por `contro_ve_obra(obra_id)`; escrita só pelas RPCs.
- RPCs (todas idempotentes por `client_op_id`, para quem faz o campo da obra): `definir_quantitativo(atividade, total|null, unidade, pessoas)`; `salvar_medicao(id, atividade, tipo, de, ate, quantidade, pessoas, foto_id)` lança (id novo) ou corrige (id existente), recusa futuro (fuso de Brasília), fim de semana nas pontas e sobreposição com outra medição da atividade; `excluir_medicao(id, restaurar)`. Cada uma grava evento em `obra_atividade_evento` (`quantitativo`, `medicao`, `medicao_editada`, `medicao_excluida`, `medicao_restaurada`, com `medicao_id`, datas, quantidade e pessoas) e recalcula `avanco_pct = min(99, floor(soma × 100 / total))` da atividade aberta. 100% é `concluir_atividade` (o app chama).
- Regras puras em `core/medicao.ts`: meta do dia, previsto até um dia (d.u. decorridos ÷ duração), situação no início de um dia (só medições anteriores), referência do lançamento (meta e "para entregar no prazo"), período válido, produtividade e insights, barras e tabela da Meta, texto do WhatsApp da Meta, comparativo por obra e por prestador e a planilha. Datas do cronograma vigente da atividade (`obra.cron`).
- Comparativo: lê `obra_medicao` com `obra_atividade!inner` (mesmo nome, sem diferenciar maiúsculas, e mesma unidade) e `obra!inner` (mesmo ambiente, não excluída); a RLS limita às obras que a pessoa vê.
- Offline: ops `definir_quantitativo`, `salvar_medicao` (com `fotoLocalId`, foto sobe antes da RPC) e `excluir_medicao`, otimistas no cache da obra.

### 3.3-B Relatório de avanço físico (16/11/2026)
- Regras em `core/avancoFisico.ts`: `projetarAtividade` (ritmo = soma ÷ d.u. de min(início previsto, 1ª medição) até a última medição; restante começa em max(hoje útil, dia útil seguinte à última medição); término = restante ÷ ritmo arredondado para cima; atraso x fim planejado; curva em d.u. a partir de `x0`) e `avancoFisicoDaObra` (refaz `previsaoEntrega` com `inicio_manual` = início do restante e `duracao_du` = d.u. restantes da atividade: uma a uma dá o `impactoDu` de cada atividade sobre a previsão atual, todas juntas dão `entregaNoRitmo`; atividade com subitens não é simulada). "Para não atrasar" = falta ÷ d.u. até (término projetado − impacto). Ordenação: impacto, estado, atraso.
- Carga (`features/avancoFisico/api.ts`): 5 consultas em paralelo (obra ativa da Contorno, fases, atividades com `quant_*`, dependências, `obra_medicao`), filhas filtradas por `obra!inner`; RLS limita às obras que a pessoa vê. Entram as obras com atividade de topo (fora do pré-obra) com quantitativo. Sem tabela nem RPC nova.
- PDF A4 com jsPDF no aparelho (`pdfAvancoFisico.ts`), gráfico vetorial com a mesma geometria da tela (`geometria.ts`). `lib/pdfTexto.ts` desenha "²"/"³" como sobrescrito (as fontes padrão do jsPDF não têm esses glifos); vale também para os PDFs de Meta e Comparar.

### 3.3-C Analisador do Score (17/11/2026)
- `core/scoreAnalise.ts`: `perdasDoScore` (peso × (1 − nota) sobre os pesos usados, arredondado pelo maior resto para somar 100 − score), `analisarScoreEquipe` e `analisarScorePrestador` (por indicador: base, acertos, ações que tiraram pontos com prazo que conta e d.u., atrasos em ordem e a simulação recalculando o score com as até 3 piores ações certas; abertas e vencidas para fazer hoje). Usa a mesma régua de `score.ts` (janela, `naJanela`, `atrasoDU`). Textos em `features/score/textosAnalise.ts`. Sem consulta nova: o detalhe recebe os itens já carregados pelo Score.

### 3.3-D Check-in por obra (17/11/2026)
- Tabelas: `obra_checkin` (id do cliente, pessoa, `feito_em` já ajustado, `dia` local, `ajuste_relogio_s`, `enviado_depois`, lat/lng/precisão, `situacao` ponto|na_obra|fora|sem_local, `distancia_m`, observação, `validacao` validado|nao_validado + por/em, `deleted_at`), `obra_checkin_foto` (foto, ordem, `tirada_em`) e `obra_checkin_frequencia` (obra, pessoa, `desde`, frequência `N/semana`, `N/mes` com N de 1 a 5, ou `nao`; migration `20261118100000_checkin_frequencia_periodo.sql` converteu diario→5/semana e 3|2|1→N/semana). `obra.checkin_lat/lng/ponto_em`. RLS de leitura por `contro_ve_obra`; escrita só pelas RPCs.
- RPCs: `registrar_checkin` (≥ 4 fotos da obra desde 17/11/2026, migration `20261117110000`; ≤ 30 desde 05/12/2026, antes 10, migration `20261205100000`, espelha `MAXIMO_FOTOS_CHECKIN` do core; ajusta a hora pelo relógio do aparelho no envio × `now()` quando passa de 120 s; ponto da obra no primeiro check-in com localização; `contro_distancia_m` haversine, > 200 m = fora; grava hora e local na `foto`), `validar_checkin` e `definir_frequencia_checkin` (só `contro_perfil() = 'gestor'`). Idempotentes por `client_op_id`.
- App: `features/checkin` (aba, conferir, detalhe, frequência), fila offline `registrar_checkin` (sobe as fotos com retomada antes da RPC), `validar_checkin`, `definir_frequencia_checkin`. Carimbo desenhado na compressão (`comprimirImagem(…, carimbo)`), câmera in-app com `lote.semGaleria` e carimbo ao vivo.
- Core `checkin.ts`: distância, situação, `aguardaGestor`, `checkinValido`, frequência vigente (`lerFrequencia`, `montarFrequencia`, `textoFrequencia`), `presencaDaPessoa` por semana ou por mês (faltas `{periodo, inicio, feitos, pedidos}`) e `linhasCarimbo`. Score: `IndicadoresEquipe.presenca`, `PESOS_EQUIPE` 30/20/20/10/10/10, `calcularScoreEquipe(…, presencas)` e o analisador com as faltas por obra (`carregarPresencas`: check-ins válidos e frequências da Contorno numa ida).

### 3.4 Pendências
```
pendencia(id, obra_id, atividade_id null, titulo, local, criticidade: 'alta'|'media'|'baixa',
          foto_antes_id, apontada_por, apontada_em,
          status: 'aberta'|'em_vistoria'|'fechada',
          ordem_fila numeric,                                      -- reordenar = mudar ordem
          adiada_ate date null, motivo_adiamento text null,
          foto_depois_id null, resolvida_por null, resolvida_em null,
          vistoriada_por null, vistoriada_em null)
pendencia_evento(id, pendencia_id, tipo: 'apontada'|'adiada'|'trazida'|'resolvida'|'aprovada'|'reaberta', por, em, dados jsonb)
```

- PDF do Check list (`features/obras/checklistPdf.ts`, 17/11/2026): jsPDF no aparelho, Nunito Sans 400/700/900 embutida (TTF em `public/fonts`, precache do PWA; sem ela, Helvetica), fotos recortadas (clip arredondado) e reaproveitadas por alias entre capa e página; 1 capa + ⌈n/21⌉ páginas de resumo + ⌈n/2⌉ páginas de pendências. Fotos baixadas antes de desenhar; falta de foto continua bloqueando o PDF (nunca omite foto).

### 3.4-A Pré-avaliação da entrega (só obras `contorno`)
```
avaliacao_modelo_item(id, secao_ordem, secao, ordem, codigo, nome, pontos, deleted_at)   -- lista; escrita só perfil gestor
avaliacao_revisao(id, obra_id, numero, status: 'aberta'|'fechada', criada_por, created_at, fechada_por, fechada_em)   -- 1 aberta por obra
avaliacao_item(id, revisao_id, obra_id, modelo_item_id, secao_ordem, secao, ordem, codigo, nome, pontos,
               resultado: null|'conforme'|'nao_conforme', reconfirmar, pendencia_id, respondido_por, respondido_em)   -- cópia por revisão
avaliacao_oficial(id, obra_id, data, pontos, total, lancada_por)
```
Leitura por RLS (`contro_avaliacao_acesso`). Revisões e itens só se gravam pelas RPCs `abrir_avaliacao_revisao`, `marcar_avaliacao_item`, `avaliacao_nao_conforme`, `restaurar_nc_avaliacao`, `fechar_avaliacao_revisao` e `reabrir_avaliacao_revisao`. As três de marcar são idempotentes (`client_op_id`) e vão pela fila offline; abrir e fechar revisão exigem conexão. Situação, nota e comparação ficam em `core/avaliacao.ts`, a partir do item e do status da pendência ligada.

### 3.5 Fotos
```
foto(id, obra_id, storage_path, largura, altura, tirada_em, tirada_por, lat null, lng null, sha256)
```

### 3.6 Reunião, ata e tarefas
```
reuniao(id, data date, hora time default '16:00', status: 'pauta'|'em_andamento'|'fechada', fechada_em, fechada_por)
reuniao_obra(reuniao_id, obra_id, observacoes text, snapshot jsonb)   -- snapshot do previsto x realizado ao fechar
modelo_fase/obra_fase.preliminar bool                         -- pré-obra: antes do dia 0, fora do % e do prazo
modelo_atividade/obra_atividade.mapa_alvo_id, mapa_antecedencia_du  -- mapa de coleta: fim = ES(alvo) − antecedência
obra.entrega_original date null                                -- inauguração planejada (fixar_entrega_original, uma vez)
obra_dependencia.defasagem_du int default 0 (≤ 0)             -- paralelismo: começa N du antes do fim da predecessora
obra_atividade excluída (deleted_at): as dependências ficam; no cálculo a sucessora herda as predecessoras dela (core dependenciasAtivas). RPCs adicionar_atividade_obra / excluir_atividade_obra / restaurar_atividade_obra (eventos criada/excluida/restaurada).
RPC adicionar_mapa_obra(p_obra_id, p_nome, p_duracao_du, p_antecedencia_du, p_libera uuid[], p_id): security definer, membro; valida fase preliminar "Mapa de coleta" e alvos de topo, de fases não preliminares, da mesma obra (pelo menos um); insere a atividade com mapa_antecedencia_du e as linhas de obra_mapa_libera; evento criada; idempotente por p_id. Web: campo.ts adicionarMapa e useObraCampo.novoMapa chamam a RPC direto e invalidam a obra (como "Adicionar atividade"; **não passa pela fila offline**); folha NovoMapaSheet; Desfazer = excluir_atividade_obra, otimista.
obra.excluida_por (pessoa) + RPCs excluir_obra / restaurar_obra (só gestor; trigger obra_protege_exclusao barra update direto de deleted_at pela equipe).
obra.concluida_em timestamptz, obra.concluida_por (pessoa)      -- "Obra concluída" (status 'concluida'), 28/11/2026
obra_evento(id, obra_id, tipo, por, em, antes jsonb, depois jsonb) -- 'inicio_alterado' | 'concluida' | 'reaberta'; select por contro_ve_obra, escrita só por RPC
Trigger obra_protege_status: status, concluida_em, concluida_por e inicio só mudam pelas RPCs (insert nasce 'ativa').
tarefa(id, obra_id, texto, responsavel_id → pessoa, prazo date,
       prazo_original date null, replanejamentos int default 0,
       status: 'aberta'|'feita', feita_em, feita_por,
       origem_reuniao_id → reuniao null, origem_texto,            -- ex.: 'Reunião 19/10'
       vinculo_tipo: null|'providencia'|'atividade', vinculo_id uuid null,
       efeito_providencia_id null,                                 -- lembrete marcado por esta tarefa (para reabrir)
       observacao text null,                                       -- observação livre (pauta da reunião)
       responsavel_nome text null,                                 -- nome digitado de quem não tem login (sem responsavel_id); vira sugestao 'pessoa'
       avanco_pct smallint 0..100, comentario text null,           -- informados por quem cuida (Minhas ações; informar_avanco_tarefa, 0..99)
       avanco_em timestamptz null, avanco_por → pessoa null)
tarefa_evento(id, tarefa_id, tipo: 'criada'|'editada'|'replanejada'|'concluida'|'reaberta'|'excluida'|'avanco', por, em, antes jsonb, depois jsonb)
reuniao_resposta(reuniao_id, obra_id, secao, item_id, resposta, respondido_por, respondido_em)   -- PK (reuniao_id, secao, item_id)
  secao: 'cobranca'|'passada_concluir'|'passada_comecar'|'semana_concluir'|'semana_comecar'|'semana_providencia'
  resposta: 'feita'|'nao_feita'|'terminou'|'nao_terminou'|'comecou'|'nao_comecou'|'segue'|'acao'|'ja_providenciado'
  -- grava/apaga por responder_reuniao (membro; reunião fechada não muda). A ata (core/ata.ts) monta os blocos a partir daqui.
```

**Ações (04/11/2026, `packages/core/src/acoes.ts`):** tarefa e pendência (com ou sem responsável) viram `Acao` (tipo, obra, responsável, prazo, concluída em). `prazoPendencia(criticidade, apontadaEm, config, dataLimite?)` = a data limite digitada (`pendencia.prazo`, 10/11/2026), se houver; senão `addDU(diaUtilAPartir(apontadaEm), n)` com n = 2 (alta), 4 (média), 6 (baixa) dias úteis (`config_avisos.pend_*_du`). `estadoAcao(acao, hoje)` → atrasada | hoje | proxima | concluida; `classificarAcoes(acoes, hoje, { proximosDU = PROXIMOS_DU (5) })` → `{atrasadas, hoje, proximas, depois, concluidas}` (`proximas`: abertas com `hoje < prazo <= addDU(hoje, proximosDU)`; `depois`: abertas além da janela, nunca exibidas) (a janela de 30 dias das pendências resolvidas não é do core: fica no web, em `acoesVisiveis` de `acoesObra.ts`); `resumoAcoesDia` (contagem por pessoa) e `resumoEquipeDia` (por responsável, ordenado); textos `textoAvisoAcoes`, `textoAvisoEquipe` (≤ 120 caracteres) e `textoResumoSecoes` ("N nos próximos 5 dias"). `agendaDia.ts` ganha o item de tipo `'acao'`. O web só adapta (`acoesObra.ts`, `useAcoesDasObras`, `usePendenciasDasObras`) e não recalcula.
**Providências como ações (04/11/2026):** `OrigemAcao` inclui `'providencia'` e `providenciaParaAcaoBase` (`acoes.ts`) monta a ação (texto "Contratar …", sem responsável, prazo = providenciar até). A regra de quais providências viram ação está no core, em `packages/core/src/providencias.ts`: `providenciasSemDono` (pendente, atividade aberta, obra ativa, sem tarefa vinculada aberta; atividades do pré-obra ficam de fora), `semTarefaAberta` (tira as que já têm tarefa aberta no cache otimista) e `prazosParaGravar` (prazos a gravar em `providenciar_ate`); o web (`api.ts`, `useAcoesDasObras`, `acoesObra.ts`) só importa. A lista Hoje nunca mostra a mesma providência duas vezes: sem dono, ela entra como item de providência (não em `agenda.acoes`); com tarefa vinculada aberta, a agenda esconde o item de providência e só a tarefa da pessoa aparece. Os contadores "Ações da equipe" da tela inicial (`acoesAbertas`, `acoesAtrasadas`, `acoesHoje` de `ObraResumo`) somam as `providenciasSemDono` à parte.

**Atividades como ações (04/11/2026):** `OrigemAcao` inclui `'atividade'` e `atividadeParaAcaoBase` (`acoes.ts`; texto "Atividade: <nome>"). Módulo `packages/core/src/atividadesAcoes.ts`: `atividadesSemDono(atividades, fases, cron, tarefasAbertas, obraId, obraNome)` (topo, não concluída, com fim previsto — da obra ou do pré-obra —, sem tarefa vinculada aberta; o pré-obra entra desde 04/11/2026, `listarObras` junta `cron` e `cronogramaPreObra`), `semTarefaAbertaAtividade` (cache otimista) e `prazosParaGravarAtividades` (valores de `fim_previsto_calc` a gravar). `agendaDia.ts`: a entrada de atividade tem `comTarefa?`; com tarefa vinculada aberta esconde os itens concluir/começar/em andamento (os lembretes dela continuam). `ObraResumo.atividadesSemDono` soma nos contadores "Ações da equipe". Hoje esconde a atividade que tem **qualquer** tarefa vinculada aberta (inclusive de ata). O prazo da tarefa atribuída não acompanha o fim previsto se o cronograma mudar (replanejar a tarefa segue a regra 8). `concluir_atividade` fecha as tarefas vinculadas abertas (com evento `concluida`); `desfazer_conclusao` não mexe em tarefas: o cliente reabre. O Desfazer de Tarefas/Minhas ações reabre a atividade e depois a tarefa; o Desfazer da obra/ficha (`useObraCampo.desfazer`) enfileira `desfazer_conclusao` e um `reabrir_tarefa` por tarefa que a conclusão fechou (as guardadas no concluir ou, sem elas, as feitas da atividade nos últimos 5 minutos, `tarefasFechadasPelaAtividade`). O contador "abertas na equipe" da tela inicial conta só atrasadas, hoje e próximos 5 d.u. (`contarAcoesNaJanela`).

**Score e Log (04/11/2026, `packages/core/src/log.ts`, `score.ts`, `nomes.ts`):** `montarLog(entrada) -> LinhaLog[]` transforma eventos de tarefa, pendência e atividade (e itens do cronograma) em linhas com cor `neutra | ok | atencao | atraso`. O evento **vencida** é derivado, não gravado: aparece no **primeiro dia útil** após o prazo quando o item ainda estava aberto (janela de 90 dias). Também: `agruparPorDia`, `filtrarLog(linhas, { obraId?, tipo?: 'replanejadas'|'atividades'|'tarefas'|'pendencias', pessoaId?, pessoaNome? })` ("Eu" compara `pessoaId` da linha, que vem de `EventoBruto.por` ou, na vencida, de `ItemLog.responsavelId`; `pessoaNome` fica por compatibilidade), `vidaDoItem(item: ItemLog, eventos: EventoBruto[], hoje, formatarData) -> { passos: PassoVida[], resumo }` (resumo "N d.u. além do prazo original · N replanejamentos · N dias aberta"; cada passo traz `pessoa`; os dias aberta contam do evento de criação, senão de `ItemLog.criadaEm`: tarefa `created_at`, pendência `apontada_em`, atividade o início da obra) e `rotuloLinhaLog`. `nomes.ts`: `normalizarNome`, `iniciais`, `nomeCurtoObra`. `score.ts`: `calcularScoreEquipe(itens, janela, hoje)` e `calcularScorePrestadores(itens, janela, hoje)` (posicionais; `janela` = 30 | 90) -> `LinhaScore[]` (nome, score, faixa, indicadores, `numeros` = atraso médio, mediana, média de replanejamentos, obras, `piores` = 3 itens de maior atraso); `tendencia` (diferença de 5 pontos ou mais entre as janelas de 30 e 90 dias), `rotuloFaixa`. Só entram itens concluídos ou vencidos na janela (dias corridos); **mínimo de 5 itens**, senão sem score. Na equipe, toda pessoa com item não excluído (de qualquer data, aberto ou não) tem linha; sem item na janela, `itens = 0`, indicadores nulos e `faixa = 'sem_score'`. Pesos da equipe: pontualidade 35, conclusão do dia 20, resposta ao atraso 20, replanejamentos 15, pendências 10; prestadores: no fim previsto 45, atraso médio 30, com foto 25. Indicador sem base vale `null` e seu peso é redistribuído. Faixas: >= 75 Resolutivo (equipe) / Em dia (prestador), 50 a 74 Regular, < 50 Atenção. **Conclusão do dia = concluída até o prazo vigente** (não só no dia original). Quem conclui depois do prazo tem atraso mínimo de 1 d.u., mesmo se o prazo cair no fim de semana (`atrasoDU` em `datas.ts`, interno ao core e usado pelo Log e pelo Score). Prazo da atividade = cronograma vigente (também o `fimPrevisto` dos prestadores). Na equipe, pontualidade, resposta ao atraso e `piores` medem contra o `prazoOriginal`; Conclusão do dia usa o `prazo` vigente.
**Carregamento (web):** `features/log/dadosLogScore.ts` busca obras ativas e as concluídas com algum item na janela, tarefas e pendências abertas ou fechadas desde o início da janela (`status = aberta` ou `feita_em`/`resolvida_em >= desde`), todas as atividades dessas obras (o cronograma precisa delas) e os eventos dos últimos 90 dias (`tarefa_evento`, `pendencia_evento`, `obra_atividade_evento`, sem repetidos por id), paginando por `todasAsPaginas` em páginas de 1000; `cronogramaDaObra` foi extraído de `api.ts` e é compartilhado com `listarObras`. Hooks `useLogDados` e `useScoreDados` (com `erro` para "Sem conexão") e `useVidaDoItem(itemId)` (mesma consulta com `select`, sem `montarLog`); adaptadores em `itensLog.ts` (o web só adapta). O Log mostra 7 dias por vez ("Ver dias anteriores"). `sync.ts` marca `['log-score']` como velha após cada operação sincronizada (`refetchType: 'none'`): Log e Score buscam de novo ao montar ou ao voltar o foco. **Limites conhecidos:** item reaberto ganha linha "vencida" no prazo+1 mesmo que tenha sido concluído no prazo antes; tarefa replanejada depois de vencer perde a linha "vencida" do prazo anterior; item excluído não aparece no Log. Migration `20261104300000_log_score.sql`: índices `(em desc)` nas três tabelas de evento e `p_motivo text default null` em `salvar_tarefa`, gravado em `depois.motivo` do evento `replanejada` (até 120 caracteres); pgTAP `log_score.test.sql`.
**Score diário (05/11/2026):** tabela `score_diario (aba, chave, dia, nome, score30, score90, atualizado_em)`, PK `(aba, chave, dia)`; RLS: select para `contro_e_membro()`, sem escrita direta. RPC `gravar_score_diario(p_linhas jsonb)` (security definer, só membro, até 1000 linhas) faz upsert com `dia = hoje em America/Sao_Paulo` decidido pelo servidor, então dia passado fica congelado; pgTAP `score_diario.test.sql`. Web: `ScoreScreen` calcula as duas abas nas duas janelas com o core e chama `useGravarScoreDiario` (não regrava o mesmo conteúdo; erro fica para a próxima abertura); `useScoreHistorico(aba, chave)` lê até 95 dias. Core `scoreEvolucao.ts`: `evolucaoScore(registros, agora, hoje, janela)` monta a série (só dias úteis fechados com score na janela, hoje aberto no fim, maior/menor) e `variacaoScore(pontos, i)` dá o delta e se o anterior é "ontem". Componente `EvolucaoScore.tsx` (SVG inline, toque/arrasto lê o dia).

### 3.7 Boletim
```
boletim(id, obra_id, semana_inicio date, edicao: 'segunda'|'sexta', snapshot jsonb, texto_whatsapp text, pdf_path, gerado_em)

-- Agendamento do boletim automático (global; só gestor edita). Linha única.
config_boletim(id bool=true PK, ativo, dia_semana 1..7 (ISO), hora time,
               fechamento_ativo, fechamento_dia 1..7, fechamento_hora time,
               updated_at, updated_by)

-- Disparo = "está na hora do boletim" por obra/semana/edição (dedup único).
-- O texto/snapshot é calculado no cliente (core) ao abrir; aqui só o marcador.
boletim_disparo(id, obra_id, semana_inicio date, edicao: 'principal'|'fechamento',
                criado_em, notificado_em, enviado_em,
                unique(obra_id, semana_inicio, edicao))

-- Assinaturas de Web Push (um aparelho = um endpoint). Cada um gerencia a sua.
push_subscription(id, user_id, endpoint unique, p256dh, auth, user_agent, criado_em)
```

## 4. Motor de cronograma (`packages/core/schedule.ts`)

### 4.1 Calendário
- Dia útil = **segunda a sexta. Não há cadastro de feriados** (decisão do produto); feriado e imprevisto se resolvem com `inicio_manual`.
- `addDU(data, n)`: avança n dias úteis.
- `duEntre(a, b)`: dias úteis em [a, b).

### 4.2 Datas planejadas (forward pass)
As atividades são ordenadas topologicamente. A ordem do modelo já garante isso, porque só há ligação com atividades anteriores.
```
dur(a) = sem subitens ? duracao_du : vão dos subitens
         (subitem k: ini = em_sequencia ? fim(k−1) : 0; fim = ini + dur(k); vão = max(fim))
ES(a) = a.inicio_manual ? duEntre(obra.inicio, a.inicio_manual)          -- data livre (28/11/2026)
                       : max( max(EF(p) + defasagem, ES(p)) for p in pred(a) ou 0 , piso )
        piso = duEntre(obra.inicio, a.inicio_minimo) — só nas previsões (recuperação, avanço físico), não gravado
EF(a) = ES(a) + dur(a)
total = max(EF)
inicio_previsto(a) = addDU(obra.inicio, ES(a))
fim_previsto(a)    = addDU(obra.inicio, EF(a) − 1)
entrega (inauguração) = addDU(obra.inicio, total − 1)
```
Caminho crítico (modelos de obra e obras): backward pass com `LF = max(EF, min(LS(sucessoras) − defasagem))`, `LS = LF − duração`, e folga = LS − ES (nunca negativa, mesmo com sucessora de início livre antes do fim); crítica quando a folga é 0.

**Mudar o início da obra** (`core/inicioObra.ts · mudarInicioObra`): novo início em dia útil (`diaUtilAPartir`); delta = dias úteis com sinal; `inicio_manual` das atividades, `na_obra_em` das providências e `entrega_original` andam `deslocarDU(delta)`; devolve a inauguração antes e depois para a prévia.

> Tanto o protótipo quanto a v1 planejam sempre pelas **datas do modelo da obra**. A conclusão tardia não empurra o plano. O atraso aparece como atraso, e para mudar o plano o engenheiro edita o cronograma da obra.

### 4.3 Estados derivados
```
decorridos = duEntre(obra.inicio, hoje)            -- 0 se a obra não começou
concluida(a)  = a.concluida_em != null   -- com subitens: só permitido quando todos os subitens estão marcados
avanço com subitens = peso(a) × (Σ dur dos subitens marcados / Σ dur dos subitens)
avanço parcial(a) = a.avanco_pct / 100 (0..99, aberta)   -- concluída vale 1 (28/10/2026)
real = Σ peso(a) × (concluida ? 1 : avanço parcial) / Σ peso
predsOk(a)    = todas predecessoras concluídas
provOk(a)     = todas providências de a com status 'feito'
ES(a) = max over p (max(EF(p) + defasagem(p,a), ES(p)))      -- defasagem ≤ 0; nunca antes do início da predecessora
previsão: aberta com EF ≤ decorridos termina hoje; não começada não começa antes de hoje
liberada(a)   = !concluida                      -- sem atividade bloqueada (26/10/2026); predsOk/provOk não travam
lembretesPendentes(a) = !concluida && !provOk   -- só aviso
aguardandoProvidencia(a) = !concluida && predsOk && !provOk
atrasada(a)   = !concluida && obra iniciada && EF(a) ≤ decorridos
fase_atual    = menor fase com atividade não concluída
fase concluída / em execução / planejada / com atraso (se tem atividade atrasada)
```

### 4.4 Providências (lembretes)
Textos em `core/textoProvidencia.ts`: `textoProvidencia(tipo, descricao)` usa Comprar/Alugar/Contratar, sem dois-pontos. `normalizarTextoProvidencia` converte apenas prefixos antigos reconhecidos, preservando texto livre e dois-pontos internos. Migration `20261105210000_padronizar_textos_providencias`: atualiza títulos de tarefas existentes (inclusive feitas/excluídas), registra antes/depois e instala trigger para clientes antigos e operações offline. Mantém RLS, IDs, vínculos e prazos.
```
limite(p)      = ES(atividade) − antecedencia_du
comecar(p)     = providenciarAte(p) − duracao_du   (core: comecarProvidencia; o Hoje avisa de comecar até o prazo)
providenciar_ate(p) = addDU(obra.inicio, max(limite, 0))
na_obra_em(p)  = p.na_obra_em ?? inicio_previsto(atividade)
atrasada(p)    = status='pendente' && atividade não concluída && obra iniciada && decorridos > max(limite, 0)   -- "até sex" ainda vale na sexta (26/10/2026)
```
**Replanejada (10/11/2026):** com tarefa aberta vinculada (`vinculo_tipo='providencia'`), o prazo da tarefa ("Quem cuida · até") é o prazo vigente e vale no lugar de `providenciar_ate`: `atrasada(p) = pendente && atividade não concluída && hoje > tarefa.prazo`; na semana se `tarefa.prazo < addDU(hoje, 5)`. Core: `providenciaAtrasada({ ..., replanejada: { prazo, hoje } })`, `prazoVigenteProvidencia` (prazo e o original do cronograma, para "replanejado (era dd/mm)") e `prazosTarefaPorProvidencia(tarefas)`. Vale na aba Providências, no selo da aba, na ficha, no boletim e na reunião (com a data da reunião como hoje).

### 4.5 Indicadores
```
sumD   = Σ duração de todas as atividades
real   = Σ duração das concluídas / sumD
prev(x)= Σ clamp((x − ES)/duração, 0, 1) × duração / sumD
previsto_hoje = prev(decorridos); previsto_sexta = prev(decorridos + 5)
ritmo_dias = round((real − previsto_hoje) × total)
  ≥ +1 → "N dias à frente do modelo"
  −1..0 → "No ritmo do modelo"
  ≤ −2 → "Atrasada · N dias"   (vermelho)
```
Q2 (PRD), decidido em 28/10/2026: peso pela duração **com % parcial** por atividade (`obra_atividade.avanco_pct`, 0..99; 100% é concluir). Anel da trilha: cada toque +25% (`proximoAvancoAnel`), em 75% o toque conclui; cards da ficha 25 · 50 · 75 · Pronta (`avancoAoTocarCard`: o mesmo card volta um passo). RPC `definir_avanco(atividade, pct, client_op_id)`: membro, idempotente, só atividade de topo aberta e fora do mapa de coleta, evento `avanco` com antes/depois. `desfazer_conclusao` mantém o avanço que havia.

### 4.6 Semana
A semana começa na segunda (seg 07:00 é a referência do boletim e da reunião).
```
concluir_semana = não concluídas com decorridos < EF ≤ decorridos + 5
comecar_semana  = não concluídas com decorridos ≤ ES < decorridos + 5
providenciar_semana = providências pendentes, não atrasadas, com limite < decorridos + 5
semana_passada_concluir = decorridos − 5 < EF ≤ decorridos  → concluída? / não (com motivo)
semana_passada_comecar  = decorridos − 5 ≤ ES < decorridos → concluída? senão a reunião pergunta "Começou / Não começou"
motivo(a) = "falta providenciar" (lembrete pendente) | nada
```

### 4.7 Atribuições ("Quem faz o quê")
**Preparativo por pessoa (05/11/2026):** `preparoPorPessoa(obras, dataReuniao)` filtra tarefas até reunião +15 dias corridos antes de contar. `colunasPreparoPessoa` separa antes, no dia, +1..+5 e +6..+15, ordenadas por data ISO; a UI imprime as duas últimas faixas na terceira coluna, com divisória. Itens sem prazo continuam visíveis à parte. `numerosPorVinculo(obra)` reutiliza `numeracaoObra` e resolve atividades, subitens e providências; `montarPreparo` acrescenta `(#N)` sem confundir itens de atividades diferentes. O PDF por pessoa usa tabela A4 paisagem com cabeçalhos repetidos nas páginas seguintes.
Fontes, nesta ordem:
1. Tarefas da obra (todas as origens), com situação.
2. Engenheiro da obra:
   - "Recuperar atraso: X" para cada atividade atrasada (prazo = fim previsto);
   - "Garantir conclusão: X (prestador)" para cada atividade em `concluir_semana`;
   - "Mobilizar início: X" para cada atividade em `comecar_semana`.
3. Compras:
   - "<Contratar|Alugar|Comprar> X" para cada providência atrasada;
   - "<Contratar|Alugar|Comprar> X (na obra dd/mm)" para cada providência da semana.
   - Fica de fora a providência que já tem tarefa vinculada.

Agrupar por pessoa (pela função em `papel_texto`: engenheiro, compras, gestão, demais). Ordenar abertas por prazo e deixar as concluídas no fim. Vencida e aberta = vermelho.

## 5. Máquinas de estado

**Pendência**
```
aberta ──resolver(foto_depois)──▶ fechada        (sem vistoria, 28/10/2026)
  ▲                                    │
  └──reabrir_pendencia(manter_foto)────┘
```
Pendentes = `status='aberta'`, ordenadas por **criticidade** (alta → média → baixa) e, dentro dela, por `ordem_fila` (`classificarPendencias`). Resolvidas = `fechada` (e `em_vistoria` antigo), da mais recente (`resolvida_em`). `em_vistoria` não é mais gerado: a migration de 28/10 fechou as que estavam nele e `vistoriar_pendencia` fica sem uso. Sem adiar (28/10/2026): `adiada_ate`/`motivo_adiamento` ficam no banco só pelo histórico; o app ignora e não oferece mais adiar/trazer.
Em qualquer estado, qualquer membro corrige a pendência (`editar_pendencia`: título, local, criticidade, atividade da mesma obra; evento `editada` com o antes) ou a apaga (`excluir_pendencia`, exclusão lógica, evento `excluida`; Desfazer por `restaurar_pendencia`). Todas idempotentes por `client_op_id` (offline).
`reabrir_pendencia(id, manter_foto)`: só `fechada` → `aberta` no topo da fila, limpa resolvido/vistoriado e adiamento; `manter_foto=false` tira `foto_depois_id` (o id fica no evento `reaberta`, nada se apaga). Sem Desfazer: a própria escolha (manter/tirar) é a confirmação.

**Tarefa**
```
aberta ⇄ feita    (concluir / reabrir; ambos com "Desfazer")
editar: texto, responsável, prazo, status. Mudar o prazo com status aberta:
  prazo_original ??= prazo_anterior; replanejamentos += 1; tarefa_evento('replanejada')
excluir: exclusão lógica, com "Desfazer"
```
Efeitos de concluir:
- vínculo com providência pendente → marca a providência como `feito` e grava `efeito_providencia_id`;
- vínculo com atividade aberta → abre a câmera de conclusão.

Efeito de reabrir: se `efeito_providencia_id` aponta para uma providência `feito` cuja atividade não foi concluída, ela volta para `pendente`.

**Providência:** `pendente ⇄ feito`. A edição permite descrição, data na obra e status.

**Atividade:** `aberta (0..99% de avanço) → concluída` (sem estado bloqueado) (com ou sem foto; sem foto, a foto pode ser anexada depois por `anexar_foto_conclusao`). A atividade volta para pendente por `desfazer_conclusao`, pelo "Desfazer" do toast ou pelo botão "Voltar para pendente" na ficha, por **qualquer membro** (evento `reaberta` com quem fez).

## 6. Operações (RPC / Edge Functions)

| Operação | Quem | Efeito |
|---|---|---|
| `gerar_obra(unidade_id, inicio, nome, modelo_id)` | gestor, equipe | Copia o modelo escolhido (fases, atividades, subitens, dependências e providências) numa transação |
| `ajustar_inicio(atividade_id, data)` | gestor, equipe | Grava `inicio_manual` (data livre) e o evento; sucessoras recalculam |
| `mudar_inicio_obra(obra_id, inicio, entrega_original, atividades jsonb, providencias jsonb)` | gestor, equipe (Contorno, obra ativa) | Grava o novo início (dia útil), a inauguração planejada e as datas manuais deslocadas pelo core; evento `inicio_alterado` com antes e depois (o Desfazer reenvia o antes) |
| `concluir_obra(obra_id)` → int | gestor (Gestor e Coordenador), Contorno | Status `concluida` com `concluida_em/por`; pendências `aberta`/`em_vistoria` viram `fechada` sem foto (evento `resolvida` com `conclusao_obra`); sai das `reuniao_obra` de reuniões não fechadas; evento `concluida` com os ids; devolve quantas pendências resolveu |
| `reabrir_obra(obra_id, desfazer bool)` | gestor (Gestor e Coordenador) | Volta a `ativa` e à pauta das reuniões não fechadas; com `desfazer`, reabre as pendências da última conclusão que seguem sem foto do depois (evento `reaberta`) |
| `marcar_subitem(id, feito)` | gestor, equipe | Marca ou desmarca o subitem (foto opcional) |
| `salvar_modelo_*` (fase, atividade, subitem, dependência, providência, nome/subtítulo) | **só gestor** | Valida sem ciclos, duração ≥ 1, fase com nome e subitem com um nível só |
| `duplicar_modelo(modelo_id \| null)`, `excluir_modelo(id)` | **só gestor** | Cópia profunda (ou em branco); exclusão lógica, mantendo ao menos um |
| `concluir_atividade(id, foto_id)` | gestor, equipe | Qualquer atividade aberta (sem checar predecessoras nem lembretes); marca os subitens abertos; +50 XP e +200 se fechar a fase |
| `marcar_providencia(id, status)` | gestor, equipe | Alterna pendente/feito |
| `apontar_pendencia(...)`, `resolver_pendencia(id, foto_depois_id)` | gestor, equipe | — |
| `vistoriar_pendencia(id, aprovado, motivo?)` | — | Sem uso desde 28/10/2026 (Check list sem vistoria) |
| `adiar_pendencia(id, data, motivo)`, `trazer_pendencia(id)` | gestor, equipe | — |
| `salvar_tarefa`, `concluir_tarefa`, `reabrir_tarefa`, `excluir_tarefa` | gestor, equipe | Grava `tarefa_evento`. `salvar_tarefa` aceita `p_observacao`, `p_motivo` (opcional, até 120 caracteres, gravado em `depois.motivo` do evento `replanejada`) e `p_responsavel_nome` (só vale sem `p_responsavel_id`; registra a sugestão) |
| `fechar_reuniao(id)` | gestor | Materializa `reuniao_obra.snapshot` e gera o PDF da ata |
| `reabrir_reuniao(id)` | gestor | Ata fechada volta a ser pauta e ganha as obras ativas de hoje (observações e snapshots ficam) |
| `responder_reuniao(reuniao_id, obra_id, secao, item_id, resposta)` | gestor, equipe | Grava a resposta do item da pauta (null apaga); recusa com a reunião fechada |
| `informar_avanco_tarefa(id, pct 0..99, comentario)` | gestor, equipe | Avanço e comentário da ação + evento `avanco`; 100% é `concluir_tarefa` |
| `gerar_boletim(obra_id, edicao)` | sistema (cron) ou usuário | Snapshot, texto do WhatsApp e PDF |

Todas são idempotentes por `client_op_id` (uuid gerado no aparelho), para a fila offline poder reenviar sem duplicar.

## 7. Permissões (RLS)

**Contorno: dois perfis** (inalterados):
- **Gestor:** tudo, inclusive escrita em `modelo*`.
- **Equipe de obra:** leitura e escrita em todas as tabelas de obra, pendência, providência, tarefa, reunião e boletim; **somente leitura** em `modelo*` (para escolher o modelo na nova obra). A UI esconde "Modelos" e "Editar modelos" para esse perfil, e a RLS bloqueia a escrita.
- Sem vistoria (28/10/2026): resolver com a foto do depois fecha a pendência, para qualquer perfil.
- **Fotos:** bucket privado, com acesso por URL assinada de curta duração e caminho `obra_id/…`.

**Obras gerais (05/11/2026, etapa 1):**
- **Organizar obra geral** (06/11/2026): `reordenar_fases_geral(p_obra_id, p_ids uuid[])` e `reordenar_atividades_geral(p_fase_id, p_ids uuid[])`, security definer, `contro_exige_planejar_geral`; a lista tem de ser exatamente a atual (fases da obra; atividades de topo não apagadas da fase), sem repetição, senão 22023; `ordem` = posição. Core: `moverId`, `aplicarOrdem`. UI `OrganizarObraGeral` com @dnd-kit.
- **Editar obra geral** (06/11/2026): `editar_obra_geral(p_obra_id, p_nome, p_cidade)`, security definer, exige `contro_coordena_obra` (Gestor em qualquer obra geral, Coordenador nas dele); nome 1–80, cidade até 60 (vazia = null).
- **Coordenador da Contorno** (06/11/2026): perfil `gestor` com `pessoa.coordenador_contorno = true` (só muda por migration/função). Plenos poderes na Contorno; em `definir_membro_ativo` só desliga ou religa quem é da Equipe (`podeDesligarNaContorno` no core). Hoje: Matheus.
- **Administrador** (só Luiz Felipe desde 06/11/2026; Rafael e Rodrigo passaram a Coordenador pela migration 20261106500000): vê todas as obras gerais, cria obra geral e define papel e obras de cada pessoa. Marcado por migration de dados; só muda por RPC. Rótulo na tela: **Gestor**; o papel `membro` aparece como **Equipe** (`rotuloPapelGeral`).
- **Coordenador** e **Membro** (`papel_geral`): veem só as obras em que estão em `obra_participante`. Nesta etapa só o Administrador dá acesso; as regras Coordenador x Membro nas ações e o Coordenador adicionando Membro vêm na etapa 2.
- **Isolamento por RLS:** `contro_ve_obra(obra)` decide a leitura e a escrita de cada tabela de obra, incluindo Storage; obra da Contorno exige `contro_e_membro()` (que exige `acesso_contorno`). O gatilho `a_guarda_obra` impede que um item aponte para item de outra obra.
- **Rotinas** (avisos, boletim, abrir/reabrir reunião) só olham a Contorno nesta etapa.
- Dar acesso a quem estava pendente, desativado ou recusado na Contorno vale só para Obras gerais.

**Obras gerais · etapa 2 (06/11/2026), a obra geral por dentro:**
- **Colunas novas de `obra_atividade`:** `data_prevista`, `data_prevista_original`, `replanejamentos` (int, padrão 0) e `responsavel_id` (pessoa). O trigger `obra_atividade_protege_planejamento` faz essas colunas só mudarem pelas RPCs (a escrita direta apagaria o rastro do replanejamento).
- **`contro_planeja_obra(obra)`:** na obra geral é Administrador ou Coordenador participante; na Contorno continua igual a ver a obra. A RLS de escrita das tabelas de planejamento usa essa função (`obra_fase`, `obra_atividade`, `obra_dependencia`, `obra_providencia`, e desde `20261106140000` também `obra_mapa_libera` insert/delete e `mapa_proposta` insert/update, este mantendo `criado_por = auth.uid()`); o Membro escreve só pelas RPCs de campo. Helpers internos (sem `execute` para `authenticated`): `contro_exige_planejar_geral`, `contro_valida_responsavel_geral`, `contro_aplica_data_prevista`.
- **RPCs de planejamento** (migration `20261106100000`; idempotentes por `p_id` / `client_op_id`): `adicionar_fase_geral`, `adicionar_atividade_geral`, `adicionar_subitem_geral`, `editar_subitem_geral`, `definir_data_prevista`, `definir_responsavel_atividade`, `excluir_subitem_geral`, `restaurar_subitem_geral` e `excluir_atividade_obra`/`restaurar_atividade_obra` recriadas. `definir_data_prevista` e `editar_subitem_geral` devolvem o id (uuid) do evento de data que gravaram (null quando a data não mudou); o evento guarda em `antes` a `data`, a `data_prevista_original` e os `replanejamentos`. **Data nula:** em item aberto que já tem data dá 22023 "Não dá para tirar a data; use Desfazer"; em item sem data é no-op; em item concluído troca a data (evento `data_definida`, sem replanejamento).
- **`desfazer_data_prevista(p_evento_id)`** (quem vê a obra do item, desde 28/11/2026): o evento precisa ser `replanejada` ou `data_definida` de atividade/subitem, gravado pela própria pessoa, há no máximo 10 minutos e ser o último evento de data do item (`replanejada`, `data_definida` ou `data_desfeita`; os eventos de data usam `clock_timestamp()` em `em`); senão 22023 "Não dá mais para desfazer". Volta `data_prevista`, `data_prevista_original` e `replanejamentos` do `antes` e grava `data_desfeita`. Web: o Desfazer da data na ficha e da edição de subitem chamam essa RPC com o id devolvido (no subitem, depois volta o nome por `editar_subitem_geral` com a data já restaurada).
- **Funções de planejamento da Contorno recusam obra geral** (migration `20261106140000`): `adicionar_atividade_obra`, `ajustar_inicio`, `adicionar_mapa_obra`, `atualizar_prazos_atividades`, `atualizar_prazos_providencias`, `aplicar_plano_recuperacao` e `fixar_entrega_original` (gate só `contro_e_membro()`) dão 23505 "Use as funções da obra geral" quando a obra é geral; quem tem a Contorno e é Membro de obra geral não planeja por elas. Na Contorno o resultado não muda.
- **RPCs de campo** (migration `20261106110000`, com acesso pela participação na obra, para qualquer papel): `concluir_atividade`, `desfazer_conclusao`, `anexar_foto_conclusao`, `definir_avanco`, `marcar_subitem`, `marcar_providencia`. Resolvem o que antes bloqueava quem era só de Obras gerais (nome de prestador, checagens de entrada).
- **Pessoas da obra** (migration `20261106120000`): `adicionar_membro_obra`, `convidar_membro_obra` e `remover_da_obra`. O Coordenador só põe Membro (Coordenador só por Administrador, 42501). Convidar conta pendente nunca aprovada a torna ativa só em Obras gerais; desativada ou recusada dá 22023 (o Administrador resolve em Pessoas e acessos). O gatilho `obra_participante_sai` tira o responsável das atividades de quem saiu (saída de obra apagada não limpa). `contro_troca_participacoes` remove só as obras que saíram.
- **Eventos de atividade:** `data_definida` (primeira data, ou data em item concluído), `data_desfeita` (Desfazer da data: `antes` = estado desfeito, `depois` = estado restaurado + `evento_id`), `replanejada` (mudança de data, com motivo), `responsavel` e `concluida.responsavel_id` (o dono da atividade na hora da conclusão).
- **Excluir subitem (migration `20261106130000`):** `excluir_atividade_obra` e `restaurar_atividade_obra` aceitam o id de um subitem; corrige a ficha da Contorno, que falhava ao excluir subitem ("Não foi possível excluir o item.").
- **E-mail dos membros:** só o Administrador o recebe (`listar_pessoas_gerais`).

**Obras gerais · etapa 4 (06/11/2026), reunião, Check list, providências e boletim por obra:**
- **Reunião** (migration `20261106300000`): `reuniao.obra_id` (nulo = reunião única da Contorno; índices únicos `reuniao_contorno_data` e `reuniao_obra_data`); `reuniao_sel` vê a da Contorno por `contro_e_membro()` e a da obra por `contro_ve_obra`. `abrir_reuniao_geral(obra, data)` (participante; hora da config da obra), fechar/reabrir e criar/atribuir tarefas = `contro_planeja_obra`; `salvar_observacao_reuniao` e `responder_reuniao` = participante. `fechar_reuniao`/`reabrir_reuniao` da Contorno filtram `obra_id is null`.
- **Prazos livres** (migration `20261128200000_obras_gerais_prazos_livres.sql`): `contro_exige_ver_obra_geral` (obra geral + `contro_ve_obra`) entra no lugar de `contro_exige_planejar_geral` em `definir_inicio_previsto`, `desfazer_inicio_previsto`, `definir_data_prevista` e `desfazer_data_prevista`. `editar_subitem_geral`: a data é de quem vê a obra; mudar o nome ainda exige planejar. `definir_prazo_pendencia` e `contro_criar_pendencia` perdem a trava da data limite. `salvar_tarefa`: quem não planeja, mas vê a obra, grava só o novo prazo de tarefa aberta existente (o texto enviado é ignorado; responsável diferente dá 42501), com `prazo_original`, `replanejamentos` e o evento `replanejada`. Web: "Mudar" do início e do término e a data do subitem (`EditarSubitemSheet soData`) para todos; `AvancoSheet mudaPrazo` nas ações da obra geral; Check list com a data limite para todos.
- **Tarefas e pendências** (migration `20261106310000`): as RPCs da Contorno abertas à obra geral (cópia literal + `contro_tem_acesso()` + `contro_ve_obra`). Tarefa: salvar, excluir e restaurar = quem planeja; concluir, reabrir e `informar_avanco_tarefa` = participante; responsável validado por `contro_valida_responsavel_geral` (nome livre dá 22023). Pendência: apontar, resolver, editar, reabrir, adiar/trazer, excluir/restaurar = participante; atribuir = quem planeja. Em obra Contorno excluída essas ações dão 42501.
- **Reunião e avisos por obra** (migration `20261106320000`): `config_avisos_obra` (mesmas colunas da `config_avisos`; sem linha = a global; lê quem vê a obra, grava `salvar_config_avisos_obra` de quem planeja; lê `config_avisos_da_obra`). `contro_prazo_pendencia_du` dá o prazo da pendência com os dias úteis da obra. `obra_providencia.providenciar_ate` da obra geral é gravado por gatilho (data prevista efetiva da atividade menos a antecedência, `contro_desloca_du`) e recalculado quando a data muda. `gerar_avisos_gerais` soma atividades de topo abertas (menos as com tarefa vinculada aberta), tarefas abertas, pendências abertas e providências pendentes com prazo, de atividade aberta e sem tarefa vinculada aberta (dona = responsável da atividade de topo); horário e ativo por obra, um aviso por pessoa na hora mais cedo entre as obras em que ela tem algo devido; lembretes `reuniao_manha_geral` e `reuniao_antes_geral`.
- **Boletim por obra** (migration `20261106330000`): `config_boletim_obra` (Administradores gravam); `gerar_disparos_boletim_geral` grava `boletim_disparo` já com `notificado_em` e um aviso `boletim_geral` por pessoa por dia (Coordenadores da obra e Administradores); marcar enviado = quem planeja a obra.

**Obras gerais · etapa 5 (06/11/2026), Score, Log, menu e sugestões:**
- **Sugestões por ambiente** (migration `20261106400000_obras_gerais_sugestoes.sql`, teste pgTAP): `sugestao.ambiente` (`'contorno'` | `'geral'`, padrão `'contorno'`), índice único `(ambiente, tipo, texto)` e RLS por ambiente (Contorno por `contro_e_membro()`; geral por quem tem papel geral ou é Administrador). As funções que gravam sugestão passam o ambiente da obra. `salvar_tarefa` aceita `p_responsavel_nome` em obra geral (nome livre só em tarefa). `excluir_sugestao_prestador(p_nome, p_ambiente default 'contorno')`: em `'geral'` exige planejar alguma obra geral.
- **Score diário por ambiente** (migration `20261106410000_obras_gerais_score_diario.sql`): `score_diario.ambiente`; linhas gerais legíveis pelo Administrador ou, nas chaves de equipe, por quem vê a pessoa (RLS de `pessoa`); chaves de prestador e nome livre só do Administrador.
- **Core**: Score da equipe aceita atividade de topo com responsável (prazo efetivo; original = `prazoOriginalAtividadeGeral`) e conta replanejamento por eventos `replanejada` não desfeitos; o Log entende os eventos das atividades gerais.
- **Web**: carregador de Log e Score por ambiente; Score e Log na casca de Obras gerais. As leituras de `sugestao` filtram `.eq('ambiente', ambiente)` (`useNomesSugeridos(ambiente)`, `CampoPrestador ambiente`), com chaves `['sugestao', tipo, ambiente]` (as invalidações por prefixo continuam valendo). `TarefaSheet` recebe `ambiente` (padrão `'contorno'`) e as telas gerais ligam o nome livre. `FichaAtividadeGeral` usa `CampoPrestador` com `ambiente="geral"` para quem planeja; o Membro só lê.

## 8. Boletim e ata

### 8.1 Texto do WhatsApp (gerado por `core/boletim.ts`)

> **Atualizado em 31/10/2026 (opção A do protótipo "WhatsApp mais legível"):** todo texto de WhatsApp (boletim, ata, pauta antecipada) segue `core/whatsapp.ts`: obra em destaque (`*🏗 NOME*` + `_indicador_`), seções em negrito com ícone (ex.: 🚨 Atenção, 🏁 Concluir, ▶️ Começar, ✅ Aconteceu, ❌ Não aconteceu, 📅 Semana que vem, 🛒 Providências, 🔁 Cobrança, 👥 Quem faz o quê), **um item por linha** com `- ` e a **bolinha da temperatura** do prazo (`temperaturaPrazo`: 🔴 atrasado, 🟡 vence/começa em até 7 dias, 🔵 em dia, 🟢 feito, ⚪ sem resposta), separador `━━━━━━━━━━━━━━` entre obras. O modelo abaixo é o anterior, mantido para referência.

```
*CONTRO · Boletim da semana*
*{obra}* · {seg dd/mm} a {sex dd/mm}
Avanço real {x}% · previsto até sexta {y}% · {ritmo}

*ATENÇÃO · {n} em atraso*            (se houver)
• {tipo/atividade atrasada}

*Concluir nesta semana*
• {dia dd/mm} · {atividade}
*Começar nesta semana*
• {dia dd/mm} · {atividade} ({motivo se bloqueada})
*Quem faz o quê*      (tarefas e pendências, 04/11/2026)
_{pessoa}_
• {dia dd/mm} · {tarefa ou pendência}

PDF completo com fotos e cronograma no app CONTRO.
```
O envio é `https://wa.me/?text=` + `encodeURIComponent(texto)`, aberto em nova aba. O usuário escolhe o grupo. Limite prático de cerca de 4.000 caracteres: se passar, truncar "Quem faz o quê" e remeter ao PDF.

### 8.2 PDF do boletim (A4 retrato)
Cabeçalho preto com a marca, a obra e a semana.

KPIs: real, previsto até sexta, ritmo e atrasos.

Barra (real, marcador do previsto hoje e da meta da semana).

Seções:
1. Atenção (vermelho).
2. Quem faz o quê (por pessoa).
3. Concluir na semana.
4. Começar na semana.
5. Providenciar na semana.
6. Fases (6 cards).
7. Qualidade.
8. Encaminhamentos (tabela em branco).

Rodapé com a data de geração. Margens: primeira página 0/0/10 mm, demais 12/0/10 mm. Caixas com `box-decoration-break: clone`.

### 8.3 PDF da ata
Montado por `core/ata.ts` (`montarObraAta`, `totaisAta`, `textosTotais`, `textoAtaWhatsapp`) a partir das respostas da pauta. Cabeçalho com data e hora; totais: aconteceram, não aconteceram, ações novas, cobrança cumprida/total, sem resposta.

Dois formatos (o usuário escolhe em "Baixar PDF"):
- **Resumo em tabela + ata** (padrão, A4 **paisagem**): página 1 com a tabela obras × (semana passada · cumprido | não cumprido → ação | próxima semana | providências | cobrança) e "Quem faz o quê" em 3 colunas; depois a ata.
- **Só a ata** (A4 retrato).

Por obra (faixa cinza #4A4A4A): indicador e situação; 1 · Planejado e aconteceu; 2 · Planejado e não aconteceu (com "está em X%" e a ação); 3 · Próxima semana (segue o plano / com ação / sem resposta); Providências (contratar, alugar, comprar e ações avulsas); 4 · Cobrança da reunião anterior (cumprida, ou "N% feito · remarcada (Nx), até dd/mm"); Observações. No fim, Quem faz o quê por pessoa. Sem pdf-service, o app imprime a mesma ata (e a tabela, em paisagem) pelo navegador.

Em seguida, **Providências por responsável**, com caixa de check para impressão, e as assinaturas.

A faixa lateral de cada obra é **cinza escuro #4A4A4A**.

## 9. Offline e sincronização

- Leituras: cache da obra aberta e das tarefas do usuário em IndexedDB. A sincronização em segundo plano roda ao abrir o app e a cada 5 minutos com conexão.
- Escritas: ação aplicada otimisticamente no estado local → `fila_ops` (Dexie) `{client_op_id, op, payload, criado_em}` → envio em ordem, com retry exponencial.
- Fotos: o arquivo comprimido vai para a fila de upload. A operação que depende da foto referencia um `foto_id` gerado no aparelho.
- Conflitos: last write wins por campo, com registro de evento. Exceção: `concluir_atividade` recusa atividade já concluída. Se falhar, a UI reverte e explica o motivo.

## 10. Frontend

### 10.1 Rotas
```
/                         carteira
/obras/nova               nova obra a partir do modelo
/obras/:id                fases (padrão)  · ?aba=pendencias|providencias|cronograma
/obras/:id/boletim        boletim da semana
/obras/:id/vistoria       vistoria antes/depois
/reuniao/:data            pauta e ata em construção
/reuniao/:data/ata        ata
/tarefas?pessoa=          tarefas da equipe
/modelos                  lista de modelos de obra (só gestor)
/modelos/:id              modelo: fases, atividades e assistente de 5 passos (só gestor)
/modelos/:id/tabela       visão desktop complementar (tabela + Gantt)
```
Ambientes (etapa 1 de Obras gerais): sem rota nova; o `App` guarda a tela e o ambiente atual (`useAmbiente`: último usado, primeiro acesso na Contorno). No ambiente Obras gerais a tela inicial é `ObrasGeraisInicio` (cards das obras, "+" só para Administrador) e a tela `pessoas-gerais` é "Pessoas e acessos" (só Administrador). Cadastro com ambiente (migration `20261110100000`, 10/11/2026): o signup manda `raw_user_meta_data.ambiente` ('contorno' | 'geral'); sem convite, `handle_new_user` cria a pessoa pendente com `acesso_contorno = (ambiente <> 'geral')` (sem a informação, Contorno). `aprovar_pessoa` e `recusar_pessoa` só valem para `acesso_contorno` (aprovar fora da fila dá 22023). Administrador: `listar_cadastros_gerais_pendentes()` (id, nome, e-mail, criado_em de quem está pendente, fora da Contorno e sem papel geral) e `definir_fila_cadastro(id, contorno)` (troca a fila de um pendente; 22023 se não estiver pendente). Dar acesso reusa `salvar_acesso_geral` pelo e-mail. Teste: `supabase/tests/cadastro_ambiente.test.sql`.
Etapa 2: a obra geral por dentro é aberta por `ObrasGeraisInicio` (sem rota nova; a obra aberta fica lembrada). Core em `packages/core/src/obraGeral.ts` (`diaCurto`, `prazoAtividadeGeral`, `statusAtividadeGeral`, `trilhaObraGeral`, `resumoObraGeral`, `atalhosDataPrevista`, `podePlanejarObraGeral`). Telas em `apps/web/src/features/obras-gerais/`: `ObraGeralDetalhe` (trilha, fases, troca de obra, rodapé de avanço), `FichaAtividadeGeral` (conclusão, avanço, subitens, data, responsável, prestador, excluir), `NovaAtividadeGeralSheet` (nome, data, responsável, subitens), `EditarSubitemSheet`, `EscolherResponsavel`, `NovaFaseSheet`, `TrocarObraSheet`, `PessoasDaObra` e `AdicionarMembroSheet`. A obra vem inteira por `useObraGeral` (chave `['obra', id]`); as ações usam as RPCs de planejamento e de campo, e o planejamento só aparece para quem `podePlanejarObraGeral`.
Etapa 3: menu, Hoje, Ações da equipe e avisos. Core em `obraGeral.ts`: `agendaObraGeral` (atividades de topo abertas e com prazo viram `ItemDia` `concluir`, chave `geral:{id}`; atrasadas por prazo e nome, depois as de hoje), `detalheItemGeral` (`"{quem} · devia terminar {dia}"` / `"{quem} · previsto concluir hoje"`, `quem` = Você, nome ou Sem responsável), `acoesDaObraGeral` (uma `Acao` `origem: 'atividade'` por atividade de topo com prazo), `eficienciaObraGeral` (concluída conta contra o prazo original: o `data_prevista_original` dela; sem ele, o maior `data_prevista_original ?? data_prevista` entre os subitens; sem subitem com data, a `data_prevista` dela) e `textoEficiencia` (`"{pct}% no prazo"`, `null` sem base), `textoAcoesBloco`. O prazo é `prazoAtividadeGeral`; `AtividadeGeral` ganhou `data_prevista_original`. Web em `apps/web/src/features/obras-gerais/`: `resumoObrasGerais.ts` e `useResumoObrasGerais` (chave `['obras-gerais','resumo']`, uma consulta por tabela), `ObrasGeraisCasca` (cabeçalho, aba e menu), `NavGeral` (Hoje · Obra, ou Hoje · Obras para o Administrador; badge de atrasados e de hoje), `HojeGeral`, `BlocoAcoesGeral` e `AcoesObraGeral` (chips por pessoa, seções de `secoesAcoes`, `CardAcao`), `abaObraGeral.ts` (aba da sessão e obra da aba). `ObraGeralDetalhe` aceita `abrirAtividadeId` e mostra erro com "Tentar de novo". Aviso por push: `/?ir=geral-hoje` leva ao Hoje de Obras gerais (o `App` guarda o destino e espera o perfil carregar).
Avisos das obras gerais (migration `20261106200000_obras_gerais_avisos.sql`, teste `supabase/tests/obras_gerais_avisos.test.sql`): `aviso_disparo.tipo` ganha `acoes_geral` e `equipe_geral` (o índice diário parcial `(tipo, dia, user_id) where tipo <> 'atribuicao'` vale para os dois). O gatilho `obra_atividade_avisa_geral` (função `contro_avisa_atividade_geral`) envia na hora, como `atribuicao`, "Nova atividade para você: {nome} · até {dd/mm}" e "Nova data: {nome} · {antiga} → {nova}" (só obra geral, atividade de topo aberta, destinatário participante ou Administrador ativo, nunca a quem fez a mudança). "Nova data" vai ao responsável da atividade de topo quando o prazo efetivo dela (`contro_prazo_atividade_geral`, regra do último subitem) muda por um replanejamento (data antiga não nula → nova, sem ser Desfazer: o contador de replanejamentos não diminui) na própria atividade ou num subitem dela; o texto leva o nome da atividade e o prazo efetivo antigo → novo. Prazo efetivo igual (ex.: data da atividade editada enquanto os subitens mandam) não avisa. `desfazer_responsavel_atividade(p_atividade_id, p_responsavel_id)` (mesmas checagens de `definir_responsavel_atividade`; evento `responsavel` com `depois` `{responsavel_id, desfeito: true}`) liga `contro.desfazer` na transação durante o update, e o gatilho não manda "Nova atividade" (o Desfazer do "Trocar" da ficha usa essa RPC). `contro_obra_participante_sai` avisa Coordenadores da obra e Administradores quando alguém sai e deixa atividades sem responsável. `gerar_avisos_gerais(p_agora)` (security definer, só o cron), a cada 5 min pelo job `avisos-gerais`: seg a sex, com `config_avisos.acoes_ativo` e na janela de 3 h após `acoes_hora`, manda `acoes_geral` a cada responsável (título "CONTRO · Obras gerais") e `equipe_geral` a cada Coordenador e Administrador (título "CONTRO · Obras gerais · equipe", obras somadas, `contro_texto_equipe`). Não altera `gerar_avisos` nem o cron `avisos-gerar` da Contorno.
Etapa 4: ciclo semanal por obra. Core em `obraGeralSemana.ts`: `semanaDaReuniaoGeral` (pauta por datas), `montarBoletimGeral` (mesmo `BoletimDados` da Contorno), `providenciarAteGeral` e `situacaoProvidenciaGeral` (espelho do gatilho do banco), `entraNaCobrancaGeral`. Em `obraGeral.ts`, as ações completas: `acoesCompletasObraGeral` (atividades de topo pela `acoesDaObraGeral`, que agora deixa de fora a atividade aberta com tarefa vinculada aberta; tarefas; pendências com `prazoPendencia` e os prazos da obra; providências pendentes com `providenciar_ate`, de atividade aberta e sem tarefa vinculada aberta, com o responsável e a `atividadeId` da atividade de topo; responsável com pessoa usa o nome de `nomes`), `vinculosComTarefaAberta` e `agendaObraGeral({…, acoes})` (com as ações completas, tarefa, pendência e providência viram `ItemDia` `acao` com chave `{origem}:{id}`, atraso = prazo antes de hoje; `detalheItemGeral` da ação: `"{quem} · venceu {dia}"` / `"{quem} · até hoje"`). É a mesma conta de `gerar_avisos_gerais`. Web: `carregarResumoObrasGerais` lê também tarefas e pendências abertas, providências pendentes e `config_avisos_obra` de todas as obras gerais numa rodada (obra sem linha usa uma leitura de `config_avisos_da_obra`) e guarda `atividades`, `providencias`, `prazosPendencia` e `nomes` por obra; `acoesDaTelaGeral` refaz a conta com as tarefas e pendências do cache de cada obra (`['tarefas', id]`, `['pendencias', id]`, otimistas e offline) e devolve cada ação com o original. `AcoesObraGeral`: tarefa com check (concluir/reabrir, Desfazer), toque abre `AvancoSheet` (a própria tarefa ou quem não planeja; "Mudar" o prazo só para quem planeja) ou `TarefaSheet` (quem planeja, `nomeLivre={false}`, pessoas da obra); tarefa vinculada a atividade abre a ficha para concluir; pendência abre o Check list com destaque (`ObraGeralDetalhe.abrirPendenciaId` → `PendenciasAba.focoId`); atividade e providência abrem a ficha da atividade de topo. `HojeGeral` mostra "Ação" e abre as ações da obra. O boletim (`boletimDaObraGeral`) põe no "quem faz o quê" as mesmas ações, com atividade e providência só quando têm responsável. Reunião (`reuniao/`), Reunião e avisos da obra (`ConfigAvisosObraScreen`), boletim (`boletim/`), Check list (`PendenciasAba` com a obra geral) e providências na ficha e na nova atividade; deep links `/?ir=geral-reuniao&obra=<id>` e `/?ir=geral-boletim&obra=<id>`.

### 10.2 Componentes-chave
`FaseTrilha`, `AtividadeItem`, `FichaAtividade` (bottom sheet, com subitens e "Ajustar início"), `AutocompleteNome` (sugestões de pessoa e prestador), `LembreteItem`, `PendenciaDeck` (swipe com limiar de 100 px, rotação dx/22 e botões equivalentes), `ListaPendencias`, `AdiarSheet`, `CameraGhost` (overlay do antes com 40% de opacidade), `Gantt`, `Inauguracao`, `BoletimView`, `ReuniaoObraCard`, `TarefaItem`, `TarefaSheet`, `Toast` com ação "Desfazer" (5 s).

### 10.3 Tokens CONTRO
```css
--contro-turquoise:#54B4B0; --contro-black:#181818; --contro-white:#FFFFFF;
--contro-text:#181818; --contro-muted:#696969; --contro-bg:#F6F6F6; --contro-surface:#FFFFFF;
--contro-border:rgb(24 24 24 / 10%); --contro-selected:rgb(84 180 176 / 22%);
--contro-late:#C62828;            /* exceção: só atraso */
--contro-attention:#B45309;       /* exceção: só "vence hoje" */
--contro-late-bg:#FBEAEA;         /* fundo do card atrasado */
--contro-separator:#4A4A4A;       /* faixa lateral das obras na ata */
--radius-field:12px; --radius-card:16px; --radius-modal:20px;
font-family:'Nunito Sans',sans-serif;
```
**Exceção aprovada (04/11/2026):** âmbar `#B45309` só para **vence hoje** (ação com prazo no dia); fundo do card atrasado `#FBEAEA`. Não use âmbar para nada mais.

Alvos de toque ≥ 44 px. Nunca branco sobre turquesa em texto pequeno; usar preto.

## 11. Rotinas agendadas

| Quando | O quê |
|---|---|
| Diário 00:10 | Devolve à fila as pendências com `adiada_ate ≤ hoje` (registra evento) |
| Segunda 06:30 | `gerar_boletim(obra, 'segunda')` para cada obra ativa; notificação push ao engenheiro: "Boletim pronto para enviar" |
| A cada 5 min | `gerar_avisos()`: lembretes da reunião e avisos do dia de `config_avisos` (fuso de São Paulo), um `aviso_disparo` por pessoa/tipo/dia, dentro de 3 h após o horário; a Edge Function `enviar-avisos` manda o push (runbook em `supabase/functions/enviar-avisos/README.md`). Tipos (`aviso_disparo.tipo`): `reuniao_manha`, `reuniao_antes`, `acoes`, `acoes_equipe`, `providencias`, `atribuicao` |
| Sexta 17:00 | `gerar_boletim(obra, 'sexta')` (fechamento) |

A reunião também deixa de ser fixa (28/10/2026): `config_avisos` (linha única, membro lê, gestor edita) guarda `reuniao_dia` (1–5) e `reuniao_hora`; a pauta é a da **reunião que vem**, `reuniaoQueVem(hoje, dia)` (core): a desta semana até o fim do dia da reunião, depois a da semana seguinte (30/10/2026); nasce com esse horário. A tela da reunião tem "Anterior · data" para ver a ata da semana passada (só lê: não cria reunião). O cron fixo "Segunda 15:30" saiu: a pauta abre sob demanda pela tela.

**Ações do dia (migration `20261104100000_acoes_do_dia.sql`, 04/11/2026):** `config_avisos` ganha `acoes_ativo`, `acoes_hora` (07:30) e `pend_alta_du`/`pend_media_du`/`pend_baixa_du` (2/4/6, 1–30); saem `resumo_*` e `tarefas_*` ("Bom dia" e "Tarefas que vencem hoje"). Helpers SQL `contro_add_du`, `contro_prazo_pendencia` (espelham o core), `contro_nome_curto`, `contro_totais_acoes` e `contro_texto_equipe`. `gerar_avisos` manda `acoes` a cada pessoa com login (título "CONTRO · Ações de hoje"; "N atrasadas e M vencem hoje. Toque para ver a lista."; url `/?ir=minhas`) e `acoes_equipe` ao gestor (título "CONTRO · Equipe hoje"; "N atrasadas e M vencem hoje · Nome C a+h, … e mais K."; ≤ 120 caracteres; url `/?ir=tarefas`); com 0 ações não há push. Teste pgTAP: `supabase/tests/acoes_avisos.test.sql`. Nota local: a CLI do Supabase v3 rejeita o `config.toml`; use `npx supabase@2.122.1`. Regra de prazo e textos: `core/acoes.ts` (§3.6).
**Providências como ações (migration `20261104200000_providencia_prazo.sql`, 04/11/2026):** `obra_providencia.providenciar_ate date` é **derivada** (calculada pelo core no app; nula até o app gravar; sem backfill). RPC `atualizar_prazos_providencias(p_obra_id, p_prazos jsonb [{id, ate}])` (exige membro da instalação, `contro_e_membro()`; grava só o que mudou), chamada em segundo plano por `listarObras`. **Defasagem:** o valor pode ficar velho até alguém abrir o app (mudança de cronograma, p.ex.). `gerar_avisos`: a CTE `acoes` ganha `union all` das providências pendentes sem tarefa vinculada aberta e com `providenciar_ate` não nulo (prazo = `providenciar_ate`, chave `'sem'`; obra ativa, atividade não concluída nem excluída), que somam ao total do gestor (grupo "Sem responsável", nunca ocupa vaga de nome). pgTAP: `providencia_prazo.test.sql`. Nada mais muda em `obra_providencia` (sem valor e fornecedor).

**Ação de início (migration `20261228100000_tarefa_acao_inicio.sql`, 28/12/2026):** `tarefa.vinculo_inicio boolean not null default false`. O gatilho `reuniao_resposta_acao_inicio` (função `contro_marcar_acao_inicio`) marca a tarefa quando ela responde às seções `passada_comecar` ou `semana_comecar` e está vinculada à atividade do item; as já criadas foram marcadas pela mesma regra. Na baixa, a tela usa `tarefaConcluiAtividade` e `textoTarefaConcluida` (`core/tarefas.ts`): com a marca, chama só `concluir_tarefa`, que não mexe na atividade. Concluir a atividade continua fechando todas as tarefas vinculadas.

**Chamar atenção (migration `20261208200000_chamar_atencao.sql`, 08/12/2026):** tabela `chamado_atencao` (`tipo` `chamado` | `atrasos`, `para_id`, `de_id`, `obra_id`, `atividade_id`, `mensagem` ≤ 280, `itens jsonb` [{obra_id, obra, atividade_id, nome, prazo}], `dia`, `visto_em`; único `(para_id, dia)` para `atrasos`). RLS: lê quem recebeu, quem chamou e o Gestor/Coordenador que vê a obra (`contro_e_gestor_contorno()`); escrita só por RPC. `chamar_atencao(p_para uuid[], p_mensagem, p_atividade_id, p_obra_id, p_client_op_id) → {enviados, pulados}` (só `contro_e_gestor_contorno`; sem a própria pessoa; pula quem a mesma pessoa chamou há < 30 min; assunto livre exige recado) grava o chamado e um `aviso_disparo` tipo `atribuicao` (push imediato pelo gatilho existente; o índice diário não vale para esse tipo), url `/?ir=atencao`. `marcar_atencao_vista(p_ids)`. `gerar_atencao_atrasos(p_agora)` (pg_cron `atencao-atrasos`, a cada 5 min; dia útil, a partir de `config_avisos.acoes_hora`, desligado por `acoes_ativo`): atividades de topo abertas de obra ativa da Contorno com `fim_previsto_calc` entre o dia útil anterior e ontem; destinatário = responsável da tarefa aberta vinculada, senão os Gestores; um `chamado_atencao` e um `aviso_disparo` tipo novo `atrasos` por pessoa por dia. Core `atencao.ts`: `atrasosPorObra`, `chamadosManuais`, `resumoAlerta`, `textoAtraso`, `idsDoGrupo`, `rotuloDestino`, `textoEnvioChamado`, `ATALHOS_RECADO`, `MAX_RECADO`, `MINUTOS_ENTRE_CHAMADOS`. Web `features/atencao`: `AlertaAtencao` (montado no App da Contorno; `navigator.vibrate`; animação `treme`, desligada com `prefers-reduced-motion`), `ChamarAtencaoSheet`, `BotaoChamarAtencao` (ficha). pgTAP `chamar_atencao.test.sql`.

**Última atualização do avanço (migration `20261208100000_ultimo_avanco_obra.sql`, 08/12/2026):** RPC `contro_ultimo_avanco(p_ambiente text) returns table (obra_id, em)` (security invoker: vale a RLS de cada tabela), por obra ativa: só atividades de topo fora das fases preliminares; o maior entre `obra_atividade_evento.em` com tipo `avanco`/`concluida`/`reaberta`/`medicao`/`medicao_editada`/`medicao_excluida`/`medicao_restaurada`/`quantitativo` e `obra_atividade.concluida_em`. `listarObras` chama na mesma ida (`ObraResumo.ultimoAvancoEm`; erro = campo `undefined`, o card esconde a linha). Core `ultimoAvanco.ts`: `formatarDataTraco` ("08-dez-2026"), `ultimoAvanco(em, inicioObra, hoje, pct)` → `{ dia, diasParado, alerta }`, `DIAS_ALERTA_SEM_AVANCO = 7` (dias corridos). pgTAP `ultimo_avanco.test.sql`.

**Atividades como ações (migration `20261104500000_atividade_prazo.sql`, 04/11/2026):** `obra_atividade.fim_previsto_calc date` é **derivada** (calculada pelo core no app; nula até o app gravar; sem backfill). RPC `atualizar_prazos_atividades(p_obra_id, p_prazos jsonb [{id, ate}])` (exige `contro_e_membro()`; grava só o que mudou), chamada em segundo plano por `listarObras`. Mesma defasagem das providências. `gerar_avisos`: a CTE `acoes` ganha ramo das atividades de topo não concluídas (pré-obra incluído desde `20261104700000_pre_obra_como_acao.sql`), em obra ativa, com `fim_previsto_calc` não nulo e sem tarefa vinculada aberta (chave `'sem'`, grupo "Sem responsável"). pgTAP: `atividade_prazo.test.sql`. Migration `20261104600000_concluir_atividade_fecha_tarefa.sql`: `concluir_atividade` fecha as tarefas abertas com `vinculo_tipo = 'atividade'` da atividade e grava `tarefa_evento ('concluida')` de cada uma; `concluir_tarefa` ignora tarefa já feita (a câmera da tarefa conclui a atividade e depois a tarefa, sem evento duplicado); pgTAP `concluir_atividade_fecha_tarefa.test.sql`.

Os horários do boletim **deixam de ser fixos**: o gestor configura dia e hora (global, vale para todas as obras) em `config_boletim` — edição principal + edição de fechamento opcional. Os valores acima viram apenas o **padrão** da linha única. O cron da geração lê `config_boletim` e dispara no horário configurado (fatia 2); o aviso é por push (fatia 3).

## 12. Testes obrigatórios

- `core`:
  - forward pass e backward pass com os 28 itens do modelo (total de 54 dias úteis na versão do protótipo);
  - subitens em sequência e em paralelo (Demolições: alvenaria 2 · forro 2 em paralelo · piso 3 em sequência = 5 du);
  - `inicio_manual` empurrando a atividade e as sucessoras, e valendo antes do fim da predecessora (data livre, folga nunca negativa);
  - mudar o início da obra (`mudarInicioObra`): datas manuais e inauguração planejada deslocadas, fim de semana vira segunda;
  - liberação com providências;
  - atrasos;
  - % e ritmo (casos Eldorado 47% / 53% / −3, Pampulha e Betim do protótipo);
  - semana e atribuições;
  - texto do boletim (snapshot).
- RLS: cada perfil tenta ler e escrever fora do seu escopo.
- E2E:
  - criar obra → concluir atividade com foto → fase concluída;
  - adiar e trazer pendência;
  - resolver e vistoriar (bloqueio da mesma pessoa);
  - concluir e reabrir tarefa vinculada (o lembrete volta);
  - replanejar tarefa (contador e prazo original);
  - gerar boletim e ata em PDF.
- Offline: concluir atividade sem rede → reconectar → servidor consistente.

## 13. Dados iniciais (seed)

Três modelos de obra: **Modelo 1 · CDC completo · reforma pesada** (as 28 atividades do Anexo A, precedidas do pré-obra — fase 1 "Orçamento" e fase 2 "Mapa de coleta" — incluído em 26/10/2026 por `contro_garantir_pre_obra`), **Modelo 2 · CDC sem vestiários** (sem as atividades 10, 13, 18 e 19; quem dependia delas herda as predecessoras) e **Modelo 3 · Retrofit leve** (sem 4, 9, 10, 11, 13, 18 e 19; demolição vira "Retiradas pontuais", 2 du). Referência: `prototipo/ModeloCel.dc.html`. Obras de demonstração Eldorado, Pampulha e Betim **apenas em ambiente de homologação**.

### Anexo A — Modelo 1 · CDC completo (seed)

| # | Fase | Atividade | Dur. (du) | Predecessoras | Providências padrão (tipo · descrição · antecedência) |
|---|---|---|---|---|---|
| 1 | 1 Mobilização | Mobilização e tapumes | 2 | — | Locação · Tapumes e container de obra · 3 |
| 2 | 1 | Demolições e retiradas | 5 (calc.) | 1 | Locação · Caçambas de entulho · 2; Contratação · Equipe de demolição · 5 |
| 2.1 | 1 | ↳ Demolição de alvenaria | 2 | início da atividade | — |
| 2.2 | 1 | ↳ Demolição de forro | 2 | em paralelo | — |
| 2.3 | 1 | ↳ Demolição de piso | 3 | em sequência | — |
| 3 | 1 | Limpeza e bota-fora | 2 | 2 | — |
| 4 | 2 Infraestrutura | Alvenarias e novos fechamentos | 6 | 3 | Contratação · Pedreiro (alvenaria) · 5; Compra · Blocos e argamassa · 5 |
| 5 | 2 | Infra de elétrica | 8 | 3 | Contratação · Eletricista · 7; Compra · Cabos, eletrodutos e quadros · 7 |
| 6 | 2 | Infra de ar-condicionado | 6 | 3 | Contratação · Instaladora de ar-condicionado · 10; Compra · Tubulação frigorígena e drenos · 7 |
| 7 | 2 | Água fria e esgoto | 6 | 3 | Contratação · Encanador · 5; Compra · Tubos e conexões · 5 |
| 8 | 2 | Infra de dados, CFTV e som | 4 | 5 | — |
| 9 | 2 | Infra de incêndio | 5 | 3 | Contratação · Empresa de incêndio (sprinkler) · 10 |
| 10 | 3 Fechamentos | Impermeabilização dos vestiários | 3 | 7 | — |
| 11 | 3 | Contrapiso e regularização | 4 | 7, 10 | — |
| 12 | 3 | Forro de gesso | 8 | 5, 6, 8, 9 | Contratação · Empreiteiro de forro · 7; Compra · Placas de gesso, perfis e tirantes · 7 |
| 13 | 3 | Revestimento cerâmico vestiários | 6 | 11 | Contratação · Azulejista · 5; Compra · Porcelanato e argamassa · 10 |
| 14 | 3 | Fechamento em drywall | 4 | 4, 5 | Compra · Placas de drywall · 7 |
| 15 | 4 Acabamentos | Emassamento | 6 | 12, 14 | Contratação · Pintor (massa e pintura) · 7; Compra · Massa corrida e lixas · 3 |
| 16 | 4 | Pintura | 6 | 15 | Compra · Tintas · 5 |
| 17 | 4 | Piso emborrachado e vinílico | 5 | 11, 16 | Contratação · Instalador de piso · 7; Compra · Piso emborrachado e vinílico · 15 |
| 18 | 4 | Louças e metais | 3 | 13 | — |
| 19 | 4 | Bancadas e divisórias | 3 | 13 | — |
| 20 | 4 | Esquadrias, vidros e espelhos | 4 | 16 | — |
| 21 | 5 Instalações finais | Luminárias e acabamento elétrico | 4 | 16 | Compra · Luminárias · 15 |
| 22 | 5 | Evaporadoras e start-up do ar | 3 | 12, 16 | Compra · Evaporadoras · 15 |
| 23 | 5 | Comunicação visual e fachada | 4 | 16 | Contratação · Comunicação visual · 15 |
| 24 | 5 | Catraca, CFTV e som | 3 | 21 | — |
| 25 | 6 Entrega | Equipamentos de academia | 3 | 17 | Locação · Caminhão munck · 5 |
| 26 | 6 | Limpeza fina | 2 | 18–25 | — |
| 27 | 6 | Vistoria e punch list | 2 | 26 | — |
| 28 | 6 | Entrega à operação | 1 | 27 | — |

Prazos médios são **provisórios** (questão Q6 do PRD): substituir pelo histórico real antes do piloto.

---

## Anexo B — Melhoria futura E1: Maquete 3D (NÃO implementar na v1)

Fica registrado para o estudo de viabilidade (PRD §11). Nada desta seção entra em migrations, rotas ou telas da v1.

### B.1 Proposta técnica (`apps/web/maquete`)
- **Render:** Three.js (WebGL) no cliente, com sombras suaves, câmera orbital própria (arrastar, pinça, roda) e raycast para tocar nas peças. Texturas procedurais (vinílico, borracha, pista, porcelanato, concreto, chapa canelada, parede verde) para não depender de imagens pesadas. Meta: 60 fps em celular médio, ≤ 2 MB por maquete.
- **Coordenadas da planta:** x à direita, z da rua para o fundo, y para cima, em metros; a cena espelha x para a mão correta do WebGL.
- **Dados:**
```
maquete_base(id, nome, origem_pdf_path, pranchas int, criada_por, status: 'rascunho'|'conferida')
maquete_peca(id, base_id, chave_atividade text,                  -- liga à atividade do modelo pelo nome canônico
             modo: 'construir'|'remover'|'temporaria'|'entre', etapas jsonb,   -- [{atividade, material}], ex.: alvenaria→massa→pintura
             fim_atividade text null, nivel: 'terreo'|'alto', geometria jsonb, quantidade text null)
obra.maquete_base_id → maquete_base
```
- **Estado de uma peça** (função pura no core): `construir` → material da última etapa concluída, senão "prevista"; `remover` → some quando a atividade conclui; `temporaria` → aparece na atividade e some no `fim_atividade` (tapume até a limpeza fina); `entre` → visível entre duas atividades (entulho).
- **Animação:** peça nova cresce de baixo (easeOutBack, 750 ms, escalonada); troca de etapa faz pulso curto; remoção encolhe. Concluir a atividade foca a câmera na peça. Entrega liga o modo noite.
- **Importação do PDF (assistida, não mágica):** 1) extrair texto e vetores das pranchas (pdf.js/PyMuPDF) e identificar pranchas pelo carimbo; 2) ler legendas e quadros (ex.: "PISO VINÍLICO 3MM 803,80 m²", "PISO BORRACHA 100×100 308,00 m²", "PORCELANATO 60×60 CEMENTO GRIGIO 55,44 m²"); 3) detectar contorno, paredes, pilares e ambientes da planta de layout (polígonos e textos de ambiente) com ajuda de IA de visão; 4) montar a proposta de peças com escala e cotas; 5) **o gestor confere e ajusta** num editor simples antes de `status = conferida`. Sem conferência, a obra usa a maquete padrão CDC. Preferir DWG/IFC quando houver.

### B.2 Onde há custo
- **Render no celular:** sem custo de servidor (Three.js, texturas procedurais). Custo é de desenvolvimento e de desempenho.
- **Importação com IA:** custo por chamada de visão em cada prancha (pranchas A0 precisam ser fatiadas para leitura legível), mais extração de texto (sem custo de IA). Medir no estudo: pranchas por unidade, chamadas por prancha, custo por unidade e taxa de acerto antes da conferência.
- **Sem IA:** maquete padrão por modelo de obra, montada uma vez; custo recorrente zero.

**Check list e Avaliação (10/11/2026, migration `20261110200000_checklist_prestador_prazo.sql`):** `pendencia` ganha `responsavel_nome` (nome digitado, só sem `responsavel_id`; vira `sugestao` 'pessoa' do ambiente) e `prazo date` (data limite). `atribuir_pendencia(p_id, p_responsavel_id, p_client_op_id, p_responsavel_nome)`; `definir_prazo_pendencia(p_id, p_prazo)` (evento `prazo_alterado`; qualquer pessoa que vê a obra, desde 28/11/2026); `apontar_pendencia` ganha `p_prazo` e continua exigindo a foto; `anexar_foto_antes_pendencia(p_id, p_foto_antes_id)` só onde ainda não há foto do antes (evento `foto_antes`); `avaliacao_nao_conforme` cria a pendência com ou sem foto (`contro_criar_pendencia`, interna). `gerar_avisos` e `gerar_avisos_gerais` usam `coalesce(pe.prazo, prazo da criticidade)`. Web: fila offline com `definir_prazo_pendencia` e `anexar_foto_antes_pendencia`; `PendenciaObra.prazo`, `temFotoAntes`; `DataLimiteTag` (estado pelo `estadoAcao` do core); PDF filtra por `chaveResponsavel` (id ou `nome:<nome>`). Fotos do lote: Dexie v3 `loteFotos` (`[obraId+dono]`), `loteGuardado.ts`; `lib/seguraAtualizacao.ts` (`segurarAtualizacao`, usada pela `Camera` e pela folha de apontar) adia a checagem de versão do service worker.
