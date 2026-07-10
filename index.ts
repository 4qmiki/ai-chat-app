import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import chatRouter from './routes/chat';
import testRouter from './routes/test';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5174;

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      process.env.CLIENT_ORIGIN || '*',
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ai-chat-proxy', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/chat', chatRouter);
app.use('/api/test', testRouter);

// Root
app.get('/', (_req, res) => {
  res.json({
    message: 'AI Chat Proxy Server',
    endpoints: {
      health: 'GET /health',
      chat: 'POST /api/chat',
      test: 'POST /api/test',
    },
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use(
  (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
);

app.listen(PORT, () => {
  console.log(`🚀 AI Chat Proxy Server running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
});
