# Usabilidade e experiência (mobile-first)

O Motor Aberto é pensado para quem nunca usou um catálogo técnico e pode acessar pelo celular. A interface usa linguagem direta, ações óbvias e padrões de aplicativo.

## Decisões mobile-first

- **Conteúdo primeiro:** no celular a barra lateral de sistemas não ocupa a primeira tela. No catálogo, busca e filtros abrem em um painel deslizante a partir do botão **Buscar e filtrar**.
- **Navegação inferior fixa:** as quatro áreas (Catálogo, Vista 3D, Procedimentos e Quiz) ficam ao alcance do polegar, com ícone + rótulo e área de toque de 54 px. A aba ativa é vermelha; a inativa tem contraste suficiente para não parecer desabilitada.
- **Ficha em folha inferior:** ao tocar em uma peça no celular, os detalhes abrem em uma folha com botão de fechar, rolagem própria e CTA **Ver no 3D** logo no topo. No desktop a ficha continua na coluna lateral.
- **Procedimento com instrução primeiro:** a etapa (título, instrução, ferramentas, torque, cuidado e verificação) aparece antes do 3D em qualquer tamanho de tela. No celular, **Anterior** e **Próxima** ficam em barra fixa acima da navegação inferior.
- **Áreas de toque confortáveis:** botões, chips, abas, campos e opções têm pelo menos 44 px de altura; o campo de busca usa 16 px no celular para evitar zoom automático do iOS.
- **3D utilizável no toque:** o rótulo das peças tem tamanho constante (não cresce ao aproximar), o controle **Separar peças** tem polegar grande e os toggles **Rótulos**, **Ver internos**, ângulos de câmera e **Redefinir** quebram em linhas organizadas.
- **Nitidez do 3D no celular:** telas compactas (< 600 px) ou com ponteiro coarse começam no tier `medium` (DPR até 1,5) em vez de serem rebaixadas para `low` só pela largura; o tier `low` mantém DPR até 1,25 (antes 1) e fica reservado ao fallback por software e à degradação por FPS, evitando o 3D borrado em telas high-DPI.
- **Sem rolagem horizontal:** o layout foi verificado em 390 px de largura em catálogo, 3D, procedimentos e quiz; tabelas de peças largas rolam apenas dentro do próprio contêiner.

## Onboarding e ajuda

- O catálogo traz um bloco **Comece por aqui** com três passos e atalhos **Explorar em 3D** e **Ver procedimentos** enquanto não há busca nem filtro ativo.
- O botão **Ajuda** no cabeçalho abre a folha **Como usar o Motor Aberto**, explicando as quatro áreas, os gestos do 3D e o salvamento local do progresso, além do aviso educativo.
- Estados vazios e de conclusão orientam o próximo passo em vez de apenas informar o estado.
- A Ajuda reúne as preferências locais de retorno (sons/vibração) e de **qualidade do 3D** (`Automático`, `Alta qualidade`, `Equilibrada` ou `Econômica`), salvas no `localStorage` sem conta nem servidor; a escolha fixa permite priorizar nitidez ou fluidez no aparelho e vale também para a prévia 3D da peça.
- A Ajuda mostra o painel **“Desempenho do 3D”** (perfil efetivo, preferência, resolução interna × CSS, densidade de pixels e último FPS) enquanto a Vista 3D está aberta, para conferir a nitidez e o desempenho no próprio aparelho sem telemetria.

## Linguagem e confiança

- Selos de revisão e confiança aparecem em português (`revisado`, `confiança média`) em vez de códigos como `REVIEWED`/`MEDIUM`.
- “Explodir” vira **Separar peças** na interface; “rascunho” de progresso não é mais usado como selo de card — o card mostra o estado real de revisão ou `concluído`.
- Textos técnicos de desenvolvedor foram substituídos por explicações para iniciantes; o modelo 3D é apresentado como **ilustrativo**, sem promessa de medidas.
- O aviso de segurança e o caráter educativo aparecem no rodapé, na ajuda e nos procedimentos.

## Acessibilidade

- Foco visível global (`:focus-visible`) e fechamento de painéis/ajuda com `Esc`.
- **Logo clicável:** a marca no cabeçalho é um link para a página inicial do veículo atual; clicar nela volta ao catálogo, limpa busca/filtros e rola para o topo, sem perder o veículo selecionado.
- **Pular para o conteúdo:** primeiro elemento focável da página; leva o foco direto para `<main id="conteudo-principal">`.
- **Abas com teclado:** as áreas (Catálogo, Vista 3D, Procedimentos e Quiz) respondem a `←`, `→`, `Home` e `End`, com roving tabindex e `aria-selected`.
- **Diálogos modais** (Ajuda e, quando houver mais de um veículo ativo, seletor de coleção): `role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-controls` no gatilho, foco inicial no primeiro controle, foco preso durante `Tab`/`Shift+Tab`, fechamento com `Esc`/fundo e devolução do foco ao botão que abriu. Com o foco único no Gol G2, o seletor não aparece.
- **Links externos nas fontes:** cada fonte com URL vira link com ícone, `target="_blank"`, `rel="noopener noreferrer"` e aviso “abre em nova aba” para leitores de tela; licença aparece como texto secundário.
- **Busca com limpeza:** botão “Limpar busca” com rótulo acessível devolve o foco ao campo.
- **Estrutura semântica:** `header`, `nav` de trilha, `main`, `aside`, `footer`, `section` com títulos; breadcrumb com `aria-current="page"`; rodapé com link “Voltar ao início”.
- Contraste AA nos textos e controles; estados não dependem só de cor (ícones, rótulos e atributos `aria-pressed`/`aria-expanded`/`aria-selected`).
- `prefers-reduced-motion` desativa animações/transições.
- A seleção e os testes automatizados continuam usando atributos estáveis (`data-testid`, `aria-label`), sem depender de pixel.

## Detalhe progressivo implementado — sem sobrecarga

O mapa de cobertura e a arquitetura de apresentação estão em [coverage-gol-g2.md](coverage-gol-g2.md) (seção 6) e já estão implementados: ficha em três camadas internas (Entender / No carro / Oficina), modos de densidade Essencial (padrão) e Oficina persistidos localmente, micro-peças em kits ligados à peça-mãe, busca agrupada por tipo (peças, kits/micro-peças, medidas, procedimentos, diagnósticos) e mapa de domínio por sistema (explorado/entendido/praticado) com “Continuar de onde parei”. As abas globais e os padrões mobile-first/acessibilidade são preservados.

## Testes

- `pnpm test:e2e` cobre os fluxos existentes e novos cenários em `e2e/usability.spec.ts`, `e2e/accessibility.spec.ts`, `e2e/vehicles.spec.ts`, `e2e/viewer.spec.ts` e `e2e/deep-links.spec.ts`: ajuda rápida, painéis de filtro/ficha no celular, ordem etapa → 3D, ausência de rolagem horizontal, link do logo, skip link, abas por teclado, fontes com links, limpar busca, foco em diálogos, preferência de qualidade do 3D persistida (viewer e prévia 3D), painel de desempenho com resolução × CSS e densidade, densidade de pixels do canvas 3D no celular (DPR 3) e deep links de procedimento/etapa, diagnóstico e etapa da trilha com recarga.
