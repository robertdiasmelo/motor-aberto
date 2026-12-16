# Motor Aberto

**Abra o carro. Entenda cada peça.**

Motor Aberto é um laboratório aberto de mecânica automotiva. A ideia é permitir que qualquer pessoa explore um veículo por dentro — peça por peça, sistema por sistema — antes de tocar em um carro real. Vista explodida, nomes, funções, procedimentos guiados, ferramentas, torques e diagnóstico.

O primeiro veículo é o **Volkswagen Gol CLi 1.6 1995 (G2/AB9, “Gol Bola”)**, motor **AP-1600 código UNC**, injeção eletrônica monoponto (CFI/TBI), 81 cv. É o carro do pai do autor, usado como objeto de estudo — sem desmontar o carro de uso diário.

> Status: **MVP em construção com viewer 3D híbrido** — carroceria em GLB licenciado do Gol G2, underbody próprio detalhado e motor AP-1600 gerado por script no Blender com acabamento PBR técnico, procedimentos guiados, quiz e lista de peças com OEM. O catálogo, o schema, a validação, os testes, a vista explodida e o player de etapas já funcionam.

## Por que

Aprender mecânica é caro e arriscado: ferramentas, espaço, medo de quebrar a única peça que faz o carro rodar. O Motor Aberto fecha essa lacuna com:

- **Explorar** — mapa do veículo: sistema → montagem → peça.
- **Entender** — o que é, para que serve, onde fica, como funciona.
- **Praticar** — desmontagem/montagem guiada, ferramentas, torque, segurança.
- **Diagnosticar** — sintoma → teste → conclusão.
- **Aplicar no carro real** — mapa do cofre e, no futuro, AR.

## O que já está no repositório

- **25 peças** do motor AP-1600, organizadas em **12 montagens** e **1 sistema**, com **números OEM extraídos e cruzados nos dois catálogos VW** e dados técnicos revisados contra manuais (em revisão).
- **Dados técnicos consolidados** ([docs/technical-data.md](docs/technical-data.md)): torques, sequências, folgas, capacidades e fluidos com fonte e nível de confiança — cabeçote 40 Nm + 60 Nm + 180°, cárter 20 Nm, bujão 30 Nm, tampa de válvulas 10 Nm, óleo 3,5 L com filtro, arrefecimento ~6,0 L, correia dentada e sincronismo.
- **3 procedimentos** revisados contra manuais: junta da tampa de válvulas, junta do cárter e troca da correia dentada, com torque exibido em cada etapa.
- **Player de procedimentos** com instrução da etapa antes do 3D no celular, barra fixa de avanço/volta, ferramentas, segurança, progresso, destaque das peças e conclusão salva no navegador.
- **Modo desafio** nos procedimentos: etapas embaralhadas, validação de ordem, feedback imediato e melhor resultado salvo no navegador.
- **Lista de peças** por procedimento, com OEM do catálogo VW, cópia em texto e download CSV.
- **Quiz de identificação** com 10 perguntas geradas do catálogo, feedback imediato e melhor resultado salvo no navegador.
- **Modelo Lego embrionário**: peças-tipo, ocorrências com quantidade e relações mecânicas (fixação, vedação, encaixe e conexão); a ficha mostra “Encaixes e conexões”.
- **Vista 3D explodida** com geometria detalhada e GLBs próprios: motor AP-1600 com 25 peças mapeadas, formas mecânicas (bloco com nervuras, cárter estampado, cabeçote com dutos, tampa com respiro/tampa de óleo, correia plana, engrenagens, virabrequim, pistões, molas), materiais PBR diferenciados por peça e micro-acabamento procedural sem UVs, oclusão ambiental de tela (N8AO), tone mapping ACES e iluminação de estúdio; controle “Separar peças”, rótulos, seleção, transparência para ver internos e 4 câmeras. O mesmo viewer alterna para o **carro completo** (GLB do Gol G2 + underbody próprio com suspensão, freios, escape, tanque e transmissão), com 11 sistemas selecionáveis e destaque dentro do todo; câmera “Embaixo” dedicada ao underbody.
- **Schema Zod** para veículo, sistema, montagem, peça e procedimento.
- **Content lint** que valida referências, IDs, ciclo da árvore, fontes e privacidade.
- **Testes unitários** de schema, conteúdo e mapeamento 3D.
- **Usabilidade mobile-first para iniciantes**: barra de navegação inferior estilo app, filtros em painel deslizante, ficha da peça em folha inferior, instruções antes do 3D, ajuda rápida (“Como usar”), linguagem sem jargão, alvos de toque ≥ 44 px, contraste e foco visível.
- **Testes E2E** com Playwright para catálogo, viewer, explosão, rótulos, internos, câmera, mobile-first (painéis, ordem da etapa, ajuda) e persistência.
- **Identidade visual própria**: símbolo “Pistão em blocos”, logotipo vetorial, favicon/app icons, manifest, fontes Saira / Saira Condensed / JetBrains Mono e design system documentado em `brand/`.
- **Navegador de catálogo** em React + Vite.
- **Roteamento de modelos** e monitor de usage do Go (`docs/model-routing.md`).
- **CI** no GitHub Actions.
- **Documentação** de visão, arquitetura, viewer, modelo de conteúdo, roadmap, referências, dados técnicos e perguntas em aberto.

## Como rodar

Requisitos: Node 22+ e pnpm 11+.

```bash
corepack enable
pnpm install

pnpm content:lint   # valida o conteúdo
pnpm content:tree   # imprime a árvore do motor
pnpm test           # testes de schema, conteúdo e mapeamento 3D
pnpm typecheck      # TypeScript estrito
pnpm dev            # catálogo + viewer 3D em http://localhost:5173

pnpm exec playwright install chromium   # uma vez, para E2E
pnpm test:e2e       # fluxos reais no navegador

pnpm go:usage       # percentual do plano Go (usa o OAuth do OpenCode)
pnpm model:status   # modelo atual da sessão
pnpm model:switch hard   # Step 5 para tarefas 3D
```

## Estrutura

```text
motor-aberto/
├─ apps/web/                         # catálogo + viewer 3D (React + Vite + R3F)
│  ├─ src/viewer/                    # EngineViewer, partViews, explode
│  ├─ src/procedures/                # player guiado, lista de peças e testes
│  └─ src/quiz/                      # geração de perguntas, quiz e testes
├─ content/
│  └─ vehicles/gol-1995-cli-16/
│     ├─ vehicle.json                # ficha pública (sem placa/VIN/RENAVAM)
│     ├─ sources.json                # fontes citadas
│     ├─ systems/engine.json         # árvore de montagens do motor
│     ├─ parts/engine.json           # 25 peças do motor
│     └─ procedures/engine.json      # 3 procedimentos revisados contra manuais
├─ packages/schema/                  # contratos Zod
├─ packages/content/                 # loader + validador
├─ e2e/                              # Playwright
├─ tools/content-lint/               # CLI de validação
├─ tools/content-tree/               # CLI de visualização da árvore
├─ tools/go-usage.ts                 # usage do plano Go
├─ tools/model-switch.sh             # troca de modelo da sessão
├─ docs/                             # visão, arquitetura, viewer, roadmap, ADRs
└─ .github/workflows/ci.yml
```

## Referências

- [docs/references.md](docs/references.md) — catálogos, manuais e links úteis, com cobertura, preço, status e cuidados legais.
- [docs/technical-data.md](docs/technical-data.md) — dados técnicos consolidados: identificação, capacidades, fluidos, torques, sincronismo e o que ainda depende de conferência física.
- [docs/viewer.md](docs/viewer.md) — arquitetura do viewer 3D, motor/carro em blockout, eixos, peças mapeadas, debug e como trocar a geometria procedural por GLB real.
- [docs/adr/0003-lego-occurrences-vehicle-scene.md](docs/adr/0003-lego-occurrences-vehicle-scene.md) — contrato de ocorrências, relações e cena única do veículo.
- [docs/ux.md](docs/ux.md) — decisões de usabilidade mobile-first, onboarding, ajuda, linguagem e acessibilidade.
- [brand/README.md](brand/README.md) e [brand/design-system.md](brand/design-system.md) — identidade visual, logotipo, favicon, tokens e regras de marca aplicados.
- [docs/procedures.md](docs/procedures.md) — player guiado, foco das peças, progresso local e lista de peças.
- [docs/quiz.md](docs/quiz.md) — tipos de pergunta, pontuação e melhor resultado.
- [docs/model-routing.md](docs/model-routing.md) — presets de modelo, troca via API local e monitor de usage do Go.

## Princípios

1. **Conteúdo primeiro.** O software é 30%; a curadoria técnica é 70%.
2. **Fonte e revisor.** Nenhuma peça é publicada como verificada sem fonte e revisão humana.
3. **Privacidade.** Placa, VIN, RENAVAM e número do motor não são versionados. O arquivo `vehicle.private.json` é ignorado pelo Git.
4. **Aberto.** Código MIT; conteúdo original CC BY-SA 4.0.
5. **Testes de verdade.** Schema, conteúdo, mapeamento 3D e E2E no navegador.
6. **Web/PWA primeiro.** Acessível em qualquer celular, offline e sem instalação. Unity só se um dia precisarmos de física real de montagem.

## Privacidade

Os identificadores do veículo foram usados apenas para confirmar a variante. O conteúdo público usa o ID `gol-1995-cli-16`. Se você for contribuir com dados do seu carro, crie `vehicle.private.json` localmente — ele está no `.gitignore`.

```json
{
  "plate": "AAA-0000",
  "vin": "00000000000000000",
  "renavam": "00000000000",
  "engineNumber": "000000"
}
```

## Licenças

- Código: [MIT](LICENSE).
- Conteúdo original (textos, dados, diagramas próprios): [CC BY-SA 4.0](CONTENT-LICENSE.md).
- Manuais, imagens, marcas e números de peças de terceiros pertencem aos seus donos e são citados apenas como referência educacional.
- Volkswagen, Gol e AP são marcas de seus respectivos proprietários. Este projeto é independente e não tem vínculo com a Volkswagen.

## Próximo passo

O próximo incremento é trocar a **geometria procedural** do viewer pelos modelos reais do long block (Blender/fotogrametria), mantendo o mesmo contrato `partId` → nó do GLB. Depois entram os internos com corte e o fallback 2.5D. Ver [docs/viewer.md](docs/viewer.md), [docs/procedures.md](docs/procedures.md), [docs/quiz.md](docs/quiz.md) e [docs/roadmap.md](docs/roadmap.md).
