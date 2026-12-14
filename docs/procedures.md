# Procedimentos guiados

O player de procedimentos transforma o catálogo em uma sequência prática de aprendizado. Ele já funciona com o viewer placeholder e com os dois procedimentos em rascunho do AP-1600.

## Fluxo

1. O usuário abre a aba **Procedimentos**.
2. Vê os procedimentos disponíveis com nível, tempo, etapas, peças e avisos.
3. Ao iniciar, o viewer 3D abre com as peças do procedimento em foco.
4. Cada etapa mostra instrução, ferramentas, aviso e verificação.
5. As peças citadas na etapa recebem contorno vermelho; as demais ficam esmaecidas.
6. O usuário avança, volta ou pula para uma etapa pelo trilho numerado.
7. Ao concluir, o progresso é salvo em `localStorage` e o card exibe “concluído”.

## Conteúdo

Os procedimentos ficam em:

```text
content/vehicles/gol-1995-cli-16/procedures/engine.json
```

Cada procedimento tem:

- `title`, `slug`, `difficulty`, `estimatedMinutes`;
- `tools`, `partIds`, `safety`;
- `steps` com `order`, `title`, `instruction`, `partIds`, `tools`, `warning` e `verification`;
- `sources` e `review`.

Os dois procedimentos atuais são **rascunhos**. Torques não foram inventados; onde falta, a instrução manda confirmar no manual.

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

- Unitários: foco das peças, cálculo de progresso e última etapa.
- E2E: lista, início, avanço/volta, conclusão, persistência após reload, destaque da peça, segurança, ferramentas e mobile.

```bash
pnpm test
pnpm test:e2e
```

## Próximos passos

- Modo desafio: esconder a instrução e validar a ordem das ações.
- Quiz de identificação das peças.
- Torques e números OEM reais após a revisão do mecânico.
- Animações de remoção/instalação por etapa.
- Modelos GLB reais no lugar do placeholder.
