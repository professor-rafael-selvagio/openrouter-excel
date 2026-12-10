# OpenRouter AI para Excel

Suplemento moderno para Microsoft Excel (Office.js) conectado ao **OpenRouter**, permitindo usar modelos como GPT-4o, Claude Sonnet, Gemini e DeepSeek diretamente em um painel lateral para ler, criar, editar, formatar e gerar gráficos na sua planilha.

- **Guia passo a passo completo (com opção de Salvar em PDF)**: https://professor-rafael-selvagio.github.io/openrouter-excel/

> Como o suplemento já está hospedado online no GitHub Pages, você **não precisa instalar Node.js nem rodar nenhum servidor local** (`npm run dev`) para usá-lo no Excel.

---

## Instalação no Excel (Windows)

### Opção rápida (1 clique — sem precisar de Administrador ou compartilhamento)

1. Baixe o instalador em 1 clique: [**instalar-windows.bat**](https://professor-rafael-selvagio.github.io/openrouter-excel/downloads/instalar-windows.bat) (ou veja o arquivo em [`scripts/instalar-windows.bat`](./scripts/instalar-windows.bat)).
2. Dê um **duplo clique** no arquivo `instalar-windows.bat` (não precisa de permissão de Administrador nem compartilhamento de pasta — ele salva o `manifest.xml` em `%LOCALAPPDATA%\OpenRouterExcel` e registra diretamente em `HKCU\Software\Microsoft\Office\16.0\WEF\Developer`).
3. Feche e abra novamente o **Microsoft Excel**.
4. Clique no botão **OpenRouter AI** na aba **Página Inicial** — ou vá em **Página Inicial → Suplementos → Mais Suplementos → Meus Suplementos → Suplementos do Desenvolvedor → OpenRouter AI**.

### Instalação manual (sem compartilhamento de pasta)

1. Baixe o [`manifest.xml`](./manifest.xml) ([link direto](https://raw.githubusercontent.com/professor-rafael-selvagio/openrouter-excel/main/manifest.xml)) e salve em `%LOCALAPPDATA%\OpenRouterExcel\manifest.xml`.
2. No Prompt de Comando (`cmd`), execute:

```cmd
reg add "HKCU\Software\Microsoft\Office\16.0\WEF\Developer" /v "f4e2a8c1-7b3d-4e9a-9c5f-2d8a1b4e6f03" /t REG_SZ /d "%LOCALAPPDATA%\OpenRouterExcel\manifest.xml" /f
```

3. Feche e abra novamente o **Microsoft Excel** e abra o suplemento em **Página Inicial → OpenRouter AI**.

*(Se as políticas da empresa bloquearem edição no Registro, use a opção **Excel Web** abaixo.)*

---

## Instalação no Excel (macOS)

1. **Opção 1 clique (sem precisar de Node.js):** baixe e execute [**instalar-mac.command**](https://professor-rafael-selvagio.github.io/openrouter-excel/downloads/instalar-mac.command) (se o macOS avisar sobre desenvolvedor não identificado, clique com o botão direito → **Abrir**).
2. **Opção manual pelo Finder:**
   - Baixe o [**manifest.xml**](https://professor-rafael-selvagio.github.io/openrouter-excel/downloads/manifest.xml).
   - Pressione **`Cmd + Shift + G`** no Finder e abra `~/Library/Containers/com.microsoft.Excel/Data/Documents/`.
   - Crie a pasta `wef` (caso não exista) e copie o arquivo `manifest.xml` para dentro dela.
3. Feche o Excel completamente com **`Cmd + Q`** e abra novamente.
4. Clique em **OpenRouter AI** na aba **Página Inicial** (*Home*) — ou acesse **Página Inicial → Suplementos → Mais Suplementos → Meus Suplementos → OpenRouter AI**.

---

## Instalação no Excel Web (qualquer sistema)

1. Baixe o arquivo [`manifest.xml`](./manifest.xml) ([link direto](https://raw.githubusercontent.com/professor-rafael-selvagio/openrouter-excel/main/manifest.xml)).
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

- **Windows**: baixe e execute [**desinstalar-windows.bat**](https://professor-rafael-selvagio.github.io/openrouter-excel/downloads/desinstalar-windows.bat) ([ver código](./scripts/desinstalar-windows.bat)) — ou remova o valor `f4e2a8c1-7b3d-4e9a-9c5f-2d8a1b4e6f03` de `HKCU\Software\Microsoft\Office\16.0\WEF\Developer` e reinicie o Excel.
- **macOS**: apague o `manifest.xml` (ou `openrouter-excel-manifest.xml`) da pasta `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/` e feche o Excel com `Cmd + Q`.

---

**Rafael de Sena Selvagio**  
SENAI-SP - São Carlos - Faculdade de Tecnologia e Escola SENAI Antonio Adolpho Lobbe | CFP 6.01

*Projeto educacional independente, sem vínculo oficial com OpenRouter, Inc. ou Microsoft Corporation.*
