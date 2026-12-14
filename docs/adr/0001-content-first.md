# ADR 0001 — Conteúdo antes do 3D

## Contexto

O produto precisa de modelos 3D detalhados e fiéis. Produzir 3D é caro, lento e exige validação técnica. Se começarmos pelo viewer, corremos o risco de ter uma casca bonita sem conteúdo confiável.

## Decisão

Começar pelo **modelo de conteúdo**: schema, catálogo de peças, fontes, revisão e validação. O viewer 3D entra depois, consumindo esse conteúdo.

## Consequências

- Positivas: conteúdo revisável e testável; o app não depende de assets 3D para existir; o mecânico pode revisar em JSON/planilha; o catálogo já é útil.
- Negativas: a primeira versão visual é mais simples; o impacto “uau” do 3D demora um pouco.
- Mitigação: um navegador de catálogo bonito e funcional enquanto o 3D é produzido; 2.5D como fallback.

## Status

Aceito.
