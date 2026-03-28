# EV Fault Sentinel — CLAUDE.md

> Claude Code가 프로젝트 전체 맥락을 파악하기 위한 문서입니다.
> 사내 해커톤 당일 Cursor IDE + Claude Code 환경에서 바이브코딩으로 개발합니다.

---

## 1. 프로젝트 한 줄 요약

충전중 상태로 방치된 EV 충전 장애 세션을 Claude AI가 전문 로그를 분석해 처리 방향을 제안하고, 관리자 확인 후 DB를 자동 보정하는 시스템

---

## 2. 기술 스택

| 영역 | 기술 |
|------|------|
| 프론트엔드 | React (Vite) + Tailwind CSS |
| 백엔드 | Node.js + Express |
| DB | MySQL 9.6 (로컬) |
| AI | Claude API (Anthropic) — 스트리밍 사용 |
| 개발 환경 | MacBook Pro (Apple Silicon) |

---

## 3. 도메인 지식

### 장애 발생 원인
충전기-서버 간 OCPP 전문 통신에서 네트워크 문제 등으로 StopTransaction 전문이 미도달되면 세션이 충전중 상태로 방치됨

### OCPP 전문 흐름
```
StartTransaction       ← 충전 시작
    ↓
MeterValues            ← 중간중간 전력량 전송 (kWh)
    ↓
MeterValues
    ↓
StopTransaction        ← 충전 종료 (이게 안 오면 장애)
```

### 기존 처리 방식 (AS-IS)
1. 관리자가 매일 오전 장애 세션 목록 수동 확인
2. 충전기 ID로 서버 로그 파일 수동 탐색
3. 해당 시간대 전문 흐름 수동으로 읽고 판단
4. 전체 취소 or 충전량 기반 결제 직접 결정
5. DB 테이블 수동 보정
6. Batch 프로그램이 최종 처리

**핵심 병목**: 로그 탐색 + 판단 + DB 보정이 전부 수작업

### 기존 자동화 시스템과의 차이점
- 기존 시스템: 종료된 세션의 데이터 수치 이상 감지 (8가지 규칙 기반)
- 우리 시스템: 충전중으로 방치된 세션의 전문 흐름을 AI가 분석해 처리 방향 제안
- 두 시스템은 서로 다른 레이어에서 작동하며 보완 관계

---

## 4. 구현 목표 (TO-BE)

```
"장애 감지 실행" 버튼 클릭
    ↓
DB에서 방치된 장애 세션 자동 조회
    ↓
세션 목록 화면 출력
    ↓
Claude API가 전문 로그 분석 + 처리 방향 제안 (스트리밍 출력)
  └─ 전체 취소: 충전량 없음 or StartTransaction만 있는 경우
  └─ 충전량 기반 결제: MeterValues 전력량 존재 → 마지막 전력량 × 단가
    ↓
AI가 처리 사유 초안 자동 생성
    ↓
관리자가 사유 확인 or 수정 후 실행 버튼 클릭
    ↓
DB 자동 보정 ← 구현 범위 끝
    ↓
Batch 프로그램이 최종 처리 (기존과 동일, 우리 범위 아님)
```

---

## 5. DB 정보

### 접속 정보
- host: localhost
- user: root
- database: ev_sentinel_test

### TB_RCRC001 (충전 세션 — 핵심 테이블)
```sql
CREATE TABLE `TB_RCRC001` (
  `RC_ID`           char(24)       NOT NULL COMMENT '충전아이디',
  `CP_ID`           char(9)        NOT NULL COMMENT '충전소아이디',
  `CS_ID`           char(2)        NOT NULL COMMENT '충전기아이디',
  `CS_CBL_CHN`      char(3)        DEFAULT NULL COMMENT '충전기채널아이디',
  `CUT_ID`          char(9)        DEFAULT NULL COMMENT '고객아이디',
  `CO_ID`           char(9)        DEFAULT NULL COMMENT '회사ID',
  `CUT_CRD_NO`      varchar(16)    NOT NULL COMMENT '고객카드번호',
  `PRD_ID`          char(11)       NOT NULL COMMENT '상품코드',
  `CH_ST_DT`        datetime       NOT NULL COMMENT '충전시작시간',
  `CH_ED_DT`        datetime       DEFAULT NULL COMMENT '충전종료시간',
  `CL_DT`           char(8)        DEFAULT NULL COMMENT '마감일',
  `CH_STAT_CD`      char(6)        NOT NULL COMMENT '충전상태코드',
  `CH_US_AMT`       decimal(11,3)  DEFAULT NULL COMMENT '충전기사용전력량',
  `CH_US_CST`       decimal(11,3)  DEFAULT NULL COMMENT '충전기사용단가',
  `CH_US_SUM`       decimal(11,3)  DEFAULT NULL COMMENT '충전기사용전력요금',
  `PAY_SUM`         int(11)        DEFAULT NULL COMMENT '결제금액',
  `FNL_PAY_SUM`     int(11)        DEFAULT NULL COMMENT '최종결제금액',
  `CH_BID`          varchar(6)     NOT NULL DEFAULT 'KE' COMMENT '충전기사업자',
  `CUT_BID`         varchar(6)     NOT NULL DEFAULT 'KE' COMMENT '고객이가입한충전기사업자',
  `KECO_SND_DT`     datetime       DEFAULT NULL COMMENT '환경공단전송일자',
  `REV_NO`          char(13)       DEFAULT NULL COMMENT '예약번호',
  `ST_CA_ELE_NRG`   decimal(11,3)  DEFAULT NULL COMMENT '시작시점충전기누적전력량',
  `ED_CA_ELE_NRG`   decimal(11,3)  DEFAULT NULL COMMENT '종료시점충전기누적전력량',
  `MAX_ELE_NRG`     int(11)        DEFAULT 0,
  `LT_LD_AMT`       decimal(11,3)  DEFAULT NULL COMMENT '경부하충전량',
  `MD_LD_AMT`       decimal(11,3)  DEFAULT NULL COMMENT '중간부하충전량',
  `MX_LD_AMT`       decimal(11,3)  DEFAULT NULL COMMENT '최대부하충전량',
  PRIMARY KEY (`RC_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COMMENT='충전정보';
```

### CH_STAT_CD 상태 코드
| 코드 | 설명 |
|------|------|
| RECS02 | 충전중 (장애 감지 대상) |
| RECS06 | 데이터이상 |

### 장애 세션 조회 쿼리
```sql
SELECT * FROM TB_RCRC001
WHERE CH_STAT_CD = 'RECS02'
AND CH_ST_DT <= NOW() - INTERVAL 4 HOUR
AND CH_ED_DT IS NULL
ORDER BY CH_ST_DT ASC;
```

### TB_MESSAGE_LOG (전문 로그 — AI 분석 대상)
> 스키마 확인 후 추가 예정
> 충전기-서버 간 OCPP 전문 이력 테이블
> RC_ID 또는 CP_ID + CS_ID + 시간대로 조인

### TB_FAULT_HISTORY (처리 이력 — 신규 생성)
```sql
CREATE TABLE `TB_FAULT_HISTORY` (
  `HISTORY_ID`    bigint         AUTO_INCREMENT PRIMARY KEY,
  `RC_ID`         char(24)       NOT NULL COMMENT '충전아이디',
  `CP_ID`         char(9)        NOT NULL COMMENT '충전소아이디',
  `CS_ID`         char(2)        NOT NULL COMMENT '충전기아이디',
  `PROCESS_TYPE`  varchar(20)    NOT NULL COMMENT '처리유형: CANCEL/CHARGE',
  `AI_REASON`     text           COMMENT 'AI 판단 근거',
  `ADMIN_REASON`  text           COMMENT '관리자 처리 사유',
  `ADMIN_ID`      varchar(20)    COMMENT '처리자ID',
  `PROCESSED_AT`  datetime       DEFAULT NOW() COMMENT '처리시간'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COMMENT='장애처리이력';
```

### DB 보정 내용
- 전체 취소: `PAY_SUM = 0`, `FNL_PAY_SUM = 0`, `CH_STAT_CD = 'RECS06'`
- 충전량 기반 결제: `CH_US_AMT = 마지막전력량`, `PAY_SUM = 전력량 × CH_US_CST`, `CH_STAT_CD = 'RECS06'`

---

## 6. AI 판단 로직

| 전문 흐름 상태 | 판단 | 처리 방향 |
|------|------|------|
| MeterValues 전력량 변화 없음 | 실제 충전 안 됨 | 전체 취소 (0원) |
| MeterValues 전력량 존재 | 실제 충전 발생 | 마지막 전력량 × 단가 → 결제 |
| StartTransaction만 있고 MeterValues 없음 | 충전 시작 안 됨 | 전체 취소 (0원) |

### Claude API 시스템 프롬프트
```
당신은 EV 충전 CSMS 장애 분석 전문가입니다.
OCPP 전문 로그를 분석해서 아래 형식으로 답변해주세요:

1. 전문 흐름 요약 (StartTransaction / MeterValues / StopTransaction 순서대로)
2. 장애 원인 판단
3. 처리 방향: "전체 취소" 또는 "충전량 기반 결제 (XXX kWh × 단가)"
4. 처리 사유 초안 (한국어, 2~3문장)

MeterValues에 전력량이 있으면 충전량 기반 결제,
없거나 변화가 없으면 전체 취소로 판단하세요.
```

---

## 7. 화면 구성

### 메인 화면 (장애 처리)
- 상단: "장애 감지 실행" 버튼
- 중앙: 미처리 장애 세션 목록 카드
  - CP_ID / CS_ID / RC_ID / CH_ST_DT / CH_US_AMT
  - 상태 배지: 분석 전 / 분석 중 / 판단 완료
- 우측: Claude AI 진단 패널
  - 전문 흐름 분석 결과 (스트리밍으로 타이핑되듯 출력)
  - 판단 결과 + 예상 처리 금액
  - AI 처리 사유 초안
  - 관리자 사유 수정 입력창
  - 실행 버튼

### 처리 이력 화면 (레포팅)
- 처리 완료 세션 목록
- 처리 유형 / AI 판단 근거 / 처리 사유 / 처리자 / 처리 시간

---

## 8. 구현 범위

**포함**
- 장애 세션 자동 조회 (TB_RCRC001)
- Claude API 전문 분석 + 판단 제안 (스트리밍)
- AI 처리 사유 초안 자동 생성
- 관리자 사유 입력 + 확인 후 DB 보정 실행
- 처리 이력 저장 (TB_FAULT_HISTORY) + 레포팅 화면

**미포함**
- 실제 결제 API 호출 (Batch 영역)
- Batch 프로그램 연동
- 실시간 전문 모니터링

---

## 9. 시연 시나리오

1. "장애 감지 실행" 버튼 클릭 → 방치된 세션 목록 자동 조회
2. 세션 카드 클릭 → Claude AI가 전문 로그 스트리밍으로 분석 시작
3. AI 진단 패널에 분석 결과 + 처리 방향 + 사유 초안 타이핑되듯 출력
4. 관리자가 사유 확인 or 수정 → 실행 버튼 클릭
5. DB 보정 완료 → 처리 이력 저장
6. 처리 이력 탭에서 레포팅 확인

---

## 10. 발전 로드맵

| 단계 | 방식 |
|------|------|
| 해커톤 (현재) | 버튼 클릭으로 수동 트리거 |
| 다음 단계 | Batch로 자동 트리거 (주기적 실행) |
| 최종 | 실시간 감지 + 즉시 자동 처리 |

---

## 11. 발표 핵심 멘트

> "기존에는 관리자가 수많은 로그 중 해당 전문을 직접 찾고, 읽고, 판단하는 과정이 필요했습니다.
> 저희는 이 판단 과정을 Claude AI에게 위임했습니다.
> 관리자는 AI의 제안을 확인하고 실행 버튼만 누르면 됩니다.
> 이 버튼은 추후 Batch로 대체해 완전 자동화가 가능합니다."

> "기존 시스템은 종료된 세션의 데이터 이상을 감지합니다.
> 저희는 그 전 단계, 충전중으로 방치된 세션의 전문 흐름 자체를 AI가 분석합니다.
> 두 시스템은 보완 관계입니다."

---

## 12. 예상 질문 & 답변

**Q. AI 판단이 틀리면 어떻게 하나요?**
> AI 판단은 항상 관리자 확인 단계를 거칩니다. 자동 실행이 아닌 의사결정 보조 도구입니다.

**Q. 실제 DB와 연동한 건가요?**
> 실제 운영 스키마와 동일한 테스트 DB에서 시연합니다. 운영 환경에서도 동일한 구조로 적용 가능합니다.

**Q. 기존 자동화 시스템이랑 중복 아닌가요?**
> 기존 시스템은 종료된 세션의 데이터 수치를 검증합니다. 저희는 충전중으로 방치된 세션의 전문 흐름을 분석합니다. 서로 다른 레이어입니다.

**Q. Batch 연동은 안 되나요?**
> 이번 데모에서는 버튼으로 트리거하지만, 버튼을 Batch로 대체하면 완전 자동화가 됩니다.
