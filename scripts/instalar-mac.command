#!/usr/bin/env bash
set -euo pipefail

WEF_DIR="$HOME/Library/Containers/com.microsoft.Excel/Data/Documents/wef"
MANIFEST_DEST="$WEF_DIR/openrouter-excel-manifest.xml"
MANIFEST_URL="https://professor-rafael-selvagio.github.io/openrouter-excel/downloads/manifest.xml"

echo "=================================================="
echo "  Instalador: OpenRouter AI para Excel (macOS)"
echo "=================================================="
echo ""

mkdir -p "$WEF_DIR"
echo "[1/2] Baixando manifest.xml..."
curl -fsSL "$MANIFEST_URL" -o "$MANIFEST_DEST"

echo "[2/2] Manifesto registrado em:"
echo "      $MANIFEST_DEST"
echo ""
echo "Instalacao concluida com sucesso!"
echo "Feche o Microsoft Excel completamente (Cmd + Q) e abra novamente."
echo ""
read -n 1 -s -r -p "Pressione qualquer tecla para fechar..."
echo ""
