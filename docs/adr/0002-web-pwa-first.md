# ADR 0002 — Web/PWA primeiro

## Contexto

O público está no celular, muitas vezes com internet limitada. Precisamos de algo acessível, compartilhável e barato de distribuir. Ao mesmo tempo, o produto precisa de 3D interativo.

## Decisão

Construir o núcleo em **React + Vite + Three.js/React Three Fiber**, como PWA offline-first. Não usar Unity/Unreal no MVP.

## Consequências

- Positivas: link compartilhável, atualização instantânea, funciona em Android/iOS/desktop, custo de distribuição baixo, bom ecossistema 3D.
- Negativas: performance 3D no navegador é menor que nativa; física complexa é limitada.
- Mitigação: LOD, compressão, lazy loading, fallback 2.5D. Se um dia precisarmos de física real de montagem, avaliamos um modo separado em Unity ou WebGPU.

## Status

Aceito.
