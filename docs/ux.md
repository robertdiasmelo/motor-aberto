# Usabilidade e experiência (mobile-first)

O Motor Aberto é pensado para quem nunca usou um catálogo técnico e pode acessar pelo celular. A interface usa linguagem direta, ações óbvias e padrões de aplicativo.

## Decisões mobile-first

- **Conteúdo primeiro:** no celular a barra lateral de sistemas não ocupa a primeira tela. No catálogo, busca e filtros abrem em um painel deslizante a partir do botão **Buscar e filtrar**.
- **Navegação inferior fixa:** as quatro áreas (Catálogo, Vista 3D, Procedimentos e Quiz) ficam ao alcance do polegar, com ícone + rótulo e área de toque de 54 px. A aba ativa é vermelha; a inativa tem contraste suficiente para não parecer desabilitada.
- **Ficha em folha inferior:** ao tocar em uma peça no celular, os detalhes abrem em uma folha com botão de fechar, rolagem própria e CTA **Ver no 3D** logo no topo. No desktop a ficha continua na coluna lateral.
- **Procedimento com instrução primeiro:** a etapa (título, instrução, ferramentas, torque, cuidado e verificação) aparece antes do 3D em qualquer tamanho de tela. No celular, **Anterior** e **Próxima** ficam em barra fixa acima da navegação inferior.
- **Áreas de toque confortáveis:** botões, chips, abas, campos e opções têm pelo menos 44 px de altura; o campo de busca usa 16 px no celular para evitar zoom automático do iOS.
- **3D utilizável no toque:** o rótulo das peças tem tamanho constante (não cresce ao aproximar), o controle **Separar peças** tem polegar grande e os toggles **Rótulos**, **Ver internos**, ângulos de câmera e **Redefinir** quebram em linhas organizadas.
- **Sem rolagem horizontal:** o layout foi verificado em 390 px de largura em catálogo, 3D, procedimentos e quiz; tabelas de peças largas rolam apenas dentro do próprio contêiner.

## Onboarding e ajuda

- O catálogo traz um bloco **Comece por aqui** com três passos e atalhos **Explorar em 3D** e **Ver procedimentos** enquanto não há busca nem filtro ativo.
- O botão **Ajuda** no cabeçalho abre a folha **Como usar o Motor Aberto**, explicando as quatro áreas, os gestos do 3D e o salvamento local do progresso, além do aviso educativo.
- Estados vazios e de conclusão orientam o próximo passo em vez de apenas informar o estado.

## Linguagem e confiança

- Selos de revisão e confiança aparecem em português (`revisado`, `confiança média`) em vez de códigos como `REVIEWED`/`MEDIUM`.
- “Explodir” vira **Separar peças** na interface; “rascunho” de progresso não é mais usado como selo de card — o card mostra o estado real de revisão ou `concluído`.
- Textos técnicos de desenvolvedor foram substituídos por explicações para iniciantes; o modelo 3D é apresentado como **ilustrativo**, sem promessa de medidas.
- O aviso de segurança e o caráter educativo aparecem no rodapé, na ajuda e nos procedimentos.

## Acessibilidade

- Foco visível global (`:focus-visible`) e fechamento de painéis/ajuda com `Esc`.
- Diálogo de ajuda com `role="dialog"`, `aria-modal`, título associado e botões com rótulo textual.
- Contraste AA nos textos e controles; estados não dependem só de cor (ícones, rótulos e atributos `aria-pressed`/`aria-expanded`/`aria-selected`).
- `prefers-reduced-motion` desativa animações/transições.
- A seleção e os testes automatizados continuam usando atributos estáveis (`data-testid`, `aria-label`), sem depender de pixel.

## Testes

- `pnpm test:e2e` cobre os fluxos existentes e novos cenários em `e2e/usability.spec.ts`: ajuda rápida, painéis de filtro/ficha no celular, ordem etapa → 3D e ausência de rolagem horizontal.
