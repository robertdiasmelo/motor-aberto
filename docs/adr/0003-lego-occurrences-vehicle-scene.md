# ADR 0003 — Ocorrências Lego e cena única do veículo

## Contexto

O Motor Aberto quer representar o veículo como um conjunto mecânico navegável: sistemas, submontagens, peças, fixadores, vedações, encaixes e conexões. A árvore atual `sistema → montagem → peça` é útil para catálogo, mas não distingue a definição de uma peça das suas instâncias na montagem e não descreve relações como “este parafuso prende estas peças” ou “esta junta veda estas superfícies”.

Além disso, o viewer atual é específico do motor. Criar um viewer separado para cada sistema levaria a duplicação de câmera, iluminação, seleção, materiais e performance.

## Decisão

### 1. Separar peça-tipo de ocorrência

- `Part` continua sendo a definição reutilizável: nome, função, material, OEM, fontes, revisão e `kind`.
- `Occurrence` representa a peça posicionada em uma montagem: `assemblyId`, `partId`, `quantity` e futuros nós 3D (`nodeNames`).
- Itens repetidos usam uma definição única e uma ocorrência com quantidade. O detalhe 3D poderá expor instâncias individuais sem duplicar o catálogo.
- Toda peça publicada precisa de pelo menos uma ocorrência; o content lint valida isso.

### 2. Relações mecânicas de primeira classe

`Relation` conecta ocorrências por tipo:

- `fastens`: fixação/parafusagem;
- `sealsBetween`: vedação entre superfícies/peças;
- `matesWith`: encaixe, apoio ou rosca;
- `connectsFluid`: passagem de fluido;
- `connectsElectrical`: conexão elétrica;
- `connectsMechanical`: transmissão de movimento.

A direção `from → to` é semântica e a descrição opcional explica a relação em português. Relações podem cruzar sistemas (ex.: bomba d’água do motor participa do arrefecimento).

### 3. Um viewer genérico, várias cenas

O `EngineViewer` passa a ser o invólucro comum de renderização, com dois modos:

- **`system`**: cena detalhada de um sistema; hoje o motor usa `PART_VIEWS`.
- **`vehicle`**: carro completo em blockout, com sistemas coloridos, seleção/hover, destaque e isolamento.

O modo `vehicle` é deliberadamente um blockout: mostra a arquitetura e o posicionamento dos sistemas antes de todos os GLBs existirem. Sistemas ainda não modelados aparecem com estado `blockout`; o motor mantém o modo detalhado.

No futuro, um manifesto de cena carregará GLBs por sistema e comporá a cena do veículo no mesmo referencial. Os IDs (`partId`, `occurrenceId`, `systemId`, `assemblyId`) serão a ponte entre conteúdo, malha, ficha e procedimentos.

### 4. Referencial e granularidade

- Unidade de cena: **1 unidade = 1 metro**.
- Eixo **X**: longitudinal, frente do veículo em `-X` e traseira em `+X`.
- Eixo **Y**: para cima.
- Eixo **Z**: transversal; lado da admissão em `+Z` e escape em `-Z`.
- Origem do veículo: centro geométrico do assoalho, na linha central.
- Níveis de leitura: carro → sistema → montagem → peça/ocorrência. O detalhe de parafusos e vedações aparece no nível micro, sem sacrificar a performance no carro completo.
- Granularidade: viram peça individual os itens removíveis, substituíveis, apertados, vedados ou necessários para explicar uma conexão.

## Primeira fatia vertical implementada

- 25 ocorrências para as 25 peças do motor, com quantidades reais conhecidas (10 parafusos do cabeçote, 8 válvulas, 4 pistões, 4 bielas).
- 21 relações mecânicas no motor (juntas, parafusos, correia, pistão/biela/virabrequim, coletores, bomba de óleo/água etc.).
- Ficha da peça mostra tipo, quantidade e “Encaixes e conexões”.
- Carro completo em blockout calibrado com 11 sistemas selecionáveis e destaque no todo; motor continua detalhado. As dimensões vêm do `vehicle.json` e a silhueta do Gol G2 é uma aproximação visual, não um modelo de engenharia.
- Content lint valida cobertura de ocorrências, alvos de relações e coerência de quantidade × nós 3D.

## Consequências

- Positivas: contrato estável para crescer sistemas e modelos; menos retrabalho no viewer; catálogo começa a explicar montagem real, não só função isolada; blockout permite validar navegação do carro antes da modelagem completa.
- Negativas: mais conteúdo para manter; relações exigem revisão mecânica; o carro completo ainda é ilustrativo e não dimensional.
- Mitigação: campos novos são opcionais/default no schema; lint orienta a cobertura; o motor atual permanece funcional; os GLBs reais entram por sistema sem mudar o contrato.

## Status

Aceito.
