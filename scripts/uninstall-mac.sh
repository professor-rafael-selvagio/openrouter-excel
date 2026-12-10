#!/usr/bin/env bash
set -euo pipefail

WEF_DIR="$HOME/Library/Containers/com.microsoft.Excel/Data/Documents/wef"
MANIFEST_DEST="$WEF_DIR/openrouter-excel-manifest.xml"

if [ -f "$MANIFEST_DEST" ]; then
  rm -f "$MANIFEST_DEST"
  echo "Suplemento OpenRouter AI removido de: $MANIFEST_DEST"
  echo "Reinicie o Microsoft Excel para concluir a remoção."
else
  echo "Nenhum manifesto encontrado em: $MANIFEST_DEST"
fi
