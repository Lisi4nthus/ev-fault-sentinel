import path from 'path';
import dotenv from 'dotenv';

// Load .env from current dir first, fallback to parent (monorepo root)
dotenv.config();
if (!process.env.ANTHROPIC_API_KEY) {
  dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
}

import express from 'express';
import cors from 'cors';

import faultsRouter from './routes/faults.js';
import diagnosisRouter from './routes/diagnosis.js';
import historyRouter from './routes/history.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/faults', faultsRouter);
app.use('/api/diagnosis', diagnosisRouter);
app.use('/api/history', historyRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

// Start server
app.listen(PORT, () => {
  console.log(`[EV Fault Sentinel] Server running on http://localhost:${PORT}`);
});

export default app;
