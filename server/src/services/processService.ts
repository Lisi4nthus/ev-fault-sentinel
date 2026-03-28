import pool from '../config/db.js';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';

interface ProcessResult {
  historyId: number;
  rcId: string;
  processType: string;
  processedAt: Date;
}

/**
 * Processes a fault session: updates the charging record and saves history.
 * Uses a transaction to ensure atomicity.
 *
 * @param rcId - Charging session ID
 * @param processType - 'CANCEL' or 'CHARGE'
 * @param aiReason - AI-generated reason text
 * @param adminReason - Administrator's reason text
 * @param adminId - Administrator ID
 * @param amount - Charged energy amount in kWh (required for CHARGE type)
 */
export async function processSession(
  rcId: string,
  processType: 'CANCEL' | 'CHARGE',
  aiReason: string,
  adminReason: string,
  adminId: string,
  amount?: number
): Promise<ProcessResult> {
  if (!rcId) {
    throw new Error('RC_ID is required');
  }
  if (!processType || !['CANCEL', 'CHARGE'].includes(processType)) {
    throw new Error('processType must be CANCEL or CHARGE');
  }
  if (processType === 'CHARGE' && (amount === undefined || amount === null)) {
    throw new Error('amount is required for CHARGE process type');
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Verify session exists and is still in fault state
    const [sessions] = await connection.query<RowDataPacket[]>(
      `SELECT * FROM TB_RCRC001 WHERE RC_ID = ? AND CH_STAT_CD = 'RECS02'`,
      [rcId]
    );

    if (sessions.length === 0) {
      throw new Error(`Session ${rcId} not found or already processed`);
    }

    const session = sessions[0];

    if (processType === 'CANCEL') {
      // Full cancellation: zero out payment, mark as data anomaly
      await connection.query(
        `UPDATE TB_RCRC001
         SET PAY_SUM = 0,
             FNL_PAY_SUM = 0,
             CH_STAT_CD = 'RECS06',
             CH_ED_DT = NOW()
         WHERE RC_ID = ?`,
        [rcId]
      );
    } else {
      // Charge-based settlement: calculate payment from meter value and unit cost
      await connection.query(
        `UPDATE TB_RCRC001
         SET CH_US_AMT = ?,
             PAY_SUM = ROUND(? * CH_US_CST),
             FNL_PAY_SUM = ROUND(? * CH_US_CST),
             CH_STAT_CD = 'RECS06',
             CH_ED_DT = NOW()
         WHERE RC_ID = ?`,
        [amount, amount, amount, rcId]
      );
    }

    // Save processing history
    const [historyResult] = await connection.query<ResultSetHeader>(
      `INSERT INTO TB_FAULT_HISTORY
         (RC_ID, CP_ID, CS_ID, PROCESS_TYPE, AI_REASON, ADMIN_REASON, ADMIN_ID, PROCESSED_AT)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        rcId,
        session.CP_ID,
        session.CS_ID,
        processType,
        aiReason,
        adminReason,
        adminId,
      ]
    );

    await connection.commit();

    return {
      historyId: historyResult.insertId,
      rcId,
      processType,
      processedAt: new Date(),
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
