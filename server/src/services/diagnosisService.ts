import { GoogleGenerativeAI } from '@google/generative-ai';
import { getMessageLogs } from './faultService.js';
import { SYSTEM_PROMPT } from '../prompts/systemPrompt.js';
import type { RowDataPacket } from 'mysql2';

let genAI: GoogleGenerativeAI;

function getClient() {
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  }
  return genAI;
}

function formatLogsForPrompt(logs: RowDataPacket[]): string {
  if (logs.length === 0) {
    return '전문 로그가 없습니다. StartTransaction, MeterValues, StopTransaction 전문이 모두 존재하지 않습니다.';
  }

  return logs
    .map((log, i) => {
      const timestamp = log.REG_DT
        ? new Date(log.REG_DT).toISOString()
        : 'N/A';
      const action = log.ACT_NM || 'UNKNOWN';
      const direction = log.MSG_DIR_TY || '';
      const payload = log.PAYLOAD || '';
      return `[${i + 1}] ${timestamp} | ${direction} | ${action}\n${payload}`;
    })
    .join('\n\n');
}

function parseAiResult(fullText: string): {
  processType: 'CANCEL' | 'CHARGE';
  amount: number | null;
  reason: string;
} {
  const isCharge =
    fullText.includes('충전량 기반 결제') ||
    fullText.includes('충전량 기반');
  const isCancel =
    fullText.includes('전체 취소');

  let processType: 'CANCEL' | 'CHARGE' = 'CANCEL';
  let amount: number | null = null;

  if (isCharge && !isCancel) {
    processType = 'CHARGE';
    const kwhMatch = fullText.match(/([\d.]+)\s*kWh/i);
    if (kwhMatch) {
      amount = parseFloat(kwhMatch[1]);
    }
  }

  let reason = '';
  const reasonMatch = fullText.match(/4\.\s*처리\s*사유\s*초안[:\s]*([\s\S]*?)(?:\n\n|$)/);
  if (reasonMatch) {
    reason = reasonMatch[1].trim();
  } else {
    const paragraphs = fullText.split('\n\n').filter((p) => p.trim());
    reason = paragraphs[paragraphs.length - 1]?.trim() || '';
  }

  return { processType, amount, reason };
}

export interface DiagnosisEvent {
  event: 'chunk' | 'result' | 'done' | 'error';
  data: Record<string, unknown>;
}

export async function* streamDiagnosis(
  rcId: string,
  cpId: string,
  csId: string,
  startDt: Date,
  unitCost: number | null
): AsyncGenerator<DiagnosisEvent> {
  const logs = await getMessageLogs(cpId, csId, startDt);
  const logsText = formatLogsForPrompt(logs);

  const userPrompt = `다음은 충전 세션 ${rcId} (충전소: ${cpId}, 충전기: ${csId})의 OCPP 전문 로그입니다.
충전 시작 시간: ${startDt.toISOString()}
충전 단가: ${unitCost ?? '정보 없음'} 원/kWh

=== 전문 로그 ===
${logsText}
=== 로그 끝 ===

위 로그를 분석하여 장애 원인과 처리 방향을 판단해주세요.`;

  let fullText = '';

  try {
    const model = getClient().getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: SYSTEM_PROMPT,
    });

    const result = await model.generateContentStream(userPrompt);

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        fullText += text;
        yield { event: 'chunk', data: { text } };
      }
    }

    const parsed = parseAiResult(fullText);

    yield {
      event: 'result',
      data: {
        processType: parsed.processType,
        amount: parsed.amount,
        reason: parsed.reason,
        unitCost,
      },
    };

    yield { event: 'done', data: {} };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown AI error';
    yield { event: 'error', data: { error: message } };
  }
}
