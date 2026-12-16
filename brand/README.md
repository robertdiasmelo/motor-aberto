# Motor Aberto — Marca e Design System (v1.0 aplicada)

A identidade foi aprovada e aplicada ao app em 15/12/2026. Esta pasta continua sendo a fonte de referência da marca; os arquivos de runtime ficam em `apps/web/public/`.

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

## O que foi aplicado

- Favicon SVG/ICO/PNGs, `apple-touch-icon.png`, ícones PWA e `site.webmanifest` em `apps/web/public/` e referenciados em `apps/web/index.html`.
- Logotipo (símbolo) no cabeçalho do app, substituindo o bloco “MA”, com wordmark em Saira Condensed.
- Fontes Saira, Saira Condensed e JetBrains Mono auto-hospedadas em `apps/web/public/fonts/` (woff2 + licenças OFL) e declaradas em `apps/web/src/fonts.css`.
- Tokens do design system importados em `apps/web/src/styles.css` (`@import "../../../brand/tokens.css"`), com títulos, fichas, cartões, procedimentos, quiz e ajuda usando a tipografia display e a paleta oficial.
- Página de apresentação mantida como referência visual em `presentation/`.
