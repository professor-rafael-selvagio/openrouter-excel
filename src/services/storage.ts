import type { AppSettings, ModelOption, SavedPrompt } from '../types';

const API_KEY_STORAGE_KEY = 'openrouter_excel_api_key';
const MODEL_STORAGE_KEY = 'openrouter_excel_model';
const CLEAR_ON_CLOSE_STORAGE_KEY = 'openrouter_excel_clear_on_close';
const SAVED_PROMPTS_STORAGE_KEY = 'openrouter_excel_saved_prompts';

export const DEFAULT_MODEL = 'openai/gpt-4o-mini';

export const FREE_MODELS: ModelOption[] = [
  { id: 'google/gemma-4-31b-it:free', label: 'Google: Gemma 4 31B (Grátis)', tier: 'free' },
  { id: 'meta/muse-ember-1.1:free', label: 'Meta: Muse Ember 1.1 (Grátis)', tier: 'free' },
  {
    id: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    label: 'NVIDIA: Nemotron 3 Ultra (Grátis)',
    tier: 'free',
  },
];

export const PAID_MODELS: ModelOption[] = [
  { id: 'openai/gpt-4o-mini', label: 'OpenAI: GPT-4o Mini (Rápido e econômico)', tier: 'paid' },
  { id: 'openai/gpt-5-mini', label: 'OpenAI: GPT-5 Mini (Nova geração)', tier: 'paid' },
  {
    id: 'anthropic/claude-haiku-5.5',
    label: 'Anthropic: Claude Haiku 5.5 (Ultra rápido)',
    tier: 'paid',
  },
  {
    id: 'anthropic/claude-sonnet-5.5',
    label: 'Anthropic: Claude Sonnet 5.5 (Raciocínio avançado)',
    tier: 'paid',
  },
  { id: 'google/gemini-3.8-flash', label: 'Google: Gemini 3.8 Flash (Ágil)', tier: 'paid' },
  {
    id: 'deepseek/deepseek-v4.1-flash',
    label: 'DeepSeek: V4.1 Flash (Custo-benefício)',
    tier: 'paid',
  },
];

export const CURATED_MODELS: ModelOption[] = [...FREE_MODELS, ...PAID_MODELS];

export const LEGACY_MODEL_MIGRATIONS: Record<string, string> = {
  'anthropic/claude-sonnet-4': 'anthropic/claude-sonnet-5.5',
  'anthropic/claude-3.5-sonnet': 'anthropic/claude-sonnet-5.5',
  'anthropic/claude-3.7-sonnet': 'anthropic/claude-sonnet-5.5',
  'anthropic/claude-3-5-haiku': 'anthropic/claude-haiku-5.5',
  'google/gemini-2.5-flash': 'google/gemini-3.8-flash',
  'google/gemini-2.5-pro': 'google/gemini-3.8-flash',
};

export function resolveActiveModelId(modelId: string): string {
  const trimmed = modelId.trim() || DEFAULT_MODEL;
  return LEGACY_MODEL_MIGRATIONS[trimmed] ?? trimmed;
}

export function loadSettings(): AppSettings {
  try {
    const clearPref = localStorage.getItem(CLEAR_ON_CLOSE_STORAGE_KEY);
    // Default is true (checked by default: clear key when Excel/taskpane closes)
    const clearOnClose = clearPref === null ? true : clearPref !== 'false';

    let apiKey = '';
    if (clearOnClose) {
      // Defensive cleanup: ensure no persistent key remains on disk when clearOnClose is active
      localStorage.removeItem(API_KEY_STORAGE_KEY);
      apiKey = sessionStorage.getItem(API_KEY_STORAGE_KEY) ?? '';
    } else {
      apiKey =
        localStorage.getItem(API_KEY_STORAGE_KEY) ??
        sessionStorage.getItem(API_KEY_STORAGE_KEY) ??
        '';
    }

    const rawModel = (localStorage.getItem(MODEL_STORAGE_KEY) ?? DEFAULT_MODEL).trim();
    const model = resolveActiveModelId(rawModel);
    if (rawModel && model !== rawModel) {
      localStorage.setItem(MODEL_STORAGE_KEY, model);
    }
    return {
      apiKey: apiKey.trim(),
      model,
      clearOnClose,
    };
  } catch {
    return { apiKey: '', model: DEFAULT_MODEL, clearOnClose: true };
  }
}

export function saveApiKey(apiKey: string, clearOnClose = true): void {
  const trimmed = apiKey.trim();
  try {
    localStorage.setItem(CLEAR_ON_CLOSE_STORAGE_KEY, clearOnClose ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }

  if (!trimmed) {
    clearApiKey();
    return;
  }

  if (clearOnClose) {
    try {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    } catch {
      // Ignore
    }
    try {
      sessionStorage.setItem(API_KEY_STORAGE_KEY, trimmed);
    } catch {
      // Ignore
    }
  } else {
    try {
      sessionStorage.removeItem(API_KEY_STORAGE_KEY);
    } catch {
      // Ignore
    }
    try {
      localStorage.setItem(API_KEY_STORAGE_KEY, trimmed);
    } catch {
      // Ignore
    }
  }
}

export function saveModel(model: string): void {
  try {
    const trimmed = model.trim() || DEFAULT_MODEL;
    localStorage.setItem(MODEL_STORAGE_KEY, trimmed);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function clearApiKey(): void {
  try {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    localStorage.setItem(CLEAR_ON_CLOSE_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
  try {
    sessionStorage.removeItem(API_KEY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedPrompts(): SavedPrompt[] {
  try {
    const raw = localStorage.getItem(SAVED_PROMPTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedPrompt =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.content === 'string'
    );
  } catch {
    return [];
  }
}

export function persistSavedPrompts(prompts: SavedPrompt[]): void {
  try {
    localStorage.setItem(SAVED_PROMPTS_STORAGE_KEY, JSON.stringify(prompts));
  } catch {
    // Ignore storage errors
  }
}
