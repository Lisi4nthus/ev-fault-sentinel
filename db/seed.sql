USE ev_sentinel_test;

-- 기존 데이터 초기화
DELETE FROM TB_FAULT_HISTORY;
DELETE FROM TB_RCLG001;
DELETE FROM TB_RCRC001;

-- ============================================================
-- 장애 세션 5건 (CH_STAT_CD='RECS02', CH_ED_DT IS NULL, 5시간 전 시작)
-- ============================================================

-- 세션1: StartTransaction만 있고 MeterValues 없음 → 전체 취소
INSERT INTO TB_RCRC001 (RC_ID, CP_ID, CS_ID, CS_CBL_CHN, CUT_ID, CO_ID, CUT_CRD_NO, PRD_ID, CH_ST_DT, CH_ED_DT, CH_STAT_CD, CH_US_AMT, CH_US_CST, CH_BID, CUT_BID)
VALUES ('202603280300CP001010101', 'CP0010101', '01', '001', 'CUT00001', 'CO000001', '4500123456789012', 'PRD00000001', DATE_SUB(NOW(), INTERVAL 5 HOUR), NULL, 'RECS02', NULL, 292.900, 'KE', 'KE');

-- 세션2: StartTransaction만 있고 MeterValues 없음 → 전체 취소
INSERT INTO TB_RCRC001 (RC_ID, CP_ID, CS_ID, CS_CBL_CHN, CUT_ID, CO_ID, CUT_CRD_NO, PRD_ID, CH_ST_DT, CH_ED_DT, CH_STAT_CD, CH_US_AMT, CH_US_CST, CH_BID, CUT_BID)
VALUES ('202603280400CP002020201', 'CP0020202', '01', '001', 'CUT00002', 'CO000001', '4500234567890123', 'PRD00000001', DATE_SUB(NOW(), INTERVAL 6 HOUR), NULL, 'RECS02', NULL, 292.900, 'KE', 'KE');

-- 세션3: MeterValues 있으나 전력량 변화 없음 (0kWh) → 전체 취소
INSERT INTO TB_RCRC001 (RC_ID, CP_ID, CS_ID, CS_CBL_CHN, CUT_ID, CO_ID, CUT_CRD_NO, PRD_ID, CH_ST_DT, CH_ED_DT, CH_STAT_CD, CH_US_AMT, CH_US_CST, CH_BID, CUT_BID)
VALUES ('202603280230CP003030101', 'CP0030301', '01', '001', 'CUT00003', 'CO000002', '4500345678901234', 'PRD00000001', DATE_SUB(NOW(), INTERVAL 7 HOUR), NULL, 'RECS02', NULL, 292.900, 'KE', 'KE');

-- 세션4: MeterValues 전력량 증가 (→ 18.4kWh) → 충전량 기반 결제
INSERT INTO TB_RCRC001 (RC_ID, CP_ID, CS_ID, CS_CBL_CHN, CUT_ID, CO_ID, CUT_CRD_NO, PRD_ID, CH_ST_DT, CH_ED_DT, CH_STAT_CD, CH_US_AMT, CH_US_CST, CH_BID, CUT_BID)
VALUES ('202603280330CP004040201', 'CP0040402', '01', '001', 'CUT00004', 'CO000002', '4500456789012345', 'PRD00000001', DATE_SUB(NOW(), INTERVAL 5 HOUR), NULL, 'RECS02', NULL, 292.900, 'KE', 'KE');

-- 세션5: MeterValues 전력량 증가 (→ 7.2kWh) → 충전량 기반 결제
INSERT INTO TB_RCRC001 (RC_ID, CP_ID, CS_ID, CS_CBL_CHN, CUT_ID, CO_ID, CUT_CRD_NO, PRD_ID, CH_ST_DT, CH_ED_DT, CH_STAT_CD, CH_US_AMT, CH_US_CST, CH_BID, CUT_BID)
VALUES ('202603280500CP005050101', 'CP0050501', '01', '001', 'CUT00005', 'CO000001', '4500567890123456', 'PRD00000001', DATE_SUB(NOW(), INTERVAL 5 HOUR), NULL, 'RECS02', NULL, 347.200, 'KE', 'KE');

-- ============================================================
-- OCPP 전문 로그 (TB_RCLG001)
-- ============================================================

-- 세션1 로그: StartTransaction만 존재
INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0010101', 'msg-0001-0001', 'REQUEST', '2', 'OCPP1.6', 'StartTransaction',
  '{"connectorId":1,"idTag":"4500123456789012","meterStart":15230,"timestamp":"2026-03-28T03:00:00Z"}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR));

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0010101', 'msg-0001-0001', 'RESPOND', '3', 'OCPP1.6', 'StartTransaction',
  '{"transactionId":100001,"idTagInfo":{"status":"Accepted"}}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR));

-- 세션2 로그: StartTransaction만 존재
INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0020202', 'msg-0002-0001', 'REQUEST', '2', 'OCPP1.6', 'StartTransaction',
  '{"connectorId":1,"idTag":"4500234567890123","meterStart":8420,"timestamp":"2026-03-28T02:00:00Z"}',
  DATE_SUB(NOW(), INTERVAL 6 HOUR));

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0020202', 'msg-0002-0001', 'RESPOND', '3', 'OCPP1.6', 'StartTransaction',
  '{"transactionId":100002,"idTagInfo":{"status":"Accepted"}}',
  DATE_SUB(NOW(), INTERVAL 6 HOUR));

-- 세션3 로그: StartTransaction + MeterValues(전력량 변화 없음)
INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0030301', 'msg-0003-0001', 'REQUEST', '2', 'OCPP1.6', 'StartTransaction',
  '{"connectorId":1,"idTag":"4500345678901234","meterStart":22100,"timestamp":"2026-03-28T01:30:00Z"}',
  DATE_SUB(NOW(), INTERVAL 7 HOUR));

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0030301', 'msg-0003-0001', 'RESPOND', '3', 'OCPP1.6', 'StartTransaction',
  '{"transactionId":100003,"idTagInfo":{"status":"Accepted"}}',
  DATE_SUB(NOW(), INTERVAL 7 HOUR));

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0030301', 'msg-0003-0002', 'REQUEST', '2', 'OCPP1.6', 'MeterValues',
  '{"connectorId":1,"transactionId":100003,"meterValue":[{"timestamp":"2026-03-28T01:45:00Z","sampledValue":[{"value":"22100","measurand":"Energy.Active.Import.Register","unit":"Wh"}]}]}',
  DATE_SUB(NOW(), INTERVAL 6 HOUR) + INTERVAL 45 MINUTE);

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0030301', 'msg-0003-0003', 'REQUEST', '2', 'OCPP1.6', 'MeterValues',
  '{"connectorId":1,"transactionId":100003,"meterValue":[{"timestamp":"2026-03-28T02:00:00Z","sampledValue":[{"value":"22100","measurand":"Energy.Active.Import.Register","unit":"Wh"}]}]}',
  DATE_SUB(NOW(), INTERVAL 6 HOUR) + INTERVAL 60 MINUTE);

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0030301', 'msg-0003-0004', 'REQUEST', '2', 'OCPP1.6', 'MeterValues',
  '{"connectorId":1,"transactionId":100003,"meterValue":[{"timestamp":"2026-03-28T02:15:00Z","sampledValue":[{"value":"22100","measurand":"Energy.Active.Import.Register","unit":"Wh"}]}]}',
  DATE_SUB(NOW(), INTERVAL 6 HOUR) + INTERVAL 75 MINUTE);

-- 세션4 로그: StartTransaction + MeterValues(전력량 증가 → 18.4kWh)
INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0040402', 'msg-0004-0001', 'REQUEST', '2', 'OCPP1.6', 'StartTransaction',
  '{"connectorId":1,"idTag":"4500456789012345","meterStart":50000,"timestamp":"2026-03-28T03:30:00Z"}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR));

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0040402', 'msg-0004-0001', 'RESPOND', '3', 'OCPP1.6', 'StartTransaction',
  '{"transactionId":100004,"idTagInfo":{"status":"Accepted"}}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR));

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0040402', 'msg-0004-0002', 'REQUEST', '2', 'OCPP1.6', 'MeterValues',
  '{"connectorId":1,"transactionId":100004,"meterValue":[{"timestamp":"2026-03-28T03:45:00Z","sampledValue":[{"value":"55200","measurand":"Energy.Active.Import.Register","unit":"Wh"}]}]}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR) + INTERVAL 15 MINUTE);

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0040402', 'msg-0004-0003', 'REQUEST', '2', 'OCPP1.6', 'MeterValues',
  '{"connectorId":1,"transactionId":100004,"meterValue":[{"timestamp":"2026-03-28T04:00:00Z","sampledValue":[{"value":"60800","measurand":"Energy.Active.Import.Register","unit":"Wh"}]}]}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR) + INTERVAL 30 MINUTE);

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0040402', 'msg-0004-0004', 'REQUEST', '2', 'OCPP1.6', 'MeterValues',
  '{"connectorId":1,"transactionId":100004,"meterValue":[{"timestamp":"2026-03-28T04:30:00Z","sampledValue":[{"value":"68400","measurand":"Energy.Active.Import.Register","unit":"Wh"}]}]}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR) + INTERVAL 60 MINUTE);

-- 세션5 로그: StartTransaction + MeterValues(전력량 증가 → 7.2kWh)
INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0050501', 'msg-0005-0001', 'REQUEST', '2', 'OCPP1.6', 'StartTransaction',
  '{"connectorId":1,"idTag":"4500567890123456","meterStart":30000,"timestamp":"2026-03-28T03:00:00Z"}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR));

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0050501', 'msg-0005-0001', 'RESPOND', '3', 'OCPP1.6', 'StartTransaction',
  '{"transactionId":100005,"idTagInfo":{"status":"Accepted"}}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR));

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0050501', 'msg-0005-0002', 'REQUEST', '2', 'OCPP1.6', 'MeterValues',
  '{"connectorId":1,"transactionId":100005,"meterValue":[{"timestamp":"2026-03-28T03:15:00Z","sampledValue":[{"value":"33500","measurand":"Energy.Active.Import.Register","unit":"Wh"}]}]}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR) + INTERVAL 15 MINUTE);

INSERT INTO TB_RCLG001 (CS_ID, CP_ID, ID, MSG_DIR_TY, MSG_TY_ID, OCPP_VER, ACT_NM, PAYLOAD, REG_DT)
VALUES ('01', 'CP0050501', 'msg-0005-0003', 'REQUEST', '2', 'OCPP1.6', 'MeterValues',
  '{"connectorId":1,"transactionId":100005,"meterValue":[{"timestamp":"2026-03-28T03:30:00Z","sampledValue":[{"value":"37200","measurand":"Energy.Active.Import.Register","unit":"Wh"}]}]}',
  DATE_SUB(NOW(), INTERVAL 5 HOUR) + INTERVAL 30 MINUTE);

-- ============================================================
-- 처리 이력 2건 (이력 화면 데모용)
-- ============================================================
INSERT INTO TB_FAULT_HISTORY (RC_ID, CP_ID, CS_ID, PROCESS_TYPE, AI_REASON, ADMIN_REASON, ADMIN_ID, PROCESSED_AT)
VALUES ('202603270900CP006060101', 'CP0060601', '01', 'CANCEL',
  '전문 흐름 분석 결과: StartTransaction만 수신되었으며 MeterValues가 전혀 없습니다. 실제 충전이 이루어지지 않은 것으로 판단됩니다.',
  'AI 분석 결과 확인 완료. 충전기 통신 장애로 인한 세션 방치로 판단하여 전체 취소 처리.',
  'admin01', DATE_SUB(NOW(), INTERVAL 1 DAY));

INSERT INTO TB_FAULT_HISTORY (RC_ID, CP_ID, CS_ID, PROCESS_TYPE, AI_REASON, ADMIN_REASON, ADMIN_ID, PROCESSED_AT)
VALUES ('202603270800CP007070201', 'CP0070702', '01', 'CHARGE',
  'MeterValues 전문에서 전력량 변화 확인: 0 → 5.2 → 12.8kWh. 실제 충전이 발생했으나 StopTransaction이 미수신되었습니다. 마지막 전력량 12.8kWh 기준 결제를 권장합니다.',
  '12.8kWh 충전 확인. 충전량 기반 결제 처리.',
  'admin01', DATE_SUB(NOW(), INTERVAL 2 DAY));
