# Motor Aberto — Marca e Design System (proposta v1.0)

Pasta candidata para aprovação. **Nada aqui foi aplicado ainda ao app** (o favicon, o logotipo no cabeçalho e os tokens de `apps/web/src/styles.css` continuam os atuais).

## Arquivos

- `tokens.css` / `tokens.json` — tokens do design system (cores, tipografia, espaçamento, raios, movimento, layout, acessibilidade).
- `assets/icon.svg` — símbolo principal em quadrado vermelho arredondado (SVG, fundo transparente fora do squircle).
- `assets/icon-inverse.svg` — versão invertida para papel/creme.
- `assets/glyph-red.svg` / `glyph-ivory.svg` / `glyph-dark.svg` — símbolo solto em uma cor.
- `assets/logo-horizontal-dark.svg` / `logo-horizontal-light.svg` — lockup horizontal (símbolo + wordmark em curvas).
- `assets/logo-stacked-dark.svg` / `logo-stacked-light.svg` — lockup vertical.
- `assets/favicon.svg`, `favicon.ico`, `favicon-16.png` … `favicon-512.png` — favicons e ícones.
- `assets/icon-180.png`, `icon-192.png`, `icon-512.png`, `maskable.svg` — ícones de app/PWA (fundo cheio para `maskable` e Apple touch icon).
- `presentation/index.html` — página isolada de apresentação da proposta.
- `design-system.md` — regras de uso resumidas.

## Como visualizar a página

```bash
pnpm brand:preview
# abra http://127.0.0.1:4174/presentation/
```

## Conceito do símbolo

**“Pistão em blocos”**: um pistão construído com três massas separadas por pequenos vãos — coroa, anel e saia — ligado por uma biela a um olhal de manivela. Os vãos lembram peças de Lego e vista explodida; a biela e o olhal trazem movimento e mecânica; o conjunto é compacto o suficiente para virar favicon. O vermelho é o mesmo `#D93A2F` já usado no app, acompanhado de marfim `#F7F1E7`.

## O que será aplicado após aprovação

- Favicon e `apple-touch-icon` no `apps/web/index.html`.
- Logotipo no cabeçalho e na página de apresentação atual (substituindo o bloco “MA”).
- Tokens de cor, tipografia, espaço e raio em `apps/web/src/styles.css` + carregamento das fontes Saira / Saira Condensed / JetBrains Mono.
- Estados de foco, botões, badges e navegação mobile seguindo os tokens.
