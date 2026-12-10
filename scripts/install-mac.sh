#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
MANIFEST_SRC="$PROJECT_ROOT/manifest.xml"
WEF_DIR="$HOME/Library/Containers/com.microsoft.Excel/Data/Documents/wef"
MANIFEST_DEST="$WEF_DIR/openrouter-excel-manifest.xml"

echo "=========================================="
echo "  Instalador: OpenRouter AI para Excel"
echo "=========================================="
echo ""

cd "$PROJECT_ROOT"

if grep -q "https://localhost:3000" "$MANIFEST_SRC"; then
  if [ ! -d "node_modules" ]; then
    echo "[1/4] Instalando dependências (npm install)..."
    npm install
  else
    echo "[1/4] Dependências já instaladas."
  fi

  if [ ! -f "public/assets/icon-32.png" ]; then
    echo "[2/4] Gerando ícones do suplemento..."
    node scripts/generate-icons.mjs
  else
    echo "[2/4] Ícones já existem."
  fi

  echo "[3/4] Configurando certificado HTTPS local para o Excel (pode pedir sua senha do Mac)..."
  npx office-addin-dev-certs install --days 365

  echo "[4/4] Instalando manifesto no Excel para Mac..."
  mkdir -p "$WEF_DIR"
  cp "$MANIFEST_SRC" "$MANIFEST_DEST"

  echo ""
  echo "Instalação local concluída!"
  echo "Manifesto copiado para: $MANIFEST_DEST"
  echo ""
  echo "Próximos passos:"
  echo "  1. Inicie o servidor local: npm run dev"
  echo "  2. Abra (ou reinicie) o Microsoft Excel e clique em 'OpenRouter AI' na aba 'Página Inicial'."
else
  echo "Instalando manifesto hospedado no Excel para Mac..."
  mkdir -p "$WEF_DIR"
  cp "$MANIFEST_SRC" "$MANIFEST_DEST"

  echo ""
  echo "Instalação concluída com sucesso!"
  echo "Manifesto copiado para: $MANIFEST_DEST"
  echo ""
  echo "Como o suplemento está hospedado online (GitHub Pages), você NÃO precisa rodar 'npm run dev'."
  echo ""
  echo "Próximos passos:"
  echo "  1. Abra (ou reinicie) o Microsoft Excel."
  echo "  2. Na aba 'Página Inicial' (Home), clique no botão 'OpenRouter AI'"
  echo "     (ou acesse Inserir > Suplementos > Meus Suplementos > OpenRouter AI)."
  echo "  3. Na primeira abertura, informe sua chave de API do OpenRouter."
fi
echo ""
