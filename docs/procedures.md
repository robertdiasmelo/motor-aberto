# Procedimentos guiados

O player de procedimentos transforma o catálogo em uma sequência prática de aprendizado e hoje cobre os 59 procedimentos do Gol G2 (17 sistemas), sendo 8 deles procedimentos-chave com decisões críticas e consequências. O viewer 3D destaca as peças da etapa e o player mantém o funcionamento em procedimentos sem decisões (como os 51 restantes).

## Fluxo

1. O usuário abre a aba **Procedimentos**.
2. Vê os procedimentos disponíveis com nível, tempo, etapas, peças e avisos.
3. Ao iniciar, o viewer 3D abre com as peças do procedimento em foco.
4. Cada etapa mostra instrução, ferramentas, aviso e verificação.
5. As peças citadas na etapa recebem contorno vermelho; as demais ficam esmaecidas.
6. O usuário avança, volta ou pula para uma etapa pelo trilho numerado.
7. Ao concluir, o progresso é salvo em `localStorage` e o card exibe “concluído”.

## Decisões nas etapas (Bloco 4)

Passos críticos podem declarar `decisions[]` (opcional, `[]` por padrão) com `kind` `tool`, `torque`, `order`, `verification` ou `safety`, enunciado, 3–4 alternativas (exatamente uma correta), `feedback`, `misconception` e `consequence` nos distratores, `explanation`, `skillIds`, `contentRefs`, `sourceIds` e fontes da decisão. O content lint (`pnpm content:lint`) valida referências, fontes, IDs únicos, anti-vazamento, pistas absolutas, equilíbrio de comprimento e consequência obrigatória em cada erro.

São **21 decisões em 8 procedimentos-chave**:

- `proc.engine.valve-cover-gasket`: preparo seguro (motor frio/limpeza) e torque **10 Nm em cruz, duas etapas** (distrator de 15 Nm deforma a tampa).
- `proc.engine.crankcase-gasket`: apoio em cavaletes e **20 Nm em cruz** com junta seca (M6).
- `proc.engine.timing-belt`: OT/comando/rotor no PMS, nunca girar o virabrequim sem correia, **dois giros manuais** com reconferência e tensor **45 Nm** / torção ~90°.
- `proc.engine.oil-change`: bujão **30 Nm** com anel novo e **3,5 L** de 15W-40 ou 20W-50 API SL ou superior com filtro.
- `proc.ignition.spark-plugs`: ordem **1-3-4-2**, folga de eletrodo medida e conferida no manual da unidade (fontes divergem) e velas **25 Nm** em M14×1,25.
- `proc.cooling.coolant-check`: nunca abrir quente, nível entre mínimo/máximo com motor frio e mistura **40% aditivo VW N-052.774-A060 (ou G11) + 60% água**.
- `proc.brakes.pad-replace`: cavaletes (nunca só o macaco), pistão recolhido com ferramenta/limpeza e pedal bombeado/teste em baixa velocidade.
- `proc.brakes.bleed`: sangrar do cilindro/pinça mais distante ao mais próximo e conferir pedal firme sem vazamentos.

### Modos

- **Guiado:** instrução visível e decisões inline. Resposta errada mostra consequência, misconception, como corrigir, fonte e “Tentar novamente”; o avanço fica bloqueado até a decisão da etapa estar correta. O resultado mostra **Segurança, Especificações, Ordem e Autonomia**, competências praticadas (nível/domínio) e falhas registradas.
- **Desafio de execução:** etapas embaralhadas (só o título), com dicas progressivas opcionais derivadas de ferramentas, peças, atenção/torque/verificação e início da instrução. Ao acertar a próxima etapa, se houver decisões, a instrução continua oculta até resolvê-las (com consequência e retry). O placar de etapas “de primeira” e o relatório de decisões ficam separados; a ordem das etapas entra na métrica **Ordem**.
- **Revisão:** o card do procedimento (e o resultado) oferece “Revisar decisões erradas (N)” quando há decisões com `needsReview` no `LearnerModel`. A revisão refaz apenas essas decisões; acertar na revisão limpa o marcador.

O resultado de todas as decisões alimenta as competências do `LearnerModel` (domínio, misconceptions e revisão espaçada de 10 min para a próxima revisão), compartilhado com o Desafio de Raciocínio e a Trilha. `ProcedureDecisionCard`/`ProcedureDecisionReport`/`ProcedureSkills` e o adaptador do motor de aprendizagem ficam em chunks lazy. Procedimentos sem decisões continuam funcionando no guiado e no desafio, sem relatório de decisões.

Chaves no `localStorage` (namespace por veículo, incluídas no backup):

```text
motor-aberto:<vehicleId>:learning-v1   # LearnerModel v1: procedures/decisions + skills
motor-aberto:<vehicleId>:challenge-best # melhor desafio de ordem de etapas
motor-aberto:<vehicleId>:completed-procedures
```

O desafio de ordem continua usando `motor-aberto:challenge-best` como antes (objeto `procedimentoId → { firstTry, total }`); o `LearnerModel` guarda `procedures[procedureId]` com `attempts`, `completed`, `bestScore` e `decisions[decisionId]` com `attempts`, `failures`, `needsReview` e `lastResultAt`.

## Conteúdo

Os procedimentos ficam em:

```text
content/vehicles/gol-1995-cli-16/procedures/engine.json
```

Cada procedimento tem:

- `title`, `slug`, `difficulty`, `estimatedMinutes`;
- `tools`, `partIds`, `safety`;
- `steps` com `order`, `title`, `instruction`, `partIds`, `tools`, `torque`, `warning`, `verification` e `decisions[]` opcional;
- `sources` e `review` (as decisões também têm fontes próprias).

Os procedimentos do Gol estão com status `reviewed`: passo a passo e torques conferidos contra o manual técnico AP 1800 (VW/Ford), o manual de reparação Gol G2, o Haynes Golf/Jetta Mk2 1.6/1.8 8V e o manual ContiTech de correias. Torques de referência: tampa de válvulas **10 Nm**; parafusos M6 do cárter **20 Nm**; bujão do cárter **30 Nm** (anel novo); porca do tensor da correia **45 Nm**; polia do virabrequim **20 Nm** (com observação de divergência); tampas da distribuição **10 Nm**; velas **25 Nm** (M14×1,25). A etapa mostra o torque no player (modo guiado e desafio). Onde há divergência entre fontes, a observação aparece junto ao torque; a folga dos eletrodos das velas ainda não está consolidada e deve ser conferida no manual da unidade. Falta a conferência física no veículo.

## Regras de foco

- Se a etapa cita peças, só essas peças ficam em foco.
- Se a etapa não cita peças, todas as peças do procedimento ficam em foco.
- Peças internas ativam automaticamente o modo transparente.
- A peça selecionada continua com destaque mais forte.

## Progresso

A chave usada no navegador é:

```text
motor-aberto:completed-procedures
```

Ela guarda apenas os IDs dos procedimentos concluídos. Não há login, servidor ou dado pessoal. Se o storage estiver cheio ou bloqueado, o player continua funcionando sem persistir.

## Lista de peças

Dentro do procedimento, o botão **Lista de peças** abre uma tabela com:

- nome da peça;
- número OEM extraído do catálogo VW;
- montagem;
- observação de serviço.

A lista pode ser copiada como texto ou baixada em CSV (`;`), pronta para levar à loja de peças. Os OEMs estão em rascunho e precisam de confirmação pela VIN/ano e pelo mecânico.

## Testes

- Unitários: foco das peças, cálculo de progresso, última etapa, embaralhamento, dicas progressivas, validação de ordem, placar do desafio, motor de decisões (`answerProcedureDecision`/`finishProcedureRun`), relatório Segurança/Especificações/Ordem/Autonomia, filtro de revisão, lint de decisões e banco curado (8 procedimentos/21 decisões/30 habilidades).
- E2E: lista, início, avanço/volta, conclusão, persistência após reload, destaque da peça, segurança, ferramentas, modo desafio, guiado com erro/consequência/retry/relatório/revisão, desafio de execução com dicas/decisões/relatório, procedimento sem decisões, mobile 390 px sem rolagem e axe das telas de decisão.

```bash
pnpm test
pnpm test:e2e
```

## Próximos passos

- Conferência física das peças e torques no veículo real.
- Animações de remoção/instalação por etapa.
- Modelos GLB reais no lugar do placeholder.
- Expansão do modo desafio para prazos e dicas progressivas (opcional).
- Novos procedimentos (ex.: correia dentada), usando os dados de [technical-data.md](technical-data.md).
