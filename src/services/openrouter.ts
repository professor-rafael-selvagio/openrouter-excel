import { EXCEL_SYSTEM_PROMPT, EXCEL_TOOLS } from '../excel/tools';
import type {
  ChatMessage,
  ModelOption,
  OpenRouterMessage,
  OpenRouterToolCall,
  ToolExecutionLog,
} from '../types';
import { FREE_MODELS, PAID_MODELS, resolveActiveModelId } from './storage';

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
const MAX_TOOL_ROUNDS = 20;

export interface GroupedModels {
  free: ModelOption[];
  paid: ModelOption[];
}

let cachedGroupedModels: GroupedModels | null = null;

export async function fetchCuratedActiveModels(forceRefresh = false): Promise<GroupedModels> {
  if (cachedGroupedModels && !forceRefresh) {
    return cachedGroupedModels;
  }

  try {
    const response = await fetch(`${OPENROUTER_BASE_URL}/models`, { method: 'GET' });
    if (!response.ok) {
      return { free: FREE_MODELS, paid: PAID_MODELS };
    }

    const payload = (await response.json()) as {
      data?: Array<{
        id?: string;
        name?: string;
        supported_parameters?: string[];
      }>;
    };

    const list = payload.data ?? [];
    const activeToolIds = new Set<string>();
    const fallbackFreePool: ModelOption[] = [];

    for (const item of list) {
      const id = item.id?.trim();
      if (!id || id.includes(':batch') || id.startsWith('~')) continue;
      const params = item.supported_parameters ?? [];
      if (!params.includes('tools')) continue;
      activeToolIds.add(id);

      if (id.endsWith(':free') && !FREE_MODELS.some((f) => f.id === id)) {
        const cleanName = (item.name?.trim() || id).replace(/\s*\(free\)\s*/i, '').trim();
        fallbackFreePool.push({
          id,
          label: `${cleanName} (Grátis)`,
          tier: 'free',
        });
      }
    }

    if (activeToolIds.size === 0) {
      return { free: FREE_MODELS, paid: PAID_MODELS };
    }

    // Keep only verified active curated models; top up Free up to 3 if any rotated out
    const activeFree = FREE_MODELS.filter((m) => activeToolIds.has(m.id));
    while (activeFree.length < 3 && fallbackFreePool.length > 0) {
      const next = fallbackFreePool.shift();
      if (next) activeFree.push(next);
    }

    const activePaid = PAID_MODELS.filter((m) => activeToolIds.has(m.id));

    const result: GroupedModels = {
      free: activeFree.length > 0 ? activeFree : FREE_MODELS,
      paid: activePaid.length > 0 ? activePaid : PAID_MODELS,
    };

    cachedGroupedModels = result;
    return result;
  } catch {
    return { free: FREE_MODELS, paid: PAID_MODELS };
  }
}

// Keep compatibility export if needed
export async function fetchAvailableModels(forceRefresh = false): Promise<ModelOption[]> {
  const grouped = await fetchCuratedActiveModels(forceRefresh);
  return [...grouped.free, ...grouped.paid];
}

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
  const activeModel = resolveActiveModelId(model);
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
        model: activeModel,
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
      if (response.status === 404 || detail.toLowerCase().includes('no endpoints found')) {
        throw new Error(
          `O modelo "${activeModel}" não está disponível no momento no OpenRouter. Clique em "Config" no topo do painel para escolher outro modelo ativo.`
        );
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

export interface ConsolidatedPromptResult {
  title: string;
  prompt: string;
}

const CONSOLIDATE_SYSTEM_PROMPT = `Você é um especialista em engenharia de prompts para automação de planilhas no Microsoft Excel.
O usuário realizou uma sessão com vários pedidos sequenciais ao assistente do Excel (incluindo ajustes, correções ou complementos).

Sua tarefa é gerar UM ÚNICO PROMPT FINAL consolidado, claro, completo e autocontido em português do Brasil, que reproduza todo o resultado desejado da sessão de uma só vez em uma planilha nova.

Regras obrigatórias:
1. Unifique todos os pedidos do usuário em uma instrução lógica e bem estruturada (ex.: estrutura/abas, colunas e dados/fórmulas, formatação visual/numérica e gráficos).
2. Se o usuário corrigiu ou alterou algo ao longo da sessão (ex.: pediu 5% e depois mudou para 8%, ou mudou uma cor/fórmula), mantenha APENAS a decisão final, descartando tentativas intermediárias descartadas.
3. Escreva o prompt na voz do usuário dando uma ordem direta ao assistente (ex.: "Crie na célula A1 uma tabela...").
4. Formato estrito de resposta:
   - Na primeira linha escreva exatamente: TÍTULO: <um título curto de 3 a 6 palavras>
   - Deixe uma linha em branco e escreva APENAS o texto do prompt final consolidado (sem blocos markdown \`\`\`, sem introduções como "Aqui está o prompt" e sem explicações extras).`;

export async function generateConsolidatedPrompt({
  apiKey,
  model,
  history,
}: {
  apiKey: string;
  model: string;
  history: ChatMessage[];
}): Promise<ConsolidatedPromptResult> {
  const validMessages = history.filter((m) => !m.isError);
  const userPrompts = validMessages.filter((m) => m.role === 'user');

  if (userPrompts.length === 0) {
    throw new Error('Ainda não há prompts enviados nesta sessão para consolidar.');
  }

  const transcript = validMessages
    .map((m, idx) => {
      if (m.role === 'user') {
        return `[Pedido do Usuário #${idx + 1}]: ${m.content}`;
      }
      const toolsSummary =
        m.toolLogs && m.toolLogs.length > 0
          ? ` (Ferramentas executadas: ${m.toolLogs.map((t) => t.name).join(', ')})`
          : '';
      return `[Resumo do Assistente${toolsSummary}]: ${m.content}`;
    })
    .join('\n\n');

  const activeModel = resolveActiveModelId(model);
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
      model: activeModel,
      messages: [
        { role: 'system', content: CONSOLIDATE_SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Histórico da sessão no Excel:\n\n${transcript}\n\nGere agora o TÍTULO e o prompt final consolidado:`,
        },
      ],
    }),
  });

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      if (errJson?.error?.message) detail = errJson.error.message;
    } catch {
      // Ignore parse error
    }
    throw new Error(`Erro ao gerar prompt consolidado: ${detail}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };

  const rawText = data.choices?.[0]?.message?.content?.trim() ?? '';
  if (!rawText) {
    throw new Error('O modelo retornou uma resposta vazia ao consolidar o prompt.');
  }

  const now = new Date();
  const fallbackTitle = `Sessão ${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;

  const lines = rawText.split(/\r?\n/);
  const firstLine = lines[0]?.trim() ?? '';
  const titleMatch = firstLine.match(/^T[ÍI]TULO\s*:\s*(.+)$/i);

  if (titleMatch) {
    const parsedTitle = titleMatch[1].trim().replace(/^["']|["']$/g, '') || fallbackTitle;
    const body = lines.slice(1).join('\n').trim();
    return {
      title: parsedTitle,
      prompt: body || rawText,
    };
  }

  return {
    title: fallbackTitle,
    prompt: rawText,
  };
}
