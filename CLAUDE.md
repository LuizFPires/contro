# CLAUDE.md — CONTRO · obras da contorno

Guia para o Claude Code trabalhar neste repositório. Leia este arquivo inteiro antes de qualquer tarefa.

## O que é
O CONTRO é um app (PWA, mobile first) para planejar e acompanhar as obras de reforma das unidades Contorno do Corpo.

Cada obra nasce de um **modelo de obra** escolhido entre os modelos salvos (ex.: Modelo 1 · CDC completo, com 28 atividades em 6 fases de obra, precedidas do pré-obra: Orçamento e Mapa de coleta, prazos médios em dias úteis, dependências e lembretes de providência) e é conduzida como um jogo de fases:
- concluir atividade **com ou sem foto** (sem foto, dá para anexar depois);
- resolver pendência com **antes e depois**;
- lembretes de contratação, locação e compra;
- boletim semanal pelo WhatsApp e em PDF;
- reunião semanal (dia e horário definidos pelo gestor; padrão segunda 16h) com ata e tarefas por responsável, e avisos por push.

O app tem ainda o ambiente **Obras gerais** (obras que não são das unidades Contorno do Corpo, com acesso por obra), entregue nas 5 etapas: ambientes e acesso, a obra por dentro, Hoje e avisos, reunião e boletim por obra, e Score, Log e sugestões por ambiente (ver PLAN.md).

Obra da Contorno pode ser marcada como **Obra concluída** (Gestor e Coordenador, pelo "⋮"): sai das listas, da reunião, dos avisos e do boletim e fica em "Obras concluídas", no menu do perfil (ver PRD §5.3).

Nas obras da Contorno há ainda a **Pré-avaliação da entrega** (aba Avaliação): prova interna em revisões sucessivas, com nota que começa em 0%; "Não" exige foto do antes e vira pendência do Check list (ver PRD §5.7-A).

A **maquete 3D da obra** é uma melhoria futura (E1) em avaliação: **não implemente** nada dela sem pedido explícito do usuário.

## Documentos (fonte da verdade)
- `PRD.md`: o quê e por quê (comportamento, regras de negócio, fora de escopo).
- `SPEC.md`: como (stack, modelo de dados, algoritmos, máquinas de estado, permissões, PDFs, offline).
- `PLAN.md`: ordem de execução por **milestones**, com checklists e critérios de aceite.
- `prototipo/`: o protótipo navegável aprovado, a referência visual e de fluxo: `Main` (app de campo), `ModeloCel` (modelos de obra no celular, gestor), `Modelo` (visão desktop complementar) e `Maquete` (só referência da melhoria E1).

Antes de implementar: localize o milestone atual no PLAN.md, leia as seções correspondentes do PRD e do SPEC e só então codifique. Ao terminar um item, marque o checkbox no PLAN.md e registre desvios na seção "Decisões" do próprio PLAN.

## Stack
React 18 + TypeScript + Vite (PWA) · TanStack Query · Dexie (offline) · Supabase (Postgres, Auth, Storage, RLS, Edge Functions, pg_cron) · pdf-service Node + Playwright · Vitest + Playwright E2E.

## Estrutura do repositório
```
/apps/web            PWA (rotas, telas, componentes)
/apps/pdf-service    HTML → PDF (boletim, ata)
/packages/core       REGRAS DE DOMÍNIO puras e testadas (cronograma, liberação, %, semana, atribuições, textos)
/packages/ui         tokens CONTRO e componentes base
/supabase            migrations, policies (RLS), seed, functions
/docs                PRD.md, SPEC.md, PLAN.md, protótipo
```

## Comandos
```
pnpm i
pnpm dev              # web em http://localhost:5173
pnpm test             # vitest (core + web)
pnpm test:e2e         # playwright
pnpm db:reset         # supabase db reset + seed (Modelos 1, 2 e 3)
pnpm pdf:dev          # pdf-service local
pnpm lint && pnpm typecheck
```

## Regras que não podem ser quebradas
1. **Regra de domínio só em `packages/core`.** Telas e pdf-service importam do core e nunca recalculam por conta própria. Toda função do core tem teste.
2. **Cronograma em dias úteis de segunda a sexta, sem feriados.** Não crie cadastro de feriados (decisão do produto); o usuário ajusta datas manualmente com `inicio_manual`, que é **data livre** (vale mesmo antes do fim das predecessoras, 28/11/2026), e pode mudar o início da obra inteira pelo "⋮". Nunca use dias corridos.
3. **Não existe atividade bloqueada** (decisão do usuário em 26/10/2026): qualquer atividade aberta pode ser concluída a qualquer momento, mesmo com predecessora aberta ou lembrete pendente. Dependências servem só para o cronograma; lembretes só avisam. Conclui **com ou sem foto**: sem foto, fica "Concluída · sem foto" e a foto pode ser anexada depois. Atividade aberta tem **avanço parcial** (25/50/75%, anel na trilha e cards na ficha), que conta no % da obra; 100% é concluir. Atividade com **quantitativo** (16/11/2026) tem o avanço **medido** (medições do dia ou do período, em `core/medicao.ts`) no lugar dos passos; tudo pela ficha da atividade, e as telas abertas dela (Meta, Medições, Produtividade, Comparar) mostram só aquela atividade. Atividade com subitens tem prazo derivado dos subitens (sequência ou paralelo); concluí-la marca os subitens abertos junto. Subitem tem um nível só.
4. **Lembretes de contratação, locação e compra não têm valor nem fornecedor.** Só tipo, descrição, antecedência, duração (quantos dias leva para providenciar), data na obra e status (pendente/feito). Não adicione esses campos (decisão do produto: isso é de outro sistema).
5. **Pendência fecha com a foto de depois.** Tirou a foto do depois, está resolvida; não há vistoria nem aprovação de outra pessoa (decisão do usuário em 28/10/2026). O Check list tem só Pendências (fotos ou lista por criticidade) e Resolvidos; sem fila e sem adiar.
6. **Obra é cópia do modelo escolhido.** Editar a obra nunca altera o modelo, e editar um modelo nunca altera obras já criadas. Não há versões nem "publicar": há vários modelos salvos (nome + subtítulo).
7. **Nada se apaga de fato:** exclusão lógica e tabela de eventos para atividades, pendências e tarefas.
8. **Replanejar tarefa é rastreado:** mudar o prazo de tarefa aberta preserva `prazo_original` e incrementa `replanejamentos`.
9. **Toda ação de campo é otimista e funciona offline.** Fila com `client_op_id` idempotente. Nenhum toque espera o servidor para dar feedback (meta: < 100 ms).
10. **Ações destrutivas ou fáceis de tocar sem querer têm "Desfazer"** (toast de 5 s): concluir tarefa, adiar pendência, excluir, salvar edição.
11. **Perfis.** Na Contorno: Gestor (tudo), **Coordenador** (tudo, inclusive criar obras e editar modelos, mas só desliga quem é da Equipe; perfil `gestor` com `coordenador_contorno`, desde 06/11/2026) e Equipe de obra (tudo menos editar modelos); esconda a edição de modelos na UI **e** bloqueie na RLS. Há também o **Administrador** (só Luiz Felipe desde 06/11/2026; Rafael e Rodrigo são Coordenadores em Obras gerais), que vê todas as obras gerais e dá acesso, e, em **Obras gerais**, o **Coordenador** e o **Membro** por obra. O isolamento entre ambientes e entre obras é por RLS (`contro_ve_obra`), nunca só na UI. A tela de aprovação se chama **"Pessoas e acessos"** (antes "Aprovar membros"). Em Obras gerais, planejar (fases, atividades, responsáveis, criar e renomear subitens, pessoas da obra) é do Coordenador e do Administrador, e o Membro faz o campo; **datas e prazos são de qualquer pessoa da obra** (início, término, subitem, prazo da tarefa e data limite da pendência; 28/11/2026). Vale na UI, nas RPCs e na RLS.
12. **Dependências entre quaisquer fases, sem ciclo.** O core calcula por ordenação topológica e rejeita ciclo.
13. **Modelos se editam no celular** por assistente de 5 passos (nome com sugestões, prazo, começa depois de, providências, revisão). Editar abre direto na revisão.

## Design system CONTRO
- Cores: **somente** turquesa `#54B4B0`, preto `#181818` e branco, com opacidades. Fundo do app `#F6F6F6`.
- **Exceção aprovada:** vermelho `#C62828` só para **atraso** (atividade, lembrete, providência vencida e ritmo atrasado). Não use vermelho para nada mais. A faixa separadora de obra na ata é cinza `#4A4A4A`, não vermelha.
- **Exceção aprovada (04/11/2026):** âmbar `#B45309` só para **vence hoje** (ação com prazo no dia); fundo do card atrasado `#FBEAEA`. Não use âmbar para nada mais.
- **Exceção aprovada (08/12/2026, Chamar atenção):** vermelho também no botão **"Chamar atenção"** da ficha da atividade (o "red button" do Gestor e do Coordenador), com texto e ícone de megafone.
- **Exceção aprovada (04/11/2026, Score e Log):** vermelho também na faixa **Atenção** do Score e nas linhas **vencidas** do Log; âmbar também em **replanejada**, **início ajustado** e na faixa **Regular**.
- Tipografia Nunito Sans (títulos 700–800, corpo 400–600, números 800). Mínimo de 12 px.
- Botão primário: fundo turquesa e **texto preto**. Secundário: preto com texto branco. Terciário: contorno.
- Alvos de toque ≥ 44 px. Estados sempre com **texto e ícone**, nunca só cor. Contraste AA.
- Ícones lineares arredondados com traço 1,8–2 px, inline SVG. Sem emoji na UI. **Exceção aprovada (31/10/2026):** os textos de WhatsApp (ata, pauta antecipada, boletim) usam as bolinhas de prazo 🔴 atrasado · 🟡 até 7 dias · 🔵 em dia · 🟢 feito · ⚪ sem resposta e ícones nas seções; o padrão está em `core/whatsapp.ts`. O app e os PDFs continuam sem emoji.
- Marca **"CONTRO"** sempre em maiúsculas.
- Decisões de layout já tomadas pelo usuário:
  - tela inicial sem card de XP e sem linha de contadores;
  - "nova obra" é ícone "+" ao lado de "Minhas obras";
  - cabeçalho da obra sem chips, com o ícone discreto de boletim à direita;
  - tarja preta de **Inauguração** no fim da trilha de fases;
  - botões curtos ("WhatsApp", "Baixar PDF");
  - menu inferior da obra (17/11/2026): Fases · Providências · **Check-in** · Check list · Avaliação; o Cronograma fica no "⋮" do cabeçalho da obra;
  - menu inferior da tela inicial com quatro itens: Hoje · Obras · Score · Log, ícones lineares, ativo com fundo preto e ícone branco; Score e Log são de todos os perfis.

## Cadastros e marca
- Não há cadastro prévio obrigatório de equipe nem de prestadores. Os nomes fictícios ficam só no seed de homologação.
- Todo nome digitado (responsável, prestador, local) vira **sugestão** de autocompletar (`sugestao`), ordenada por uso.
- Símbolo: use o **vetor aprovado que está na pasta do projeto CONTRO**. Não redesenhe o símbolo.

## Linguagem e formatos
- Toda a UI em **pt-BR**.
- Datas no formato "qua 21/10"; data completa "quinta, 03/12/2026".
- Números e valores no padrão brasileiro (1.234,56).
- Vocabulário: obra, unidade, fase, atividade, subitem, **lembrete/providência** (contratação, locação, compra), pendência, resolvido, tarefa, reunião, ata, boletim, inauguração, prestador.
- Papéis na tela (06/11/2026): **Gestor** (nunca "Administrador") e **Equipe** (nunca "Membro"), nos dois ambientes; em Obras gerais o terceiro papel é **Coordenador**. No código e no banco os valores seguem dministrador e membro.

## Performance
- Abrir uma obra deve levar < 1,5 s em 4G. Busque a obra inteira em uma consulta e calcule os derivados no cliente com o core.
- Proibido N+1 em listas. Paginar apenas listas históricas (concluídas).
- Fotos: comprimir no aparelho (lado maior até 1600 px, JPEG ~0,75) e enviar em segundo plano.

## Como trabalhar
- Commits pequenos, um item do PLAN por vez, com mensagem em pt-BR no imperativo ("adiciona fila offline de tarefas").
- Migrations sempre com RLS e teste de política no mesmo PR.
- Mudou uma regra? Atualize PRD e SPEC no mesmo PR e registre em "Decisões" no PLAN.md.
- Dúvida de comportamento: o protótipo em `docs/prototipo/` é a referência. Se ele e o PRD divergirem, vale o PRD; pergunte ao usuário se for ambíguo.
- Não invente dados de obra real. Seeds de demonstração só em homologação.
