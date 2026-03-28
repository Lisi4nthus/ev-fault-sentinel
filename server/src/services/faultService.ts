import pool from '../config/db.js';
import type { RowDataPacket } from 'mysql2';

/**
 * Fetches fault sessions — charging sessions stuck in RECS02 (charging)
 * for more than 4 hours with no end time.
 */
export async function getFaultSessions() {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM TB_RCRC001
     WHERE CH_STAT_CD = 'RECS02'
       AND CH_ST_DT <= NOW() - INTERVAL 4 HOUR
       AND CH_ED_DT IS NULL
     ORDER BY CH_ST_DT ASC`
  );
  return rows;
}

/**
 * Fetches a single charging session by RC_ID.
 */
export async function getSessionById(rcId: string) {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM TB_RCRC001 WHERE RC_ID = ?`,
    [rcId]
  );
  return rows[0] || null;
}

/**
 * Fetches OCPP message logs for a specific charger and time range.
 * Joins by CP_ID + CS_ID + time range since TB_RCLG001 has no RC_ID.
 */
export async function getMessageLogs(cpId: string, csId: string, startDt: Date) {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM TB_RCLG001
     WHERE CP_ID = ?
       AND CS_ID = ?
       AND REG_DT >= ?
     ORDER BY REG_DT ASC`,
    [cpId, csId, startDt]
  );
  return rows;
}
