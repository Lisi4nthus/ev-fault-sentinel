CREATE DATABASE IF NOT EXISTS ev_sentinel_test DEFAULT CHARACTER SET utf8mb3;
USE ev_sentinel_test;

-- 충전 세션 테이블 (운영 스키마 동일)
CREATE TABLE IF NOT EXISTS `TB_RCRC001` (
  `RC_ID` char(24) NOT NULL COMMENT '충전아이디',
  `CP_ID` char(9) NOT NULL COMMENT '충전소아이디',
  `CS_ID` char(2) NOT NULL COMMENT '충전기아이디',
  `CS_CBL_CHN` char(3) DEFAULT NULL COMMENT '충전기채널아이디',
  `CUT_ID` char(9) DEFAULT NULL COMMENT '고객아이디',
  `CO_ID` char(9) DEFAULT NULL COMMENT '회사ID',
  `CUT_CRD_NO` varchar(16) NOT NULL COMMENT '고객카드번호',
  `PRD_ID` char(11) NOT NULL COMMENT '상품코드',
  `CH_ST_DT` datetime NOT NULL COMMENT '충전시작시간',
  `CH_ED_DT` datetime DEFAULT NULL COMMENT '충전종료시간',
  `CL_DT` char(8) DEFAULT NULL COMMENT '마감일',
  `CH_STAT_CD` char(6) NOT NULL COMMENT '충전상태코드',
  `CH_US_AMT` decimal(11,3) DEFAULT NULL COMMENT '충전기사용전력량',
  `CH_US_CST` decimal(11,3) DEFAULT NULL COMMENT '충전기사용단가',
  `CH_US_SUM` decimal(11,3) DEFAULT NULL COMMENT '충전기사용전력요금',
  `PAY_SUM` int(11) DEFAULT NULL COMMENT '결제금액',
  `FNL_PAY_SUM` int(11) DEFAULT NULL COMMENT '최종결제금액',
  `CH_BID` varchar(6) NOT NULL DEFAULT 'KE' COMMENT '충전기사업자',
  `CUT_BID` varchar(6) NOT NULL DEFAULT 'KE' COMMENT '고객이가입한충전기사업자',
  `KECO_SND_DT` datetime DEFAULT NULL COMMENT '환경공단전송일자',
  `REV_NO` char(13) DEFAULT NULL COMMENT '예약번호',
  `ST_CA_ELE_NRG` decimal(11,3) DEFAULT NULL COMMENT '시작시점충전기누적전력량',
  `ED_CA_ELE_NRG` decimal(11,3) DEFAULT NULL COMMENT '종료시점충전기누적전력량',
  `MAX_ELE_NRG` int(11) DEFAULT 0,
  `CEL_PHN` varchar(11) DEFAULT NULL COMMENT '휴대폰번호',
  `METER_FLAG` varchar(1) DEFAULT NULL COMMENT '계량기 누적값 FLAG',
  `CAR_NO` varchar(50) DEFAULT NULL COMMENT '차량번호',
  `DAT_ERR_CD` char(6) DEFAULT NULL COMMENT '데이터에러코드',
  `STP_RSN` char(50) DEFAULT NULL COMMENT '종료이유',
  `LST_SOC` varchar(3) DEFAULT NULL COMMENT '종료기준 SOC',
  PRIMARY KEY (`RC_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci COMMENT='충전-충전정보';

-- OCPP 전문 로그 테이블 (운영 스키마 동일)
CREATE TABLE IF NOT EXISTS `TB_RCLG001` (
  `SEQ` bigint(20) NOT NULL AUTO_INCREMENT,
  `CS_ID` char(2) NOT NULL,
  `CP_ID` char(9) NOT NULL,
  `ID` varchar(36) NOT NULL,
  `MSG_DIR_TY` char(7) NOT NULL,
  `MSG_TY_ID` char(1) NOT NULL,
  `OCPP_VER` varchar(10) NOT NULL,
  `ACT_NM` varchar(40) NOT NULL,
  `PAYLOAD` varchar(5000) DEFAULT NULL,
  `REG_DT` datetime DEFAULT NULL,
  PRIMARY KEY (`SEQ`),
  KEY `CS_ID_CP_ID` (`CS_ID`,`CP_ID`,`MSG_DIR_TY`,`ACT_NM`,`ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci COMMENT='충전-OCPP 로그';

-- 장애 처리 이력 테이블 (신규)
CREATE TABLE IF NOT EXISTS `TB_FAULT_HISTORY` (
  `HISTORY_ID` bigint AUTO_INCREMENT PRIMARY KEY,
  `RC_ID` char(24) NOT NULL COMMENT '충전아이디',
  `CP_ID` char(9) NOT NULL COMMENT '충전소아이디',
  `CS_ID` char(2) NOT NULL COMMENT '충전기아이디',
  `PROCESS_TYPE` varchar(20) NOT NULL COMMENT '처리유형: CANCEL/CHARGE',
  `AI_REASON` text COMMENT 'AI 판단 근거',
  `ADMIN_REASON` text COMMENT '관리자 처리 사유',
  `ADMIN_ID` varchar(20) COMMENT '처리자ID',
  `PROCESSED_AT` datetime DEFAULT NOW() COMMENT '처리시간'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COMMENT='장애처리이력';
