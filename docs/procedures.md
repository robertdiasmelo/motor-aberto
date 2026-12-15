# Procedimentos guiados

O player de procedimentos transforma o catálogo em uma sequência prática de aprendizado. Ele já funciona com o viewer placeholder e com três procedimentos do AP-1600: junta da tampa de válvulas, junta do cárter e troca da correia dentada.

## Fluxo

1. O usuário abre a aba **Procedimentos**.
2. Vê os procedimentos disponíveis com nível, tempo, etapas, peças e avisos.
3. Ao iniciar, o viewer 3D abre com as peças do procedimento em foco.
4. Cada etapa mostra instrução, ferramentas, aviso e verificação.
5. As peças citadas na etapa recebem contorno vermelho; as demais ficam esmaecidas.
6. O usuário avança, volta ou pula para uma etapa pelo trilho numerado.
7. Ao concluir, o progresso é salvo em `localStorage` e o card exibe “concluído”.

## Modo desafio

Cada procedimento também pode ser iniciado em **Modo desafio**:

1. As etapas aparecem embaralhadas, só com o título da ação.
2. O usuário escolhe qual é o próximo passo; a instrução, ferramentas e avisos só são revelados depois do acerto.
3. Um erro mostra feedback imediato e conta para o placar; a etapa só pontua como “de primeira” se for escolhida sem erro desde a etapa anterior.
4. Ao completar a sequência, o desafio é concluído com percentual de acertos de primeira, total de tentativas erradas e melhor resultado.
5. O melhor resultado fica salvo por procedimento em `localStorage` e aparece no card; concluir o desafio também marca o procedimento como concluído.

A chave usada no navegador é:

```text
motor-aberto:challenge-best
```

Formato: objeto `procedimentoId → { firstTry, total }`. A ordem embaralhada é gerada no cliente e nunca altera a ordem canônica do conteúdo.

## Conteúdo

Os procedimentos ficam em:

```text
content/vehicles/gol-1995-cli-16/procedures/engine.json
```

Cada procedimento tem:

- `title`, `slug`, `difficulty`, `estimatedMinutes`;
- `tools`, `partIds`, `safety`;
- `steps` com `order`, `title`, `instruction`, `partIds`, `tools`, `torque`, `warning` e `verification`;
- `sources` e `review`.

Os três procedimentos atuais estão com status `reviewed`: passo a passo e torques conferidos contra o manual técnico AP 1800 (VW/Ford), o manual de reparação Gol G2, o Haynes Golf/Jetta Mk2 1.6/1.8 8V e o manual ContiTech de correias. Torques de referência: tampa de válvulas **10 Nm**; parafusos M6 do cárter **20 Nm**; bujão do cárter **30 Nm**; porca do tensor da correia **45 Nm**; polia do virabrequim **20 Nm** (com observação de divergência); tampas da distribuição **10 Nm**. A etapa mostra o torque no player (modo guiado e modo desafio). Onde há divergência entre fontes, a observação aparece junto ao torque. Falta apenas a conferência física no veículo.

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

- Unitários: foco das peças, cálculo de progresso, última etapa, embaralhamento, validação de ordem e placar do desafio.
- E2E: lista, início, avanço/volta, conclusão, persistência após reload, destaque da peça, segurança, ferramentas, modo desafio e mobile.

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
