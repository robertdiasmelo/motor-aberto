#!/usr/bin/env bash
set -euo pipefail

preset="${1:-status}"

case "$preset" in
  status)
    : "${OPENCODE_SESSION_ID:?OPENCODE_SESSION_ID não definido}"
    opencode api get "/api/session/${OPENCODE_SESSION_ID}"
    exit 0
    ;;
  default)
    model='{"providerID":"opencode-go","id":"deepseek-v4.1-flash","variant":"high"}'
    ;;
  pro|hard)
    # Raciocínio extra da mesma família; 'hard' mantido como alias para compatibilidade.
    # step-5/GLM/Kimi frontier ficam desativados por política de custo.
    model='{"providerID":"opencode-go","id":"deepseek-v4-pro","variant":"high"}'
    ;;
  frontier)
    echo "Preset 'frontier' (Kimi 3.1 Pro) desativado por política de custo. Use 'pro' ou 'docs'." >&2
    exit 2
    ;;
  docs|free)
    model='{"providerID":"opencode-go","id":"muse-ember-1.1-free","variant":"max"}'
    ;;
  *)
    echo "Uso: $0 {status|default|pro|hard|docs|free}" >&2
    exit 1
    ;;
esac

: "${OPENCODE_SESSION_ID:?OPENCODE_SESSION_ID não definido}"

opencode api post "/api/session/${OPENCODE_SESSION_ID}/model" \
  --data "{\"model\":${model}}" >/dev/null

echo "Modelo: ${preset} (aplica na próxima chamada)"
