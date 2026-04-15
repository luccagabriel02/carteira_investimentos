import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import assetsRouter from './routes/assets.js';
import quotesRouter from './routes/quotes.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/assets', assetsRouter);
app.use('/api/quotes', quotesRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint não encontrado' });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Erro:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📊 API: http://localhost:${PORT}/api`);
});
