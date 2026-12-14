# Contribuindo

## Antes de abrir um PR

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm content:lint
pnpm build
```

## Commits

Use Conventional Commits:

- `feat(content): add thermostat to cooling system`
- `fix(schema): require source for verified parts`
- `docs(roadmap): add phase 2 acceptance criteria`
- `chore(ci): cache pnpm store`

## Conteúdo

- Uma peça por entrada em `parts/<sistema>.json`.
- Toda peça tem `function` e `location`.
- Não invente torque, número OEM ou material. Se não tiver fonte, deixe pendente e marque `draft`.
- Toda informação verificada precisa de fonte e revisor.
- Não commite placa, VIN, RENAVAM ou número do motor.

## Revisão

- O PR precisa passar no CI.
- Conteúdo novo entra como `draft`.
- Só o revisor técnico pode marcar `verified`.
- Mudanças de schema exigem atualização dos testes e da documentação.

## Código

- TypeScript estrito, sem `any`.
- Funções pequenas e testáveis.
- Separe lógica de renderização (especialmente no 3D).
- Acessibilidade: contraste, foco visível, navegação por teclado, textos alternativos.
