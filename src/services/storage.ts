import type { AppSettings, ModelOption } from '../types';

const API_KEY_STORAGE_KEY = 'openrouter_excel_api_key';
const MODEL_STORAGE_KEY = 'openrouter_excel_model';

export const DEFAULT_MODEL = 'openai/gpt-4o-mini';

export const CURATED_MODELS: ModelOption[] = [
  { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (Rápido e econômico)' },
  { id: 'anthropic/claude-haiku-5.5', label: 'Claude Haiku 5.5 (Ultra rápido e barato)' },
  { id: 'anthropic/claude-sonnet-5.5', label: 'Claude Sonnet 5.5 (Excelente em raciocínio)' },
  { id: 'google/gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Ágil e moderno)' },
  { id: 'openai/gpt-4o', label: 'GPT-4o (Alta precisão)' },
  { id: 'deepseek/deepseek-chat-v3-0324', label: 'DeepSeek V3 (Custo-benefício)' },
  { id: 'google/gemma-4-31b-it:free', label: 'Gemma 4 31B (Gratuito • :free)' },
];

const LEGACY_MODEL_MIGRATIONS: Record<string, string> = {
  'anthropic/claude-sonnet-4': 'anthropic/claude-sonnet-5.5',
  'google/gemini-2.5-flash': 'google/gemini-4-hydrogen',
  'google/gemini-2.5-pro': 'google/gemini-4-hydrogen',
};

export function loadSettings(): AppSettings {
  try {
    const apiKey = localStorage.getItem(API_KEY_STORAGE_KEY) ?? '';
    const rawModel = (localStorage.getItem(MODEL_STORAGE_KEY) ?? DEFAULT_MODEL).trim();
    const model = LEGACY_MODEL_MIGRATIONS[rawModel] ?? (rawModel || DEFAULT_MODEL);
    return {
      apiKey: apiKey.trim(),
      model,
    };
  } catch {
    return { apiKey: '', model: DEFAULT_MODEL };
  }
}

export function saveApiKey(apiKey: string): void {
  try {
    const trimmed = apiKey.trim();
    if (trimmed) {
      localStorage.setItem(API_KEY_STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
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
  } catch {
    // Ignore storage errors
  }
}
