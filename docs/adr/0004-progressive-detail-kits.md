# ADR 0004 — Detalhe progressivo, fatos técnicos e kits

## Contexto

O catálogo já cobre 103 peças do Gol G2 com ficha amigável, prévia 3D e dados de manual em texto corrido. O próximo passo é fechar sistemas inteiros em Nível 1 (núcleo de serviço) sem transformar a ficha em um catálogo industrial: faltam medidas/torques pesquisáveis, micro-peças (parafusos, abraçadeiras, anéis, presilhas) e um jeito de separar o essencial do detalhe de oficina.

Cadastrar cada parafuso como card aumenta a navegação e repete a explicação da peça-mãe. Esconder o dado de oficina em texto livre dificulta conferir torque, OEM e fonte. A solução precisa manter as 103 fichas atuais válidas, ser pesquisável e caber no orçamento de GLBs.

## Decisão

### 1. Camadas de dados

- **`technicalFacts[]` na peça:** cada fato tem `id`, `label`, `value`, `unit?`, `note?`, `sources[]`, `confidence` e `status` (`reviewed` ou `to-confirm`). Valores que variam entre fontes ficam explícitos na nota; sem fonte, o status é `to-confirm`.
- **`kits[]` na peça-mãe:** um kit agrupa micro-peças (`items[]`) com `id`, `name`, `quantity`, `specification?`, `position?`, `torque?`, `oemNumbers[]`, `note?`, `sources[]` e `status`. O kit também tem `type`, `description?`, `sources[]`, `status` e `applicability?`.
- **`applicability` na peça, no kit e no item:** `standard`, `optional` ou `to-confirm`, com nota opcional. Itens condicionais à unidade (ex.: resistor do eletroventilador) não somem da ficha; aparecem marcados como “confirmar na unidade”.
- **`fluidSpecs[]` no sistema:** insumos e capacidades (líquido de arrefecimento, óleo, DOT 4 etc.) ficam no sistema, não viram peça. Cada insumo tem `capacity?`, `specification`, `note?`, `sources[]` e `status`.

Os campos novos são opcionais/default (`[]`) no schema: as 103 fichas existentes continuam válidas sem migração.

### 2. Regras de validação

O content lint passa a validar:

- IDs únicos de fatos, kits, itens de kit e insumos;
- referências de fonte existentes em fatos, kits, itens e insumos;
- `status: "reviewed"` exige pelo menos uma fonte (no item, no kit ou no próprio dado);
- `status: "to-confirm"` pode ficar sem fonte, mas o texto deve deixar claro o que confirmar;
- nenhuma micro-peça vira peça/ocorrência própria sem passar pelas regras normais de peça-mãe.

Privacidade e retrocompatibilidade continuam cobertas pelos testes atuais.

### 3. Apresentação em três camadas

A ficha da peça mantém as abas globais do app e ganha três camadas internas:

1. **Entender (padrão):** nome, prévia 3D, explicação simples, analogia, localização, CTA de 3D e avisos.
2. **No carro:** localização, aplicabilidade (padrão/opcional/confirmar), conexões mecânicas, procedimentos e diagnósticos ligados.
3. **Oficina:** fatos técnicos em tabela (valor, unidade, situação, fonte), insumos/capacidades do sistema, kits e micro-peças, material, OEM, notas de serviço, ferramentas, revisão e fontes.

Acima das camadas fica o seletor de densidade **Essencial / Oficina**, persistido por veículo em `localStorage` (`detail-density`). No modo Essencial a ficha abre em Entender; no modo Oficina abre em Oficina. A busca do catálogo continua filtrando peças, mas ganha grupos “Kits e micro-peças” e “Medidas e torques” com “faz parte de [peça-mãe]” e abertura direta na camada Oficina.

### 4. Política de mídia e orçamento de GLBs

- Kits e micro-peças **não ganham GLB próprio**: aparecem na ficha-mãe e no máximo herdam o nó 3D da peça-mãe.
- Novas peças Nível 1 usam ilustração SVG própria (gerada por `tools/generate_part_illustrations.py`) e, para 3D, reaproveitam geometria/nós existentes quando possível.
- Se for necessário criar nó novo, a mudança entra em `catalog-parts.glb` (ou num GLB separado por sistema) somente após medir o tamanho e registrar a decisão. O teto atual é **5,00 MB** para o conjunto de GLBs do veículo; estourar o teto exige atualização explícita do budget em `tools/check-budgets.ts` e justificativa no PR/commit — nada de esconder o aumento.
- `pnpm check:budgets` e os testes de manifesto 3D continuam sendo o gate.

## Consequências

- Positivas: dados de oficina estruturados e pesquisáveis; micro-peças organizadas sem inflar o catálogo; o iniciante continua vendo a explicação simples primeiro; o dono que vai comprar ou inspecionar abre o modo Oficina e vê torque, OEM, posição e fonte por linha; o piloto de Arrefecimento valida o modelo antes de escalar para os demais lotes.
- Negativas: o JSON de peças cresce e exige curadoria de fontes por linha; fichas muito densas no modo Oficina precisam de tabela com rolagem horizontal no celular.
- Mitigação: status `to-confirm` explícito, limite de dados no modo Essencial, testes de schema/lint e revisão visual/E2E das camadas.

## Status

Aceito e implementado. O piloto de Arrefecimento fechou o Nível 1 com 3 fichas novas, 7 kits, fatos técnicos, insumo do sistema, procedimentos e diagnósticos; o mapa de domínio por sistema (explorado/entendido/praticado + “continuar de onde parei”) usa progresso local. As 3 peças novas têm SVG próprio e reaproveitam nós 3D já existentes no `underbody.glb` (conjuntos do radiador/termostato), sem novo GLB — o total de 7 arquivos/4,59 MB permaneceu dentro do teto de 5,00 MB.
