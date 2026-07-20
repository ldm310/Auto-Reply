# 데이터 모델

아래 타입은 구현 전 계약 초안이며 모든 날짜·시각은 ISO 8601 문자열을 사용한다.

```ts
/** 사용자의 현재 상황 */
type ContextType = 'none' | 'study' | 'driving' | 'working' | 'sleeping';
/** 답장의 분위기 */
type Tone = 'polite' | 'friendly' | 'firm' | 'soft' | 'business' | 'apologetic' | 'concise';
/** 답장의 목표 길이 */
type ReplyLength = 'short' | 'normal' | 'detailed';
/** 메시지가 유입되었거나 사용될 플랫폼 */
type Platform = 'manual' | 'kakao' | 'line' | 'sms' | 'other';

interface User {
  id: string; // 사용자 고유 ID
  displayName: string; // 화면 표시 이름
  createdAt: string; // 생성 시각
}

interface UserContext {
  userId: string; // 사용자 ID
  context: ContextType; // 현재 상황
  updatedAt: string; // 마지막 변경 시각
}

interface IncomingMessage {
  id: string; // 수신 메시지 ID
  content: string; // 원문 내용
  senderName?: string; // 선택적 발신자 표시명
  platform: Platform; // 유입 플랫폼
  receivedAt: string; // 수신 또는 입력 시각
}

interface ReplyRecommendation {
  id: string; // 추천 ID
  content: string; // 추천 문장
  tone: Tone; // 적용 분위기
  length: ReplyLength; // 적용 길이
  createdAt: string; // 생성 시각
}

interface ReplyGenerationRequest {
  message: string; // 답장할 메시지
  context: ContextType; // 사용자 상황
  tone?: Tone; // 선택 분위기
  count: number; // 요청 후보 수
}

interface ToneRewriteRequest {
  text: string; // 다듬을 원문
  tone: Tone; // 목표 분위기
  length: ReplyLength; // 목표 길이
  count: number; // 결과 후보 수
}

interface ToneRewriteResult {
  id: string; // 결과 ID
  originalText: string; // 원문
  rewrittenText: string; // 다듬은 문장
  tone: Tone; // 적용 분위기
  length: ReplyLength; // 적용 길이
}

interface NotificationPreview {
  id: string; // 미리보기 ID
  message: IncomingMessage; // 표시할 모의 메시지
  recommendations: ReplyRecommendation[]; // 추천 후보
  isSimulation: true; // 실제 알림이 아님을 나타냄
}

interface ReplyHistory {
  id: string; // 기록 ID
  userId: string; // 사용자 ID
  incomingMessage: IncomingMessage; // 원본 메시지
  selectedReply: string; // 최종 선택 또는 수정 답장
  context: ContextType; // 당시 상황
  copiedAt?: string; // 복사 시각
  createdAt: string; // 기록 생성 시각
}

interface DailySummary {
  date: string; // YYYY-MM-DD 기준일
  processedCount: number; // 처리 메시지 수
  copiedCount: number; // 복사한 답장 수
  mostUsedTone?: Tone; // 가장 많이 사용한 분위기
}
```
