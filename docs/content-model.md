# Modelo de conteúdo

## Convenção de IDs

| Entidade     | Prefixo   | Exemplo                          |
| ------------ | --------- | -------------------------------- |
| Veículo      | `vehicle` | `gol-1995-cli-16`                |
| Sistema      | `system`  | `engine`                         |
| Montagem     | `asm.`    | `asm.engine.cylinder-head`       |
| Peça         | `part.`   | `part.engine.crankshaft`         |
| Ocorrência   | `occ.`    | `occ.engine.head-bolts`          |
| Relação      | `rel.`    | `rel.engine.head-gasket.seals`   |
| Procedimento | `proc.`   | `proc.engine.valve-cover-gasket` |
| Fonte        | livre     | `manual-reparacoes-gol`          |

IDs são estáveis e nunca mudam depois de publicados. Se uma peça for renomeada, o `slug` e o `name` mudam, mas o `id` fica.

## Entidades

### Coleção e manifesto

Cada veículo fica em `content/vehicles/<vehicleId>/`, com `vehicle.json`, `sources.json`, `systems/`, `parts/` e `procedures/`. O `id` dentro de `vehicle.json` precisa ser igual ao nome da pasta.

O arquivo `content/vehicles/catalog.json` lista:

- `defaultVehicleId`: veículo aberto quando não há parâmetro na URL;
- `featured`: ids ativos (cada um precisa ter pasta de conteúdo);
- `planned`: campo opcional do schema para planejamento interno de laboratórios futuros (título, época, `powertrain`, combustível/sistema de alimentação, frase de destaque, focos de aprendizado e status `planned` ou `in_progress`). Fica **vazio e não é exibido no app** enquanto o foco for o Gol G2.

Um id não pode ser ativo e planejado ao mesmo tempo. O app web carrega os bundles ativos pelo `id` da pasta e o manifesto valida a coerência em tempo de build.

### Veículo

Ficha pública: marca, modelo, geração, ano, versão, carroceria, combustível, transmissão, tração e dados dimensionais/pneus/suspensão/freios. **Não** inclui placa, VIN, RENAVAM ou número do motor.

O trem de força é declarado por `powertrain` (`combustion`, `hybrid` ou `electric`) com regras de coerência no schema:

- **Combustão:** `engine` obrigatório, com código, família, cilindrada, cilindros, válvulas, aspiração, `fuelSystem` (`carburetor`, `single_point_injection`, `multi_point_injection`, `direct_injection`, `other`), descrição da indução, potência e combustível.
- **Híbrido:** `engine` + `electricMotor` + `battery`.
- **Elétrico:** `electricMotor` + `battery`, sem `engine`, com `fuel: "eletricidade"`.

`electricMotor` descreve tipo, quantidade, potência (kW), torque (Nm) e tensão opcional. `battery` descreve química, capacidade (kWh), tensão nominal opcional e notas. O planejamento interno de futuros laboratórios está em [vehicles.md](vehicles.md) e não aparece no app por enquanto.

### Sistema

Agrupa um conjunto funcional (motor, arrefecimento, suspensão, freios...). Contém a árvore de montagens, as ocorrências posicionadas e as relações mecânicas entre elas.

### Montagem

Nó da árvore: “long block”, “bloco”, “cabeçote”, “tampa de válvulas”. Tem `parentId` (exceto a raiz), ordem, descrição e, no futuro, vetor de explosão e referência ao nó do GLB.

### Peça

A unidade de conhecimento. Campos obrigatórios:

- `name`, `slug`, `function`, `location`;
- `kind` (tipo: estrutural, fixador, vedação, junta, móvel, bomba, bateria, motor elétrico, inversor, controlador etc.);
- `review`, `confidence`;
- `sources` (IDs de fonte).

Campos opcionais: material, números OEM, ferramentas, avisos, notas de serviço, dificuldade, mídia, tags, `technicalFacts[]` (dados técnicos com fonte, confiança e status `reviewed`/`to-confirm`), `kits[]` (micro-peças agrupadas na peça-mãe, com quantidade, medida, posição, torque, OEM e fontes) e `applicability` (`standard`/`optional`/`to-confirm` para itens condicionais à unidade).

O **sistema** também pode declarar `fluidSpecs[]` (insumos e capacidades, como líquido de arrefecimento e óleo) — eles não viram peça. A ficha da peça é apresentada em três camadas internas (Entender / No carro / Oficina), com densidade Essencial/Oficina persistida por veículo; o mapa de domínio por sistema usa os estados explorado/entendido/praticado e o botão “Continuar de onde parei” (armazenados localmente, incluindo `understood-parts` no backup). Ver [ADR 0004](adr/0004-progressive-detail-kits.md).

### Ocorrência

Instância de uma peça-tipo em uma montagem. Campos: `id`, `assemblyId`, `partId`, `quantity` (padrão 1) e, quando houver GLB, `nodeNames`. A definição da peça é reutilizada; a ocorrência informa quantas unidades existem e onde estão. Toda peça publicada precisa de ao menos uma ocorrência.

### Relação

Aresta mecânica entre ocorrências: `fastens` (fixa), `sealsBetween` (veda), `matesWith` (encaixa), `connectsFluid`, `connectsElectrical` ou `connectsMechanical`. Tem `from`, `to[]` e descrição opcional. Pode cruzar sistemas sem duplicar a peça.

### Procedimento

Sequência guiada com ferramentas, peças, segurança e passos. Cada passo referencia peças e pode ter torque, aviso, verificação e `decisions[]` (opcional, `[]` por padrão). Cada decisão tem `id`, `kind` (`tool`, `torque`, `order`, `verification` ou `safety`), `prompt`, 3–4 `options` (exatamente uma correta; distratores com `misconception`, `feedback` e `consequence`; refs/fontes opcionais), `explanation`, `skillIds[]` e `sourceIds[]` não vazio. Torques desconhecidos ficam com `torque` ausente e uma nota “confirmar no manual”; nunca inventamos valores. O `validateBundle` valida IDs únicos, alternativas equivalentes/desbalanceadas, vazamento de resposta, pistas absolutas, consequência obrigatória em distratores, explicação que não repete enunciado/correta, `contentRefs`/`skillIds`/fontes existentes e exige pelo menos uma fonte por decisão. O Bloco 4 adicionou 21 decisões em 8 procedimentos-chave (tampa de válvulas, cárter, correia dentada, óleo, velas, arrefecimento, pastilhas e sangria de freios) e 3 habilidades novas (30 no total).

### Detalhe progressivo (fatos, kits e insumos)

Base do [ADR 0004](adr/0004-progressive-detail-kits.md); todos os campos são opcionais/default e mantêm compatibilidade com as fichas antigas:

- `technicalFacts[]`: `id`, `label`, `value`, `unit?`, `note?`, `sources[]`, `confidence` e `status` (`reviewed`/`to-confirm`). `reviewed` exige fonte; divergência entre fontes fica explícita na nota.
- `kits[]`: `id`, `name`, `type`, `description?`, `items[]`, `sources[]`, `status` e `applicability?`. Cada item tem `id`, `name`, `quantity`, `specification?`, `position?`, `torque?`, `oemNumbers[]`, `note?`, `sources[]` e `status`. `reviewed` exige fonte no item ou no kit.
- `applicability` (peça, kit): `standard`/`optional`/`to-confirm`, com nota opcional.
- `fluidSpecs[]` no sistema: `id`, `name`, `capacity?`, `specification`, `note?`, `sources[]` e `status`.

O lint valida IDs únicos, referências de fonte e a regra de fonte para `reviewed`.

### Aprendizagem (habilidades e itens)

O banco de aprendizagem fica em `content/vehicles/<vehicleId>/learning/` e é carregado em `bundle.learning` pelo `@motor-aberto/content`; no app web é carregado sob demanda (`learning/content.ts`), junto com os chunks lazy do Quiz/Trilha/Procedimentos:

- `learning/skills.json`: habilidades com `id` (`skill.<sistema>.<competência>`), `systemId`, `title`, `description` e `prerequisiteIds` (sem ciclos).
- `learning/items/<sistema>.json`: itens de aprendizagem com `id` (`item.<sistema>.<slug>`), `vehicleId`, `systemId`, `kind` (taxonomia do [plano de aprendizagem](plano-aprendizagem.md): `evidence-reading`, `next-test`, `hypothesis-match`, `cause-effect`, `order`, `measurement-spec`, `safety-trap`, `cross-system`, `visual-3d`, `procedure-decision`, `case-step`, `bench-safety`, `bench-fastener`, `bench-part`, `explain-choice`), `skillIds[]`, `difficulty` 1–5, `context?`, `prompt`, `evidence?[]` (`id`, `label`, `value`, `unit?`, `sourceIds[]`, `status`), `options[3–4]` (`id`, `text`, `correct`, `misconception?`, `feedback`, `contentRefs[]`, `sourceIds[]`), `explanation`, `sourceIds[]`, `status` (`draft`/`reviewed`/`verified`), `confidence` e `tags[]`.

O lint de aprendizagem roda dentro de `pnpm content:lint` e também isolado em `pnpm learning:lint` (`tools/learning-lint`): IDs únicos, sistema/skills/fontes/`contentRefs` existentes, exatamente uma alternativa correta, 3–4 alternativas com textos normalizados únicos, distratores com `misconception` e `feedback`, alternativa correta sem `misconception`, razão de comprimento entre alternativas ≤ 1,25, enunciado sem vazar o texto normalizado da correta, proibição de pistas absolutas (“sempre”, “nunca”, “apenas”) e de “todas/nenhuma das acima”, explicação que não repete enunciado/correta, evidência `reviewed` com fonte e sem `to-confirm` em gabarito, `status` diferente de `draft`, itens de aquecimento (tag `aquecimento`) limitados a 20% do banco, pelo menos 3 operações diferentes por sistema com itens, alternativas corretas não sistematicamente mais longas e distribuição A–D equilibrada (todas as posições presentes, nenhuma acima de 50%).

O banco cobre **Motor** (15 itens), **Arrefecimento** (15), **Transmissão** (3), **Alimentação/Escape** (3), **Elétrica** (4) e **Cabine** (3): **30 habilidades e 43 itens** em 11 operações (2 de aquecimento), nascendo todos `reviewed` — `verified` só entra com revisão humana/física, como no resto do conteúdo. A trilha guiada referencia itens por `practiceItemIds` (1–2) e guarda uma `modelAnswer` por etapa para o “Pense e explique”; o content lint valida que os itens existem e não estão em rascunho. O progresso do aprendiz fica em `LearnerModel` v1 no `localStorage` por veículo (`motor-aberto:<vehicleId>:learning-v1`), com habilidades/domínio, misconceptions, intervalos de revisão espaçada (10 min → 1 dia → 3 dias → 7 dias → 21 dias → 60 dias, zerando no erro), histórico curto de sessões, `procedures` (decisões de procedimento com failures/needsReview e conclusão) e migração de `quiz-best`; entra no backup existente. A interface do Bloco 2 é o Desafio de Raciocínio em [quiz.md](quiz.md); no Bloco 3, `GuidedPathStep` ganhou `practiceItemIds` (máx. 2) e `modelAnswer`, e cada etapa da trilha virou missão com prática obrigatória, feedback/retry, recomendação adaptativa e mapa de competências na conclusão. No Bloco 4, decisões de 8 procedimentos-chave alimentam as mesmas competências (incluindo 3 habilidades novas de ignição e freios) e a revisão de erros própria; ver [procedures.md](procedures.md).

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
- toda peça precisa de ocorrência;
- ocorrência deve apontar para peça e montagem existentes e coerentes;
- relação deve apontar para ocorrências existentes;
- `quantity` deve corresponder ao número de `nodeNames` quando informado.

## Fontes

Cada fonte tem tipo (`manual`, `catalog`, `web`, `photo`, `video`, `measurement`, `interview`), título, URL/página e licença. Manuais proprietários não são redistribuídos; apenas citados.

## Privacidade

O bundle público não pode conter `vin`, `plate`, `renavam`, `engineNumber` ou `chassis`. O lint falha se encontrar qualquer uma dessas chaves. Dados do veículo real ficam em `vehicle.private.json`, ignorado pelo Git.

## Como adicionar uma peça

1. Escolha a montagem em `systems/<sistema>.json`.
2. Adicione o objeto em `parts/<sistema>.json`.
3. Preencha `kind`, `function` e `location` em português didático.
4. Crie a ocorrência em `systems/<sistema>.json` com `assemblyId`, `partId` e `quantity`.
5. Adicione fontes em `sources.json` (se já existirem).
6. Marque `review.status` como `draft`.
7. Rode `pnpm content:lint` e `pnpm test`.
8. Peça a revisão do mecânico antes de marcar `verified`.

## Como adicionar um procedimento

1. Liste ferramentas, peças e avisos de segurança.
2. Escreva os passos na ordem real, com verificação ao final.
3. Referencie os IDs das peças.
4. Não invente torque: se não tiver a fonte, deixe ausente e registre a pendência.
5. Para passos críticos, adicione `decisions[]` com consequência em cada distrator, `misconception`, `feedback`, `explanation`, `skillIds` existentes e pelo menos uma fonte; rode `pnpm content:lint`.
6. Marque `draft` e envie para revisão.

## Catálogo amigável e trilha guiada

- **Peça (`parts/*.json`)**: além dos campos técnicos originais, cada peça do Gol tem `beginner.description` (explicação detalhada em português simples), `beginner.analogy` (comparação do dia a dia) e `media[]` com uma ilustração vetorial local (`type: "diagram"`, `url: "/part-illustrations/<partId>.svg"`). A ficha mostra primeiro a prévia 3D interativa (malha real do motor para as 25 peças com `PartView`; 78 peças de cena via `SCENE_PART_MODEL_BY_ID` — nós `part.*` de `underbody.glb`, `wheel-catalog.glb` e `catalog-parts.glb`, além de grupos de nós do `gol-details.glb` para bancos, volante e acabamento interno, e `system.body` para o assoalho — cobrindo Lubrificação, Arrefecimento, Ignição, Alimentação/Escape, Transmissão, Suspensão, Freios, Rodas, Elétrica, Iluminação, Painel, HVAC, Limpadores, Cabine, Conforto e Carroceria; sem modelos procedurais), usando a ilustração SVG como fallback se o 3D falhar, seguida de explicação e analogia; notas de manuais, OEMs, ferramentas, fontes e revisão ficam no bloco recolhível "Detalhes técnicos e do manual".
- **Trilha guiada (`guided-path.json`)**: `vehicleId`, `title`, `introduction` e `steps[]` ordenadas (`id`, `order`, `level` 1–3, `levelLabel`, `title`, `slug`, `summary`, `readMinutes`, `explanation[]`, `analogy?`, `goals[]`, `checkpoint`, `actions[]`). Cada ação tem `label`, `kind` (`part`, `system3d`, `procedure`, `diagnostic` ou `quiz`) e `targetId` quando aplicável. O validador confere IDs, ordem progressiva e referências; o progresso (`guided-path-progress`) fica no `localStorage` por veículo e entra no backup.
- **Ilustrações**: geradas por `tools/generate_part_illustrations.py` para as 103 peças; o build copia a pasta para `dist/` e o service worker faz precache dos SVGs.
- **Mídia segura**: `MediaSchema.url` usa `MediaUrlSchema` (http/https ou caminho local validado, sem `..`, `//` ou esquemas perigosos).
