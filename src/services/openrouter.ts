import { EXCEL_SYSTEM_PROMPT, EXCEL_TOOLS } from '../excel/tools';
import type {
  ChatMessage,
  OpenRouterMessage,
  OpenRouterToolCall,
  ToolExecutionLog,
} from '../types';

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
const MAX_TOOL_ROUNDS = 20;

export interface KeyValidationResult {
  valid: boolean;
  label?: string;
  error?: string;
}

export async function validateApiKey(apiKey: string): Promise<KeyValidationResult> {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    return { valid: false, error: 'Informe uma chave de API do OpenRouter.' };
  }

  try {
    const response = await fetch(`${OPENROUTER_BASE_URL}/auth/key`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${trimmed}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return {
          valid: false,
          error: 'Chave de API inválida ou revogada. Verifique sua chave no OpenRouter.',
        };
      }
      return {
        valid: false,
        error: `Erro ao validar chave (HTTP ${response.status}).`,
      };
    }

    const payload = (await response.json()) as { data?: { label?: string } };
    return {
      valid: true,
      label: payload?.data?.label,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Falha de rede';
    return {
      valid: false,
      error: `Não foi possível conectar ao OpenRouter: ${message}`,
    };
  }
}

export type ToolExecutor = (
  name: string,
  args: Record<string, unknown>
) => Promise<Record<string, unknown>>;

export interface RunAgentTurnParams {
  apiKey: string;
  model: string;
  history: ChatMessage[];
  userText: string;
  executeTool: ToolExecutor;
  onToolEvent?: (log: ToolExecutionLog) => void;
}

export interface RunAgentTurnResult {
  text: string;
  toolLogs: ToolExecutionLog[];
}

function summarizeToolResult(result: Record<string, unknown>): string {
  if (typeof result.error === 'string') {
    return result.error;
  }
  if (typeof result.message === 'string') {
    return result.message;
  }
  if (typeof result.address === 'string') {
    return result.address;
  }
  return 'Concluído';
}

function parseToolArgs(rawArgs: string): Record<string, unknown> {
  if (!rawArgs.trim()) return {};
  try {
    const parsed = JSON.parse(rawArgs);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export async function runAgentTurn({
  apiKey,
  model,
  history,
  userText,
  executeTool,
  onToolEvent,
}: RunAgentTurnParams): Promise<RunAgentTurnResult> {
  const messages: OpenRouterMessage[] = [
    { role: 'system', content: EXCEL_SYSTEM_PROMPT },
    ...history
      .filter((m) => !m.isError)
      .slice(-16)
      .map((m) => ({
        role: m.role,
        content: m.content,
      })),
    { role: 'user', content: userText },
  ];

  const allToolLogs: ToolExecutionLog[] = [];

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer':
          typeof window !== 'undefined'
            ? window.location.origin
            : 'https://professor-rafael-selvagio.github.io',
        'X-Title': 'OpenRouter Excel',
      },
      body: JSON.stringify({
        model,
        messages,
        tools: EXCEL_TOOLS,
        tool_choice: 'auto',
      }),
    });

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const errJson = (await response.json()) as {
          error?: { message?: string };
        };
        if (errJson?.error?.message) {
          detail = errJson.error.message;
        }
      } catch {
        // Ignore JSON parse error
      }
      throw new Error(`OpenRouter retornou erro: ${detail}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{
        finish_reason?: string;
        message?: {
          role?: string;
          content?: string | null;
          tool_calls?: OpenRouterToolCall[];
        };
      }>;
    };

    const choice = data.choices?.[0];
    const assistantMsg = choice?.message;
    if (!assistantMsg) {
      throw new Error('Resposta vazia do OpenRouter.');
    }

    const toolCalls = assistantMsg.tool_calls ?? [];

    if (toolCalls.length === 0) {
      return {
        text: assistantMsg.content?.trim() || 'Operação concluída.',
        toolLogs: allToolLogs,
      };
    }

    messages.push({
      role: 'assistant',
      content: assistantMsg.content ?? null,
      tool_calls: toolCalls,
    });

    for (const tc of toolCalls) {
      const fnName = tc.function.name;
      const fnArgs = parseToolArgs(tc.function.arguments);

      const runningLog: ToolExecutionLog = {
        id: tc.id,
        name: fnName,
        args: fnArgs,
        status: 'running',
      };
      allToolLogs.push(runningLog);
      onToolEvent?.({ ...runningLog });

      let result: Record<string, unknown>;
      try {
        result = await executeTool(fnName, fnArgs);
      } catch (err) {
        result = {
          error: err instanceof Error ? err.message : 'Erro desconhecido ao executar ferramenta.',
        };
      }

      const hasError = typeof result.error === 'string';
      runningLog.status = hasError ? 'error' : 'success';
      runningLog.summary = summarizeToolResult(result);
      onToolEvent?.({ ...runningLog });

      messages.push({
        role: 'tool',
        tool_call_id: tc.id,
        content: JSON.stringify(result),
      });
    }
  }

  return {
    text: 'Atingi o limite de etapas de ferramentas nesta solicitação. Verifique a planilha e, se precisar, peça para continuar.',
    toolLogs: allToolLogs,
  };
}
