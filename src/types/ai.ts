export type AIProvider = 'gemini' | 'huggingface' | 'hybrid';

export interface AIConfig {
  provider: AIProvider;
  geminiKey: string;
  huggingfaceKey: string;
  geminiModel: string;
  huggingfaceModel: string;
  validated: boolean;
}

export const DEFAULT_AI_CONFIG: AIConfig = {
  provider: 'gemini',
  geminiKey: '',
  huggingfaceKey: '',
  geminiModel: 'gemini-3.6-flash',
  huggingfaceModel: 'zai-org/GLM-5.2',
  validated: false,
};

export const GEMINI_MODELS = [
  { id: 'gemini-flash-latest', label: 'Gemini Flash (Latest at the time)' },
  { id: 'gemini-3.6-flash', label: 'Gemini 3.6 Flash' },
  { id: 'gemini-3.5-flash', label: 'Gemini 3.5 Flash' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash Lite' },
  { id: 'gemini-3.1-pro-preview', label: 'Gemini 3.1 Pro' },
];

export const HF_MODELS = [
  { id: 'deepseek-ai/DeepSeek-V4-Flash-0731', label: 'DeepSeek-V4-Flash-0731' },
  { id: 'zai-org/GLM-5.2', label: 'GLM-5.2' },
  { id: 'meta-llama/Llama-3.1-8B-Instruct', label: 'Llama-3.1-8B-Instruct' },
  { id: 'openai/gpt-oss-120b', label: 'gpt-oss-120b' },
];

export interface AgentResult<T> {
  agentName: string;
  status: 'idle' | 'running' | 'complete' | 'error';
  result: T | null;
  error: string | null;
  duration: number;
}
