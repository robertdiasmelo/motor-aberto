# Motor Aberto

**Abra o carro. Entenda cada peça.**

Motor Aberto é um laboratório aberto de mecânica automotiva. A ideia é permitir que qualquer pessoa explore um veículo por dentro — peça por peça, sistema por sistema — antes de tocar em um carro real. Vista explodida, nomes, funções, procedimentos guiados, ferramentas, torques e diagnóstico.

O primeiro veículo é o **Volkswagen Gol CLi 1.6 1995 (G2/AB9, “Gol Bola”)**, motor **AP-1600 código UNC**, injeção eletrônica monoponto (CFI/TBI), 81 cv. É o carro do pai do autor, usado como objeto de estudo — sem desmontar o carro de uso diário.

> Status: **MVP em construção**. Este repositório contém a fundação de conteúdo, o schema, a validação e o navegador de catálogo. O viewer 3D é o próximo passo.

## Por que

Aprender mecânica é caro e arriscado: ferramentas, espaço, medo de quebrar a única peça que faz o carro rodar. O Motor Aberto fecha essa lacuna com:

- **Explorar** — mapa do veículo: sistema → montagem → peça.
- **Entender** — o que é, para que serve, onde fica, como funciona.
- **Praticar** — desmontagem/montagem guiada, ferramentas, torque, segurança.
- **Diagnosticar** — sintoma → teste → conclusão.
- **Aplicar no carro real** — mapa do cofre e, no futuro, AR.

## O que já está no repositório

- **25 peças** do motor AP-1600, organizadas em **12 montagens** e **1 sistema**.
- **2 procedimentos** guiados em rascunho: junta da tampa de válvulas e junta do cárter.
- **Schema Zod** para veículo, sistema, montagem, peça e procedimento.
- **Content lint** que valida referências, IDs, ciclo da árvore, fontes e privacidade.
- **Testes** de schema e de conteúdo.
- **Navegador de catálogo** em React + Vite.
- **CI** no GitHub Actions.
- **Documentação** de visão, arquitetura, modelo de conteúdo, roadmap e perguntas para o mecânico.

## Como rodar

Requisitos: Node 22+ e pnpm 11+.

```bash
corepack enable
pnpm install

pnpm content:lint   # valida o conteúdo
pnpm content:tree   # imprime a árvore do motor
pnpm test           # testes de schema e conteúdo
pnpm typecheck      # TypeScript estrito
pnpm dev            # navegador do catálogo em http://localhost:5173
```

## Estrutura

```text
motor-aberto/
├─ apps/web/                         # navegador de catálogo (React + Vite)
├─ content/
│  └─ vehicles/gol-1995-cli-16/
│     ├─ vehicle.json                # ficha pública (sem placa/VIN/RENAVAM)
│     ├─ sources.json                # fontes citadas
│     ├─ systems/engine.json         # árvore de montagens do motor
│     ├─ parts/engine.json           # 25 peças do motor
│     └─ procedures/engine.json      # 2 procedimentos em rascunho
├─ packages/schema/                  # contratos Zod
├─ packages/content/                 # loader + validador
├─ tools/content-lint/               # CLI de validação
├─ tools/content-tree/               # CLI de visualização da árvore
├─ docs/                             # visão, arquitetura, roadmap, ADRs
└─ .github/workflows/ci.yml
```

## Referências

- [docs/references.md](docs/references.md) — catálogos, manuais e links úteis, com cobertura, preço, status e cuidados legais.

## Princípios

1. **Conteúdo primeiro.** O software é 30%; a curadoria técnica é 70%.
2. **Fonte e revisor.** Nenhuma peça é publicada como verificada sem fonte e revisão humana.
3. **Privacidade.** Placa, VIN, RENAVAM e número do motor não são versionados. O arquivo `vehicle.private.json` é ignorado pelo Git.
4. **Aberto.** Código MIT; conteúdo original CC BY-SA 4.0.
5. **Testes de verdade.** Schema, conteúdo, referências e (em breve) E2E no navegador.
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

O próximo incremento é o **viewer 3D do long block** (cárter, bloco, cabeçote e tampa de válvulas), com vista explodida, labels e ficha lateral. Ver [docs/roadmap.md](docs/roadmap.md).
