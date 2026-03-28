import { Router } from 'express';
import pool from '../config/db.js';
import type { RowDataPacket } from 'mysql2';

const router = Router();

/**
 * GET /api/history
 * Returns all fault processing history, most recent first.
 */
router.get('/', async (_req, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM TB_FAULT_HISTORY ORDER BY PROCESSED_AT DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[GET /api/history] Error:', message);
    res.status(500).json({ success: false, error: message });
  }
});

export default router;
