# Design System — Motor Aberto

Versão 1.0 — aprovada e aplicada em 15/12/2026. Tema principal escuro, com tema claro de apoio para papel/impressão. A identidade parte da oficina à noite: carvão quente, marfim e o vermelho de oficina que o app já usa.

## 1. Logotipo e símbolo

- **Símbolo:** pistão em blocos (coroa, anel e saia) + biela + olhal de manivela. É o “Pistão em blocos”.
- **Ícone do app:** símbolo marfim `#F7F1E7` dentro de um quadrado vermelho `#D93A2F` de raio 23,4% (15/64).
- **Wordmark:** `MOTOR ABERTO` em Saira Condensed ExtraBold, caixa alta, tracking 4%; `MOTOR` neutro e `ABERTO` em vermelho de destaque.
- **Tagline:** “Abra o carro. Entenda cada peça.” em JetBrains Mono caixa alta com tracking amplo.
- **Área de proteção:** a altura da coroa do pistão (≈ 1/8 do ícone) ao redor de todo o lockup.
- **Tamanhos mínimos:** símbolo 16 px (favicon) / 24 px (UI); lockup horizontal 120 px de largura; lockup vertical 88 px.
- **Fundos permitidos:** carvão `#0F0F0F`/`#171717`, marfim `#F7F1E7` ou branco. Sobre vermelho, usar apenas o símbolo marfim sem caixa.
- **Não fazer:** rotacionar, esticar, adicionar gradiente/sombra ao símbolo, trocar as cores do par vermelho/marfim, usar o wordmark em fonte diferente, contornar com traço fino ou colocar sobre foto poluída.

## 2. Cores

| Token            | Hex       | Uso                                            |
| ---------------- | --------- | ---------------------------------------------- |
| `--ma-red-500`   | `#D93A2F` | Marca, botão primário, preenchimentos, seleção |
| `--ma-red-600`   | `#BC2D24` | Hover/active do primário                       |
| `--ma-red-700`   | `#A8251D` | Texto/ícone vermelho sobre papel (AA)          |
| `--ma-red-400`   | `#F06054` | Texto/ícone vermelho sobre carvão (AA: 5,94:1) |
| `--ma-red-300`   | `#F47A6E` | Detalhes e foco suave                          |
| `--ma-amber-400` | `#F0B35A` | Destaque técnico, foco, selos de atenção       |
| `--ma-ink-950`   | `#0F0F0F` | Fundo principal                                |
| `--ma-ink-850`   | `#171717` | Superfície/painel                              |
| `--ma-ink-800`   | `#1F1F1F` | Superfície elevada/hover                       |
| `--ma-ink-700`   | `#2C2C2C` | Bordas                                         |
| `--ma-ink-600`   | `#3D3D3D` | Bordas fortes                                  |
| `--ma-paper-100` | `#F7F1E7` | Texto principal / papel                        |
| `--ma-paper-700` | `#5F584F` | Texto secundário sobre papel (AA)              |
| `--ma-paper-900` | `#161616` | Texto principal sobre papel                    |
| `--ma-ink-300`   | `#A39D93` | Texto mutado sobre carvão (AA: 7,12:1)         |
| `--ma-success`   | `#6EE7A8` | Sucesso/verificado                             |
| `--ma-warning`   | `#F2B544` | Aviso                                          |
| `--ma-danger`    | `#F08A8A` | Erro                                           |
| `--ma-info`      | `#9CC7FF` | Informação/torque                              |

Regra: cores semânticas nunca são o único indicador; sempre acompanham texto, ícone ou rótulo.

## 3. Tipografia

| Família             | Uso                                                    | Pesos              |
| ------------------- | ------------------------------------------------------ | ------------------ |
| **Saira Condensed** | Display, títulos de impacto, wordmark, números grandes | 700, 800           |
| **Saira**           | Interface, corpo, botões, navegação                    | 400, 500, 600, 700 |
| **JetBrains Mono**  | Eyebrows, dados técnicos, OEM, torques, atalhos        | 400, 500, 700      |

Escala em `tokens.css` (`--text-display-xl` até `--text-micro`). Corpo entre 15–16 px; line-height 1.55–1.65; medidas de texto ≤ 72 ch; labels técnicos em caixa alta com tracking 0,14em e no mínimo 11 px em mobile.

## 4. Espaçamento, forma e movimento

- Grade de **4 px**; escala `--space-1` (4 px) a `--space-24` (96 px).
- Layout: largura máxima 1600 px, sidebar 280 px, ficha 360 px, navegação inferior mobile 62 px.
- Raios enxutos: 2/4/6/8/12 px. O raio grande (23,4%) fica reservado ao ícone/app icon.
- Toque mínimo **44 px**; confortável **48 px**.
- Movimento 120–280 ms com `cubic-bezier(0.2, 0, 0, 1)`; respeitar `prefers-reduced-motion`.
- Foco visível sempre em âmbar `#F0B35A`, 2 px, com offset 2 px.
- Sombras só em folhas/modais; no resto, bordas e contraste fazem a hierarquia.

## 5. Componentes

- **Botão primário:** fundo `--ma-red-500`, texto marfim, raio 6–8 px, altura mínima 46–48 px, hover `--ma-red-600`.
- **Botão secundário:** fundo `#101010`, borda `--ma-ink-600`, texto marfim; hover borda âmbar.
- **Chips e abas:** altura 40–54 px, alvo de toque ≥ 44 px, estado ativo vermelho, inativo com contraste AA (não parecer desabilitado).
- **Inputs:** fundo escuro, borda `--ma-ink-600`, foco âmbar, label visível; 16 px no celular para evitar zoom do iOS.
- **Badges:** retangulares, raio 3–4 px, fonte mono 10–11 px, contraste AA.
- **Alertas:** torque (azul info), atenção (âmbar), verificação (verde), erro (vermelho suave), com ícone + título + texto.
- **Superfícies:** painéis `#171717`, borda `#2C2C2C`, raio 6–10 px; nunca vidro translúcido em excesso.

## 6. Acessibilidade

- Texto normal ≥ 4,5:1; texto grande/gráficos ≥ 3:1.
- Foco sempre visível; ordem de tab = ordem visual; `Esc` fecha painéis.
- Ícones decorativos com `aria-hidden`; ícones de ação com rótulo.
- Não depender de cor; estados têm atributo (`aria-pressed`, `aria-selected`), forma ou texto.
- `prefers-reduced-motion` desliga animações/transições.
- Áreas de toque ≥ 44 px; sem rolagem horizontal em 320–390 px.

## 7. Aplicação no projeto

1. `brand/tokens.css` é importado por `apps/web/src/styles.css` e os tokens legados são mapeados para os novos.
2. O cabeçalho usa `/brand/icon.svg` + wordmark em Saira Condensed com “ABERTO” em vermelho.
3. Favicon, `favicon.ico`, PNGs, `apple-touch-icon.png`, ícones PWA e `site.webmanifest` estão em `apps/web/public/` e referenciados em `apps/web/index.html`.
4. Fontes Saira, Saira Condensed e JetBrains Mono são carregadas em `apps/web/index.html` com fallback do sistema.
5. Títulos, fichas, cartões, procedimentos, quiz e ajuda usam a tipografia display; botões, badges, abas e painéis seguem os tokens. Verificações: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`.
