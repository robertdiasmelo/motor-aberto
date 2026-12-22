# Plano de aprendizagem — do reconhecimento ao raciocínio mecânico

**Status:** em execução — Blocos 1, 2, 3 e 4 concluídos em 22/12/2026; próximo é o Bloco 5 (Mesa de Diagnóstico/casos).
**Data:** 21/12/2026.  
**Escopo:** Quiz, Trilha, Procedimentos, Diagnóstico, **Bancada interativa 3D (desmontar, substituir e remontar)**, Catálogo/3D e modelo de progresso local.

**Relação com os outros documentos:** complementa [roadmap.md](roadmap.md) (Fases 4 e 5), [audit.md](audit.md), [quiz.md](quiz.md), [procedures.md](procedures.md) e [coverage-gol-g2.md](coverage-gol-g2.md). Não altera a regra de ouro: nada vira `verified` sem conferência humana/física.

---

## 1. Resumo executivo

O Motor Aberto já tem uma base rara: catálogo técnico rastreável, 3D interativo, procedimentos, diagnósticos e uma trilha guiada. O problema agora não é falta de conteúdo, e sim **o que o usuário é convidado a fazer com ele**. Hoje o quiz testa principalmente reconhecimento de nomes; a trilha mede leitura e cliques; os procedimentos medem seguir uma sequência visível; os diagnósticos medem marcar uma lista. O usuário reconhece a resposta, mas ainda não precisa **decidir com evidência, prever consequência, explicar um mecanismo, desmontar, substituir uma peça nem remontar com segurança**.

A proposta deste plano é transformar o app em um **laboratório de raciocínio mecânico baseado em evidências e prática de bancada**. A experiência central deixa de ser “Qual peça é esta?” e passa a ser:

> **Caso → evidências → hipóteses → próxima decisão → consequência → desmontar / substituir / remontar com segurança → verificação → feedback explicado → domínio → revisão espaçada.**

O aluno não para no diagnóstico: ele entra na **Bancada Interativa**, remove fixadores e componentes, identifica a falha, troca ou corrige a peça, aplica vedação/consumíveis, remonta na ordem e no torque corretos, executa as verificações finais e vê o resultado no próprio modelo 3D do veículo. O mesmo motor de competências, itens, evidências, regras de bancada e domínio alimentará todas as áreas — não apenas o quiz. O diferencial não é um chatbot nem uma trilha de vídeos: é um ciclo integrado de aprendizagem prática, local-first, rastreável nas fontes e conectado ao carro, ao 3D, aos procedimentos e aos diagnósticos reais do Gol G2.

**Princípio editorial do plano:** uma pergunta boa não é a que esconde a resposta com palavras difíceis; é a que exige uma operação mental útil (interpretar, prever, escolher, justificar, diagnosticar ou agir com segurança) e dá feedback que muda o entendimento de quem errou.

---

## 2. Diagnóstico do estado atual

### 2.1 Quiz

**Como funciona hoje**

- `apps/web/src/quiz/quiz.ts` gera 10 perguntas por rodada combinando 5 tipos fixos: função → peça, peça → montagem, apelido → peça, “qual não pertence” e peça → sistema.
- As opções são nomes sorteados do catálogo inteiro. A explicação repete a resposta correta e o trecho de origem.
- `QuizView.tsx` mostra acerto/erro, uma explicação e guarda apenas o melhor placar (`quiz-best`).

**Problemas concretos**

1. **A resposta está na pergunta.** Perguntas como “Qual peça tem a função: …?” usam a própria descrição da peça como enunciado e os nomes das peças como opções; em muitos casos o nome/termo técnico aparece no texto da função, no apelido ou em palavras cognatas. O mesmo vale para “Qual peça também é chamada de ‘X’?” e “A qual sistema pertence a peça ‘Nome que denuncia o sistema’?”.
2. **Distratores não são plausíveis.** Ao sortear opções do catálogo inteiro, é comum cair “Pneu” ao lado de “Bomba de combustível”. O usuário elimina por absurdo sem saber mecânica.
3. **Só há reconhecimento/nível “lembrar”.** Não há interpretação de medição, previsão de consequência, escolha de teste, ordem de diagnóstico, uso de ferramenta, torque/folga em contexto, segurança ou transferência entre sistemas.
4. **Sem diagnóstico de erro.** O feedback só confirma a correta; não explica por que cada distrator é errado nem qual concepção equivocada ele revela.
5. **Sem dificuldade, competência ou adaptação.** Não existe mapa de habilidades, pré-requisitos, seleção por domínio, repetição espaçada nem revisão de erros. O placar 10/10 não diz se a pessoa entende refrigeração, ignição ou segurança de freios.
6. **Sem ligação real com a prática.** Acertar uma pergunta não leva a um caso, procedimento ou verificação; o erro não volta em revisão nem altera a trilha.
7. **Sorte e repetição.** A seleção aleatória de peças pode concentrar tópicos fáceis e deixar sistemas inteiros sem avaliação; a mesma pergunta pode reaparecer sem variação de contexto.

### 2.2 Trilha guiada

**Como funciona hoje**

- `guided-path.json` tem 10 etapas de leitura com resumo, explicação, analogia, objetivos, checkpoint em texto aberto e botões de ação (`part`, `system3d`, `procedure`, `diagnostic`, `quiz`).
- O botão “Concluir etapa e avançar” marca a etapa como concluída independentemente de qualquer recuperação ou prática.

**Problemas**

- O checkpoint é uma pergunta retórica sem feedback; não há evidência de compreensão.
- O avanço é manual e linear; não usa pré-requisito, erro ou domínio para decidir o próximo passo.
- As ações abrem conteúdo, mas não fecham o ciclo com uma tarefa ou verificação.
- “Explorado”, “entendido” e “praticado” convivem com o domínio de sistema, mas a trilha não alimenta esse mapa com evidências de aprendizagem.

### 2.3 Procedimentos

**Como funciona hoje**

- `ProceduresView.tsx` mostra etapas lineares com instrução, peças, ferramentas, aviso e verificação; o modo desafio embaralha os títulos das etapas e pede a ordem.
- O melhor resultado do desafio fica salvo por procedimento.

**Problemas**

- O modo desafio testa ordem de títulos visíveis, não decisão técnica. Não pergunta qual ferramenta usar, qual torque aplicar em qual fixador, o que verificar antes de avançar, qual leitura é aceitável ou o que acontece se o passo for feito errado.
- Não há consequência simulada, ramificação por erro nem recuperação guiada.
- Não há vínculo entre o que foi praticado no procedimento e as competências de Segurança/Execução no mapa de domínio.
- Os procedimentos existentes já têm dados ricos (tools, torque, verification, warning, technicalFacts), mas eles não são usados como avaliação.

### 2.4 Diagnóstico

**Como funciona hoje**

- `diagnostics.json` traz 34 árvores de verificação ordenadas; `DiagnosticsView.tsx` permite marcar cada verificação como concluída e guardar o progresso.
- O simulador de compressão foi o primeiro passo de ferramenta interativa, mas ainda é isolado do raciocínio diagnóstico.

**Problemas**

- A árvore já vem ordenada: o usuário segue a lista, não decide qual evidência coletar primeiro, qual teste é mais barato/seguro ou como uma leitura descarta hipóteses.
- Não há caso com hipótese inicial, evidências conflitantes, red herrings, custo de teste, risco de ação errada ou relatório final.
- O diagnóstico termina no checklist/relatório: o aluno não remove um fixador, não abre a tampa, não substitui a peça, não aplica junta/vedação e não remonta/testa o resultado.
- O conhecimento de diagnóstico não é avaliado nem ligado ao quiz/trilha; o simulador de compressão não conversa com os checklists.

### 2.5 Catálogo e 3D

- A ficha da peça tem explicação, analogia, fatos técnicos, kits, relações, 3D e prévia; é excelente para consulta, mas **passiva** para aprendizagem.
- Não há “saída” após ler uma ficha (uma pergunta curta, um caso relacionado ou uma aplicação para verificar se entendeu).
- O 3D é uma vitrine poderosa de inspeção, mas **não permite intervenção**: não dá para desparafusar, remover, desconectar, extrair uma peça, trocar, instalar, apertar em sequência/torque e remontar. O aluno vê o sistema, mas nunca pratica a ordem, a ferramenta, a fixação e as consequências de uma ação.

### 2.6 Transversal

- Progresso fragmentado em várias chaves (`quiz-best`, `completed-procedures`, `challenge-best`, `diagnostic-checks`, `guided-path-progress`), sem modelo único de competência.
- Não há taxonomia de habilidades, banco de itens com metadados de qualidade, tags de misconception, regras de dificuldade nem revisão espaçada.
- Não há métricas locais de aprendizagem (por escolha de design, sem telemetria), mas também não há resumo que ajude o próprio usuário a saber o que revisar.

---

## 3. Princípios de produto e aprendizagem

1. **Aprender é recuperar, decidir e transferir.** O app deve pedir predição, interpretação, escolha justificada, diagnóstico e execução segura — não apenas reconhecimento de nomes.
2. **Zero pista e zero trivia.** O enunciado nunca contém o termo-resposta; distratores são do mesmo universo funcional; a dificuldade vem da operação mental, não de vocabulário obscuro.
3. **Contexto antes da pergunta.** Em diagnóstico e procedimentos, o usuário recebe um caso/evidência e precisa escolher o próximo passo; a resposta não é um verbete fora de situação.
4. **Feedback que ensina.** Toda alternativa explica por que está certa ou errada; o erro revela uma concepção equivocada e indica exatamente onde revisar (ficha, kit, fato técnico, procedimento, diagnóstico, cena 3D).
5. **Domínio, não pontuação.** O objetivo é dominar competências por sistema e por operação (identificar, entender, diagnosticar, executar com segurança). Placar é secundário; não há ranking, streak punitivo nem competição vazia.
6. **Verdade rastreável.** Só fatos com fonte e status adequado entram em avaliação. `to-confirm` não vira resposta fechada: vira “o que conferir na unidade” ou fica fora da pontuação. Toda explicação cita a fonte e o limite de confiança.
7. **Local-first e privacidade.** Modelo do aprendiz, revisões, caderno de evidências e relatórios ficam no `localStorage`, entram no backup/exportação existente e nunca são enviados automaticamente. Sem login, sem servidor, sem telemetria.
8. **Acessibilidade e mobile-first.** Alvos ≥ 44 px, teclado completo, leitor de tela, `aria-live` para resultados, contraste AA, sem depender só de cor, `prefers-reduced-motion`, linguagem simples e tom adulto/profissional. Sem pressão de tempo por padrão.
9. **Orçamento e desempenho.** Novos motores e bancos de conteúdo entram em chunks lazy e respeitam os gates de orçamento (shell < 150 KB gzip, conteúdo < 255 KB, CSS < 17,5 KB; revisar limites com justificativa medida se necessário).
10. **Nada de conteúdo inventado por IA em runtime.** A autoria é curada e versionada; templates determinísticos só podem combinar fatos estruturados já revisados e passam por lint de qualidade. Sem “chatbot que sabe tudo” sem fonte.
11. **Aprender também é mão na massa.** Diagnóstico só fecha quando o aluno consegue executar o reparo em um ambiente seguro: remover fixadores/peças na ordem certa, substituir o componente, vedar, remontar com torque/sequência e verificar o resultado. A bancada interativa ensina erro e recuperação, não só acerto.

---

## 4. O diferencial: Laboratório de Casos de Bancada

O nome de trabalho é **Mesa de Diagnóstico** (também pode ser apresentado como **Plantão de Oficina** ou **Casos de Bancada**; decisão de produto em aberto). É a experiência integrada que não existe nos quizzes educativos comuns:

1. **Caso com contexto de oficina.** O usuário recebe um caso curto (ex.: “Gol 1.6 CFI 1995, motor quente em marcha lenta irregular; cliente diz que piorou após lavagem do motor. Você tem 20 minutos e ferramentas básicas.”), com restrições explícitas de tempo, ferramentas, segurança e custo.
2. **Evidências coletáveis.** O usuário escolhe quais observações/medições fazer (visual, multímetro, compressão, pressão de óleo, temperatura, vazamento, teste com óleo etc.). Cada escolha consome tempo/custo e devolve um resultado verossímil, rastreável e, quando não houver valor consolidado nas fontes, explicitamente qualitativo (“há tensão / não há tensão”, “sem referência numérica validada”).
3. **Quadro de hipóteses vivo.** As hipóteses possíveis ficam visíveis em três estados — possível, provável, descartada — e cada evidência mostra por que reforça ou elimina uma hipótese. O usuário pratica raciocínio bayesiano qualitativo, sem falsa precisão estatística.
4. **Decisão e consequência.** Antes de condenar uma peça ou executar um passo, o usuário escolhe a próxima ação. O app mostra a consequência técnica e de segurança (inclusive quando a ação correta é “pare e encaminhe” ou “não teste assim”).
5. **Bancada interativa 3D.** O aluno realmente mexe no carro virtual: seleciona a ferramenta, remove parafusos/porcas/grampos, desconecta mangueiras e conectores, retira a peça, identifica a falha, troca/repara, instala junta/vedação/consumível, remonta na ordem certa, aplica torque/ângulo e roda as verificações finais. O modelo 3D deixa de ser só visualização e passa a responder ao estado de montagem.
6. **Fechamento com relatório.** O caso termina em um diagnóstico fundamentado e um pequeno relatório local: hipótese final, evidências usadas, testes desnecessários, red flags de segurança, próximo passo recomendado, o que foi desmontado/substituído/remontado, sobras ou erros de torque e fontes. Exportável em texto/CSV para levar ao mecânico.
7. **Caderno de evidências.** Durante casos, procedimentos e bancada, o usuário registra achados e decisões; o caderno local guarda o raciocínio, sugere revisões e entra no backup. Isso transforma o app em ferramenta de estudo _e_ de preparação para a conversa real com o profissional.
8. **Ciclo de domínio entre módulos.** Errou um item sobre mistura pobre? O app mostra a ficha, o kit, o trecho do procedimento e o caso relacionado; agenda uma variação para depois; a próxima sessão mistura revisão vencida + habilidade fraca + desafio de transferência. A trilha, os procedimentos, a bancada e o 3D usam o mesmo modelo de competências.

**Por que é diferente do mercado:** não é um quiz de perguntas soltas, nem um curso em vídeo, nem um simulador 3D de vitrine sem consequência, nem um jogo de física genérico, nem um chat de IA sem fonte. É a combinação de **conteúdo técnico real e rastreável + raciocínio diagnóstico + execução manual de desmontagem/substituição/remontagem com regras de torque, ordem e segurança + domínio local explicável**, tudo dentro do mesmo carro e do mesmo catálogo. Simuladores de desmontagem existem em jogos/treinamentos industriais; a combinação com um catálogo veicular educativo rastreável, diagnóstico por evidências, procedimentos reais do 1995 e progresso local é o que não encontramos no mercado.

---

## 5. Arquitetura pedagógica e de conteúdo

### 5.1 Competências e progressão

Cinco competências transversais, cada uma com objetivos por sistema:

| Competência                | O que o usuário consegue fazer                                               | Evidência de domínio                                                                                       |
| -------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Identificar**            | Localizar peça/sistema e reconhecer função no contexto do carro              | Acerto em itens visuais/3D e de localização com distratores do mesmo sistema                               |
| **Entender**               | Explicar causa-efeito, princípio de funcionamento e interação entre sistemas | Predizer consequência, escolher melhor explicação, relacionar falha × sintoma                              |
| **Diagnosticar**           | Escolher evidência, interpretar leitura, descartar hipóteses e concluir      | Casos de bancada com diagnóstico correto, testes necessários e sem ação insegura                           |
| **Executar com segurança** | Escolher ferramenta, torque, ordem, verificação e conduta segura             | Decisões em procedimentos e mini-simulações com consequência                                               |
| **Reparar e remontar**     | Desmontar, substituir/reparar e remontar no 3D com ordem, torque e cuidado   | Bancada concluída com zero fixador sobrando, sequência/torque corretos, sem ação insegura e teste final ok |

Cada objetivo recebe um `skillId` estável (ex.: `skill.cooling.mixture_ratio`, `skill.ignition.no_start_evidence`, `skill.brakes.torque_safety`) e pode ter pré-requisitos. O mapa de domínio da barra lateral deixa de ser só explorado/entendido/praticado e passa a refletir essas competências (com detalhe no painel “Sua trilha”).

### 5.2 Taxonomia de itens e casos

Substituir os 5 tipos atuais por um conjunto de operações cognitivas. Todos podem existir como item avulso (sessão rápida) ou como passo de caso.

| Tipo                 | Operação mental                                         | Exemplo de enunciado (resumo)                                                              | Como construir distratores                                                      |
| -------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| `evidence-reading`   | Interpretar observação/medição                          | “Compressão medida: 11,2 / 10,8 / 6,1 / 11,0 bar. O que esses dados permitem afirmar?”     | Leituras alternativas do mesmo sistema, erros de unidade, conclusões apressadas |
| `next-test`          | Escolher o próximo teste mais útil/seguro/barato        | “Luz de óleo acesa com motor quente; manômetro em 0,8 bar a 2000 rpm. Qual próximo passo?” | Testes caros/invasivos, trocar peça sem medir, ignorar segurança                |
| `hypothesis-match`   | Hipótese × conjunto de evidências                       | “Marcha lenta irregular após lavagem do motor. Qual hipótese é mais compatível?”           | Hipóteses de outros sistemas, causa que não explica o momento do sintoma        |
| `cause-effect`       | Predizer consequência de falha/ação                     | “Se a válvula termostática travar fechada, o que se observa?”                              | Efeitos opostos, sintomas de outro sistema, exagero                             |
| `order`              | Ordenar diagnóstico ou execução com dependências        | “Qual sequência de verificação evita retrabalho e risco?”                                  | Ordens plausíveis que pulam pré-requisito ou segurança                          |
| `measurement-spec`   | Julgar valor contra faixa/tolerância                    | “Folga/leitura X está dentro do esperado para a unidade?”                                  | Valores da mesma grandeza, confundir unidade, limites de outra versão           |
| `safety-trap`        | Reconhecer risco e conduta proibida                     | “Motor quente; qual ação é insegura?”                                                      | Ações tecnicamente eficazes porém perigosas, procedimentos incompletos          |
| `cross-system`       | Integrar dois sistemas                                  | “Por que uma entrada falsa de ar pode afetar marcha lenta e consumo?”                      | Explicações de um sistema só, relações sem nexo                                 |
| `visual-3d`          | Localizar/selecionar peça no contexto 3D                | “Toque no componente que regula a pressão de combustível.”                                 | Peças vizinhas do mesmo sistema/montagem                                        |
| `procedure-decision` | Decidir ferramenta, torque, ordem ou verificação        | “Qual ferramenta e torque para os parafusos M6 do cárter?”                                 | Ferramentas erradas, torques de outro fixador, “apertar até sentir”             |
| `case-step`          | Avançar um caso com evidências acumuladas               | “Diante do resultado X, qual a próxima coleta de evidência?”                               | Ações prematuras, testes desnecessários, ignorar red flag                       |
| `bench-safety`       | Reconhecer pré-condição de segurança antes de mexer     | “Motor quente; o que fazer antes de abrir o circuito de arrefecimento?”                    | Ações apressadas, drenar sem aliviar pressão, soltar mola sem compressor        |
| `bench-fastener`     | Escolher ferramenta/ordem/torque e soltar fixador no 3D | “Solte e organize os parafusos da tampa na ordem correta.”                                 | Ferramenta errada, bit/torque errado, pular fixador, soltar em ordem que empena |
| `bench-part`         | Remover/substituir/instalar componente no 3D            | “Retire a tampa, troque a junta e recolocar sem deixar peça sobrando.”                     | Remover sem desconectar/pré-requisito, instalar junta errada, esquecer fixador  |
| `explain-choice`     | Escolher a melhor explicação entre hipóteses            | “Qual explicação descreve melhor o que aconteceu?”                                         | Explicações plausíveis, porém incompletas ou que contradizem a evidência        |

Regras de dificuldade: dificuldade não é “nome difícil”; é (a) número de hipóteses concorrentes, (b) grau de proximidade dos distratores, (c) necessidade de combinar evidências, (d) custo/risco da decisão. Um item de nível 1 pode ser diagnóstico simples desde que as opções sejam plausíveis e o enunciado não entregue a resposta.

### 5.3 Regras duras anti-trivialidade

Validadas em lint e testes, não apenas recomendadas em guia:

1. O enunciado não contém o texto da alternativa correta nem um sinônimo exclusivo dela (comparação normalizada sem acento/caixa).
2. Distratores de itens conceituais pertencem ao mesmo sistema, montagem ou família funcional da correta; itens de outros sistemas só entram quando o erro for pedagogicamente plausível (ex.: confusão entre conceitos vizinhos).
3. Quatro opções (ou três em casos com restrição explícita), mesma categoria gramatical, tamanho médio balanceado (razão entre maior e menor ≤ 1,25, salvo termo técnico inevitável); a correta não é sistematicamente a mais longa.
4. Proibidos “todas/nenhuma das acima” e pistas absolutas (“sempre”, “nunca”, “apenas”) quando forem atalho de eliminação.
5. Cada distrator tem um `misconception` e uma explicação própria do porquê está errado.
6. A explicação geral não é uma cópia do enunciado: deve dizer por que a correta é correta, por que a errada escolhida falha e qual conceito revisar.
7. Dados numéricos respeitam unidade, tolerância e status da fonte. `to-confirm` não entra em gabarito fechado; no máximo vira pergunta de “o que conferir na unidade” sem pontuação.
8. Distribuição de respostas corretas equilibrada na sessão (posições A–D), sem padrão previsível; embaralhamento determinístico por seed para testes.
9. Sem repetição de item/competência na mesma sessão; variações de superfície só depois de intervalo e com contexto/valores diferentes.
10. Reconhecimento puro (nome → função ou função → nome) fica limitado a **≤ 20%** de uma sessão e nunca é a única evidência de domínio de um sistema.

### 5.4 Esquema de dados proposto

Novos schemas em `packages/schema` (arquivos próprios, versionados, validados pelo content lint):

```ts
type LearningSkillSchema = {
  id: string; // "skill.cooling.mixture_ratio"
  systemId: string;
  title: string;
  description: string;
  prerequisiteIds: string[];
};

type LearningOptionSchema = {
  id: string;
  text: string;
  correct: boolean;
  misconception?: string; // obrigatório para distratores
  feedback: string; // por que esta opção está certa/errada
  contentRefs?: string[]; // partId, kitId, stepId, checkId, systemId
  sourceIds?: string[];
};

type LearningItemSchema = {
  id: string;
  vehicleId: string;
  systemId: string;
  kind: LearningItemKind; // tabela 5.2
  skillIds: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  prompt: string;
  context?: string; // cenário/evidência quando houver
  evidence?: LearningEvidenceSchema[];
  options: LearningOptionSchema[];
  explanation: string;
  sourceIds: string[];
  status: "draft" | "reviewed" | "verified";
  confidence: "low" | "medium" | "high";
  tags: string[];
};

type DiagnosticCaseSchema = {
  id: string;
  vehicleId: string;
  systemIds: string[];
  title: string;
  scenario: string;
  constraints: { minutes?: number; tools?: string[]; safety?: string[] };
  hypotheses: Array<{ id: string; label: string; correct?: boolean; note?: string }>;
  evidence: Array<{
    id: string;
    kind: "visual" | "multimeter" | "compression" | "pressure" | "temperature" | "leak" | "other";
    label: string;
    cost: 1 | 2 | 3;
    result: string;
    interpretation?: string;
    sourceIds: string[];
    confidence: "low" | "medium" | "high";
    requires?: string[]; // ferramenta/pré-requisito
  }>;
  conclusion: { correctHypothesisId: string; explanation: string; nextStep: string };
  sourceIds: string[];
  review: { status: "draft" | "reviewed" | "verified"; notes?: string };
};

/** Plano executável da bancada interativa; referencia peças, kits, fixadores e passos reais. */
type BenchProcedureSchema = {
  id: string;
  vehicleId: string;
  sourceProcedureId: string; // procedimento guiado que fundamenta a bancada
  systemId: string;
  title: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  preconditions: Array<{
    id: string;
    label: string; // motor frio, apoiar em cavaletes, desconectar bateria, aliviar pressão...
    required: boolean;
    failureConsequence: string;
    contentRefs?: string[];
  }>;
  nodes: Array<{
    id: string;
    kind: "part" | "fastener" | "connector" | "hose" | "cap" | "fluid" | "tool_step";
    label: string;
    partId?: string; // contrato partId existente quando houver nó de peça
    kitItemId?: string; // item de kit/fixador vinculado no conteúdo
    nodeName?: string; // nó do GLB ou prefixo part.*
    anchor?: {
      position?: [number, number, number];
      axis?: [number, number, number];
      rotation?: [number, number, number];
      view?: "engine" | "vehicle";
    };
    requiresRemoved?: string[]; // dependências de acesso/desconexão/suporte
    tool: string;
    quantity?: number;
    torque?: { value: string; unit: string; stages?: string[]; sequence?: string; angle?: string };
    removal: string; // ação de desmontagem/desconexão
    install?: string; // ação de montagem/substituição
    replacementPartId?: string;
    consumableIds?: string[];
    consumeOnRemoval?: boolean;
    inspect?: string[];
    status: "reviewed" | "to-confirm";
    sourceIds: string[];
  }>;
  finalChecks: Array<{
    id: string;
    label: string; // sem fixador sobrando, nível correto, sem vazamento, teste funcional...
    expected: string;
    contentRefs?: string[];
  }>;
  sourceIds: string[];
  review: { status: "draft" | "reviewed" | "verified"; notes?: string };
};
```

`ProcedureStepSchema` ganha campos opcionais `decisions[]` (tipo `tool`, `torque`, `order`, `verification`, `safety`), com opções, feedback, consequência e `contentRefs`. Itens, casos e bancadas podem referenciar `partIds`, `stepIds`, `checkIds`, `kitItemIds` e `sourceIds`. Os schemas devem manter retrocompatibilidade com o conteúdo atual e permitir que procedimentos/trilha existentes funcionem sem decisões até serem enriquecidos. O `BenchProcedureSchema` só pode declarar `torque` vindo de fato/fonte `reviewed`; valores `to-confirm` viram etapa “conferir na unidade” sem pontuação fechada.

Arquivos propostos:

```text
content/vehicles/gol-1995-cli-16/learning/
  skills.json
  items/engine.json          # ou um arquivo por sistema
  items/cooling.json
  ...
  cases/cooling.json
  cases/ignition.json
  ...
  bench/engine.json          # planos executáveis da bancada interativa
  bench/brakes.json
  ...
```

### 5.5 Autoria e pipeline de qualidade

- **Curadoria primeiro:** os primeiros itens e casos são escritos à mão a partir do conteúdo já revisado (`parts`, `technicalFacts`, `procedures`, `diagnostics`, `sources`). Nenhum fato novo sem fonte.
- **Templates determinísticos só depois do piloto:** geradores (ex.: variação de leituras de compressão dentro da faixa; trocar sistema/peça mantendo a regra) só podem usar fatos estruturados revisados e precisam passar pelo mesmo lint e por testes de propriedades. O gerador atual de quiz é aposentado ou, no máximo, mantido como “aquecimento” opcional depois de reescrito com pools plausíveis e regras anti-leak.
- **Lint dedicado (`learning-lint`)** no `content:lint`: IDs únicos, referências válidas, fontes existentes, explicação e misconception dos distratores, pelo menos uma habilidade por item, `status != draft` para entrar em sessão, proibição de `to-confirm` como gabarito, limite de tamanho de opções, heurística de vazamento da resposta, equilíbrio de posições ao montar sessão, cobertura mínima por sistema. Para bancada: validar que todo `partId`, `kitItemId`, `nodeName`/âncora e `sourceProcedureId` existem; grafo de dependências sem ciclos e com todos os pré-requisitos; todo `node` tem ferramenta e ação; `finalChecks` referenciam peças/refs válidas; torque só de fonte `reviewed`; nenhum passo crítico de segurança sem consequência.
- **Bancada não é física livre:** o motor de bancada é uma máquina de estados dirigida por dados (`BenchProcedureSchema`), com regras explícitas de pré-requisito, ferramenta, ordem, torque, consequência e recuperação. Nada de simulação física aberta que permite estados impossíveis ou softlock.
- **Revisão humana:** itens/casos nascem `reviewed` após conferência contra fonte; `verified` só com revisor/data/evidência, seguindo o mesmo padrão do conteúdo. Casos que dependem de leitura física (ex.: código do motor, presença de opcional) ficam condicionados e avisam “confirmar na unidade”.
- **Origem e créditos:** textos, cenários e explicações são autorais; manuais e catálogos entram como referência factual com citação, nunca como perguntas copiadas.

### 5.6 Modelo do aprendiz local-first

Chave nova versionada: `motor-aberto:learning-v1` (incluída no backup/exportação existente). Estrutura conceitual:

```ts
type LearnerModel = {
  version: 1;
  vehicleId: string;
  skills: Record<
    skillId,
    {
      mastery: number; // 0–100, explicável
      evidenceCount: number;
      correctCount: number;
      lastPracticedAt: string; // ISO
      nextReviewAt: string; // ISO local
      misconceptions: Record<string, number>;
    }
  >;
  items: Record<
    itemId,
    { exposures: number; correct: number; lastResultAt?: string; nextReviewAt?: string }
  >;
  cases: Record<caseId, { attempts: number; bestScore?: number; completedAt?: string }>;
  bench: Record<
    benchId,
    {
      attempts: number;
      completedAt?: string;
      safetyViolations: number;
      leftoverParts: number;
      wrongTorqueCount: number;
      reworkCount: number;
      bestScore?: number;
    }
  >;
  sessions: Array<{
    id: string;
    startedAt: string;
    finishedAt?: string;
    skillDeltas: Record<string, number>;
  }>; // resumo local curto, sem PII
};
```

- **Atualização de domínio:** acerto aumenta a estimativa; erro reduz e registra a misconception; repetição espaçada usa intervalos crescentes (ex.: 10 min → 1 dia → 3 dias → 7 dias → 21 dias → 60 dias), com ajuste para baixo após erro. A curva exata é parâmetro de produto e será calibrada com uso real, sem telemetria.
- **Seleção de sessão:** prioridade para revisões vencidas → habilidades mais fracas do sistema escolhido → 1–2 itens de transferência/desafio → aquecimento leve se necessário. Alvo de sucesso ~75–85% para manter desafio produtivo sem frustração.
- **Explicabilidade:** “Por que estes itens?” mostra habilidades fracas e revisões vencidas. O usuário pode escolher “sessão rápida”, “revisão” ou “caso de bancada”.
- **Níveis visíveis:** por competência/sistema — Não iniciado → Reconhece → Entende → Diagnostica → Executa com segurança → Repara e valida. Sem badges infantis; selo discreto e critério claro.
- **Estado da bancada:** cada tentativa pode ser retomada (rascunho local versionado) com botão “Recomeçar do zero”; eventos de segurança e sobras entram no modelo local e no relatório, nunca em telemetria.
- **Privacidade:** tudo local; nenhuma métrica sai do aparelho; opção de limpar ou exportar o histórico de aprendizagem junto do backup geral.

---

## 6. Redesenho por módulo

### 6.1 Quiz → Desafio de Raciocínio

**Estrutura da sessão**

- Modos: **Sessão rápida** (8–10 itens mistos), **Revisão** (itens vencidos/erros anteriores) e **Caso de bancada** (3–5 passos com evidências).
- Cada questão: contexto curto + pergunta; sem dicas antes da resposta; ao escolher, mostra feedback por alternativa, explicação geral, misconception e links “Ver na ficha/kit”, “Abrir no 3D”, “Ver procedimento”, “Ver diagnóstico”.
- Resultado: acertos, **mapa de competências por sistema**, itens para revisar, próximo passo recomendado (“revisar selo X”, “fazer caso de arrefecimento”). Não mostrar só “10/10”.
- Acessibilidade: opções como radio/button acessível, foco no feedback, `aria-live`, teclado, sem timer padrão; opção “sem pressa” por padrão.

**Exemplos de mudança de qualidade**

- **Antes (reconhecimento óbvio):** “Qual peça tem a função: ‘Cobre o topo do cabeçote, protege o comando e retém o óleo’?” com opções “Tampa de válvulas / Pneu / Buzina / Radiador”.
- **Depois (raciocínio):** “Após a troca da junta da tampa de válvulas, o mecânico aperta os parafusos com 15 Nm porque achou essa referência em uma tabela; dias depois há vazamento e a tampa está deformada. Qual é a explicação mais provável e o que fazer?”
  - Opções plausíveis: torque de referência da tampa é 10 Nm em cruz/duas etapas e a deformação pede conferir a peça; a junta seca e o cárter; o excesso de torque reduziu a vedação e a tampa deve ser inspecionada/substituída se deformada; apertar mais para “vencer a folga”.
  - Fonte: divergência já documentada em `technical-data.md`/ficha da tampa; status `reviewed`.
- **Depois (leitura de evidência):** “Compressão medida nos 4 cilindros: 11,2 / 10,8 / 6,1 / 11,0 bar. Qual é a leitura mais correta e o próximo passo?” com foco no cilindro 2 fora do mínimo, teste a seco × óleo e investigação de junta/anel/válvula — conecta ao simulador de compressão e às fontes já existentes.

**Retirada do gerador trivial**

- A rota padrão do quiz passa a usar o banco curado/adaptativo. O gerador atual pode ser removido após a migração; se algo for mantido como aquecimento, deve obedecer às mesmas regras de plausibilidade, não vazar resposta e ficar fora das métricas de domínio.

### 6.2 Trilha → Missões de domínio

- Cada etapa vira uma **missão** com três partes: _entender_ (leitura curta/analogia), _experimentar_ (ficha/3D/procedimento/diagnóstico) e _provar_ (1–2 itens de recuperação/transferência).
- “Concluir etapa” só libera após o usuário responder a verificação da missão; erro mostra feedback e permite nova tentativa; não bloqueia para sempre nem pune.
- O checkpoint aberto atual vira “Pense e explique” com “Ver uma boa resposta” (autoavaliação) e, quando possível, uma pergunta de múltipla escolha bem desenhada como evidência.
- A ordem deixa de ser rígida para quem já demonstra domínio: o mapa de missões recomenda a próxima habilidade fraca/pré-requisito, e “Continuar de onde parei” escolhe a missão devida no modelo local.
- A conclusão da trilha exibe mapa de competências conquistadas e encaminha para o caso de bancada do sistema, não apenas para um quiz aleatório.

### 6.3 Procedimentos → Execução com decisões e consequências

- Cada passo crítico ganha uma **decisão** opcional: ferramenta correta, torque/medida dentro da tolerância, ordem segura, verificação antes de avançar ou conduta em imprevisto.
- Resposta errada mostra **consequência** (“apertar M6 do cárter a 60 Nm deforma a tampa/rosca”), segurança e como corrigir; depois permite tentar novamente. O registro guarda quais decisões falharam.
- Modos: **Guiado** (instrução visível), **Desafio de execução** (instrução oculta, dicas progressivas opcionais) e **Revisão** (refazer só decisões erradas).
- Resultado por procedimento: segurança, especificações, ordem e autonomia; ligação com as competências de Execução e Segurança.
- Começar pelas decisões de maior valor pedagógico/segurança: tampa de válvulas (torque 10 Nm e sequência), cárter (20 Nm em cruz, M6), correia dentada (sincronismo e 2 giros), velas (folga/torque), freios (sangria, torque de roda, segurança), arrefecimento (mistura/nível/motor frio) e óleo (bujão 30 Nm, anel novo, quantidade).
- Compatibilidade: procedimentos sem decisões continuam funcionando; decisões são dados versionados no conteúdo e validadas pelo content lint.

### 6.4 Diagnóstico → Árvores de evidência e casos simulados

- Manter as 34 árvores atuais como **roteiro de referência** e usá-las para construir casos avaliáveis.
- Evoluir `DiagnosticCase`: sintoma + hipóteses + conjunto de evidências/testes com custo, risco e resultado; painel de hipóteses possível/provável/descartada; evidências coletadas; decisão final.
- Classificar evidências: observação visual, multímetro (qualitativo ou numérico quando houver valor revisado), compressão (reusa motor do simulador), pressão de óleo, temperatura, vazamento, teste com óleo etc. Sempre mostrar fonte/status e “sem referência numérica validada” quando aplicável.
- Avaliação do caso: diagnóstico final correto, evidências necessárias coletadas, custo/tempo dentro do razoável, nenhuma ação insegura, justificativa selecionada. Sem penalizar exploração saudável.
- “Modo livre” para explorar a árvore sem pontuação e “Modo caso” pontuado; deep link `?aba=diagnostico&caso=<id>`.
- Conectar o simulador de compressão existente como uma das evidências coletáveis do caso, não mais um bloco isolado.
- **Multímetro simulado** entra depois, com dados/resistências apenas onde houver fonte; enquanto isso, usar verificações qualitativas (continuidade, presença de tensão, terra) explicitamente marcadas.

### 6.5 Bancada interativa 3D — desmontar, substituir, remontar e testar

É o coração da prática de reparo: depois de interpretar evidências e concluir o diagnóstico, o aluno executa o serviço no carro virtual. A bancada também pode ser aberta diretamente a partir de um procedimento ou por deep link (`?bancada=<benchId>`, `?aba=diagnostico&caso=<id>&bancada=1`).

**Fluxo do aluno**

1. **Preparação e segurança.** Antes de tocar no carro: checklist obrigatório (motor frio, veículo apoiado em macacos/cavaletes, bateria desconectada quando aplicável, sistema despressurizado, EPI, local ventilado). Tentar avançar sem a pré-condição mostra parada de segurança com explicação e consequência — não pontua como ação válida.
2. **Desmontagem.** O aluno escolhe a ferramenta (soquete/chave, alicate, chave de fenda, torquímetro etc.) e toca nos fixadores/conectores/mangueiras/peças na cena ou na lista acessível. Cada fixador solta (parafuso/porca/grampo vai para a bandeja) e cada peça só pode ser removida quando suas dependências foram cumpridas (desconectar conector, soltar presilha, remover tampa/coletor, apoiar peça, drenar fluido etc.).
3. **Inspeção e medição.** A peça removida vai para a bancada/bandeja e pode ser inspecionada: estado da junta, trincas, folga, desgaste, leitura com ferramenta (compressão, multímetro qualitativo, paquímetro etc. quando o dado existir). O aluno identifica a falha e registra a evidência no caderno.
4. **Correção ou substituição.** Escolhe o componente correto (ou reparo), limpa a superfície, instala junta/anel/vedação/consumível quando exigido e aplica torque/fluido na quantidade certa. Trocar peça por equivalente errado, esquecer vedação ou reutilizar junta selada gera consequência explícita e possibilidade de corrigir.
5. **Remontagem.** Reinstala na ordem inversa das dependências, com todos os fixadores e na sequência de aperto correta (ex.: em cruz, duas etapas, torque final, ângulo). O torquímetro virtual registra valor/etapa; apertar mais que o especificado, cruzar rosca ou esquecer parafuso mostra deformação/risco e pede correção. O aluno só conclui com a bandeja vazia (nenhum fixador sobrando).
6. **Verificação final e relatório.** Checa nível/vedação, ausência de vazamento, conexões firmes, teste funcional/partida quando aplicável e dá o serviço por concluído. O relatório mostra: diagnóstico, peças removidas/substituídas, ferramentas, ordem/torque, segurança, sobras, verificações e fontes — somando ao caderno de evidências.

**Pilotos iniciais sugeridos**

- **Trocar a junta da tampa de válvulas** (procedimento já revisado): remover tampa de óleo/respiro/PCV conforme sequência, soltar fixadores, retirar tampa, substituir junta seca, limpar, reinstalar com **10 Nm em cruz e duas etapas**; a divergência de 15 Nm (tabela brasileira) vira distrator com consequência de deformação/vazamento, sempre citando a fonte.
- **Trocar óleo e filtro**: motor quente/alerta de segurança, drenar, soltar bujão com anel novo (**30 Nm**), trocar filtro, **3,0–3,5 L** de óleo na viscosidade revisada, conferir nível.
- **Trocar velas de ignição**: remover cabos na ordem, soltar/instalar velas com **25 Nm** em rosca M14×1,25, conferir folga/conexão; ligar de volta e testar.
- **Trocar pastilhas dianteiras**: apoiar e remover roda, soltar pinça, retirar pastilhas, comprimir pistão com ferramenta adequada, instalar par novo, remontar e bombear o pedal antes de sair; torques e folgas só quando revisados.
- **Cárter (evolução)**: drenar, soltar parafusos M6 em cruz, remover cárter, limpar, junta seca, reinstalar com **20 Nm** em cruz/etapas; mais dependências de acesso.
- **Correia dentada (evolução)**: marcas OT, sincronismo, 2 giros manuais e rechecagem; alta complexidade, só depois de dominar o motor de bancada.

**Como implementar sem explodir o orçamento**

- **Bancada 1.0 — âncoras interativas (piloto):** reusa o contrato `partId` e os nós/transformações já existentes no 3D. Fixadores/conectores/peças que não têm malha separada ganham **âncoras** (marcadores com posição/eixo no nó ou no espaço do veículo) com hit area generosa e lista acessível sincronizada. Remover/instalar altera visibilidade/opacidade/transformação do nó quando possível; quando a geometria for fundida, usa máscara/contorno/peça-fantasma + âncora. Não exige refazer todos os GLBs.
- **Bancada 2.0 — nós reais sob demanda:** os scripts Blender (`build_underbody.py`, `build_ap1600.py`, `build_catalog_parts.py`, etc.) passam a exportar nós separados de fixadores/peças (`bench.*`/`part.*`) com pivô/eixo e manifesto de bancada para os pilotos onde a separação real agrega. Meshopt/budgets de GLB continuam valendo; nada de duplicar o carro inteiro em outro GLB.
- **Sem motor de física aberta:** a bancada é uma máquina de estados dirigida por `BenchProcedureSchema`, com regras determinísticas de pré-requisito, ferramenta, ordem, torque, consequência e recuperação. Não há simulação física de colisão/gravidade; isso evita softlock, estados impossíveis e custo de GPU. “Soltar peça”, “rosca cruzada” e “junta deformada” são transições de estado explícitas com animação simples.
- **Fallback 2.5D e controle por lista:** todo passo da bancada tem equivalente DOM acessível (selecionar ferramenta, escolher fixador/peça, “soltar”, “remover”, “instalar”, “apertar Nm”). Em aparelho fraco, modo 2.5D/SVG ou somente lista aplica as mesmas regras e feedback. Arrastar não é obrigatório; toque/clique e teclado funcionam em qualquer dispositivo.
- **Desktop e celular:** cena em canvas 3D com alvos ≥ 44 px, câmera focada no subsistema, lista lateral/folha inferior no celular, `aria-live` nas consequências, foco devolvido, `prefers-reduced-motion`; bancada em chunk lazy separado e respeitando a preferência de qualidade do 3D.
- **Limites explícitos de escopo:** a bancada não é desmontagem livre de todo o motor; cada procedimento interativo tem um grafo finito e revisado. Passos que dependem de dados `to-confirm` aparecem como “conferir na unidade” e não geram pontuação fechada.

### 6.6 Catálogo, fichas e 3D → saída ativa

- Após a ficha de uma peça (ou no fim do detalhe técnico), oferecer uma “**saída rápida**” opcional: uma pergunta de aplicação/transferência ligada à competência da peça, com feedback e link para o caso relacionado.
- No 3D, itens `visual-3d`: “selecione no modelo o componente que…”. Reutiliza o contrato `partId` existente e a seleção acessível por chips/teclado para não depender de precisão de pixel.
- No modo Oficina, destacar vínculos com casos/itens e o status de domínio daquele sistema; sem poluir a experiência Essencial.
- Não transformar cada leitura em prova: a saída é opcional e curta (um clique), priorizando prática quando o usuário pede “testar” ou quando vem da trilha/revisão.

### 6.7 Navegação, deep links e backup

- Deep links adicionais: `?aba=quiz&modo=revisao`, `?aba=diagnostico&caso=<id>` (e `&bancada=1` para abrir o reparo após o caso), `?bancada=<benchId>`, `?aba=procedimentos&procedimento=<id>&desafio=1` (quando o modo desafio de execução existir), mantendo os parâmetros atuais (`aba`, `peca`, `sistema`, `procedimento`, `etapa`, `diagnostico`, `trilha`, `veiculo`) e o `replaceState`.
- Modelo do aprendiz (incluindo tentativas/estado da bancada) entra no backup exportável/importável já existente; migração das chaves antigas preserva melhor placar e progresso, sem apagar dados de outras chaves.

---

## 7. Roadmap de execução

Cada bloco é um vertical slice pequeno o bastante para uma sessão/commit(s), com conteúdo + lógica + UI + testes + docs. A ordem abaixo reduz risco: primeiro qualidade de item, depois experiência, depois casos e cobertura.

| Bloco | Título                                                  | Escopo principal                                                                                                                                                                                                                                                                                                                                                | Critério de saída                                                                                                                                                                                                                                                                               |
| ----- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | Fundação de itens e lint                                | Schemas `LearningSkill`/`LearningItem`; diretório `learning/`; piloto curado de 24–32 itens para Motor e Arrefecimento (≥ 8 tipos, incl. leitura de evidência, próximo teste, causa-efeito, segurança); `learning-lint` anti-leak/plausibilidade/fontes                                                                                                         | 0 erros de lint; testes de propriedades provam ausência de vazamento, opções balanceadas e fontes válidas; nenhum item trivial de reconhecimento como padrão                                                                                                                                    |
| **2** | Motor de sessão e novo Quiz                             | Engine puro de seleção/domínio/revisão espaçada local; `LearnerModel` v1; UI de “Desafio de Raciocínio” com feedback por alternativa, mapa de competências e links de conteúdo; aposentar/aposentar gerador antigo; migração de `quiz-best`                                                                                                                     | Sessão de 10 itens usa só banco curado; ≥ 80% dos itens são aplicar/analisar; resultado explica competências e próxima revisão; E2E de acerto/erro/feedback/persistência/backup; budgets verdes                                                                                                 |
| **3** | Missões na Trilha                                       | Missões com prática obrigatória; itens/casos ligados às etapas; mapa de domínio e próxima missão adaptativa; “Pense e explique” com resposta modelo                                                                                                                                                                                                             | Concluir etapa exige evidência de aprendizagem; progresso salvo e exportado; E2E de missão concluída, erro com feedback e retomada; acessibilidade/axe verdes                                                                                                                                   |
| **4** | Procedimentos com decisões                              | `decisions[]` no schema de procedimento; decisões e consequências para 6–8 procedimentos-chave; modos guiado/desafio de execução/revisão; relatório de segurança/especificação                                                                                                                                                                                  | Procedimentos atuais continuam válidos; decisões erradas mostram consequência e permitem corrigir; resultados alimentam competências; testes de unidade/lint/E2E                                                                                                                                |
| **5** | Mesa de Diagnóstico (casos)                             | Schema `DiagnosticCase`/evidências; motor de caso e quadro de hipóteses; 6–8 casos curados (não pega, superaquece, não carrega, marcha lenta, pressão de óleo, freios, etc.); integração do simulador de compressão                                                                                                                                             | Casos jogáveis ponta a ponta, com evidências, custo/risco, decisão final e relatório local; 0 ações inseguras tratadas como corretas; testes unitários de engine e E2E                                                                                                                          |
| **6** | Bancada interativa 3D (desmontar, substituir, remontar) | Schema `BenchProcedureSchema`; motor de estados com pré-condições, ferramentas, dependências, fixadores, torque/sequência, consequências e recuperação; **âncoras interativas** nos nós `part.*` + fonte acessível em lista/2.5D; piloto em 3–5 procedimentos (tampa de válvulas, óleo/filtro, velas, pastilhas, cárter); expansão para 6–8 procedimentos-chave | Aluno completa um caso real: remove fixadores/peças, identifica/substitui, aplica junta/consumível, remonta com torque/ordem corretos, sem sobras, e passa nas verificações; ação insegura ou erro de torque mostra consequência e recuperação; fallback 2.5D acessível; E2E/axe/budgets verdes |
| **7** | Caderno de evidências, modo plantão e saída ativa       | Caderno local/exportação; rotina curta de revisão; “saída rápida” em fichas e itens 3D; deep links de caso/bancada/revisão; relatório integrado diagnóstico + reparo                                                                                                                                                                                            | Usuário registra/exporta raciocínio; revisão espaçada funciona por data local; itens 3D selecionam peça via contrato `partId`; backup/importação preservam tudo (incluindo estado da bancada); axe/E2E/budgets                                                                                  |
| **8** | Cobertura total e validação                             | Expandir itens/casos/decisões/bancadas para os 17 sistemas; balancear dificuldade/posições; revisão com iniciante e mecânico revisor; aposentar definitivamente o gerador antigo; docs e auditoria; validar em aparelho físico real                                                                                                                             | Todos os sistemas com competências e itens revisados; 80%+ dos itens exigem aplicar/analisar/diagnosticar; 6–8 procedimentos-chave com bancada interativa revisada; critérios de “pronto” da seção 9 atendidos; deploy publicado                                                                |

### 7.1 Detalhe do Bloco 1 (primeiro após o plano atual)

- Criar `skills.json` com objetivos de Motor e Arrefecimento (ex.: função do bloco/cabeçote/cárter, mistura 40/60, termostato 85–89 °C, pressão mínima 2,0 bar a 2000 rpm/80 °C, compressão 9–12 bar / mínimo 7,5 / diferença 3 bar).
- Escrever 24–32 itens curados usando apenas fatos `reviewed` e fontes existentes; distribuir por `cause-effect`, `evidence-reading`, `next-test`, `measurement-spec`, `safety-trap`, `procedure-decision` e no máximo 4 de reconhecimento contextual (marcados como aquecimento).
- Implementar `learning-lint` como parte de `pnpm content:lint` (ou script `pnpm learning:lint`) com regras testáveis:
  - opções únicas, 3–4 opções, exatamente uma correta;
  - distrator com `feedback` e `misconception`;
  - `prompt` não contém a resposta normalizada (exceções explícitas? preferir zero);
  - razão de comprimento entre opções ≤ 1,25;
  - `sourceIds` existem em `sources.json`; `partIds`/`checkIds` existem;
  - `to-confirm` não pode ser item `correct` sem ressalva; `status` deve ser `reviewed`/`verified`;
  - distribuição de posição da resposta em sessão de teste de propriedades.
- Adicionar docs em `docs/content-model.md`/este plano conforme decisões; testes unitários de lint e de dados.
- **Sem UI ainda**: o bloco fecha com banco + lint verdes, para o Bloco 2 consumir sem retrabalho.

**Concluído em 22/12/2026:** `LearningSkillSchema`/`LearningItemSchema` e loader `bundle.learning`; `learning/skills.json` (18 habilidades de Motor e Arrefecimento, com pré-requisitos sem ciclos) e 30 itens curados (15 Motor + 15 Arrefecimento, 11 tipos de operação, 6,7% de aquecimento) usando apenas fatos/fontes existentes; `learning-lint` integrado ao `content:lint` e disponível em `pnpm learning:lint` com anti-vazamento, plausibilidade, balanceamento de opções, fontes/referências, `to-confirm`, cobertura de operações e distribuição A–D; 19 testes novos (schema + lint/fixtures + propriedades de sessões embarqueadas por seed) e documentação em [content-model.md](content-model.md). Nenhuma UI foi alterada — Bloco 2 é o próximo.

**Bloco 2 concluído em 22/12/2026 — Desafio de Raciocínio:** o gerador antigo (`quiz.ts`) foi aposentado e substituído por um motor puro (`apps/web/src/learning/engine.ts`) + `LearnerModel` v1 por veículo (`apps/web/src/learning/storage.ts`, chave `motor-aberto:<vehicleId>:learning-v1`, backup existente) + banco carregado sob demanda (`apps/web/src/learning/content.ts`). A seleção monta 10 itens curados sem repetir item/competência, prioriza vencidos e habilidades fracas, equilibra sistemas/operações e distribui A–D em 2–3 por posição; o modo Revisão usa o histórico praticado. Ao responder, o domínio sobe/desce, misconceptions são registradas, intervalos 10 min → 1 dia → 3 dias → 7 dias → 21 dias → 60 dias são agendados (erro zera o streak) e o resultado mostra mapa de competências por sistema, itens para reforçar, próxima revisão e links de conteúdo. A UI `QuizView` (chunk lazy) tem feedback por alternativa, misconceptions, detalhes das outras opções, evidência, fonte, links para ficha/procedimento/diagnóstico/3D, resultado explicativo e mobile 390 px sem rolagem; `quiz-best` é migrado para `legacyQuizBest` e atualizado quando o recorde melhora. 18 testes unitários novos (motor, storage, propriedades em 100 seeds) e E2E de acerto/erro/feedback/competências/revisão/persistência/backup/migração/mobile/axe. Shell caiu para ~147,2 KB gzip; chunks sob demanda ~276,7 KB (limite 290 KB justificado com o QuizView lazy + banco) e CSS ~18,0 KB (limite 19 KB); documentação em [quiz.md](quiz.md).

**Bloco 3 concluído em 22/12/2026 — Missões na Trilha:** `GuidedPathStepSchema` ganhou `practiceItemIds` (1–2 itens curados, máx. 2) e `modelAnswer`; o content lint valida que os itens de prática existem, não estão em rascunho e que a resposta modelo está presente. As 10 etapas viraram missões com itens vinculados (Motor/Arrefecimento + novos 13 itens de Transmissão, Alimentação/Escape, Elétrica e Cabine, 9 habilidades novas → 27 habilidades/43 itens, 11 tipos). `guidedPath.ts` ganhou `missionForStep`, `missionSkillIds`, `summarizeMission`, `recommendGuidedStep` (pula etapa já demonstrada com domínio ≥ 60 e recomenda a próxima fraca/pré-requisito) e `allMissionSkillIds`. `GuidedPathView` agora tem recomendação “Continuar de onde parei”, “Pense e explique” com “Ver uma boa resposta”, prática obrigatória por item (alternativas acessíveis, feedback da escolha/correta, misconception, explicação, fonte, “Tentar novamente” e novo acerto), registro no `LearnerModel`/revisão espaçada, conclusão bloqueada até acertar a prática, conclusão com mapa de competências e ações para Desafio de Raciocínio, procedimento da tampa de válvulas e diagnóstico de superaquecimento. E2E de missão concluída, erro/retry, retomada após reload, backup/exportação, mobile, conclusão e axe; orçamento de conteúdo revisto de 290 para 305 KB gzip (GuidedPathView + 13 itens/missões) e shell em 147,3 KB. Próximo: Bloco 4 (Procedimentos com decisões).

**Bloco 4 concluído em 22/12/2026 — Procedimentos com decisões:** `ProcedureDecisionSchema`, `ProcedureDecisionOptionSchema` e `ProcedureDecisionKindSchema` (`tool`, `torque`, `order`, `verification`, `safety`) foram adicionados ao schema; `ProcedureStepSchema.decisions[]` é opcional e nasce `[]`, mantendo os 59 procedimentos e o player atuais válidos. O content lint (`validateBundle`) valida IDs únicos de decisão, 3–4 alternativas com exatamente uma correta, distratores com `misconception` e `consequence`, `feedback` mínimo, `explanation` mínima e sem repetir enunciado/correta, equilíbrio de comprimento ≤ 1,25, `contentRefs`/`skillIds`/fontes existentes, pelo menos uma fonte por decisão e as regras anti-vazamento/pistas absolutas. Foram autoradas **21 decisões em 8 procedimentos-chave**: tampa de válvulas (segurança e torque 10 Nm em cruz/duas etapas), cárter (cavaleiro e 20 Nm em cruz/M6), correia dentada (marcas, proibição de girar sem correia, dois giros/reconferência e tensor 45 Nm/~90°), óleo (bujão 30 Nm com anel novo e 3,5 L/15W-40 ou 20W-50 API SL+), velas (ordem 1-3-4-2, folga a conferir no manual e 25 Nm M14×1,25), arrefecimento (motor frio, nível mínimo/máximo e mistura 40/60 VW/G11), pastilhas (cavaletes, pistão/ferramenta, pedal/teste) e sangria de freios (mais distante ao mais próximo e pedal firme); três habilidades novas (`skill.ignition.spark-plugs`, `skill.brakes.pad-service`, `skill.brakes.bleed-service`) elevam o banco a **30 habilidades**, mantendo 43 itens. `LearnerModel` v1 ganhou `procedures[id].decisions[id]` (`attempts`, `failures`, `needsReview`, `lastResultAt`), `procedures[id]` (`attempts`, `completed`, `bestScore`) e as funções puras `answerProcedureDecision` (domínio/misconceptions/revisão espaçada + `needsReview`) e `finishProcedureRun`; `mastery.ts` isola os níveis/estado de habilidade e o motor é carregado sob demanda por `procedureAdapter.ts`, fora do shell. Na UI, `ProcedureDecisionCard`/`ProcedureDecisionReport`/`ProcedureSkills` (chunk lazy `DecisionCard`) integram: **Guiado** com decisão inline (avanço bloqueado até acertar, erro mostra consequência, misconception, como corrigir, fonte e “Tentar novamente”); **Desafio de execução** com etapa escolhida e instrução oculta até resolver as decisões, **dicas progressivas opcionais** derivadas de ferramentas/peças/aviso/torque/verificação/início da instrução; e **Revisão** que reabre somente decisões com `needsReview`, limpando o marcador ao acertar. O resultado de Guiado/Desafio/Revisão exibe **Segurança, Especificações, Ordem e Autonomia** (com ordem das etapas somada às decisões de ordem no desafio), competências praticadas com nível/domínio, falhas registradas e atalho de revisão; cards mostram a contagem de decisões e o botão “Revisar decisões erradas (N)”. Procedimentos sem decisões seguem iguais. Orçamentos: shell **~149,9/150 KB** (DecisionCard e `procedureAdapter`/`mastery` em chunks lazy, sem elevar o teto), conteúdo sob demanda **~300,3/305 KB**, CSS **18,8/19 KB**, viewer e GLBs inalterados; 198 testes unitários (motor de decisões, relatório/filtro de revisão, dicas, lint/validação, 30 skills) e E2E ampliado com guiado erro/retry/relatório/revisão/persistência, desafio com dicas/decisões/relatório, compatibilidade sem decisões, mobile 390 px sem rolagem e axe das telas de decisão/erro/revisão/desafio. Documentação em [procedures.md](procedures.md), [content-model.md](content-model.md), [architecture.md](architecture.md), [quiz.md](quiz.md) e `docs/audit.md`. Próximo: Bloco 5 (Mesa de Diagnóstico/casos).

### 7.2 Detalhe do Bloco 6 (Bancada interativa) — o desafio maior

- **Spike inicial (antes ou em paralelo ao Bloco 4):** inventariar nos GLBs/manifestos (`scenePartModels.ts`, `partViews.ts`, `vehicleProfiles.ts`) quais peças/fixadores já têm nó ou âncora; decidir para cada piloto o que é “âncora” e o que precisa de nó real novo; medir impacto no orçamento de GLBs.
- **Piloto 1 — Tampa de válvulas:** tampa de óleo/respiro/PCV, fixadores da tampa, tampa, junta, limpeza, junta nova, reinstalação com **10 Nm em cruz/duas etapas** (distrator documentado de 15 Nm com consequência), verificação de vedação. Depende apenas de peças e dados já revisados no conteúdo.
- **Piloto 2 — Óleo e filtro:** pré-condição de segurança (motor quente), drenagem, bujão **30 Nm** com anel novo, filtro, **3,0–3,5 L** de óleo, conferência de nível. Reaproveita procedimento existente e prepara o motor para o piloto do cárter.
- **Piloto 3 — Velas:** remover cabos, soltar/instalar 4 velas com **25 Nm** (M14×1,25), conferir folga/conector, testar; integra com ignição.
- **Piloto 4 — Pastilhas dianteiras:** apoiar carro, remover roda, pinça/pastilhas, comprimir pistão, instalar par novo, remontar, bombear pedal; exige cuidado de segurança e torques revisados.
- **Piloto 5 (evolução) — Cárter:** drenar, soltar M6 em cruz, retirar, limpar, junta seca, reinstalar com **20 Nm** em cruz/etapas; mais dependências e risco de deformação.
- **Implementação em duas camadas:** começar pela **Bancada 1.0** (âncoras interativas + estado + animação simples sobre nós existentes; lista acessível/2.5D) e só depois investir em **nós reais** (`Bancada 2.0`) nos pontos em que a geometria separada for necessária. O piloto de tampa de válvulas é o menor caminho para validar toda a mecânica de jogo, feedback, acessibilidade, orçamento e domínio.
- **Testes de aceite do piloto:** remover todos os fixadores/fixador esquecido; tentar remover peça sem cumprir dependência; usar ferramenta errada; instalar junta/consumível correto/incorreto; sequência/torque correto/incorreto com consequência; conclusão com bandeja vazia e verificações finais; recomeçar/desfazer; teclado/lista/2.5D; mobile 390 px sem rolagem; axe zero graves/críticas; budgets verdes.

### 7.3 Ordem de sistemas sugerida para o piloto

1. **Motor AP-1600 + Arrefecimento** (dados mais maduros, 3D detalhado, fatos técnicos revisados, simulador de compressão).
2. **Ignição/injeção CFI + Alimentação/Escape** (diagnóstico rico em evidências e relações).
3. **Freios + Suspensão** (segurança, torques, consequências críticas).
4. **Transmissão + Rodas + Elétrica/Iluminação/Painel + HVAC/Limpadores + Cabine/Conforto/Carroceria** (completar os 17 sistemas).

---

## 8. Qualidade, testes e acessibilidade

### 8.1 Gates novos

- **`content:lint` / `learning:lint`**: validação de skills, itens, casos, decisões, fontes, referências, regras anti-trivialidade e status de revisão.
- **Testes unitários**:
  - engine de seleção (determinismo por seed, revisão vencida antes de novo, sem repetição na sessão, limite de reconhecimento ≤ 20%);
  - atualização de domínio e intervalos de revisão com relógio falso, virada de dia local, erro reduz intervalo;
  - cálculo de pontuação de caso (diagnóstico correto, custo, segurança, evidências necessárias);
  - engine de bancada: pré-condições de segurança, grafo de dependências sem ciclos, ferramenta obrigatória, fixador correto/quantidade, etapas e sequência de torque, consequências e recuperação, bandeja/peças sobrando, verificação final, serialização/restauração/reset do estado;
  - `learning-lint` em fixtures válidas/inválidas (vazamento de resposta, distrator absurdo, opção longa, fonte inexistente, `to-confirm` como gabarito, `partId`/âncora inexistente, torque sem fonte, dependência circular).
- **Testes de propriedades**: gerar sessões para 100+ seeds e garantir distribuição de posições, ausência de vazamento, tamanho de opções, cobertura de habilidades; na bancada, gerar sequências de ações válidas/inválidas e garantir que nunca há softlock e que “reset” volta ao estado inicial.
- **E2E (Playwright)**:
  - Quiz: responder certo/errado, ver feedback por alternativa, conferir mapa de competências, revisão aparece depois, persistência após reload, export/import.
  - Trilha: missão exige resposta, erro mostra feedback, concluir alimenta domínio, “continuar de onde parei” escolhe missão correta.
  - Procedimentos: decisão de torque/ferramenta/segurança, consequência de erro, modo desafio de execução, relatório.
  - Diagnóstico: caso com hipóteses/evidências, escolher teste, ver resultado, concluir, relatório, bloqueio de ação insegura; compressão integrada; handoff para bancada.
  - **Bancada interativa:** soltar todos os fixadores, tentar remover peça sem cumprir dependência, remover tampa/junta, substituir peça/consumível, remontar com sequência/torque corretos, erro de ferramenta/torque com consequência e recuperação, pré-condição de segurança bloqueando ação, peça/fixador sobrando impedindo conclusão, verificações finais, desfazer/recomeçar, lista acessível/2.5D, teclado e mobile 390 px.
  - Catálogo/3D: saída rápida e item visual selecionando `partId`.
  - Acessibilidade: axe com 0 violações graves/críticas nas novas telas e mobile 390 px sem rolagem horizontal; teclado, foco e `aria-live` nos feedbacks.
- **Budgets**: novos módulos em chunks lazy; cenas da bancada reutilizam os GLBs existentes/no máximo nós exportados sob demanda com Meshopt; medir shell, conteúdo, CSS e GLBs; se um limite precisar subir, registrar a justificativa e a medição no commit/`tools/check-budgets.ts`, como já é padrão do projeto.

### 8.2 Critérios de qualidade de item (por release)

- 0 vazamentos de resposta detectados pelo lint e pela revisão.
- 0 distratores fora do mesmo universo funcional sem justificativa didática.
- 100% dos itens com `skillIds`, explicação, `sourceIds` e feedback por distrator.
- ≥ 80% dos itens de sessão em operações aplicar/analisar/diagnosticar/executar (não apenas lembrar).
- Cobertura: todo sistema ativo tem ao menos 1 objetivo e itens de pelo menos 3 operações diferentes; casos cobrem os sintomas de maior risco.
- Revisão humana: itens e casos passam por revisão de conteúdo; dados `to-confirm` não geram gabarito fechado.
- Bancada: todo `BenchProcedure` tem pré-condições de segurança, ferramentas, dependências, torques/sequências com fonte `reviewed`, consequências e verificações finais; 0 passos sem saída/recuperação; piloto aprovado em 2.5D e 3D.

---

## 9. Métricas e definição de pronto

Sem telemetria externa: as métricas abaixo são locais (visíveis para o usuário e testáveis) e/ou critérios de qualidade do conteúdo.

### 9.1 Métricas do produto (locais, opcionais ao usuário)

- **Domínio por competência/sistema:** % de habilidades em “Entende/Diagnostica/Executa/Repara” com evidência suficiente.
- **Retenção local:** proporção de itens vencidos respondidos corretamente após 7 dias (calculada no aparelho; não enviada).
- **Transferência:** desempenho em itens novos do mesmo `skillId` após acerto em item anterior (mostra se aprendeu o conceito, não decorou a pergunta).
- **Autonomia em casos:** % de casos concluídos com diagnóstico correto, testes adequados e zero ação insegura.
- **Reparo concluído:** % de bancadas concluídas com zero fixador sobrando, torque/sequência corretos, nenhuma ação insegura e verificações finais aprovadas; tempo/rework e erros por tipo de nó servem de feedback local.
- **Segurança:** nenhuma simulação trata ação insegura como aceitável; usuário vê consequência e alternativa segura.

### 9.2 Definição de pronto do plano (fim do Bloco 8)

- Quiz padrão 100% baseado em banco curado/adaptativo; gerador trivial aposentado; ≥ 80% dos itens não são reconhecimento.
- Todos os 17 sistemas com skills, itens e ao menos 1 caso ou missão prática aplicável; procedimentos-chave com decisões e consequências.
- Trilha com missões que exigem evidência de aprendizagem; “Continuar de onde parei” adaptativo; modelo local exportável e testado.
- Mesa de Diagnóstico com casos completos, evidências rastreáveis e relatório local; simulador de compressão integrado; multímetro apenas com dados revisados; handoff para a bancada no caso.
- **Bancada interativa** cobre 6–8 procedimentos-chave (incluindo tampa de válvulas, óleo/filtro, velas, pastilhas e cárter) com desmontagem, substituição, remontagem, torque/sequência, consequências e verificação final; funciona em 3D e no fallback 2.5D/lista; estado e resultados entram no modelo local/backup.
- 0 violações graves/críticas de axe nas novas superfícies; mobile 390 px sem rolagem horizontal; budgets verdes; CI com todos os gates.
- Revisão humana registrada para itens/casos/bancadas (status `reviewed`/`verified` conforme evidência); documentação e `docs/audit.md` atualizados.

---

## 10. Riscos e mitigação

| Risco                                       | Impacto                                      | Mitigação                                                                                                                                                                |
| ------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Conteúdo errado ou simplificado demais      | Ensina conceito errado                       | Só fatos com fonte/status; lint de referências; revisão humana; `to-confirm` sem gabarito fechado; feedback cita fonte                                                   |
| Perguntas ainda ambíguas ou com “pegadinha” | Frustração e avaliação injusta               | Uma melhor resposta; explicar por que cada distrator é errado; revisão por pares/mecânico; teste com iniciantes; proibir pistas absolutas                                |
| Sobrecarga cognitiva/mobile                 | Abandono, rolagem excessiva, letras pequenas | Sessões de 5–10 min; casos curtos; progressive disclosure; mobile-first; alvos ≥ 44 px; linguagem simples; sem timer por padrão                                          |
| Escopo enorme                               | Nada terminar                                | Blocos verticais pequenos; piloto em Motor/Arrefecimento; banco + lint antes da UI; reutilizar conteúdo/3D/links existentes                                              |
| Métricas parecerem ciência exata            | Falsa precisão                               | Modelo local explicável e discreto; sem probabilidades inventadas; foco em evidências de desempenho; sem ranking global                                                  |
| Gamificação prejudicial                     | Vício/ansiedade                              | Sem streak punitivo, sem ranking, sem notificação insistente; feedback positivo contido; foco em autonomia                                                               |
| Direitos autorais                           | Problema legal                               | Cenários e textos autorais; manuais só como referência factual; sem copiar questões/figuras; licenças e créditos mantidos                                                |
| Performance/offline                         | App pesado em celular fraco                  | Chunks lazy por caso/engine; budgets; armazenamento local; fallback 2D/erro já existente; testar PWA offline                                                             |
| Acessibilidade                              | Exclusão de usuários                         | Teclado, leitor de tela, foco, `aria-live`, contraste e alvos de toque desde o design; axe e testes E2E em cada bloco                                                    |
| Bancada 3D complexa/estado impossível       | Softlock, frustração, bug difícil            | Máquina de estados dirigida por dados; sem física aberta; dependências e consequências explícitas; undo/reset; testes de propriedades e E2E; 2.5D/lista como equivalente |
| Geometria fundida/sem parafuso individual   | Interação irreal ou custo alto de asset      | Bancada 1.0 com âncoras interativas nos nós existentes; nós reais sob demanda via Blender/Meshopt só nos pilotos; fallback 2.5D                                          |
| Precisão de toque em tela pequena           | Dificuldade no celular                       | Hit areas ≥ 44 px, câmera focada, lista sincronizada com cada fixador/peça, teclado, sem arrastar obrigatório; modo lista/2.5D                                           |
| Escopo de “desmontar tudo”                  | Expectativa alta e entrega parcial           | Escopo finito e revisado por procedimento; piloto tampa de válvulas primeiro; expandir para 6–8 serviços-chave; documentar limites                                       |
| Peso/desempenho da bancada                  | Travamentos em celular intermediário         | Reutilizar GLBs e nós existentes; chunk lazy separado; qualidade gráfica respeitada; animações simples; medir budgets e FPS                                              |

---

## 11. Decisões em aberto (para validar antes/durante o Bloco 1)

1. Nome e posicionamento do modo integrado: **Mesa de Diagnóstico**, **Plantão de Oficina** ou **Casos de Bancada**.
2. O quiz de reconhecimento deve ser removido de vez ou virar um “aquecimento” opcional de até 3 perguntas, fora do domínio?
3. Autoria: 100% itens escritos à mão no início ou templates determinísticos já no Bloco 1 para variações numéricas (compressão, torques)? **Recomendação:** curadoria manual no piloto; templates só depois do lint e de um conjunto validado de fatos.
4. Multímetro: começar só com verificações qualitativas (tensão presente/ausente, continuidade, terra) até haver valores de resistência/tensão com fonte para a unidade, ou aguardar a conferência física?
5. Notificações locais de revisão: opcionais, apenas dentro do app (sem Web Push) no início? **Recomendação:** sim; nada de push/telemetria.
6. Tom visual dos novos modos: manter a linguagem sóbria de oficina/laboratório, sem personagens ou recompensas infantis; selos de domínio discretos.
7. Interação da bancada: **selecionar ferramenta + tocar no alvo** (recomendado, funciona em toque/teclado/leitor de tela) e arrastar apenas como opção visual; confirmar se a animação de desparafusar/remover será sempre obrigatória ou se haverá opção “ação direta” com confirmação.
8. Começar com **âncoras interativas** sobre a geometria atual (recomendado para o piloto) ou já investir em nós reais de fixadores/peças no Blender? **Recomendação:** âncoras primeiro; nós reais conforme a necessidade dos pilotos e do orçamento.
9. Lista de pilotos da bancada: **tampa de válvulas, óleo/filtro, velas, pastilhas dianteiras e cárter** (recomendado); confirmar se algum outro serviço deve entrar antes (ex.: correia dentada).
10. Após erro crítico de segurança: mostrar parada + consequência + refazer o passo (recomendado; nunca bloquear permanentemente) ou encerrar a tentativa com relatório?
11. Nível de realismo/animacão do primeiro piloto: transforms simples, ghosts/contornos e áudio/haptic opcionais (recomendado), sem física ou cinemática complexa.

---

## 12. Relação com o plano atual

- O plano atual (cobertura Nível 1–3, OEMs, dados, acessibilidade, performance e experiência) continua valendo até o fechamento do checklist físico e dos OEMs restantes. Este documento **não altera** o conteúdo existente nem os gates atuais.
- Quando o plano atual fechar, o primeiro bloco a executar será o **Bloco 1 — Fundação de itens e lint**, seguido do **Bloco 2 — Motor de sessão e novo Quiz**. O piloto em Motor + Arrefecimento permite validar a qualidade pedagógica antes de expandir para os 17 sistemas.
- O simulador de compressão já implementado será reaproveitado como evidência da Mesa de Diagnóstico; o deep link atual de diagnóstico servirá de base para `?caso=<id>` e `?bancada=<benchId>`.
- A **Bancada interativa 3D** é o **Bloco 6** do roadmap e o maior desafio técnico do plano. Ela depende do banco de itens (Bloco 1–2), das missões (Bloco 3), das decisões de procedimento (Bloco 4) e dos casos de diagnóstico (Bloco 5) para ter conteúdo e contexto; o spike de inventário dos nós/âncoras pode começar em paralelo aos primeiros blocos para reduzir risco e evitar retrabalho de geometria. A meta é começar pelo piloto de tampa de válvulas e evoluir para 6–8 serviços-chave, sempre com fallback 2.5D/lista.

---

## 13. Referências internas

- [quiz.md](quiz.md) — gerador atual, tipos de pergunta e limitações.
- [procedures.md](procedures.md) — player guiado, modo desafio e lista de peças.
- Diagnóstico rápido — sem documento dedicado; ver [architecture.md](architecture.md), `content/vehicles/gol-1995-cli-16/diagnostics.json` e `apps/web/src/diagnostics/` (incluindo `CompressionSimulator.tsx`).
- [coverage-gol-g2.md](coverage-gol-g2.md) seção 6 — arquitetura de apresentação em camadas e mapa de domínio.
- [technical-data.md](technical-data.md) — dados técnicos, divergências e o que depende de conferência física.
- [audit.md](audit.md) — achados de produto/UX/performance e ciclos já concluídos.
- [roadmap.md](roadmap.md) — Fases 4–5 e critério de aceite de aprendizagem.
