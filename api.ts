import type { ChatRequestPayload, Message, ChatRole } from '../types';

const API_BASE = '/api';

export interface ApiTestResult {
  success: boolean;
  model?: string;
  message?: string;
  reply?: string;
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
  error?: string;
  status?: number;
  details?: string;
}

/** Test the API key by sending a tiny ping request */
export async function testConnection(apiKey: string, model = 'GLM-5.2'): Promise<ApiTestResult> {
  try {
    const res = await fetch(`${API_BASE}/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey, model }),
    });
    const data = await res.json();
    if (!res.ok) {
      return {
        success: false,
        error: data?.error || `HTTP ${res.status}`,
        status: res.status,
        details: data?.details,
      };
    }
    return data;
  } catch (err) {
    return {
      success: false,
      error: 'Network error — could not reach the backend',
      details: err instanceof Error ? err.message : String(err),
    };
  }
}

export interface StreamHandlers {
  onChunk: (delta: string) => void;
  onDone: (full: string) => void;
  onError: (msg: string) => void;
  signal?: AbortSignal;
}

/** Send a chat completion request (streaming) */
export async function streamChat(
  payload: ChatRequestPayload,
  handlers: StreamHandlers
): Promise<void> {
  let fullText = '';

  try {
    const res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, stream: true }),
      signal: handlers.signal,
    });

    if (!res.ok || !res.body) {
      const errText = await res.text().catch(() => '');
      let msg = `HTTP ${res.status}`;
      try {
        const j = JSON.parse(errText);
        msg = j.error || msg;
      } catch {
        /* ignore */
      }
      handlers.onError(msg);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const raw of lines) {
        const line = raw.trim();
        if (!line || !line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') {
          handlers.onDone(fullText);
          return;
        }
        try {
          const json = JSON.parse(data);
          // Error chunk from our proxy
          if (json.error) {
            handlers.onError(json.error);
            return;
          }
          const delta =
            json?.choices?.[0]?.delta?.content ??
            json?.choices?.[0]?.message?.content ??
            json?.choices?.[0]?.text ??
            '';
          if (delta) {
            fullText += delta;
            handlers.onChunk(delta);
          }
        } catch {
          /* malformed chunk — ignore */
        }
      }
    }
    handlers.onDone(fullText);
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      handlers.onDone(fullText); // user cancelled
      return;
    }
    handlers.onError(err instanceof Error ? err.message : String(err));
  }
}

/** Build payload from chat messages */
export function buildPayload(
  apiKey: string,
  model: string,
  temperature: number,
  maxTokens: number,
  mode: ChatRequestPayload['mode'],
  messages: Message[]
): ChatRequestPayload {
  return {
    apiKey,
    model,
    temperature,
    maxTokens,
    mode,
    stream: true,
    messages: messages.map((m) => ({ role: m.role as ChatRole, content: m.content })),
  };
}

/** Generate a unique ID */
export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/** Generate a chat title from the first user message */
export function generateTitle(text: string): string {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean) return 'New Chat';
  return clean.length > 40 ? clean.slice(0, 40) + '…' : clean;
}
