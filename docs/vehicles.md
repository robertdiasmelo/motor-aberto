# Coleção de veículos

O Motor Aberto nasceu em volta de um Gol G2 1995, e o produto está preparado para virar uma coleção de laboratórios de mecânica. A base multi-veículo já existe para que os próximos carros entrem **sem reescrever o app**. Por enquanto o **Gol G2 é o único veículo ativo e o foco do produto**: o planejamento de novos laboratórios fica interno, fora do app e do manifesto, até o G2 ficar 100%.

## Planejamento interno (não exibido no app por enquanto)

A sequência abaixo é referência interna de produto; ela **não aparece na interface** nem no `content/vehicles/catalog.json` (que mantém `planned: []`). O schema continua aceitando `planned` para quando o planejamento for retomado:

| Ordem | Laboratório planejado                         | Tipo de trem de força                 | Foco pedagógico                                                          |
| ----- | --------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------ |
| 00    | **Gol G2 1995 CLi** (ativo)                   | Combustão · injeção monoponto CFI/TBI | Base atual: bloco, cabeçote, alimentação, sincronismo, cárter            |
| 01    | **Carburado clássico** (`planned-carbureted`) | Combustão · carburador                | Mistura ar/combustível, ignição convencional e regulagem manual          |
| 02    | **Honda Civic G10** (`planned-civic-g10`)     | Combustão · injeção direta · turbo    | Gerenciamento eletrônico, turbo, sensores/atuadores e OBD                |
| 03    | **Híbrido (HEV)** (`planned-hybrid`)          | Híbrido · combustão + motor elétrico  | Alternância entre fontes, freio regenerativo e bateria de tração         |
| 04    | **Elétrico (BEV)** (`planned-electric`)       | Elétrico · bateria + inversor + motor | Bateria de tração/BMS, inversor, motor elétrico e o que deixa de existir |

O manifesto fica em [content/vehicles/catalog.json](../content/vehicles/catalog.json) e é validado por `VehicleCatalogManifestSchema`.

## Schema de trem de força

O `VehicleSchema` ([packages/schema/src/vehicle.ts](../packages/schema/src/vehicle.ts)) aceita três combinações coerentes:

- `powertrain: "combustion"` — exige `engine`; não aceita `electricMotor` nem `battery`.
- `powertrain: "hybrid"` — exige `engine`, `electricMotor` e `battery`.
- `powertrain: "electric"` — exige `electricMotor` e `battery`; não aceita `engine` e usa `fuel: "eletricidade"`.

O `engine` agora declara também `fuelSystem`:

- `carburetor`
- `single_point_injection`
- `multi_point_injection`
- `direct_injection`
- `other`

E o combustível do veículo pode ser `gasolina`, `etanol`, `flex`, `diesel`, `gas_natural`, `hidrogenio` ou `eletricidade`.

Exemplo de híbrido:

```json
{
  "fuel": "gasolina",
  "powertrain": "hybrid",
  "engine": { "family": "AP-1600", "fuelSystem": "single_point_injection", "...": "..." },
  "electricMotor": { "type": "permanent_magnet", "count": 1, "powerKw": 40, "torqueNm": 100 },
  "battery": { "chemistry": "lítio-íon", "capacityKwh": 1.5, "nominalVoltageV": 48 }
}
```

Exemplo de elétrico:

```json
{
  "fuel": "eletricidade",
  "powertrain": "electric",
  "transmission": "redução única",
  "electricMotor": { "type": "permanent_magnet", "count": 1, "powerKw": 100, "torqueNm": 220 },
  "battery": { "chemistry": "LFP", "capacityKwh": 40, "nominalVoltageV": 350 }
}
```

O catálogo de peças também já tem tipos para o mundo elétrico/híbrido: `battery`, `electric_motor`, `inverter` e `controller`, além de `electrical`, `sensor` e `actuator`.

## Estrutura de conteúdo

```text
content/vehicles/
├─ catalog.json                 # manifesto: padrão, ativos e planejados internos opcionais
└─ gol-1995-cli-16/
   ├─ vehicle.json
   ├─ sources.json
   ├─ systems/<systemId>.json
   ├─ parts/<systemId>.json
   └─ procedures/<systemId>.json
```

- `listVehicleIds()` e `loadAllBundles()` descobrem qualquer pasta com `vehicle.json`.
- `loadVehicleCatalog()` valida o manifesto contra as pastas ativas (ativo precisa estar em `featured`; planejado não pode ter conteúdo ativo ainda).
- O `id` dentro de `vehicle.json` precisa ser igual ao nome da pasta.
- O app usa `import.meta.glob` para carregar todos os veículos ativos e montar um catálogo por id (`buildVehicleCatalog`), com suporte a vários sistemas por veículo.
- `pnpm content:lint` sem argumento valida o manifesto e todos os veículos ativos; com um id, valida só aquele.

## Rotas e sessão por veículo

- URL: `?veiculo=<id>` (ex.: `/?veiculo=gol-1995-cli-16`). Sem o parâmetro, abre o `defaultVehicleId` do manifesto.
- Ids desconhecidos ou ainda planejados caem com segurança no veículo padrão.
- O seletor no cabeçalho só aparece quando há **mais de um veículo ativo**; com o foco atual só no Gol G2 ele fica oculto e a folha de coleção lista apenas os ativos. O planejamento de próximos laboratórios não é exibido no app.
- Progresso de procedimentos, desafio e quiz é isolado por veículo (`motor-aberto:<vehicleId>:<chave>`). O progresso antigo do Gol é migrado automaticamente na primeira leitura.
- O título do documento e os textos de cabeçalho/3D derivam do veículo atual (`vehicleCollection.ts`).

## Modelos 3D por veículo

- Assets devem ficar em `apps/web/public/models/vehicles/<vehicleId>/`.
- O vínculo entre conteúdo e cena fica em `apps/web/src/viewer/vehicleProfiles.ts`: cada perfil declara peças mapeadas (`partViews`), manifesto de nós do GLB (`partModelsById`), modelo do conjunto detalhado, cena do carro completo, sistemas selecionáveis e adaptador de materiais.
- O perfil do Gol é `GOL_VIEWER_PROFILE`. Para um novo veículo, registre outro perfil com `registerVehicleViewerProfile` (ou no mapa `PROFILES`).
- Veículo ativo **sem perfil 3D** não quebra: catálogo, procedimentos e quiz funcionam normalmente e a aba Vista 3D mostra “Modelo 3D em preparação”. O mesmo vale para procedimentos sem viewer.
- Os scripts do Blender do Gol já gravam em `models/vehicles/gol-1995-cli-16/`.

## Adicionar um novo veículo

1. Criar `content/vehicles/<vehicleId>/` com `vehicle.json`, `sources.json`, `systems/`, `parts/` e `procedures/` (o schema e o content lint apontam o que falta).
2. Mover o item de `planned` para `featured` em `content/vehicles/catalog.json` (e ajustar `defaultVehicleId` só se fizer sentido).
3. Rodar `pnpm content:lint` e `pnpm test`.
4. Para 3D: colocar os GLBs em `public/models/vehicles/<vehicleId>/` e criar o perfil em `vehicleProfiles.ts` (ou contribuir com um novo adaptador de carroceria).
5. Adicionar testes de conteúdo e, quando houver 3D, E2E do novo perfil.

## Privacidade

O manifesto e os bundles públicos continuam sem placa, VIN, RENAVAM ou número de motor. O content lint bloqueia essas chaves em qualquer arquivo carregado.
