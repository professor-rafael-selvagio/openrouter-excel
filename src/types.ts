export interface AppSettings {
  apiKey: string;
  model: string;
  clearOnClose: boolean;
}

export interface ToolExecutionLog {
  id: string;
  name: string;
  args: Record<string, unknown>;
  status: 'running' | 'success' | 'error';
  summary?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolLogs?: ToolExecutionLog[];
  isError?: boolean;
  timestamp: number;
}

export interface OpenRouterToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export type OpenRouterMessage =
  | {
      role: 'system' | 'user';
      content: string;
    }
  | {
      role: 'assistant';
      content: string | null;
      tool_calls?: OpenRouterToolCall[];
    }
  | {
      role: 'tool';
      tool_call_id: string;
      content: string;
    };

export interface SelectionSummary {
  sheetName: string;
  address: string;
  sheetsCount: number;
}

export interface ModelOption {
  id: string;
  label: string;
  tier?: 'free' | 'paid';
}

export interface SavedPrompt {
  id: string;
  title: string;
  content: string;
  createdAt: number;
}
