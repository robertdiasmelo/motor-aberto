# Desafio de Raciocínio (quiz)

O antigo quiz de identificação foi substituído pelo **Desafio de Raciocínio** (Bloco 2 do [plano-aprendizagem.md](plano-aprendizagem.md)). A aba continua se chamando **Quiz** na navegação, mas a sessão padrão usa somente o **banco curado** de `content/vehicles/gol-1995-cli-16/learning/` — 30 habilidades e 43 itens de Motor, Arrefecimento, Transmissão, Alimentação/Escape, Elétrica e Cabine com fontes revisadas — e nenhum item é gerado por sorteio de nomes do catálogo.

## Sessão

- **Sessão rápida:** 10 itens do banco curado, sem repetir item nem competência (quando o banco permite), escolhendo primeiro revisões vencidas, depois habilidades mais fracas, equilibrando sistemas e tipos de operação (≥ 80% de aplicar/analisar; a sessão não usa itens de aquecimento).
- **Revisar pendências:** prioriza itens já praticados (vencidos e/ou com menor domínio). Fica desabilitada até existir histórico no aparelho.
- Cada questão mostra contexto, evidências (quando há), 4 alternativas embaralhadas de forma determinística e balanceada (posições A–D da correta distribuídas em 2–3 por posição na sessão), além de competências e sistema.
- Ao responder: destaque de correta/errada, feedback da alternativa escolhida, `misconception` quando houver, feedback da alternativa correta, explicação geral, detalhes “por que as outras alternativas não servem” e links para ficha, procedimento, diagnóstico ou sistema no 3D conforme `contentRefs`.
- **Resultado:** placar, mapa de competências por sistema com nível e barra de domínio (Não iniciado → Reconhece → Entende → Diagnostica → Executa com segurança → Repara e valida), itens para reforçar, próxima revisão sugerida e próximo passo com links de conteúdo.

## Domínio, revisão espaçada e armazenamento local

- Motor puro em `apps/web/src/learning/engine.ts` (`answerItem`, `selectSession`, `finishSession`, `masteryLevel`, `summarizeSkills`); sem aleatoriedade fora da seed e com propriedades testadas em 100 seeds.
- `LearnerModel` v1 em `apps/web/src/learning/storage.ts`, salvo por veículo em `motor-aberto:<vehicleId>:learning-v1` (incluído no backup/exportação e restauração existentes). Guarda `skills` (domínio 0–100, evidências, misconceptions, última prática e próxima revisão), `items` (exposições, acertos, streak e próxima revisão), `sessions` (últimas 20, com deltas de domínio), além de `procedures` (decisões de procedimento com tentativas/falhas/`needsReview` e conclusão — ver [procedures.md](procedures.md)) e mapas vazios para casos e bancada dos próximos blocos.
- Intervalos de revisão: **10 min → 1 dia → 3 dias → 7 dias → 21 dias → 60 dias**; o erro zera o streak e reagenda em 10 min, registra a misconception e reduz o domínio.
- **Migração do `quiz-best`:** na primeira leitura, o melhor placar antigo (`motor-aberto:quiz-best`) é preservado em `legacyQuizBest` e exibido como “Melhor resultado”; a chave antiga não é apagada. O novo desafio também atualiza `quiz-best` quando bate o recorde, mantendo painel de progresso e conquistas existentes.
- O banco é carregado sob demanda (`apps/web/src/learning/content.ts`), junto com o chunk lazy do `QuizView`, sem entrar no shell inicial.
- O mesmo `LearnerModel` recebe as decisões de procedimento via `answerProcedureDecision`/`finishProcedureRun` (`engine.ts`); os níveis/estado de habilidade ficam em `mastery.ts` e o acesso do player ao motor é carregado por `procedureAdapter.ts` em chunk lazy. `decision` de procedimento registra falhas/`needsReview`, permite revisão própria e também atualiza domínio/misconceptions das habilidades vinculadas.

## Acessibilidade, mobile e testes

- Botões nativos, foco no título do resultado, `aria-live`/`role=status` no feedback, evidências em `<dl>`, alternativas como grupo acessível, detalhes nativos para as demais alternativas, links como botões com foco visível e `prefers-reduced-motion` respeitado pelo CSS global.
- Testado no celular (390 px) sem rolagem horizontal e no axe-core (intro, feedback e resultado sem violações graves/críticas).
- Testes unitários: `apps/web/src/learning/engine.test.ts` (seleção, seed, posições, domínio, misconceptions, intervalos, 100 seeds), `apps/web/src/learning/storage.test.ts` (persistência, migração, backup, corrupção), `packages/content/src/learning.test.ts` (banco e lint) e `apps/web/src/procedures/procedureDecisions.test.ts` (decisões/relatório).
- E2E: `e2e/learning.spec.ts` cobre sessão de 10 itens, acerto/erro com feedback, competências, revisão, persistência, exportação de backup, migração do `quiz-best` e mobile; `e2e/axe.spec.ts` cobre as telas novas.

## Código

- `apps/web/src/learning/engine.ts` — motor puro de seleção, domínio, revisão espaçada e decisões de procedimento.
- `apps/web/src/learning/mastery.ts` — níveis de domínio e estado padrão de habilidade.
- `apps/web/src/learning/procedureAdapter.ts` — ponte lazy usada pelo player de procedimentos.
- `apps/web/src/learning/storage.ts` — `LearnerModel` v1 e migração/legado.
- `apps/web/src/learning/content.ts` — carregamento sob demanda do banco curado.
- `apps/web/src/quiz/QuizView.tsx` — interface do Desafio de Raciocínio (chunk lazy).
- `content/vehicles/gol-1995-cli-16/learning/` — habilidades e itens curados.
