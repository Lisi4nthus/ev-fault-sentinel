import { Router } from 'express';
import { getFaultSessions, getSessionById, getMessageLogs } from '../services/faultService.js';
import { processSession } from '../services/processService.js';

const router = Router();

/**
 * GET /api/faults
 * Returns all fault sessions (stuck in RECS02 for 4+ hours).
 */
router.get('/', async (_req, res) => {
  try {
    const sessions = await getFaultSessions();
    res.json({ success: true, data: sessions });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[GET /api/faults] Error:', message);
    res.status(500).json({ success: false, error: message });
  }
});

/**
 * GET /api/faults/:rcId/logs
 * Returns OCPP message logs for a specific charging session.
 */
router.get('/:rcId/logs', async (req, res) => {
  try {
    const { rcId } = req.params;
    if (!rcId) {
      res.status(400).json({ success: false, error: 'rcId is required' });
      return;
    }

    const session = await getSessionById(rcId);
    if (!session) {
      res.status(404).json({ success: false, error: 'Session not found' });
      return;
    }

    const logs = await getMessageLogs(session.CP_ID, session.CS_ID, session.CH_ST_DT);
    res.json({ success: true, data: logs });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[GET /api/faults/:rcId/logs] Error:', message);
    res.status(500).json({ success: false, error: message });
  }
});

/**
 * POST /api/faults/:rcId/process
 * Processes a fault session (cancel or charge-based settlement).
 * Body: { processType, aiReason, adminReason, adminId, amount? }
 */
router.post('/:rcId/process', async (req, res) => {
  try {
    const { rcId } = req.params;
    const { processType, aiReason, adminReason, adminId, amount } = req.body;

    if (!rcId) {
      res.status(400).json({ success: false, error: 'rcId is required' });
      return;
    }
    if (!processType || !['CANCEL', 'CHARGE'].includes(processType)) {
      res.status(400).json({ success: false, error: 'processType must be CANCEL or CHARGE' });
      return;
    }
    if (!adminId) {
      res.status(400).json({ success: false, error: 'adminId is required' });
      return;
    }

    const result = await processSession(
      rcId,
      processType,
      aiReason || '',
      adminReason || '',
      adminId,
      amount
    );

    res.json({ success: true, data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[POST /api/faults/:rcId/process] Error:', message);
    res.status(500).json({ success: false, error: message });
  }
});

export default router;
