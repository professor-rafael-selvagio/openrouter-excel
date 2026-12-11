# Histórico de Versões (Changelog)

Todas as mudanças relevantes do suplemento **OpenRouter AI para Excel** são documentadas neste arquivo.

## [1.2.3] - 2026-12-11

- **Modelo padrão em Grátis e cache automático:** movido `OpenAI: ChatGPT 4o Mini (Grátis)` para o topo de **Grátis (Sem custo)**, sincronizada a versão `1.2.3.0` em **Informações de Segurança** (`manifest.xml`) e adicionada verificação automática de nova versão (`version.json`) para evitar cache antigo no Excel.

## [1.2.2] - 2026-12-11

- **Seletor enxuto dividido em Grátis e Pagos:** reduzida a lista para 9 modelos principais verificados com endpoints ativos e agrupados claramente em **Grátis (Sem custo)** (3 modelos `:free`) e **Pagos (Requer créditos)** (6 modelos), mantendo validação automática na API do OpenRouter e opção de digitar ID manual em Configurações.

## [1.2.1] - 2026-12-11

- **Modelos carregados ao vivo do OpenRouter:** a lista de modelos agora consulta diretamente `GET https://openrouter.ai/api/v1/models` em tempo real, filtrando apenas modelos ativos com suporte a `tools`, além de incluir campo de busca rápida em **Config**.
- **Migração automática e limpeza de cache:** modelos antigos descontinuados (ex.: `anthropic/claude-sonnet-4` → `anthropic/claude-sonnet-5.5`, `google/gemini-2.5-flash` → `google/gemini-3.8-flash`) são substituídos automaticamente, e foi adicionado botão de atualização de cache em **Sobre & Suporte**.

## [1.2.0] - 2026-12-11

- **Segurança em laboratórios:** adicionada a opção **"Apagar chave ao fechar o Excel / painel"** marcada por padrão na tela inicial e em Configurações (`sessionStorage`).
- **Consolidação e biblioteca de prompts:** adicionado o recurso **"Gerar prompt final da sessão"** com IA (unificando vários comandos da conversa em um único prompt reutilizável) e biblioteca local de **Prompts Salvos** com exportação `.txt`.
- **Capacidade de execução:** ampliado o limite de rodadas de ferramentas por solicitação (`MAX_TOOL_ROUNDS`) de 10 para 20.
- **Sobre, Suporte e Metadados:** atualizado `manifest.xml` (`ProviderName`, `SupportUrl`, `LearnMoreUrl`, versão `1.2.0.0`) e adicionada aba **Sobre & Versões** no suplemento com links para o Manual, LinkedIn e GitHub do desenvolvedor.

## [1.1.0] - 2026-12-10

- **Manual do Usuário:** página interativa no GitHub Pages com 16 figuras reais, exportação limpa para PDF (`@media print`), QR Code e avisos de privacidade/LGPD e `Ctrl + Z`.
- **Instaladores 1 clique:** download direto no mesmo domínio para `instalar-windows.bat` (registro via `HKCU\Software\Microsoft\Office\16.0\WEF\Developer`, sem Administrador nem compartilhamento de pasta) e `instalar-mac.command`.
- **Modelos atualizados:** lista revisada com modelos ativos no OpenRouter com suporte a `tools` (incluindo opção `:free`) e migração automática de IDs antigos.

## [1.0.0] - 2026-12-10

- **Lançamento inicial:** suplemento Office.js para Microsoft Excel (Windows, macOS e Web) conectado ao OpenRouter e hospedado no GitHub Pages.
- ** Manipulação completa:** 10 ferramentas integradas (`get_workbook_context`, `read_range`, `write_range`, `clear_range`, `format_range`, `manage_sheets`, `create_table`, `sort_range`, `create_chart`, `modify_rows_cols`).
