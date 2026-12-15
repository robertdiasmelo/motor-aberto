# Roteamento de modelos e gasto

O OpenCode expõe uma API local para trocar o modelo da sessão:

```http
POST /api/session/{sessionID}/model
{ "model": { "providerID": "opencode-go", "id": "deepseek-v4.1-flash", "variant": "high" } }
```

A troca vale **a partir da próxima chamada de modelo**. O agente pode chamar essa rota via `opencode api`, então consegue alternar modelos durante o trabalho.

## Política de custo (orçamento apertado)

- **Padrão:** `deepseek-v4.1-flash` (`high`). É o melhor custo-benefício do plano Go e deve cobrir o dia a dia (UI, conteúdo, testes, scripts, manutenção).
- **Raciocínio extra:** `deepseek-v4-pro` (`high`) — mesma família, mais raciocínio, teto bem menor que frontier. Usar só quando o Flash realmente travar; voltar ao padrão em seguida.
- **Grátis:** modelos `-free` do Go, como `muse-ember-1.1-free`, para docs, rascunhos, pesquisa e tarefas mecânicas; não consomem o teto pago.
- **Desativado:** `kimi-k3.1-pro` (antigo preset `frontier`), `step-5` e demais modelos caros. O script retorna erro para `frontier`; **não usar** sem autorização explícita do usuário.
- **Nunca** usar modelos do provider `opencode` (Console pay-as-you-go) sem aviso de que consomem credits fora do teto do Go.

## Presets do projeto

| Preset        | Modelo                | Variante | Quando usar                                                           |
| ------------- | --------------------- | -------- | --------------------------------------------------------------------- |
| `default`     | `deepseek-v4.1-flash` | `high`   | Uso normal: CRUD, UI, conteúdo, testes, scripts, tarefas do dia a dia |
| `pro`         | `deepseek-v4-pro`     | `high`   | Raciocínio extra pontual; `hard` é alias legado                       |
| `docs`/`free` | `muse-ember-1.1-free` | `max`    | Documentação, rascunhos, pesquisa, tarefas mecânicas (grátis)         |
| `frontier`    | —                     | —        | **Desativado** (Kimi 3.1 Pro); retorna erro                           |

Comandos:

```bash
pnpm model:status
pnpm model:switch default
pnpm model:switch pro
pnpm model:switch docs
```

`model:status` mostra o modelo atual, tokens e custo local da sessão.

## Como o gasto é medido

- **Sessão local:** `pnpm model:status` mostra tokens de entrada/saída/cache e `cost` local. No Go, `cost` tende a ser 0 porque o uso é coberto pela assinatura.
- **Plano Go:** o endpoint `https://opencode.ai/inference/go/v1/usage` retorna os medidores `rolling` (5h), `weekly` (semana) e `monthly` (mês), em percentual do allowance.
- **Chave:** o script usa automaticamente o OAuth já conectado no OpenCode (`opencode auth export`) e captura o token em memória, sem imprimi-lo. Uma personal API key é opcional via `OPENCODE_GO_API_KEY` ou `~/.config/motor-aberto/go-usage.key`.
- **Nunca** commite essa chave. O script `pnpm go:usage` só imprime os percentuais; a credencial não aparece.

```bash
pnpm go:usage
```

## Política de troca

1. Comece e permaneça no `default` para a maior parte das tarefas.
2. Suba para `pro` somente em dificuldade real que o Flash não resolveu, e volte ao `default` logo depois do limite da tarefa.
3. Use `docs`/`free` para documentação, rascunhos e tarefas mecânicas — é grátis e não consome allowance.
4. Nunca use `frontier`/Kimi 3.1 ou outros modelos caros sem pedido explícito do usuário.
5. Antes e depois de sessões pesadas, rode `pnpm go:usage` (e `pnpm model:status` para conferir a sessão).
6. Se a janela de 5h passar de ~80% ou o mês de ~60%, pare e priorize modelos gratuitos/leves.
7. Troque em **limites de tarefa**, não no meio de uma resposta longa.
8. Ao concluir a tarefa, avalie se ainda precisa do preset superior e **volte ao `default` automaticamente**; relate a troca apenas em uma linha, sem pedir ação ao usuário.

## Técnicas de economia e melhor resultado

1. **Planejar antes de agir:** definir o objetivo e resolver o máximo em poucos turnos, com ferramentas independentes em paralelo.
2. **Trabalho determinístico fora do LLM:** scripts (Python/Node/Blender), `grep`/`sed` direcionados, `gltfpack`, `pngquant`/otimização de assets, lint/test/build locais.
3. **Contexto enxuto:** ler apenas trechos necessários, evitar despejar logs gigantes e resumir decisões em docs do projeto.
4. **Reaproveitar:** assets, caches, scripts e resultados já gerados; não regenerar geometria/texturas sem necessidade.
5. **Verificar localmente:** unitários, E2E e screenshots antes de pedir nova rodada ao usuário.
6. **Um passo por vez quando for procedimento manual interativo**, conforme a regra global.

## Limites

- A API troca o modelo da sessão; o usuário ainda pode sobrescrever pelo `/models`, mas a operação normal é automática e feita pelo agente.
- O agente não roda um daemon em background. A troca acontece quando ele decide, em um ponto seguro (limite de tarefa), avaliando necessidade e consumo.
- Sem o OAuth conectado e sem chave pessoal, o `go:usage` não funciona; o `model:status` continua mostrando os tokens locais.
- O endpoint de troca é experimental na API local; se o servidor reiniciar, confira o modelo com `pnpm model:status`.

## Referências

- `https://opencode.ai/docs/console/go`
- `https://opencode.ai/docs/console/api/inference`
- `https://opencode.ai/docs/console/api/models`
