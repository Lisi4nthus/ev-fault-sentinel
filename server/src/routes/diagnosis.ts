import { Router } from 'express';
import { getSessionById } from '../services/faultService.js';
import { streamDiagnosis } from '../services/diagnosisService.js';

const router = Router();

/**
 * GET /api/diagnosis/:rcId
 * SSE endpoint that streams Claude AI fault diagnosis in real time.
 * Events: chunk (text delta), result (structured outcome), done, error.
 */
router.get('/:rcId', async (req, res) => {
  const { rcId } = req.params;

  if (!rcId) {
    res.status(400).json({ success: false, error: 'rcId is required' });
    return;
  }

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  // Handle client disconnect
  let clientDisconnected = false;
  req.on('close', () => {
    clientDisconnected = true;
  });

  try {
    // Fetch the session to get charger info
    const session = await getSessionById(rcId);
    if (!session) {
      res.write(`event: error\ndata: ${JSON.stringify({ error: 'Session not found' })}\n\n`);
      res.end();
      return;
    }

    const { CP_ID, CS_ID, CH_ST_DT, CH_US_CST } = session;

    // Stream diagnosis events from Claude
    const eventStream = streamDiagnosis(
      rcId,
      CP_ID,
      CS_ID,
      new Date(CH_ST_DT),
      CH_US_CST ? Number(CH_US_CST) : null
    );

    for await (const event of eventStream) {
      if (clientDisconnected) break;
      res.write(`event: ${event.event}\ndata: ${JSON.stringify(event.data)}\n\n`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[GET /api/diagnosis/:rcId] Error:', message);
    if (!clientDisconnected) {
      res.write(`event: error\ndata: ${JSON.stringify({ error: message })}\n\n`);
    }
  } finally {
    if (!clientDisconnected) {
      res.end();
    }
  }
});

export default router;
