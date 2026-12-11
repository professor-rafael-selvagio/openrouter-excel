# Histórico de Versões (Changelog)

Todas as mudanças relevantes do suplemento **OpenRouter AI para Excel** são documentadas neste arquivo.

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
