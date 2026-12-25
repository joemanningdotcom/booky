// LLM providers Booky can use.
//
// Wire formats:
//   - chrome-ai  — Chrome's on-device Prompt API (LanguageModel / Gemini Nano)
//   - anthropic  — Anthropic Messages API
//   - openai     — OpenAI-compatible chat/completions (OpenAI, Gemini, OpenRouter,
//                  Groq, Ollama, LM Studio, vLLM, custom servers, …)
//
// `models` are suggestions only — the model field is free text, so a model that
// shipped after this list was written still works.

export const PROVIDERS = {
  'chrome-ai': {
    label: 'Chrome Built-in AI (free, on-device)',
    api: 'chrome-ai',
    baseUrl: '',
    needsKey: false,
    needsHost: false,
    keyPlaceholder: '(not needed)',
    keyUrl: 'https://developer.chrome.com/docs/ai/prompt-api',
    defaultModel: 'Gemini Nano',
    models: ['Gemini Nano'],
    batchSize: 6,            // Gemini Nano's context window is smaller than cloud models
    examplesPerFolderCap: 3,
  },
  anthropic: {
    label: 'Anthropic (Claude)',
    api: 'anthropic',
    baseUrl: 'https://api.anthropic.com',
    needsKey: true,
    needsHost: true,
    keyPlaceholder: 'sk-ant-…',
    keyUrl: 'https://console.anthropic.com/settings/keys',
    defaultModel: 'claude-haiku-5-5',
    models: ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5', 'claude-sonnet-5', 'claude-haiku-4-5'],
  },
  openai: {
    label: 'OpenAI',
    api: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    needsKey: true,
    needsHost: true,
    keyPlaceholder: 'sk-…',
    keyUrl: 'https://platform.openai.com/api-keys',
    defaultModel: 'gpt-6-luna',
    models: ['gpt-6-luna', 'gpt-6.1-terra', 'gpt-5.2', 'gpt-6.2-sol'],
    extra: { reasoning_effort: 'low' },
  },
  gemini: {
    label: 'Google Gemini',
    api: 'openai',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    needsKey: true,
    needsHost: true,
    keyPlaceholder: 'AIza…',
    keyUrl: 'https://aistudio.google.com/apikey',
    defaultModel: 'gemini-3.8-flash',
    models: ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3-flash-preview'],
  },
  openrouter: {
    label: 'OpenRouter',
    api: 'openai',
    baseUrl: 'https://openrouter.ai/api/v1',
    needsKey: true,
    needsHost: true,
    keyPlaceholder: 'sk-or-…',
    keyUrl: 'https://openrouter.ai/keys',
    defaultModel: 'anthropic/claude-haiku-5.5',
    models: [
      'anthropic/claude-haiku-5.5',
      'openai/gpt-6-luna',
      'google/gemini-3.8-flash',
      'meta-llama/llama-3.3-70b-instruct',
    ],
  },
  groq: {
    label: 'Groq',
    api: 'openai',
    baseUrl: 'https://api.groq.com/openai/v1',
    needsKey: true,
    needsHost: true,
    keyPlaceholder: 'gsk_…',
    keyUrl: 'https://console.groq.com/keys',
    defaultModel: 'llama-3.3-70b-versatile',
    models: ['llama-3.3-70b-versatile', 'openai/gpt-oss-20b', 'llama-3.1-8b-instant'],
  },
  ollama: {
    label: 'Ollama (local, free)',
    api: 'openai',
    baseUrl: 'http://localhost:11434/v1',
    needsKey: false,
    needsHost: true,
    keyPlaceholder: '(not needed)',
    keyUrl: 'https://ollama.com/download',
    defaultModel: 'llama3.2',
    models: ['llama3.2', 'qwen2.5', 'gemma3', 'mistral'],
  },
  custom: {
    label: 'Custom (OpenAI-compatible)',
    api: 'openai',
    baseUrl: '',
    needsKey: false,
    needsHost: true,
    keyPlaceholder: '(if your server needs one)',
    keyUrl: '',
    defaultModel: '',
    models: [],
  },
};

export const DEFAULT_PROVIDER = 'chrome-ai';

/** Preset for a provider id, falling back to the default when the id is unknown. */
export function providerInfo(id) {
  return PROVIDERS[id] || PROVIDERS[DEFAULT_PROVIDER];
}

/** Effective base URL: the user's override if set, else the preset's. No trailing slash. */
export function resolveBaseUrl(settings) {
  const info = providerInfo(settings.provider);
  if (info.api === 'chrome-ai') return '';
  const url = (settings.baseUrl || info.baseUrl || '').trim();
  return url.replace(/\/+$/, '');
}

/** Chrome match pattern covering the base URL's origin, for chrome.permissions. */
export function originPattern(baseUrl) {
  try {
    const u = new URL(baseUrl);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return `${u.protocol}//${u.host}/*`;
  } catch {
    return null;
  }
}
