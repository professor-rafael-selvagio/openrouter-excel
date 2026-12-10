import type { AppSettings, ModelOption } from '../types';

const API_KEY_STORAGE_KEY = 'openrouter_excel_api_key';
const MODEL_STORAGE_KEY = 'openrouter_excel_model';

export const DEFAULT_MODEL = 'openai/gpt-4o-mini';

export const CURATED_MODELS: ModelOption[] = [
  { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (Rápido e econômico)' },
  { id: 'openai/gpt-4o', label: 'GPT-4o (Alta precisão)' },
  { id: 'anthropic/claude-sonnet-4', label: 'Claude Sonnet 4 (Excelente em raciocínio)' },
  { id: 'google/gemini-2.5-flash', label: 'Gemini 2.5 Flash (Ágil e moderno)' },
  { id: 'google/gemini-2.5-pro', label: 'Gemini 2.5 Pro (Análises complexas)' },
  { id: 'deepseek/deepseek-chat-v3-0324', label: 'DeepSeek V3 (Custo-benefício)' },
];

export function loadSettings(): AppSettings {
  try {
    const apiKey = localStorage.getItem(API_KEY_STORAGE_KEY) ?? '';
    const model = localStorage.getItem(MODEL_STORAGE_KEY) ?? DEFAULT_MODEL;
    return {
      apiKey: apiKey.trim(),
      model: model.trim() || DEFAULT_MODEL,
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
