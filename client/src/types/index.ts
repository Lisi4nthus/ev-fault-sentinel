export interface FaultSession {
  RC_ID: string;
  CP_ID: string;
  CS_ID: string;
  CUT_CRD_NO: string;
  CH_ST_DT: string;
  CH_US_AMT: number | null;
  CH_US_CST: number | null;
  CH_STAT_CD: string;
  CAR_NO: string | null;
}

export interface MessageLog {
  SEQ: number;
  CS_ID: string;
  CP_ID: string;
  ACT_NM: string;
  MSG_DIR_TY: string;
  PAYLOAD: string;
  REG_DT: string;
}

export interface AiResult {
  processType: 'CANCEL' | 'CHARGE';
  amount: number;
  reason: string;
}

export interface FaultHistory {
  HISTORY_ID: number;
  RC_ID: string;
  CP_ID: string;
  CS_ID: string;
  PROCESS_TYPE: string;
  AI_REASON: string;
  ADMIN_REASON: string;
  ADMIN_ID: string;
  PROCESSED_AT: string;
}

export type SessionStatus = 'idle' | 'analyzing' | 'done';
