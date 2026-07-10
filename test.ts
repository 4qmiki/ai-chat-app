import { Router, Request, Response } from 'express';
import type { ApiTestBody } from '../types';

const router = Router();

const NVIDIA_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const DEFAULT_MODEL = 'GLM-5.2';

router.post('/', async (req: Request, res: Response) => {
  try {
    const { apiKey, model = DEFAULT_MODEL } = req.body as ApiTestBody;

    if (!apiKey || typeof apiKey !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'API key is required',
      });
    }

    // Validate format
    if (!apiKey.startsWith('nvapi-') && apiKey.length < 20) {
      return res.status(400).json({
        success: false,
        error: 'API key looks invalid. NVIDIA keys usually start with "nvapi-".',
      });
    }

    // Send a tiny test request
    const upstream = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 8,
        temperature: 0.1,
      }),
    });

    const data: any = await upstream.json();

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        success: false,
        error: data?.error?.message || data?.message || 'Connection failed',
        status: upstream.status,
      });
    }

    const reply =
      data?.choices?.[0]?.message?.content ||
      data?.choices?.[0]?.text ||
      '';

    return res.json({
      success: true,
      model,
      message: 'Connection successful ✅',
      reply,
      usage: data?.usage || null,
    });
  } catch (err) {
    console.error('Test route error:', err);
    return res.status(500).json({
      success: false,
      error: 'Network error — could not reach NVIDIA NIM API',
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

export default router;
