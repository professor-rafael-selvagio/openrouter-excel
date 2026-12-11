export const APP_VERSION = '1.2.3';

export const DEVELOPER_INFO = {
  name: 'Rafael de Sena Selvagio',
  institution:
    'SENAI-SP - São Carlos - Faculdade de Tecnologia e Escola SENAI Antonio Adolpho Lobbe | CFP 6.01',
  supportUrl: 'https://professor-rafael-selvagio.github.io/openrouter-excel/',
  linkedinUrl: 'https://www.linkedin.com/in/rafaelselvagio/',
  githubProfileUrl: 'https://github.com/professor-rafael-selvagio',
  githubRepoUrl: 'https://github.com/professor-rafael-selvagio/openrouter-excel',
} as const;

export interface VersionEntry {
  version: string;
  date: string;
  highlights: string[];
}

export const VERSION_HISTORY: VersionEntry[] = [
  {
    version: '1.2.3',
    date: '11/12/2026',
    highlights: [
      'OpenAI: ChatGPT 4o Mini movido para o topo do grupo "Grátis (Sem custo)" e atualização automática de cache do painel no Excel.',
    ],
  },
  {
    version: '1.2.2',
    date: '11/12/2026',
    highlights: [
      'Lista enxuta e selecionada de modelos dividida em "Grátis (Sem custo)" e "Pagos (Requer créditos)", validada automaticamente contra os modelos ativos do OpenRouter.',
    ],
  },
  {
    version: '1.2.1',
    date: '11/12/2026',
    highlights: [
      'Catálogo de modelos carregado ao vivo da API do OpenRouter (apenas modelos ativos compatíveis com ferramentas), com busca rápida em Config.',
      'Migração automática de modelos antigos descontinuados (como claude-sonnet-4 para claude-sonnet-5.5) e botão de recarga para limpar cache do Excel.',
    ],
  },
  {
    version: '1.2.0',
    date: '11/12/2026',
    highlights: [
      'Opção "Apagar chave ao fechar o Excel / painel" ativada por padrão (modo sessão segura).',
      'Novo gerenciador de Prompts Salvos e geração de "Prompt Final da Sessão" com IA.',
      'Limite de etapas por solicitação ampliado de 10 para 20 operações.',
      'Nova aba "Sobre & Suporte" com informações do desenvolvedor, links e histórico de versões.',
    ],
  },
  {
    version: '1.1.0',
    date: '10/12/2026',
    highlights: [
      'Publicação do Manual do Usuário interativo com opção de Salvar em PDF, QR Code e orientações de LGPD.',
      'Instaladores em 1 clique para Windows (sem Administrador ou compartilhamento) e macOS.',
      'Catálogo de modelos do OpenRouter revisado e atualizado (incluindo opção gratuita :free).',
    ],
  },
  {
    version: '1.0.0',
    date: '10/12/2026',
    highlights: [
      'Lançamento inicial do suplemento OpenRouter AI para Excel (Office.js) hospedado no GitHub Pages.',
      'Chat lateral com 10 ferramentas para leitura, escrita, fórmulas, formatação, abas, tabelas e gráficos.',
    ],
  },
];
