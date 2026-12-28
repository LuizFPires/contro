# PRD — CONTRO · obras da contorno

Versão 1.1 · 24/10/2026 · base: protótipo navegável "Obras CDC — protótipo" (app de campo + modelos de obra no celular)

---

## 1. Visão

O **CONTRO** é o app de planejamento rápido e acompanhamento rápido das obras de reforma das unidades **Contorno do Corpo**.

As obras são muito parecidas: mesma sequência, mesmo escopo e os mesmos encadeamentos. Por isso cada nova obra nasce no primeiro dia com o cronograma pronto, puxado de um **modelo de obra** escolhido entre os modelos salvos pelo gestor (ex.: "Modelo 1 · CDC completo", "Modelo 2 · CDC sem vestiários"), com atividades, prazos médios, conexões e lembretes de providência.

A partir daí o app conduz a obra como um **jogo de fases**. A equipe avança de fase conforme conclui atividades (com foto sempre que possível), resolve pendências arrastando cards e se organiza toda semana por um **boletim** e por uma **reunião com ata** gerada pelo próprio app.

Frase-guia: *planejar em um minuto, acompanhar em um olhar, provar com foto.*

## 2. Problema

- O cronograma de cada unidade é refeito à mão, embora as obras se repitam quase idênticas.
- O que precisa estar na obra antes de cada atividade (contratar, alugar, comprar) é lembrado tarde e trava a sequência.
- Pendências de qualidade se perdem em fotos soltas no celular e em conversas de WhatsApp, sem prova de antes e depois.
- A reunião semanal não tem pauta padronizada nem registro de quem ficou de fazer o quê. As providências somem até a semana seguinte.
- O grupo de WhatsApp da obra recebe informação dispersa, sem um resumo da semana.

## 3. Objetivos e métricas de sucesso

| Objetivo | Métrica | Meta no piloto |
|---|---|---|
| Planejar rápido | Tempo para criar uma obra a partir do modelo | < 2 minutos |
| Liberar a sequência sem travas | Atividades que começam atrasadas por falta de providência | redução de 50% em relação à linha de base |
| Prova de execução | Atividades concluídas com foto (a foto é opcional; as sem foto ficam marcadas e podem recebê-la depois) | ≥ 90% |
| Pendências fechadas com evidência | Pendências resolvidas com foto de antes e depois | 100% |
| Reunião produtiva | Providências da semana anterior cumpridas no prazo | ≥ 70% |
| Comunicação semanal | Boletins enviados por obra por semana | 1 por obra (segunda) |
| Adoção | Engenheiros que usam o app ao menos 4 dias por semana | ≥ 80% |

## 4. Usuários e perfis

São **dois perfis de acesso** apenas:

| Perfil | Quem é | O que faz no CONTRO |
|---|---|---|
| **Gestor** | Diretoria e gestão de obras | **Tudo**: vê todas as obras, conduz a reunião e aprova a ata, e é o único que **cria, edita, duplica e exclui modelos de obra** |
| **Equipe de obra** | Engenheiro, mestre/encarregado, compras e demais da obra | O app do dia a dia, **tudo menos editar modelos**: cria obra escolhendo um modelo, conclui atividades (com ou sem foto), aponta e resolve pendências, marca lembretes, dá baixa e replaneja tarefas |

**Obras gerais (05/11/2026):** além da Contorno, o app tem o ambiente **Obras gerais**, para obras que não são das unidades Contorno do Corpo. O **Administrador** (só Luiz Felipe desde 06/11/2026; Rafael e Rodrigo são Coordenadores) vê todas as obras gerais, cria obra e dá acesso; o **Coordenador** e o **Membro** veem só as obras em que participam. Quem tem os dois ambientes troca pelo perfil; o app abre no último usado. A Contorno não muda e não enxerga pessoas nem obras de Obras gerais. "Aprovar membros" passa a se chamar **"Pessoas e acessos"**. O convite por e-mail faz a pessoa entrar direto no cadastro, sem aprovação. **Criar conta pergunta onde a pessoa vai trabalhar** (10/11/2026): "Contorno do Corpo" ou "Obras gerais", sem opção marcada de início. Quem escolhe Contorno cai na aprovação da Contorno, como antes. Quem escolhe Obras gerais **não aparece para a Contorno**: só o Administrador vê, em Pessoas e acessos de Obras gerais, a lista "Aguardando acesso" (o menu mostra "Pessoas e acessos · N aguardando"), com **Dar acesso** (papel e obras, nome e e-mail já preenchidos) ou **É da Contorno** (manda para a aprovação da Contorno, com Desfazer). Na tela, o Administrador aparece como **Gestor** e o Membro como **Equipe** (06/11/2026). Na Contorno há também o **Coordenador** (06/11/2026): faz tudo que o Gestor faz, inclusive criar obras, mas só desliga quem é da Equipe. Em Obras gerais o Coordenador configura também o boletim automático das obras dele. O Gestor (em qualquer obra geral) e o Coordenador (nas dele) editam o nome e a cidade da obra. Quem planeja a obra geral pode **organizar** a sequência das fases e, dentro de cada fase, a das atividades, arrastando; a trilha das Obras gerais não mostra "Entrega da obra" por enquanto.
- **Entregue na etapa 1:** ambientes, papéis, acesso por obra (isolamento), criar obra geral, início com a lista de obras e Pessoas e acessos.
- **Entregue na etapa 2 (06/11/2026), a obra geral por dentro:** trilha de fases e atividades com resumo, troca de obra, ficha da atividade e "Pessoas da obra".
  - **Quem planeja × quem faz o campo.** Planejar (criar fase e atividade, escolher o responsável, criar e renomear subitens, prestador, excluir, pessoas da obra) é do **Coordenador** (nas obras em que participa) e do **Administrador**. O **Membro** faz o campo: concluir com ou sem foto, desfazer, anexar a foto depois, avanço parcial e marcar subitem ou providência. A tela esconde o que o Membro não pode e o banco recusa.
  - **Prazos livres (28/11/2026).** Datas e prazos são de **qualquer pessoa da obra** (Membro, Coordenador e Administrador), sem depender de quem planeja: início e término previstos da atividade, data do subitem, prazo da tarefa (na folha de avanço; quem não planeja muda só o prazo, não o texto nem o responsável) e data limite da pendência. O rastro continua: replanejar conta e pede o motivo, o Desfazer vale para quem mudou, e o término não fica antes do início.
  - **Data prevista.** A atividade da obra geral tem uma data prevista, definida na criação ou depois, com atalhos (hoje, amanhã e os dois dias úteis seguintes). A primeira data apenas define; mudar uma data já definida é **replanejar** (a data original fica guardada e o contador sobe). O Desfazer da mudança de data volta exatamente ao que era (data, original e contador), sem contar replanejamento. A atividade aberta que já tem data não volta a ficar sem data (só pelo Desfazer). Com a data, a atividade aparece como atrasada, vence hoje ou aberta, com as mesmas cores da Contorno.
  - **Início e término previstos (24/11/2026).** A ficha mostra **Início previsto** e **Término previsto** (o término é a data prevista). O início é opcional, de qualquer pessoa da obra (prazos livres, 28/11/2026), e não fica depois do término (nem o término antes do início). Mudar um início já definido também é replanejar (fica no Log como "Início ajustado"); o primeiro início só define. Ambos têm Desfazer.
  - **Motivo da mudança de data (24/11/2026).** Ao replanejar o início ou o término de uma atividade aberta, a folha mostra "De sex 20/11 para qua 25/11" e exige o **motivo** (obrigatório, até 120 caracteres; "Salvar" só libera com ele) antes de salvar; o banco também recusa replanejar sem motivo. O motivo aparece na Vida da atividade e no Log.
  - **Subitens.** Um nível só, cada um com nome e data própria. A atividade com subitens tem o prazo do último subitem; concluí-la marca os subitens abertos. Excluir subitem tem Desfazer.
  - **Responsável.** Uma pessoa da obra ou um Administrador (tarefa aceita também nome livre, desde a etapa 5). Quando a pessoa sai da obra, as atividades dela ficam sem responsável. Quem está em Obras gerais enxerga os Administradores pelo nome para poder escolhê-los.
  - **Pessoas da obra.** O Coordenador adiciona uma pessoa já cadastrada como Membro ou convida por e-mail, e tira pessoas da obra (não a si mesmo). Só o Administrador torna alguém Coordenador. O e-mail dos membros só aparece para o Administrador. A tela abre pelo perfil do Coordenador e pelo ícone de pessoas no cabeçalho da obra, para quem planeja.
  - **Prestador** da atividade de obra geral não usa nem alimenta as sugestões da Contorno.
- **Entregue na etapa 3 (06/11/2026), o dia a dia:**
  - **Menu de baixo.** Hoje · Obra (Coordenador e Membro) e Hoje · Obras (Administrador), com contador de atrasados e de hoje; o app abre no Hoje. Score e Log entram na etapa 5.
  - **Hoje.** Por obra, o que está atrasado ("Maria · devia terminar qua 04/11") e o que é para hoje ("Você · previsto concluir hoje"); tocar abre a ficha da atividade. Atividade sem data prevista não entra.
  - **Ações da equipe.** Na obra geral a ação é a própria atividade aberta (com ou sem responsável); desde a etapa 4 somam-se tarefas, pendências e providências. O bloco no topo da obra mostra "N abertas na obra" (Coordenador e Administrador) ou "N suas abertas" (Membro) e abre a tela com chips por pessoa e as seções Atrasadas, Vencem hoje, Próximos 5 dias e Concluídas.
  - **"% no prazo".** Concluídas dentro do prazo original sobre as concluídas e as já atrasadas; aparece no card da obra e no resumo do cabeçalho. Sem base, não aparece.
  - **Avisos por push.** Na hora: atividade atribuída, nova data e alguém saiu da obra (Coordenadores e Administradores). Do dia, em dia útil: as ações de cada responsável e a equipe do dia para Coordenadores e Administradores (obras somadas). Pessoa só da Contorno não recebe aviso geral e vice-versa; tocar abre o Hoje de Obras gerais. Desde a etapa 4, os horários são os de "Reunião e avisos" de cada obra.
- **Entregue na etapa 4 (06/11/2026), o ciclo semanal por obra:**
  - **Reunião por obra.** Cada obra geral tem a sua reunião (dia e hora da obra), com pauta por datas: semana passada (concluídas no prazo, com atraso e todas as abertas já atrasadas), esta semana (prazo de segunda a sexta) e a cobrança das tarefas abertas da obra; ata no WhatsApp e em PDF. Fechar e reabrir a ata e criar ou atribuir tarefas é de quem planeja (Coordenador e Administrador); responder itens e observações é de qualquer participante. O bloco **Reunião** no topo da obra diz "Pauta e atas". A reunião única da Contorno não muda.
  - **Tarefas.** Criar, editar, atribuir, excluir e restaurar é de quem planeja; concluir, reabrir, informar avanço e mudar o prazo é de qualquer participante. Responsável só pessoa da obra ou Administrador.
  - **Check list e providências.** O Check list (pendências com antes e depois, Resolvidos, PDF por responsável) entra na obra geral; qualquer participante aponta, resolve, edita, reabre e exclui; atribuir o responsável é de quem planeja. Lembretes de contratação, locação e compra na ficha da atividade e em "+ lembrete de providência" na nova atividade (5 dias úteis de antecedência, editável): criar e remover é de quem planeja, marcar é de todos. O prazo é a data prevista da atividade menos a antecedência e acompanha a data quando ela muda. "+ nota" saiu do escopo.
  - **Reunião e avisos da obra.** Coordenador (nas obras dele) e Administrador configuram dia e hora da reunião, lembretes da reunião, horário das ações do dia e prazos das pendências por obra; sem configuração própria, valem os da Contorno. As ações do dia continuam um aviso por pessoa somando as obras, na hora mais cedo entre as obras em que ela tem algo vencendo ou vencido. Não há aviso separado de providências: elas já entram nas ações do dia.
  - **Boletim por obra.** Ícone no cabeçalho da obra abre o boletim da semana (WhatsApp e PDF); o Administrador configura o boletim automático por obra e Coordenadores e Administradores recebem o aviso de "pronto para enviar" (envio manual, como na Contorno).
  - **Ações da equipe completas.** O bloco, a tela de ações e o Hoje somam atividades, tarefas, pendências (prazo pela configuração da obra) e providências pendentes sem tarefa, a mesma conta dos avisos. A atividade com tarefa vinculada aberta aparece uma vez só, pela tarefa; a providência fica com o responsável da atividade (ou "Sem responsável"). Tocar na tarefa conclui no check e abre o avanço (a própria, ou de quem não planeja) ou a edição (quem planeja); a tarefa ligada a uma atividade se conclui na ficha da atividade; a pendência abre o Check list nela; atividade e providência abrem a ficha da atividade. No Hoje, tarefas, pendências e providências vencidas ou de hoje aparecem como "Ação" e abrem as ações da equipe da obra. O "quem faz o quê" do boletim usa a mesma lista (com a atividade aberta que tem responsável e as providências dela).
- **Entregue na etapa 5 (06/11/2026), Score, Log, menu e sugestões:**
  - **Menu de baixo.** Hoje · Obra (Obras para o Administrador) · Score · Log para todos em Obras gerais; Score e Log abrem na própria casca, com o mesmo menu.
  - **Score.** Cada pessoa vê o Score das obras em que participa (Administrador, de todas). Contam as atividades de topo com responsável, as tarefas e as pendências com responsável; o replanejamento vem dos eventos de mudança de data não desfeitos na janela. O histórico (gráfico) é gravado só quando o Administrador abre o Score; Coordenador e Membro veem o gráfico dessa visão e o número atual da própria visão.
  - **Log.** As mesmas linhas da Contorno, com os eventos das atividades: concluiu (com "responsável: X" quando outra pessoa concluiu), data alterada (de → para), mudança de data desfeita e responsável trocado. Sem "início ajustado". A Vida do item aparece nas fichas gerais.
  - **Sugestões por ambiente.** Quem tem papel em Obras gerais vê só as sugestões de Obras gerais (todas as obras gerais); a Contorno vê só as dela. Prestador da atividade tem autocompletar (só quem planeja edita) e quem planeja alguma obra geral pode excluir uma sugestão. **Nome livre de responsável** só em tarefa de obra geral; o nome digitado vira sugestão de Obras gerais. Atividade e pendência continuam com pessoa da obra ou Administrador.
- **Obras gerais está completa.** Ficam adiadas: desativar só a Contorno de quem tem os dois ambientes, texto de cadastro do convidado, evento ao remover participação, confirmar em produção a infraestrutura dos avisos e testes de administrador sem acesso à Contorno no Score e nas sugestões.

A função de cada pessoa (engenheiro, mestre, compras) é só um rótulo (`papel_texto`) para atribuições e relatórios; não muda o acesso.

Pendência fecha com a foto de depois, sem vistoria de outra pessoa (decisão de 28/10/2026).

## 5. Escopo da versão 1

### 5.1 Carteira (tela inicial)
- **Menu inferior com quatro itens, para todos os perfis:** **Hoje** (abre por padrão, com o número de atrasos em vermelho), **Obras**, **Score** e **Log** (ícones lineares; item ativo com fundo preto e ícone e texto brancos). O cabeçalho (CONTRO, Modelos, boletins prontos e perfil) fica em todos.
- **Hoje** (aba padrão; opção A do protótipo): "Hoje · segunda, 26/10" e um resumo ("4 atrasos e 5 coisas para hoje em 3 obras"). Um **card por obra, recolhível**, só das obras com algo no dia; **todos começam recolhidos** (o cabeçalho já mostra "2 atrasados · 2 para hoje" e a borda vermelha). Atividade que já tem tarefa vinculada aberta **some da lista Hoje** (aparece a tarefa da pessoa; os lembretes dela continuam); sem tarefa, ela segue como atividade e também entra em Tarefas da equipe como "Sem responsável".
  - **Atrasado** (faixa vermelha, no topo do card): lembrete não providenciado no prazo, atividade que devia ter terminado e ação vencida (tarefa ou pendência), do mais antigo para o mais novo.
  - **Para hoje**: atividade que termina ou começa hoje, lembrete com prazo hoje e ação de hoje (rotulada "Ação").
  - **Em andamento** (dentro do Para hoje): o corte é hoje, mas nada que ficou para trás some. Atividade (inclusive do pré-obra) que devia ter começado e ainda está no prazo aparece todo dia, "desde seg 20/10 · terminar até sex 24/10", até ser concluída; passou do fim, vai para Atrasado.
  - **Mapa de coleta** mostra para que serve o prazo: "começar hoje · pronto até qua 15/10 · Instalações elétricas começa seg 27/10". O mapa começa (antecedência + duração do mapa) dias úteis antes da atividade que libera: ex.: mapa de 5 du com antecedência de 10 du começa 15 du antes e fica pronto 10 du antes, a tempo de contratar.
  - Tocar no item abre a obra (ou as Tarefas, se for ação).
- Título "Minhas obras" com **ícone "+"** discreto para criar obra a partir do modelo.
- Atalhos **Reunião** (próxima reunião e status da pauta) e **Tarefas** (ações abertas e atrasadas da equipe). Bloco **"Ações da equipe"** na tela inicial conta ações abertas, atrasadas e de hoje (tarefas e todas as pendências abertas, com ou sem responsável).
- Card por obra: nome, fase atual, % real, barra de 6 segmentos (uma por fase), etiqueta de ritmo, data de entrega e aviso em vermelho de atividades e lembretes atrasados.
- Não há cards de XP nem de contadores gerais na tela inicial (decisão do usuário: o foco é a obra).

### 5.1b Plano de recuperação da inauguração
- A obra guarda a **inauguração planejada** (fixada na primeira abertura). A **inauguração prevista** considera que toda atividade aberta que já devia ter terminado termina hoje e empurra as seguintes.
- **Última atualização do avanço (08/12/2026).** No card de "Minhas obras", sob o %, a data em que o % mudou pela última vez ("08-dez-2026"): avanço parcial, conclusão ou reabertura de atividade (o pré-obra e os subitens não entram no %), medição ou quantitativo. Com 7 dias corridos ou mais sem avanço, a data fica em vermelho com o sinal de alerta; obra que nunca avançou mostra "sem avanço" e conta a partir do início; obra a 100% não alerta.
- Quando a prevista passa da planejada, aparece **"Inauguração em risco"** no topo da trilha da obra e no card da obra na aba Hoje, com "Ver plano".
- **Plano de recuperação** (opção A): sugestões nas **próximas atividades críticas** (ainda não começadas), de dois tipos: **paralelismo** (começar até 2 dias úteis antes do fim da predecessora crítica) e **redução de prazo** (~20%, mín. 1 dia, reforçando a equipe). Cada uma mostra quanto recupera, o que precisa e o risco; o app já marca o mínimo que volta à data planejada. Nada começa antes de hoje.
- **Aplicar** grava as mudanças no cronograma da obra (com evento) e cria uma providência (tarefa) por sugestão, com prazo 2 dias úteis antes do novo início.

### 5.2 Nova obra a partir de um modelo
- Informa a unidade, o início (atalhos para as próximas 4 segundas ou **"Outra data no calendário"**, qualquer data passada ou futura; sábado ou domingo vira a segunda seguinte) e **escolhe o modelo a seguir** (lista com nome, subtítulo, atividades e dias úteis de cada modelo salvo).
- Mostra a prévia: número de atividades, número de lembretes, dias úteis, fases com datas e entrega prevista.
- Ao confirmar, gera a obra com cópia **independente** do modelo escolhido, como ele está naquele momento: atividades, prazos, conexões e lembretes. A obra pode ser editada sem alterar o modelo.

### 5.3 Obra · cabeçalho
- **Menu "⋮" no cabeçalho da obra:** "Cronograma", "Editar nome da obra" (qualquer membro, com Desfazer), "Mudar início da obra" (qualquer membro), "Concluir obra" ou "Reabrir obra" (Gestor e Coordenador) e, só para o gestor, "Apagar obra".
- **Mudar início da obra (28/11/2026, pedido do João):** escolhe a nova data (chips "1 semana antes", "Hoje", "1 semana depois" ou o calendário; fim de semana vira a segunda seguinte). A obra inteira anda junto: o cronograma, as datas de início ajustadas à mão, o "na obra em" das providências e a inauguração planejada se deslocam o mesmo número de dias úteis. A folha mostra o efeito ("Adianta a obra em 5 dias úteis: inauguração qua 16/12 (era qua 23/12)") antes de salvar; o aviso tem Desfazer. Fica registrado na obra (evento `inicio_alterado`).
- **Concluir obra (28/11/2026, pedido do Matheus):** Gestor e Coordenador, pelo "⋮". A obra vira **Obra concluída** e sai de Minhas obras, do Hoje, das ações da equipe, dos avisos, da reunião (pautas ainda não fechadas) e do boletim; continua no Score e no Log. Não exige 100% nem trava por pendência: com pendências abertas, a folha avisa "Há N pendências abertas no Check list. Ao concluir, todas serão dadas como resolvidas e você confirma que todas foram resolvidas neste ato" (ficam resolvidas sem foto do depois). Atividades abertas ficam como estão. O aviso tem Desfazer (reabre a obra e as pendências fechadas pela conclusão).
- **Obras concluídas:** lista no menu do perfil (todos os perfis), da mais recente para a mais antiga, com a data e quem concluiu. Tocar abre a obra, com a faixa "Obra concluída" no topo e o botão **Reabrir** (Gestor e Coordenador), que a devolve às listas e à pauta das reuniões abertas; reabrir mais tarde não reabre as pendências.
- **Apagar obra:** só o gestor, pelo menu "⋮"; sempre pede confirmação ("Apagar esta obra?" com Cancelar e Apagar obra). Exclusão lógica: some de Minhas obras, Hoje, reunião e boletim; o aviso logo depois tem Desfazer.
- Nome, "Dia N de M do modelo", % real, barra de avanço e **ícone discreto de Boletim da semana** à direita.
- Ritmo, fase e entrega **não** ficam em chips no cabeçalho (decisão do usuário).

### 5.4 Obra · Fases (mapa do jogo)
- **Cards livres na obra:** cada fase tem "+ Adicionar atividade" (nome, prazo em dias úteis e depois de qual atividade começa; padrão: junto com o início da fase). Na ficha, "Excluir atividade" (com Desfazer; exclusão lógica). Quem dependia da excluída passa a depender do que ela dependia. Vale só para a obra; o modelo não muda.
- **Item do mapa na obra:** a fase Mapa de coleta tem o botão "Adicionar item do mapa" (a fase Orçamento não tem). A folha pede nome (com sugestões dos mapas da obra), duração em dias úteis (padrão 5), antecedência da contratação em dias úteis (padrão 10) e quais atividades ele libera (busca e seleção múltipla, pelo menos uma). O prazo vem da regra do mapa e aparece na hora; "Desfazer" no aviso. Vale só para a obra; o modelo não muda.
- Trilha vertical com o **pré-obra** e as 6 fases da obra: **Orçamento** e **Mapa de coleta** (pré-obra), Mobilização, Infraestrutura, Fechamentos, Acabamentos, Instalações finais e Entrega.
  - **Pré-obra** acontece **antes do dia 0** (início da Mobilização) e fica **fora do % e do prazo** da obra; as datas são calculadas para trás e a atividade fica vermelha se passar do fim previsto. A etiqueta da fase diz "pré-obra". **Nada do pré-obra trava**: é aviso para o usuário se programar.
  - **Orçamento** (fase 1): 3 atividades em sequência de 5 dias úteis: #1 Recebimento dos projetos → #2 Levantamento de quantitativos → #3 Montagem da EAP no Grana; terminam antes do primeiro mapa.
  - **Mapa de coleta** (fase 2): até 18 tomadas de preço (5 du cada), na ordem de quando cada contratação precisa estar fechada: cada mapa **libera uma ou mais atividades** e termina em início da mais cedo delas − antecedência da contratação. Os da 1ª onda fecham antes do dia 0; os demais seguem durante a obra.
  - O mapa é um **check**: o quadrado no card marca "pronto para decisão de contratação" (na data, sem pedir nada). Sem foto e sem pontos; não conta no avanço da obra. **"+ Quem foi contratado"** é opcional e pode ser preenchido depois (sugere nomes já usados).
- Estados de fase: concluída, em execução, planejada e com atraso (vermelho).
- Ao expandir uma fase, as atividades aparecem com estado (concluída, atrasada ou a executar, com as datas previstas e o lembrete que falta, se houver), o prestador (quando informado) sem botão de câmera no card: concluir (com ou sem foto) é pela ficha, ao tocar no item. Concluída sem foto aparece como "Concluída · sem foto". **Não existe atividade bloqueada.**
- **Avanço parcial** (28/10/2026): cada atividade tem um anel à esquerda; cada toque soma 25% (25, 50, 75) e o quarto toque conclui sem foto. O card mostra "50% feito" e uma barra fina, e o % parcial entra no avanço da fase e da obra (pelo peso da atividade). Na ficha, o rodapé **25 · 50 · 75 · Pronta · Foto** ajusta, volta (tocar no passo marcado volta um) ou conclui. Toda mudança tem Desfazer. Mapa de coleta continua só check.
- **Andamento** (24/11/2026, Contorno e Obras gerais): na ficha, acima da Vida da atividade, o campo "O que está acontecendo?" e o botão **Registrar**. Qualquer pessoa que vê a obra anota um texto livre (até 500 caracteres; ex.: "choveu demais, não deu para trabalhar"). A anotação entra na Vida da atividade e no Log com quem anotou, o dia e o avanço da hora ("25% feito"). Funciona offline (fila). Não há edição nem exclusão de anotação. Não aparece no item do Mapa de coleta.
- Tocar na atividade abre a **ficha da atividade** (5.5).
- Ao concluir a última atividade de uma fase: **celebração** de fase concluída com a lista do que foi liberado.
- No fim da trilha, **tarja preta da Inauguração** com a data por extenso, os dias úteis restantes e, se houver atraso, quanto o ritmo atual atrasa.

### 5.5 Ficha da atividade
- Situação, datas previstas e duração.
- **Quem cuida** (04/11/2026): quando há tarefa vinculada aberta, mostra "Quem cuida: nome · até data" (só leitura).
- **Subitens** (quando a atividade tem): checklist com o prazo de cada um.
  - Marcar um subitem não exige foto (é opcional).
  - A atividade só pode ser concluída depois de todos os subitens marcados (com ou sem foto).
- **Ajustar início (manual):** muda a data de início da atividade, por exemplo por feriado, chuva, liberação do shopping ou para adiantar a obra.
  - **Data livre (28/11/2026):** a data escolhida vale como está, para depois **ou para antes** do fim das atividades de que ela depende ("início manual · antes das anteriores"); só não fica antes do início da obra. Escolher a mesma data do cronograma volta ao "pelo cronograma".
  - As sucessoras se deslocam junto.
  - O ajuste fica registrado na atividade: "início ajustado manualmente de dd/mm para dd/mm".
- **Prestador da atividade:** campo de texto opcional com o nome de quem executa. Não tem valor nem vínculo com compras.
- Lista **"Para começar"**: os lembretes da atividade, com o botão "+ Contratação / + Locação / + Compra".
- Depende de / Libera.
- Rodapé fixo em toda atividade aberta (protótipo, opção D, 28/10/2026): **25% · 50% · 75% · Pronta · Foto** numa linha. Os passos vão e voltam livremente (tocar no marcado volta um), **Pronta** conclui na hora sem foto (com Desfazer) e **Foto** conclui com foto. Avançar e concluir ficam só aqui (saíram o "Marcar como resolvida" e os cards do topo); concluída sem foto, "Anexar foto". Concluída (com ou sem foto): **"Voltar para pendente"**, para qualquer pessoa da equipe, com Desfazer (que conclui de novo com a mesma foto).

### 5.5-A Avanço por quantitativo (16/11/2026, protótipo aprovado "CONTRO · Avanço por quantitativo")
- **Tudo sai da ficha da atividade.** Não há aba, ícone nem menu novo na obra (decisão do usuário).
- **Quantitativo:** na ficha, o bloco "Avanço por quantitativo" convida a medir ("+ Quantitativo"), que abre uma **gaveta** por cima da ficha só com a quantidade total e a unidade (lista: m², m, m³, un, kg). Sem pessoas previstas (16/11/2026): as pessoas entram em cada medição. A atividade, as datas e o prestador vêm da própria atividade. A tela mostra a **meta do dia** (total ÷ dias úteis da atividade, ex.: 1.200 m² ÷ 10 d.u. = 120 m²/dia) e, quando há histórico da mesma atividade em outras obras, quanto o prestador costuma produzir e se o prazo cabe.
- **Só com quantitativo o avanço muda:** a atividade passa a ter o avanço **medido** (% do total), no lugar dos passos 25 · 50 · 75 · 100, e entra assim no % da obra. Sem quantitativo, nada muda. Dá para tirar o quantitativo e voltar aos passos (as medições ficam guardadas).
- **Ficha com quantitativo:** medido x total, barra com a marca do previsto até hoje, selo (Atrasado / Em dia / Adiantado / Termina hoje / Concluído), meta x ritmo real, quanto produzir por dia para terminar no prazo, e três atalhos: **Medições**, **Meta** e **Produtividade**. O rodapé troca os passos por **Lançar avanço** e **Foto** (concluir com foto). A trilha mostra "556 de 1.200 m²" no card, e o anel (o % medido) abre a ficha.
- **Lançar avanço:** do **dia** ou do **período** (medição semanal), num calendário (domingo a sábado) em que se toca no primeiro dia e se arrasta o dedo até o último (ou toca no último); o intervalo fica sombreado. Qualquer dia útil **até hoje**, de qualquer mês, inclusive antes do início previsto. Sábado e domingo ficam no período mas não contam; dias já medidos aparecem hachurados e não podem ser marcados de novo. Campos: quantidade executada, **pessoas na frente** (no dia ou média por dia no período), prestador (da atividade) e foto opcional. No topo, a situação da atividade no início do dia/período lançado (sem contar o próprio lançamento). Dois cards de referência, com "Usar": **Meta do cronograma** e **Para entregar no prazo** (o que falta ÷ dias úteis até o fim previsto, a partir do início do período): "Para recuperar o prazo" (vermelho) quando precisa mais que a meta, "(adiantada)" quando basta menos. Prévia: produção por dia e por pessoa e o avanço que resulta.
- **Editar e excluir:** tocar numa medição (em Medições ou na Vida da atividade) abre o mesmo formulário, preenchido, para corrigir período, quantidade e pessoas; Excluir e Salvar alterações, os dois com Desfazer. A medição ajustada mostra "ajustada · quando · por quem".
- **100% medido é concluir**, pelo caminho de sempre (sem foto; celebração e Desfazer).
- **Medições:** resumo (meta, ritmo real, equipe média, para terminar no prazo), gráfico por dia útil contra a meta (período hachurado = média) e a lista de medições.
- **Meta:** só da atividade aberta (nunca outras): tabela por dia útil com meta, acumulado e real; texto de WhatsApp com os próximos 5 dias úteis; Baixar PDF.
- **Produtividade:** só aquele item **nesta obra**: ritmo médio x meta, por pessoa, equipe média, dias medidos, evolução do ritmo, melhor e menor ritmo, faixa de produção por pessoa, pessoas para bater a meta e cada medição contra a meta. Link discreto "Comparar com outras obras": a **mesma atividade** (mesmo nome e unidade) em todas as obras do ambiente, por obra e por prestador, com Baixar Excel (planilha) e PDF.
- **Regra das telas:** toda tela aberta a partir de uma atividade mostra só aquela atividade (sem seletor de outros serviços).
- **Quem lança:** Gestor, Coordenador e Equipe (quem faz o campo).
- **Empreiteiro = Prestador** (o campo que já existe na atividade; o nome na tela é "Prestador"). A medição guarda o prestador da hora, para o histórico não mudar se o prestador da atividade mudar.

### 5.5-B Relatório de avanço físico (16/11/2026, protótipo aprovado)
- **Onde abre:** pelo ícone de pessoa em Minhas obras (Perfil e ajustes), item **"Relatório de avanço físico"**. Gestor, Coordenador e Equipe veem (nas obras da Contorno).
- **O que entra:** só **obras em andamento** com pelo menos uma atividade com quantitativo. Obra sem quantitativo fica de fora (não teria dado nenhum).
- **Topo:** quantas obras, quantas atividades medidas e quantas **atrasam a inauguração** (card vermelho quando há); filtros Todas · Atrasam a inauguração · Atrasadas.
- **Por obra:** a inauguração planejada e uma faixa: vermelha "No ritmo atual, a inauguração passa para [data] (+N dias úteis)" quando o ritmo das medições empurra a data, ou "as medições não mexem na inauguração". Obras que mais atrasam primeiro.
- **Por atividade:** medido de total e %, situação (Atrasada / Em dia / Adiantada / Sem medição / Concluída) e um gráfico com o **planejado** (tracejado), a **curva medida** (turquesa) e a **projeção do término no ritmo atual** (tracejado; vermelho quando passa do prazo), mais o ritmo x meta e o término previsto. A atividade que atrasa a inauguração tem borda vermelha, a etiqueta **"Atrasa a inauguração em N dias úteis"** sobre o gráfico e o quanto precisa produzir por dia para não atrasar. Se passa do prazo mas cabe na folga, o card avisa que a inauguração não muda. Tocar abre a ficha da atividade na obra (Voltar retorna ao relatório).
- **Ritmo atual** = medido ÷ dias úteis do início até a última medição. **Projeção:** o que falta ÷ ritmo, a partir de hoje (ou do dia seguinte à última medição). O atraso na inauguração refaz o cronograma da obra com essa projeção: por atividade (sozinha) e de todas juntas (data da faixa da obra).
- **Baixar PDF** (A4) com o mesmo conteúdo, gerado no aparelho. Sem resumo no WhatsApp (decisão do usuário).

### 5.5-C Analisador do Score (17/11/2026, protótipo aprovado "CONTRO · Analisador do Score")
- No detalhe de um nome do Score, a barra dos 100 pontos mostra o conquistado e o que cada indicador tirou; cada indicador mostra os pontos que tirou ("−17 pts", "cheio" ou "peso dividido") e abre o **analisador** ("Por quê").
- **Analisador do indicador:** o valor e a conta ("13 no prazo ÷ 23 ações = 57%"), quanto ele vale neste score, **como é medido**, as ações que tiraram pontos (a pior primeiro) com o prazo que conta, o que aconteceu e o que teria contado (ex.: "Replanejar 4 vezes não muda isso: vale sempre o primeiro prazo"), as dicas para chegar a 100 e a simulação "62 → 70 se as 3 de maior atraso tivessem saído no prazo".
- **Como chegar a 100:** onde foram os pontos (ranking por indicador), "Dá para fazer hoje" (ações abertas e vencidas) e o método (o que conta, pesos, peso dividido sem base e as faixas).
- Vale para Equipe e Prestadores, com os mesmos números da régua do Score. Quem vê o Score de um nome vê o analisador dele (como hoje).

### 5.5-D Check-in por obra (17/11/2026, protótipo aprovado "CONTRO · Check-in por obra")
- Na obra, o menu de baixo troca **Cronograma** por **Check-in**; o Cronograma fica no "⋮" do topo.
- **Fazer check-in:** abre a câmera do app (sem galeria). Cada foto sai com um **carimbo gravado** (hora e data do sistema, obra e pessoa). **Mínimo de 4 fotos** (o app avisa: "tire pelo menos 4 fotos (2 de 4)" e só libera o "Pronto" com 4) e **máximo de 30** (05/12/2026, antes 10: obra grande não cabia; no limite o disparo trava e o topo mostra "limite atingido"); sem check-out. "O que veio fazer" é opcional.
- **Data e hora do sistema:** a hora do clique é conferida com o relógio do servidor ao sincronizar; diferença maior que 2 min é ajustada. Sem internet, o check-in fica no aparelho e sobe depois ("Enviado depois · hora conferida").
- **Localização:** gravada no clique. O **primeiro check-in da obra vira o ponto da obra**; a mais de **200 m** (ou sem localização) o check-in aparece com o chip "Fora da obra · 1,2 km" (ou "Sem localização") e "Aguarda o Gestor". O **Gestor valida** ou não; até validar, não conta na Presença.
- **Aba Check-in:** "Hoje na obra" com a contagem, "Esperados hoje" (quem já fez e quem falta), o botão "Fazer check-in" e o histórico por dia (60 dias). Tocar abre o detalhe com as fotos.
- **Frequência:** o Gestor define, por obra, a frequência de cada pessoa em dois campos: **quantidade** (1 a 5 vezes, ou Não precisa) e **período** (Semanal ou Mensal). Semanal vale de segunda a sexta; mensal, no mês do calendário. Vale a partir do dia em que é salva (18/11/2026).
- **Score:** novo indicador **Presença na obra** (dias com check-in válido ÷ dias esperados; período fechado, semana ou mês, pede até N dias com check-in; o corrente só soma o que foi feito). Pesos da equipe: Pontualidade 30 · Conclusão do dia 20 · Resposta ao atraso 20 · Replanejamentos 10 · Pendências 10 · Presença 10. Sem frequência definida, a Presença fica sem base e o peso é dividido. O analisador mostra as faltas por obra.

### 5.5-E Chamar atenção (08/12/2026, protótipo aprovado "CONTRO · Chamar atenção")
- **Automático, por pessoa.** Uma vez por dia útil, no horário dos avisos do dia, cada pessoa recebe no celular a lista das atividades que **entraram em atraso** desde o último dia útil. Vai para quem tem a tarefa aberta vinculada à atividade; sem tarefa, para os Gestores e Coordenadores.
- **Alerta ao abrir o app.** Enquanto houver chamados não vistos, ao abrir o app sobe um alerta por cima de tudo: a tela treme e o celular vibra (onde o navegador permite; o iPhone não vibra pelo navegador). Em cima, quem chamou a atenção da pessoa (recado, obra e atividade); embaixo, as atividades que entraram em atraso, por obra. Tocar numa atividade abre a ficha; "Entendi" e "Ver no Hoje" marcam tudo como visto. Quem ficou dias sem abrir vê as atividades juntas, sem repetir.
- **Botão vermelho (Gestor e Coordenador).** Na ficha da atividade aberta, "Chamar atenção" vale mesmo antes do atraso: escolhe uma ou mais pessoas (o responsável já vem marcado; "Selecionar todos" e os grupos Gestores e coordenadores e Equipe), recado opcional com atalhos (Preciso de foto, Qual a previsão?, Me liga, Prioridade hoje). A ficha mostra os chamados já feitos sobre a atividade e se a pessoa já viu.
- **Assunto livre (Gestor e Coordenador).** Pelo menu do perfil, "Chamar atenção": as mesmas escolhas de pessoas, recado obrigatório e obra opcional.
- **Limites.** Uma vez a cada 30 min da mesma pessoa para a mesma pessoa (as outras recebem; a confirmação diz quantas ficaram de fora). Recado de até 280 caracteres. Precisa de conexão (o aviso sai na hora pelo servidor). Só nas obras da Contorno nesta versão.

### 5.6 Providências (lembretes de contratação, locação e compra)
- **Texto padronizado (05/11/2026):** ações e lembretes usam **Comprar**, **Alugar** e **Contratar**, sem dois-pontos entre verbo e descrição, em todos os fluxos e documentos. Os títulos antigos salvos são convertidos com auditoria, preservando descrição, prazo, responsável, estado e vínculos; itens distintos não são unidos.
- Cada lembrete tem só: **tipo**, **o que providenciar**, **data em que precisa estar na obra** (padrão: início da atividade, editável) e **situação** (A providenciar ou Providenciado).
- **Não tem valor nem fornecedor.** Isso fica em outro sistema (decisão do usuário).
- "Providenciar até" = início da atividade menos a antecedência do modelo, em dias úteis.
- **Duração** ("leva N dias"): quanto tempo leva para providenciar (ex.: tomada de preço de 5 du antes de contratar). "Começar" = providenciar até − duração. O Hoje avisa desde o dia de começar até o prazo ("começar hoje · providenciar até qua 29/10"); depois do prazo, vai para Atrasado. Duração 0 = avisa só no prazo. Definida no modelo (assistente, passo 4).
- Aba **Providências** da obra agrupada em Atrasados (vermelho) e A providenciar, com o botão "Marcar como providenciado".
- Lembretes avisam o que contratar, alugar ou comprar a tempo, mas **não travam** a atividade: ela pode ser concluída com lembrete pendente.
- **Providência sem responsável (04/11/2026)** aparece em Tarefas da equipe (chip "Sem responsável") e conta nas ações da equipe, com prazo = "providenciar até". O gestor atribui quem cuida pela folha "Atribuir providência", que cria a tarefa vinculada ao lembrete; a pessoa recebe o aviso de tarefa atribuída. O lembrete em si não ganha campo novo (continua sem valor e fornecedor). A lista Hoje nunca mostra a mesma providência duas vezes: sem dono, aparece como providência; atribuída, só como tarefa da pessoa.

### 5.7 Check list (pendências de qualidade)
- Na obra, a aba se chama **Check list** e fica depois de Cronograma (abas: Fases, Providências, Cronograma, Check list, Avaliação). Um botão **"i"** explica como funciona.
- Duas abas, com as contagens: **Pendências | Resolvidos** (28/10/2026: sem fila e sem adiar).
- **Pendências:** em **Fotos** ou em **Lista**; a troca é um botão com texto na linha do contador ("Ver em lista" / "Ver em fotos"). Fotos: uma foto por vez (foto do antes, criticidade, local, atividade e quem apontou), das **altas para as baixas**, com "1 de N".
  - Deslizar para a **esquerda**, ou o botão "Resolvida", abre a câmera com a **foto do antes em transparência** (ghost) para alinhar a foto de depois. A pendência vai direto para Resolvidos (sem vistoria).
  - Deslizar para a **direita**, ou "Próxima", só passa para a próxima foto (da última volta à primeira). Nada muda na pendência.
  - Não existe adiar nem data de retorno.
  - Lista: agrupada por criticidade (Alta, Média, Baixa), com miniatura, local e atividade, etiqueta da criticidade, há quanto tempo, câmera para resolver e "⋯".
- **Resolvidos:** lista compacta (antes e depois em miniatura, "Resolvido hoje · quem"), da mais recente; tocar abre o card com **antes e depois lado a lado**.
- Em qualquer item, "⋯" tem **Ver antes e depois**, **Editar pendência** (o que, local, criticidade, atividade) e **Apagar pendência** (exclusão lógica, com Desfazer); o resolvido tem também **"Voltar para pendente"**, e quem reabre escolhe **manter ou tirar a foto do depois**. Foto errada: apagar e apontar de novo. Tocar numa foto abre **antes e depois em tela cheia, com zoom** (dois dedos ou toque duplo). A Nova pendência sempre abre vazia.
- **Apontar** (29/10/2026): o ícone de câmera abre **Tirar fotos** (a câmera fica aberta e tira várias seguidas, com as miniaturas e "Pronto · N") ou **Da galeria** (várias de uma vez). **Uma pendência por foto.** Na lista, cada foto recebe o que é (obrigatório), local, criticidade e atividade; a foto nova herda local, criticidade e atividade da anterior. Com 2 ou mais fotos, **"Para todas as fotos"** preenche local, criticidade e atividade de uma vez. **Apontar** grava as prontas (com Desfazer) e mantém na lista as que faltam descrever; descartar a lista pede confirmação. A atividade (opcional) se escolhe por **busca** (parte do nome, sem acento, ou o número #N) numa lista agrupada por fase.
  - **Fotos não se perdem** (10/11/2026): cada foto do lote fica guardada no aparelho assim que é tirada. Se o app recarregar ou o celular fechá-lo no meio, ao voltar o Check list mostra **"N fotos não apontadas · Continuar"** e a lista volta como estava. Com a câmera ou o lote aberto, o app não se atualiza sozinho (a versão nova entra depois).
- **Responsável** (10/11/2026): alguém do app ou, na Contorno, **um nome digitado** (prestador sem login, "Prestador ou outro nome"), que vira sugestão. O nome aparece no card e no **PDF por responsável**; quem não tem conta não recebe aviso. Em Obras gerais, só as pessoas da obra (como nas tarefas).
- **Botão "PDF por responsável"** (17/11/2026): botão primário turquesa, texto centralizado, com respiro das abas acima.
- **PDF do Check list** (17/11/2026, protótipo aprovado "CONTRO · PDF do Check list"): A4 com a fonte do app. **Capa** (obra em destaque, total de pendências abertas, alta/média/baixa, quantas vencem em 7 dias ou estão vencidas, onde estão por local, prazos, quantas sem responsável e as primeiras fotos), **Resumo** (todas numa tabela: nº, pendência e local, criticidade, resolver até, responsável e a página) e **duas pendências por página** (foto grande com o número, criticidade, título, local, atividade, responsável, resolver até, quem apontou e o registro curto). Cabeçalho e rodapé em todas as páginas (obra, filtro, emissão, página X de Y). Criticidade com texto e ícone de barras (alta preto, média turquesa, baixa contorno); vermelho só em prazo vencido, âmbar só em vence hoje. Sem campo para anotar à mão (uso digital).
- **Resolver até** (10/11/2026): data limite opcional ao apontar (também em "Para todas as fotos") e ao editar. Sem ela, vale o prazo da criticidade; com ela, a data manda em tudo (card, PDF, Hoje, Log, Score e avisos do dia). No card: "Resolver até qua 18/11"; no dia, âmbar **"Vence hoje"**; passou e aberta, vermelho **"Atrasada · era até qua 18/11"**. Em Obras gerais, qualquer pessoa da obra define (prazos livres, 28/11/2026).
- **Sem foto do antes:** a pendência criada pelo Não da Avaliação pode nascer sem foto; o card mostra **"Sem foto do antes · Tirar foto"** (e o "⋯" tem "Tirar a foto do antes"). Apontar pelo Check list continua exigindo a foto.

### 5.7-A Pré-avaliação da entrega (08/11/2026, só obras da Contorno)
- Prova interna, ponto a ponto, antes da avaliação de entrega da Contorno do Corpo. Fica na aba **Avaliação**, depois do Check list; Obras gerais não têm.
- **Lista:** 103 itens em 11 ambientes, todos com o mesmo peso (10 pontos cada, a mesma conta da Contorno). A tela mostra só a porcentagem e a contagem de itens, sem pontos. O **Gestor** edita a lista em "Itens da avaliação"; a mudança vale da próxima revisão em diante.
- **Marcar:** cada item é **Ok** ou **Não**, um por um. Não existe "Não se aplica" nem "marcar todos".
- **Não** grava na hora (10/11/2026): o item passa a tirar ponto e a pendência vai para o Check list (local = ambiente, criticidade média), mesmo que a pessoa saia da tela. O detalhe fica aberto para **o que está errado, criticidade e a foto do antes**, salvos assim que feitos; a foto pode vir depois ("Falta a foto do antes", no item e no Check list). Antes, o Não só valia depois da foto, e quem saía sem ela deixava o item em aberto, com o ambiente em 100%. A pendência segue o fluxo normal. Foto do depois resolve a pendência e a nota sobe. Tirar o Não retira a pendência, com Desfazer.
- **Nota:** cada revisão começa em 0% e soma os itens aprovados (Ok ou resolvidos); o que falta avaliar, a reconfirmar ou com pendência aberta não soma. Com tudo respondido, é a conta da Contorno. A visão **Tirando ponto** lista, das altas para as baixas, quanto a nota sobe ao resolver cada item.
- **Revisões:** a primeira avalia tudo. Só uma fica aberta por vez e só fecha com todos os itens respondidos; fechada, não muda (Desfazer logo ao fechar). A nova revisão parte da anterior: **pendência aberta** segue tirando ponto, **resolvido** fica a reconfirmar, **conforme** é mantido; ou "Refazer" zera os conformes. Item que volta a dar problema **reabre a mesma pendência**.
- **Histórico:** nota de cada revisão, data, quem fez (quem fechou; aberta, quem abriu) e a comparação Melhorou, Piorou e Continua pendente. A nota oficial da Contorno pode ser lançada para comparar com a projeção.

### 5.8 Cronograma
- Gantt simplificado por fase, com a linha de hoje. Cores: concluída (turquesa), a executar (preto) e atrasada (vermelho).
- Tocar na linha mostra situação, prestador, lembretes (n de m providenciados), depende de e libera.

### 5.9 Boletim da semana
- Um por obra, gerado toda segunda às 7h, com edição de fechamento na sexta.
- Conteúdo:
  - avanço real, % previsto até sexta, ritmo e número de atrasos;
  - bloco **Atenção** em vermelho;
  - **Quem faz o quê nesta semana** (atribuições por pessoa, com data, origem e situação);
  - o que concluir e o que começar na semana;
  - o que providenciar;
  - fases e qualidade;
  - campo em branco de encaminhamentos.
- **Envio sem integração:** o botão "WhatsApp" abre o WhatsApp (`wa.me/?text=`) com o texto pronto, e o usuário escolhe o grupo da obra.
- **PDF** A4 bem formatado no padrão CONTRO, para levar à reunião.

### 5.10 Reunião semanal (dia e horário do gestor; padrão segunda, 16h)
- **Preparativo por pessoa (05/11/2026):** A4 paisagem, em três colunas: Atrasadas (antes da data da reunião), Vencendo no dia da reunião e Próximos 15 dias **corridos** após a reunião. Ordenar por vencimento crescente, com divisória entre até 5 dias e de 6 a 15 dias; omitir itens posteriores a 15 dias e ajustar os totais. Itens sem prazo ficam identificados à parte. Mostrar `(#N)` da atividade de origem, com a mesma numeração da obra, após o texto; providências usam a atividade à qual pertencem. Tarefas avulsas não recebem um número inventado.
- **Reunião e avisos** (gestor, menu do perfil; 28/10/2026): escolhe o **dia** (seg a sex) e o **horário** da reunião e os avisos por push:
  - lembretes da reunião, para todos: **no dia, de manhã** (07:00, 08:00 ou 09:00) e **antes de começar** (30 min, 1 hora ou 2 horas);
  - avisos do dia, seg a sex (**Ações do dia**, 04/11/2026): **ações do dia** (07:30; cada pessoa com login recebe as suas atrasadas e as que vencem hoje; o gestor recebe só o resumo da **equipe inteira**; sem nada a cobrar, não há push) e **providências para começar** (todos ou só gestores; vem desligado). Cada aviso liga/desliga e tem horário. Tocar abre **Minhas ações** (pessoa) ou **Tarefas da equipe** (gestor).
  - Cada pessoa liga o push no seu celular em **"Avisos neste celular"** (menu do perfil). No iPhone, só com o app instalado na tela inicial. Tocar no aviso abre a reunião, as ações ou a tela inicial.
- O card **Reunião** da tela inicial mostra sempre a **próxima reunião** (a de hoje vale até o fim do dia) e abre a pauta dela; na tela da reunião, **"Anterior · data"** mostra a reunião e a ata da semana passada (30/10/2026).
- **Preparar a reunião** (30/10/2026): botão de prévia no rodapé da pauta, antes de "Voltar" e "Continuar" (só na próxima reunião, enquanto não fechada). Gera a **pauta antecipada da próxima reunião**, de todas as obras: (1) ações abertas que serão cobradas, (2) o previsto até a reunião, que será perguntado, (3) a semana seguinte e (4) as providências. Formatos de marcar (1, 2 ou os 3, num PDF só): **Tabela da pauta** (paisagem, uma linha por obra), **Folha para preencher** (retrato, colunas fixas com caixinhas: Feita/Não, Sim/Não, Segue/Ação, Feito/Falta) e **Por pessoa** (o que cada um vai ser cobrado; providências sem dono à parte). WhatsApp com o resumo em texto.
- **Central de reuniões** (opção C, 03/11/2026): o card Reunião da tela inicial abre **Reuniões**: no topo a **próxima reunião** (Abrir a pauta, **Preparar · PDF** e WhatsApp da pauta antecipada) e, embaixo, a lista das **atas** das reuniões passadas (abrir mostra a ata com WhatsApp e Baixar PDF). Dentro da pauta, o botão **⋯** reúne Preparar a reunião (PDF), Baixar ata (PDF, depois de gerada) e Reuniões e atas. Saem o botão "Anterior · data", o "Baixar ata" do topo e o ícone sem nome do rodapé.
- **Pauta por obra** (decisão do usuário, 29/10/2026): escolhe-se a obra no topo (✓ no chip quando tudo foi respondido) e passa-se por **4 passos**, com "Continuar" e "Voltar" no rodapé e o contador "N de M respondidos nesta obra". **Toda resposta fica gravada** e cada card respondido mostra **"Na ata: …"**, dizendo para onde o item foi.
  1. **Cobrança:** as ações de reuniões anteriores (abertas ou feitas desde a reunião passada) recebem **Feita** (conclui, com Desfazer) ou **Não feita**, que abre "Remarcar ação" (quem, nova data, observação; conta como replanejamento). O card já mostra o avanço e o comentário que o responsável informou na semana.
  2. **Semana passada:** cada card tem a etiqueta **TERMINAR** (o fim previsto caiu na semana passada) ou **COMEÇAR** (o início previsto caiu na semana passada) e uma pergunta só.
     - **Terminou** conclui a atividade na hora, sem foto (com Desfazer); já concluída aparece como "Concluída no app". Vai para "Planejado e aconteceu".
     - **Não terminou** abre a ação para recuperar: **quanto andou** (0/25/50/75%, gravado como avanço da atividade), o **impacto no cronograma só simulado**, o que fazer, **quem cuida (obrigatório)**, até quando e observação. Vai para "Planejado e não aconteceu" e para as Tarefas da pessoa.
     - **Começou** fica gravado e pode marcar quanto já andou (só começou, 25%, 50%). Com avanço no app, já vem respondido. **Não começou** abre a mesma ação, sem "quanto andou".
  3. **Esta semana:** atividades recebem **Segue o plano** (gravado; sai na ata com o prestador) ou **Precisa de ação** (quem e até quando). Contratar, alugar e comprar recebem **Já providenciado** (marca o lembrete como feito) ou **Precisa de ação**.
  4. **Fechamento:** observações livres, os itens **sem resposta** com atalho "Responder" (não trava), outras ações da obra ("+ Nova ação") e a **prévia de como a obra sai na ata**.
- **Quem cuida é obrigatório** em toda ação da reunião: pessoas do app ou nome digitado ("+ Outro nome", que vira sugestão). **Datas**: atalhos (próximos 5 dias úteis) e **Outra data**, que abre o calendário do mês (sábado e domingo em cinza, mas podem ser escolhidos). O mesmo calendário vale para o prazo de tarefa e para remarcar.
- Toda ação vira **tarefa** do responsável e volta na **Cobrança** da reunião seguinte.
- **Gerar ata** (na última obra): mostra a pauta com os respondidos de cada obra; só o gestor gera. A ata traz, por obra (faixa cinza): **1 · Planejado e aconteceu**, **2 · Planejado e não aconteceu** (com a ação: quem, até quando), **3 · Próxima semana** (segue o plano ou com ação), **Providências**, **4 · Cobrança da reunião anterior** e Observações; no topo, os totais (aconteceram, não aconteceram, ações novas, cobrança); no fim, **Quem faz o quê** por pessoa. Item sem resposta sai como "sem resposta".
- **Minhas ações** (sistema colaborativo): quem tem ações abertas vê na ata o botão **"Minhas ações · N"** e o próprio nome destacado. A tela lista as ações da pessoa em todas as obras, por obra, com o anel de avanço; ela informa **0/25/50/75% ou Feita**, um comentário e pode mudar o prazo (calendário livre; conta como replanejamento). Também abre por Tarefas → "Minhas". O gestor vê o avanço nas Tarefas e na Cobrança.
- **WhatsApp** no mesmo formato da ata. **Baixar PDF** pergunta o formato: **Resumo em tabela + ata** (padrão, A4 paisagem: linhas = obras; colunas = cumprido, não cumprido → ação, próxima semana, providências, cobrança; depois a ata) ou **Só a ata**. A tabela só existe no PDF.

### 5.11 Tarefas e pendências (ações da equipe)
- Filtro por pessoa, com o número de atrasadas em cada uma. Na v1 começa com **nomes fictícios**; não há cadastro prévio obrigatório.
- **Cadastro pelo uso:** ao digitar um responsável ou um prestador novo, o nome é salvo e passa a ser **sugerido** nos próximos lançamentos (autocompletar). Os nomes podem ser editados ou unificados depois.
- **Ações (04/11/2026):** tarefas e pendências (com ou sem responsável) aparecem juntas como **ações**, com a mesma importância e sem etiqueta de origem. Grupos, com ícone: **Atrasadas**, **Vencem hoje**, **Próximos 5 dias** e **Concluídas** (pendências fechadas ficam 30 dias). O card de pendência não tem check: tocar abre a obra no Check list; fechar é com a foto de depois. A pendência ganha prazo pela criticidade, contado em dias úteis a partir do dia em que foi apontada: **alta 2, média 4, baixa 6**, configurável na tela de Avisos (1 a 10 dias úteis; o banco aceita até 30). O selo dos filtros (05/11/2026): em "Sem responsável", o total da lista (atrasadas + vencem hoje + próximos 5 dias); no chip de cada pessoa, atrasadas + vencem hoje; em "Todos", atrasadas + vencem hoje da lista inteira; vermelho só quando há atraso. Âmbar `#B45309` só para "vence hoje" (exceção ao design system) e card atrasado com fundo `#FBEAEA`. O boletim ("Quem faz o quê") inclui as pendências. A ata não muda: pendência não é item de reunião.
- **Próximos 5 dias (04/11/2026):** a seção lista só o que vence de amanhã até 4 dias úteis depois (5 dias úteis a partir de hoje); o que vence além disso não aparece em lugar nenhum, sem "Mais adiante". O resumo diz "N nos próximos 5 dias".
- **Providências sem responsável (04/11/2026):** no chip "Sem responsável" aparecem também as providências pendentes sem tarefa aberta (card sem check; "obra · atividade · providenciar até data"). Tocar abre a folha **Atribuir providência** (texto editável, quem cuida obrigatório: pessoa do app ou "Outro nome", prazo pré-preenchido); salvar cria a tarefa vinculada (origem "Providência da obra"), com toast e "Desfazer". A aba Providências da obra mostra "Quem cuida: nome · até data". Providências de atividades do pré-obra não entram.
- **Ação de início x ação de término (28/12/2026):** a tarefa criada na reunião para a atividade **começar** ("Mobilizar início", "Começar", "Confirmar o início"; respostas "Não começou" e "Precisa de ação" do bloco de início) fecha **só a tarefa** na baixa: sem câmera, a atividade segue aberta com o mesmo %, e o aviso é "Início confirmado · a atividade segue aberta", com "Desfazer". A atividade volta a ficar sem responsável até alguém atribuir. As demais tarefas ligadas a atividade são de término: a baixa conclui a atividade junto. Vale na Contorno e em Obras gerais; quem decide é a origem na reunião, não o texto.
- **Atividades sem responsável (04/11/2026):** no chip "Sem responsável" aparecem também as atividades de topo sem tarefa vinculada aberta (não concluídas, de fase de obra, em obra ativa), nas seções Atrasadas, Vencem hoje e Próximos 5 dias, com prazo = fim previsto (card sem check; "obra · fase · prestador · fim previsto data"). Tocar abre a folha **Atribuir atividade** (texto editável, quem cuida obrigatório, prazo pré-preenchido com o fim previsto); salvar cria a tarefa vinculada à atividade (origem "Atividade da obra"), com toast "Atividade atribuída a nome" e "Desfazer"; concluir essa tarefa abre a câmera e conclui a atividade. Contam em "Ações da equipe" e no aviso do gestor. Subitens e atividades do pré-obra não entram; o boletim não as lista.
- **Concluir** em um toque, com "Desfazer". O vínculo produz efeito na obra:
  - **Lembrete:** marca como providenciado e pode liberar a atividade.
  - **Atividade:** abre a câmera de conclusão.
- **Reabrir** qualquer tarefa concluída. Se ela tinha marcado um lembrete como providenciado, o lembrete volta para "a providenciar".
- **Editar tudo:** texto, responsável, prazo (atalhos ou "Outra data" no calendário do mês), situação, e excluir (com "Desfazer").
- Cada tarefa mostra o **avanço e o comentário** informados por quem cuida (Minhas ações).
- **Replanejamento rastreado:** mudar o prazo de uma tarefa aberta conta como replanejamento (contador e prazo original). Isso aparece na lista e na ata, para o replanejamento não esconder o atraso.

### 5.12 Modelos de obra (gestor, mobile first)
- **Vários modelos salvos**, cada um com **nome** e **subtítulo** editáveis (ex.: "Modelo 1 · CDC completo · reforma pesada", "Modelo 2 · CDC sem vestiários", "Modelo 3 · Retrofit leve").
- Lista de modelos com dias úteis, atividades e quantas obras já usaram cada um. Criar modelo: **cópia de um existente** ou **em branco** (só as fases). Também "Duplicar como novo modelo" dentro do modelo. Excluir modelo pede confirmação e tem "Desfazer"; precisa restar ao menos um.
- **Sem versões e sem "publicar":** alterações são salvas no modelo na hora. Obras já iniciadas nunca mudam.
- **Lançar atividade no celular** em assistente de 5 passos, uma pergunta por tela: (1) nome, com sugestões já usadas que preenchem prazo e lembretes; (2) dias úteis, com − / + grandes, atalhos 1–10 e "Dividir em subitens"; (3) **começa depois de quê**, com abas por fase e busca em todas as fases; (4) providências (contratação, locação, compra; pode pular); (5) revisão com prévia D início–D fim e folga/caminho crítico. Editar abre direto na revisão, com "Alterar" por item.
- **Fases editáveis:** renomear (clique no nome), criar fase nova e excluir fase. A exclusão pede confirmação, mostrando quantas atividades saem junto, e tem "Desfazer".
- **Atividades:** incluir em qualquer fase, renomear e remover (com "Desfazer").
- **Subitens:** qualquer atividade pode ficar como está ou receber subitens. Exemplo: Demolições e retiradas → demolição de alvenaria, de forro e de piso.
  - Cada subitem tem nome, prazo e modo: **em sequência** (depois do anterior) ou **em paralelo** (no início da atividade).
  - Com subitens, o prazo da atividade passa a ser **calculado** pelo vão dos subitens.
- Tabela por fase: nome, prazo médio (− / +, ou calculado pelos subitens), predecessoras e **providências padrão** (tipo, descrição e antecedência).
- Gantt com o caminho crítico em turquesa. Ao selecionar uma atividade, as predecessoras aparecem em preto e as sucessoras em preto hachurado.
- Incluir e remover atividades; ligar e desligar predecessoras de **qualquer fase** (anterior ou posterior), desde que não forme ciclo: a lista esconde quem já depende da atividade; incluir e remover providências padrão.
- Versão desktop (tabela + Gantt) é complementar; o fluxo principal é o celular.

### 5.13 Score e Log
- **Menu inferior** Hoje · Obras · Score · Log, igual para Gestor e Equipe de obra. Os avisos e o relógio no cabeçalho da obra abrem o Log direto.
- **Log:** lista por dia (do mais recente ao mais antigo, últimos 90 dias) do que aconteceu: tarefas, pendências e atividades concluídas, reabertas, replanejadas, excluídas etc. Chips: obra, Replanejadas, Atividades, Tarefas, Pendências e Eu. Em Replanejadas há o modo por item. Item **vencido** aparece no **primeiro dia útil** após o prazo, se ainda estava aberto. Item **excluído não aparece** no Log; a linha "Excluída" só aparece para item excluído e depois restaurado. O Log é **só leitura** (04/11/2026): é a foto do que aconteceu; nenhuma linha abre folha de edição nem navega para o item, que se edita nas telas de sempre.
- **Vida do item:** na folha da tarefa, na ficha da atividade e na pendência, a linha do tempo do item (passos) e o resumo "N d.u. além do prazo original · N replanejamentos · N dias aberta".
- **Motivo opcional ao replanejar:** ao mudar o prazo de uma tarefa aberta (folha da tarefa e Minhas ações), campo "Motivo (opcional)", de até 120 caracteres, que aparece no Log.
- **Score 0 a 100 por nome**, em duas abas: **Equipe** e **Prestadores**, com janela de 30 ou 90 dias; o usuário se vê marcado como "você". Só conta item concluído ou vencido na janela; **abaixo de 5 itens não há score**. Na Equipe, toda pessoa com alguma ação atribuída aparece, mesmo sem item no período ("0 ações no período · sem score ainda"). Faixas: 75 ou mais Resolutivo (equipe) / Em dia (prestador), 50 a 74 Regular, abaixo de 50 Atenção. Detalhe com os indicadores em barra, tendência (30 x 90 dias) e "Ações que mais pesaram".
- **Evolução do Score (05/11/2026):** no detalhe de uma pessoa ou de um prestador, o topo é um card com o score grande (cor e selo da faixa), a variação desde ontem ("−10 desde ontem", com ícone) e a linha do **score com que o nome fechou cada dia útil**, com o maior e o menor marcados e o ponto de hoje vazado ("hoje, até agora"). Tocar ou arrastar na linha lê um dia. A janela (30 ou 90) é a mesma do Score e troca no próprio card. O score do dia é gravado pelo app sempre que o Score é calculado; vale o último cálculo do dia e dia passado não muda. Dia sem ninguém abrir o Score fica sem ponto (a linha liga o anterior ao seguinte).
- Equipe: pontualidade 35, conclusão do dia 20 (concluída até o prazo vigente), resposta ao atraso 20, replanejamentos 15, pendências 10. Prestadores: no fim previsto 45, atraso médio 30, com foto 25.
- Escolhas: prazo da atividade = cronograma vigente; "empurrou a fase" descartado; responsável = o atual; obras ativas e concluídas; itens excluídos e prestador em branco ficam fora; providências do pré-obra fora do cronograma aparecem no Log sem prazo.

### 5.14 Gamificação
- Mapa de fases, celebração de fase concluída e conquistas da obra (por exemplo "Canteiro em 2 dias", "Foto em 100% das etapas").
- **XP da equipe** registrado (concluir atividade, resolver pendência, vistoriar, concluir tarefa), mas **sem card de XP na tela inicial**.
- Sem ranking entre pessoas: a comparação é sempre com o modelo.

## 6. Fora de escopo da v1

- **Maquete 3D da obra**: é uma melhoria futura, fora do plano principal (ver §11).

- Valor, orçamento e fornecedor de contratações, locações e compras (outro sistema).
- API oficial do WhatsApp (Cloud API / Groups API) e gateways não oficiais. A v1 usa o link `wa.me`.
- Instagram.
- Custos, medições financeiras e notas fiscais.
- Integração com o WARBRA ou o ioo. Previsto como conector futuro (v2).
- Apontamento de % parcial livre. Na v1, a atividade sem subitens é binária (conclui com ou sem foto); com subitens, o avanço parcial vem dos subitens marcados.
- Calendário de feriados (decisão: ajuste manual).

## 7. Regras de negócio (resumo; detalhe no SPEC)

1. Toda obra é cópia do **modelo escolhido** ao criá-la. Editar a obra não altera o modelo, e editar o modelo não altera obras já criadas. Só o perfil **Gestor** edita modelos.
2. Cronograma em **dias úteis de segunda a sexta, sem cadastro de feriados**. Feriado ou imprevisto se resolve com **ajuste manual** da data de início da atividade (data livre: vale mesmo antes do fim das predecessoras), e as sucessoras acompanham. Mudar o início da obra desloca a obra inteira.
3. **Não existe atividade bloqueada:** qualquer atividade aberta pode ser concluída; dependências só montam o cronograma e lembretes só avisam. Concluir uma atividade com subitens marca os subitens abertos.
4. Atividade é **concluída com ou sem foto**; sem foto fica marcada e pode receber a foto depois.
5. Atividade **atrasada** = não concluída e término previsto já passou.
6. Lembrete **atrasado** = não providenciado e "providenciar até" já passou. Com tarefa aberta vinculada ("Quem cuida · até"), vale o prazo da tarefa: replanejar a data tira o lembrete do atraso, e ele mostra "Providenciar até <nova data> · replanejado (era <data do cronograma>)" (10/11/2026).
7. Pendência só fecha com **foto de depois**.
8. Pendência resolvida vai direto para Resolvidos, com antes e depois.
9. Tarefa tem responsável e prazo; mudar o prazo de tarefa aberta conta como replanejamento.
10. Vermelho só para atraso real; todo o resto usa turquesa, preto e branco.

## 8. Requisitos não funcionais

- **Mobile first** (PWA instalável em iPhone e Android), inclusive a edição de modelos pelo gestor; a visão desktop do modelo (tabela + Gantt) é complementar.
- **Offline em campo:** concluir atividade, apontar e resolver pendência, marcar lembrete e concluir tarefa funcionam sem sinal e sincronizam depois.
- **Performance:**
  - toda ação de toque responde visualmente em < 100 ms (UI otimista);
  - carregamento da obra < 1,5 s em 4G;
  - nenhuma ação do usuário espera o servidor para dar feedback.
  - Lição do sistema "Obra": evitar segundos de espera a cada clique.
- **Fotos:** compressão no aparelho (lado maior até 1600 px, JPEG ~0,75), com data, hora e autor; envio em segundo plano.
- **Auditoria:** quem fez o quê e quando em atividades, lembretes, pendências e tarefas. Nada é apagado de fato (exclusão lógica).
- **Acessibilidade:** contraste AA, alvos ≥ 44 px e estados com texto e ícone, não só cor.
- **Idioma e formatos:** pt-BR; datas "qua 21/10"; valores (se um dia aparecerem) no padrão brasileiro 1.234,56.

## 9. Design

- Design system **CONTRO**: turquesa #54B4B0, preto #181818, branco e opacidades dessas três cores; Nunito Sans.
- **Exceção aprovada:** vermelho #C62828 **somente** para atraso (atividades, lembretes, providências vencidas, ritmo atrasado).
- **Exceção aprovada (04/11/2026):** âmbar `#B45309` só para **vence hoje** (ação com prazo no dia); fundo do card atrasado `#FBEAEA`. Não use âmbar para nada mais.
- Botão primário turquesa com texto preto; secundário preto com texto branco.
- Marca "CONTRO" sempre em maiúsculas. O símbolo definitivo é o vetor aprovado que está na pasta do projeto CONTRO.

## 10. Questões em aberto

| # | Questão | Proposta |
|---|---|---|
| Q1 | ~~Feriados~~ | **Decidido:** sem feriados no sistema; ajuste manual da data pelo usuário |
| Q2 | Peso do % de avanço | Decidido (28/10/2026): peso pela duração do modelo com **% parcial** por atividade (25/50/75; 100% conclui, com ou sem foto) |
| Q3 | ~~Equipe real~~ | **Decidido:** começa com nomes fictícios; nomes digitados viram sugestões e o cadastro se forma com o uso |
| Q4 | Prestador da atividade | Mantido como campo opcional; confirmar se fica |
| Q5 | ~~Vetor do símbolo~~ | **Resolvido:** o vetor aprovado está na pasta do projeto CONTRO |
| Q6 | Prazos médios reais | Substituir os 28 prazos do protótipo pelo histórico das obras CDC antes do piloto |
| Q7 | Quem pode editar o cronograma de uma obra | Gestor e equipe de obra (só a edição de **modelos** é exclusiva do gestor) |
| Q8 | ~~Versões do modelo~~ | **Decidido:** sem versões nem publicação; vários modelos salvos com nome e subtítulo, escolhidos na criação da obra |
| Q9 | ~~Perfis~~ | **Decidido:** só dois perfis, Gestor (tudo) e Equipe de obra (tudo menos editar modelos) |

## 11. Melhorias futuras (fora do plano principal)

Ideias aprovadas como direção, mas que **não entram no desenvolvimento da v1**. Cada uma só começa depois de um estudo de viabilidade aprovado pelo usuário.

### E1 · Maquete 3D da obra
- Cada obra tem uma **maquete 3D da unidade Contorno do Corpo**, aberta pelo ícone de cubo no cabeçalho da obra e pelo card "Maquete 3D" na trilha de fases.
- **Começa cinza:** terreno, casca existente e pilares sólidos em cinza; tudo o que ainda será feito aparece como **peça prevista**, cinza translúcida com contorno tracejado.
- **Cada atividade é uma peça.** Ao concluir com foto, a peça cresce na maquete com animação e ganha cor e material reais: demolição faz as paredes antigas sumirem, contrapiso vira vinílico amadeirado, borracha preta e pista vermelha, fachada ganha a moldura turquesa e o letreiro, os LEDs acendem etc. Peças com etapas mudam de aparência a cada etapa (alvenaria → massa → pintura).
- A câmera vai até a peça recém-montada; +50 XP por peça e +200 XP por fase completa, com celebração. Na entrega, a maquete entra em **modo noite com as luzes acesas** ("Unidade inaugurada").
- Toque numa peça: mostra a atividade, a fase, o status (executada, liberada ou aguardando quem) e a quantidade vinda do executivo; se liberada, "Concluir com foto" direto dali.
- **Linha do tempo:** um controle desliza de "Terreno" a "Inauguração" para ver a unidade evoluindo (prévia; não altera dados). "Voltar para hoje" retorna ao real.
- Vista "Completa" ou "Só térreo" (esconde mezanino, forro e instalações altas), girar automático e recentrar. Gestos: arrastar gira, pinça aproxima.
- **Planta base:** a maquete nasce de um **modelo padrão** construído a partir do projeto executivo CDC (layout, demolição/construção, paginação de piso, forro, mapa de pintura, eixos, luminotécnica, detalhes e fachada). O gestor pode **enviar o PDF do executivo** de uma unidade: o sistema lê as pranchas, propõe ambientes, materiais e quantidades e liga cada elemento a uma atividade; o gestor **confere antes de liberar**.

**Antes de decidir, o estudo precisa responder:**
- **Precisa de IA?** A maquete em si (desenho 3D, animação, cores) roda no celular e não usa IA. IA só entraria na **leitura do PDF do executivo** para montar a maquete de cada unidade.
- **Alternativa sem IA:** uma maquete padrão por modelo de obra (CDC completo, sem vestiários, retrofit leve), montada uma vez e reaproveitada em todas as obras daquele modelo. Custo recorrente zero; perde a fidelidade à planta de cada unidade.
- **Custo com IA:** custo por PDF importado (número de pranchas, resolução e quantas chamadas de visão), custo de armazenamento e tempo de conferência do gestor por unidade.
- **Custo de desenvolvimento:** esforço do editor de peças, da biblioteca de materiais e do motor 3D; impacto no tamanho do app e no desempenho em celulares mais simples.
- **Fonte melhor que PDF:** verificar se os projetistas (ex.: MEP Obras Especiais) entregam DWG ou IFC, que dispensam boa parte da leitura por IA.
- **Valor:** medir no piloto se a maquete aumenta a adesão da equipe (fotos e conclusões no prazo) o suficiente para justificar o custo.

O protótipo já tem a tela navegável (`prototipo/Maquete.dc.html`) para guiar o estudo.
