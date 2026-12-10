# OpenRouter AI para Excel

Suplemento moderno para Microsoft Excel (Office.js) conectado ao **OpenRouter**, permitindo usar modelos como GPT-4o, Claude Sonnet, Gemini e DeepSeek diretamente em um painel lateral para ler, criar, editar, formatar e gerar gráficos na sua planilha.

Hospedado em: `https://professor-rafael-selvagio.github.io/openrouter-excel`

## Instalação rápida no Excel (macOS)

Como o suplemento está hospedado no GitHub Pages, você **não precisa rodar nenhum servidor local** (`npm run dev`). Basta registrar o manifesto uma única vez:

```bash
cd openrouter-excel
npm run install:excel
```

Depois, abra (ou reinicie) o **Microsoft Excel** e clique no botão **OpenRouter AI** na aba **Página Inicial** (*Home*).
- Se não aparecer na faixa de opções, vá em **Inserir → Suplementos → Meus Suplementos → OpenRouter AI**.

## Primeira abertura

Ao abrir o painel do suplemento pela primeira vez, ele solicitará sua **chave de API do OpenRouter** (`sk-or-v1-...`) e o modelo padrão desejado. A chave é validada e salva localmente apenas no armazenamento do suplemento.

Você pode trocar a chave ou o modelo a qualquer momento clicando em **Config** no topo do painel.

## O que o assistente consegue fazer no Excel

- Ler a estrutura da pasta de trabalho, abas, seleção atual e intervalos de células
- Escrever tabelas, dados e fórmulas automaticamente
- Formatar células (negrito, cores, alinhamento, moeda `R$`, porcentagem, datas, autoajuste)
- Criar e gerenciar abas (criar, renomear, ativar, excluir)
- Converter intervalos em Tabelas oficiais do Excel
- Ordenar dados por coluna
- Criar gráficos nativos (colunas, linhas, pizza, barras, área, dispersão)
- Inserir ou excluir linhas e colunas

## Desinstalação

Para remover o suplemento do Excel no Mac:

```bash
npm run uninstall:excel
```
