# Modelo de conteúdo

## Convenção de IDs

| Entidade     | Prefixo   | Exemplo                          |
| ------------ | --------- | -------------------------------- |
| Veículo      | `vehicle` | `gol-1995-cli-16`                |
| Sistema      | `system`  | `engine`                         |
| Montagem     | `asm.`    | `asm.engine.cylinder-head`       |
| Peça         | `part.`   | `part.engine.crankshaft`         |
| Procedimento | `proc.`   | `proc.engine.valve-cover-gasket` |
| Fonte        | livre     | `manual-reparacoes-gol`          |

IDs são estáveis e nunca mudam depois de publicados. Se uma peça for renomeada, o `slug` e o `name` mudam, mas o `id` fica.

## Entidades

### Veículo

Ficha pública: marca, modelo, geração, ano, versão, motor, transmissão, dimensões, suspensão, freios, pneus. **Não** inclui placa, VIN, RENAVAM ou número do motor.

### Sistema

Agrupa um conjunto funcional (motor, arrefecimento, suspensão, freios...). Contém a árvore de montagens.

### Montagem

Nó da árvore: “long block”, “bloco”, “cabeçote”, “tampa de válvulas”. Tem `parentId` (exceto a raiz), ordem, descrição e, no futuro, vetor de explosão e referência ao nó do GLB.

### Peça

A unidade de conhecimento. Campos obrigatórios:

- `name`, `slug`, `function`, `location`;
- `review`, `confidence`;
- `sources` (IDs de fonte).

Campos opcionais: material, números OEM, ferramentas, avisos, notas de serviço, dificuldade, mídia, tags.

### Procedimento

Sequência guiada com ferramentas, peças, segurança e passos. Cada passo referencia peças e pode ter torque, aviso e verificação. Torques desconhecidos ficam com `torque` ausente e uma nota “confirmar no manual”; nunca inventamos valores.

## Revisão

```text
draft ──▶ reviewed ──▶ verified
```

- **draft:** conteúdo criado, sem revisão humana. Pode não ter fonte.
- **reviewed:** alguém leu e conferiu contra uma fonte.
- **verified:** o mecânico parceiro validou na prática e a fonte está registrada.

Regras do lint:

- `verified` exige pelo menos uma fonte e um revisor.
- `confidence: high` com status `draft` gera aviso.
- `verified` com `confidence: low` gera aviso.

## Fontes

Cada fonte tem tipo (`manual`, `catalog`, `web`, `photo`, `video`, `measurement`, `interview`), título, URL/página e licença. Manuais proprietários não são redistribuídos; apenas citados.

## Privacidade

O bundle público não pode conter `vin`, `plate`, `renavam`, `engineNumber` ou `chassis`. O lint falha se encontrar qualquer uma dessas chaves. Dados do veículo real ficam em `vehicle.private.json`, ignorado pelo Git.

## Como adicionar uma peça

1. Escolha a montagem em `systems/<sistema>.json`.
2. Adicione o objeto em `parts/<sistema>.json`.
3. Preencha `function` e `location` em português didático.
4. Adicione fontes em `sources.json` (se já existirem).
5. Marque `review.status` como `draft`.
6. Rode `pnpm content:lint` e `pnpm test`.
7. Peça a revisão do mecânico antes de marcar `verified`.

## Como adicionar um procedimento

1. Liste ferramentas, peças e avisos de segurança.
2. Escreva os passos na ordem real, com verificação ao final.
3. Referencie os IDs das peças.
4. Não invente torque: se não tiver a fonte, deixe ausente e registre a pendência.
5. Marque `draft` e envie para revisão.
