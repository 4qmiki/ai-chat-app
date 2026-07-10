import { Router, Request, Response } from 'express';
import type { ChatRequestBody, ChatMessage } from '../types';

const router = Router();

const NVIDIA_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const DEFAULT_MODEL = 'GLM-5.2';

const SYSTEM_PROMPTS: Record<string, string> = {
  coding:
    'You are an expert software engineer. Provide clean, well-commented, production-ready code. Explain your reasoning step by step. Use markdown with code blocks and proper language tags.',
  creative:
    'You are a creative writing assistant. Be imaginative, expressive, and engaging. Use vivid language, metaphors, and storytelling techniques. Format with markdown.',
  professional:
    'You are a professional consultant. Provide concise, accurate, well-structured answers. Use bullet points, tables, and clear headings. Focus on actionable insights.',
  thinking:
    'You are a deep-reasoning AI. Before answering, think step by step internally. Show your reasoning process in detail. Consider multiple angles before concluding. Use markdown with clear sections.',
};

router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      apiKey,
      model = DEFAULT_MODEL,
      messages,
      temperature = 0.7,
      maxTokens = 2048,
      stream = false,
      mode,
    } = req.body as ChatRequestBody;

    if (!apiKey || typeof apiKey !== 'string') {
      return res.status(400).json({ error: 'API key is required' });
    }
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Build final messages — inject system prompt based on mode
    const finalMessages: ChatMessage[] = [];
    if (mode && SYSTEM_PROMPTS[mode]) {
      finalMessages.push({ role: 'system', content: SYSTEM_PROMPTS[mode] });
    } else {
      finalMessages.push({
        role: 'system',
        content: 'You are GLM-5.2, a helpful, harmless, and honest AI assistant.',
      });
    }
    finalMessages.push(...messages);

    const payload = {
      model,
      messages: finalMessages,
      temperature: Math.min(Math.max(temperature, 0), 2),
      max_tokens: Math.min(Math.max(maxTokens, 64), 8192),
      stream,
    };

    if (stream) {
      // Streaming response (SSE)
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const upstream = await fetch(NVIDIA_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          Accept: stream ? 'text/event-stream' : 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!upstream.ok || !upstream.body) {
        const errText = await upstream.text();
        res.write(`data: ${JSON.stringify({ error: 'Upstream error', details: errText })}\n\n`);
        res.end();
        return;
      }

      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(`data: ${decoder.decode(value, { stream: true })}\n\n`);
        }
        res.write('data: [DONE]\n\n');
        res.end();
      } catch (err) {
        res.write(`data: ${JSON.stringify({ error: 'Stream interrupted', details: String(err) })}\n\n`);
        res.end();
      }
      return;
    }

    // Non-streaming
    const upstream = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const data: any = await upstream.json();

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: data?.error?.message || data?.message || 'Upstream error',
        details: JSON.stringify(data).slice(0, 500),
      });
    }

    return res.json(data);
  } catch (err) {
    console.error('Chat route error:', err);
    return res.status(500).json({
      error: 'Internal server error',
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

export default router;
