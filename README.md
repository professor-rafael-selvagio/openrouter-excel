# OpenRouter AI para Excel

Suplemento moderno para Microsoft Excel (Office.js) conectado ao **OpenRouter**, permitindo usar modelos como GPT-4o, Claude Sonnet, Gemini e DeepSeek diretamente em um painel lateral para ler, criar, editar, formatar e gerar gráficos na sua planilha.

Hospedado em: `https://professor-rafael-selvagio.github.io/openrouter-excel`

> Como o suplemento já está hospedado online no GitHub Pages, você **não precisa instalar Node.js nem rodar nenhum servidor local** (`npm run dev`) para usá-lo no Excel.

---

## Instalação no Excel (macOS)

1. Registre o manifesto executando:

```bash
cd openrouter-excel
npm run install:excel
```

2. Caso o macOS bloqueie o acesso do terminal com `Operation not permitted`, copie manualmente pelo **Finder**:
   - Pressione **`Cmd + Shift + G`** e abra `~/Library/Containers/com.microsoft.Excel/Data/Documents/`.
   - Crie a pasta `wef` (caso não exista) e copie o arquivo `manifest.xml` para dentro dela.
3. Feche o Excel completamente com **`Cmd + Q`** e abra novamente.
4. Clique em **OpenRouter AI** na aba **Página Inicial** (*Home*) — ou acesse **Página Inicial → Suplementos → Mais Suplementos → Meus Suplementos → OpenRouter AI**.

---

## Instalação no Excel (Windows)

### Opção rápida (1 clique — sem precisar de Administrador ou compartilhamento)

1. Baixe o instalador [`instalar-windows.bat`](https://raw.githubusercontent.com/professor-rafael-selvagio/openrouter-excel/main/scripts/instalar-windows.bat).
2. Dê um **duplo clique** no arquivo `instalar-windows.bat` (não precisa de permissão de Administrador nem compartilhamento de pasta — ele registra diretamente em `HKCU\Software\Microsoft\Office\16.0\WEF\Developer`).
3. Feche e abra novamente o **Microsoft Excel**.
4. Clique no botão **OpenRouter AI** na aba **Página Inicial** — ou vá em **Página Inicial → Suplementos → Mais Suplementos → Meus Suplementos → Suplementos do Desenvolvedor → OpenRouter AI**.

### Instalação manual (alternativa)

1. **Baixe o `manifest.xml`**:
   - Baixe apenas o arquivo [`manifest.xml`](https://raw.githubusercontent.com/professor-rafael-selvagio/openrouter-excel/main/manifest.xml) e salve em uma pasta dedicada, por exemplo `C:\ExcelAddins\manifest.xml`.
2. **Compartilhe a pasta**:
   - Clique com o botão direito na pasta `C:\ExcelAddins` → **Propriedades** → aba **Compartilhamento** → **Compartilhar...**
   - Selecione seu usuário, clique em **Compartilhar** e copie o caminho de rede exibido (exemplo: `\\SEU-PC\ExcelAddins`).
3. **Adicione o catálogo no Excel**:
   - Abra o Excel e vá em **Arquivo → Opções → Central de Confiabilidade → Configurações da Central de Confiabilidade...**
   - Clique em **Catálogos de Suplementos Confiáveis**.
   - Em **URL do Catálogo**, cole o caminho de rede (`\\SEU-PC\ExcelAddins`) e clique em **Adicionar catálogo**.
   - Marque a caixa **Mostrar no Menu** na linha adicionada e clique em **OK** (duas vezes).
4. **Reinicie e abra o suplemento**:
   - Feche o Excel completamente e abra novamente.
   - Vá em **Página Inicial → Suplementos → Mais Suplementos** (ou **Inserir → Meus Suplementos**).
   - Clique na aba **Pasta Compartilhada**, selecione **OpenRouter AI** e clique em **Adicionar**.

---

## Instalação no Excel Web (qualquer sistema)

1. Baixe o arquivo [`manifest.xml`](https://raw.githubusercontent.com/professor-rafael-selvagio/openrouter-excel/main/manifest.xml).
2. Abra uma planilha no [Excel na Web](https://excel.office.com).
3. Vá em **Página Inicial → Suplementos → Mais Suplementos → Meus Suplementos → Carregar Meu Suplemento**.
4. Selecione o arquivo `manifest.xml` e clique em **Carregar**.

---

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

- **macOS**: execute `npm run uninstall:excel` (ou apague o `manifest.xml` da pasta `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/`).
- **Windows**: execute `scripts/desinstalar-windows.bat` (ou remova o caminho da pasta em **Arquivo → Opções → Central de Confiabilidade → Catálogos de Suplementos Confiáveis**) e reinicie o Excel.
