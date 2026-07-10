export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatRequestBody {
  apiKey: string;
  model?: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  mode?: 'coding' | 'creative' | 'professional' | 'thinking';
}

export interface ApiTestBody {
  apiKey: string;
  model?: string;
}

export interface ApiErrorResponse {
  error: string;
  details?: string;
}
