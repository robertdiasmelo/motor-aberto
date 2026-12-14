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
  hard)
    model='{"providerID":"opencode-go","id":"step-5","variant":"high"}'
    ;;
  frontier)
    model='{"providerID":"opencode-go","id":"kimi-k3.1-pro","variant":"high"}'
    ;;
  docs)
    model='{"providerID":"opencode-go","id":"muse-ember-1.1-free","variant":"max"}'
    ;;
  *)
    echo "Uso: $0 {status|default|hard|frontier|docs}" >&2
    exit 1
    ;;
esac

: "${OPENCODE_SESSION_ID:?OPENCODE_SESSION_ID não definido}"

opencode api post "/api/session/${OPENCODE_SESSION_ID}/model" \
  --data "{\"model\":${model}}" >/dev/null

echo "Modelo: ${preset} (aplica na próxima chamada)"
