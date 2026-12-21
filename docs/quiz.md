# Quiz de identificação

> Além de função, montagem, apelidos e “qual não pertence”, o quiz inclui perguntas de **sistema do veículo** (Motor, Arrefecimento, Freios etc.) geradas dos 10 sistemas do catálogo.

O quiz transforma o catálogo em **fixação ativa**. Ele gera perguntas a partir do próprio conteúdo, sem banco de perguntas separado.

## Tipos de pergunta

1. **Função → peça:** “Qual peça tem a função: …?”
2. **Peça → montagem:** “A qual montagem pertence a peça …?”
3. **Apelido → peça:** “Qual peça também é chamada de …?”
4. **Qual não pertence:** três peças de uma montagem + uma intrusa.
5. **Peça → sistema:** “A qual sistema do veículo pertence a peça …?” (usa os 10 sistemas do catálogo).

Cada pergunta tem 4 opções, uma correta e uma explicação. As opções são embaralhadas com uma seed; os testes usam seed fixa para serem determinísticos.

## Como funciona

- 10 perguntas por rodada.
- Feedback imediato: alternativa correta em verde, errada em vermelho, explicação abaixo.
- Barra de progresso e contador de acertos.
- Resultado final com percentual.
- Melhor resultado salvo em `localStorage` na chave `motor-aberto:quiz-best`.
- Sem login, sem servidor e sem dado pessoal.

## Código

- `apps/web/src/quiz/quiz.ts` — geração determinística das perguntas.
- `apps/web/src/quiz/QuizView.tsx` — interface e estado da rodada.
- `apps/web/src/quiz/quiz.test.ts` — testes de geração (inclui perguntas de sistema).
- `e2e/learning.spec.ts` — fluxo completo de 10 perguntas.

## Por que gerar do catálogo

- O quiz acompanha o conteúdo: peça nova entra no baralho automaticamente.
- Não há respostas duplicadas ou desatualizadas em relação ao catálogo.
- O custo de manutenção é baixo; a revisão técnica do conteúdo continua sendo a fonte da verdade.

## Próximos passos

> O redesenho completo do quiz (e da aprendizagem em Trilha, Procedimentos e Diagnóstico) está em [plano-aprendizagem.md](plano-aprendizagem.md): banco de itens curado, regras anti-trivialidade, casos de bancada, domínio local e revisão espaçada.

- Modo desafio: esconder a instrução e validar a ordem das etapas.
- Perguntas com imagem/3D.
- Progresso por peça e revisão espaçada.
- Trilhas por sistema (arrefecimento, ignição, freios etc.).
