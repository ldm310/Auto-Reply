# API 계약

아직 구현하지 않은 목표 계약이다. JSON 요청은 `Content-Type: application/json`을 사용하며 오류는 `{ "error": { "code": "...", "message": "..." } }` 형태로 통일한다. 인증 도입 후 목록·사용자 API에는 인증이 필요하다.

## POST /api/replies/recommend

- **목적:** 메시지와 상황에 맞는 답장 후보를 생성한다.
- **요청 JSON:** `{ "message": "지금 통화 가능해?", "context": "study", "tone": "polite", "count": 3 }`
- **성공 응답 JSON:** `{ "recommendations": [{ "id": "reply-1", "content": "지금 수업 중이라 통화가 어렵습니다. 끝난 뒤 연락드리겠습니다." }] }`
- **오류 응답 JSON:** `{ "error": { "code": "INVALID_MESSAGE", "message": "메시지를 입력해 주세요." } }`
- **상태 코드:** `200` 성공, `400` 잘못된 입력, `429` 요청 제한, `502` AI 공급자 오류, `500` 서버 오류

## POST /api/replies/rewrite

- **목적:** 원문을 선택한 분위기와 길이로 다듬는다.
- **요청 JSON:** `{ "text": "자료 빨리 보내줘", "tone": "polite", "length": "normal", "count": 3 }`
- **성공 응답 JSON:** `{ "results": [{ "id": "rewrite-1", "content": "가능하실 때 자료를 보내주시면 감사하겠습니다." }] }`
- **오류 응답 JSON:** `{ "error": { "code": "INVALID_TONE", "message": "지원하지 않는 분위기입니다." } }`
- **상태 코드:** `200`, `400`, `429`, `502`, `500`

## POST /api/replies/regenerate

- **목적:** 동일 조건으로 기존과 다른 답장 후보를 생성한다.
- **요청 JSON:** `{ "message": "지금 통화 가능해?", "context": "study", "tone": "polite", "count": 3, "excludeIds": ["reply-1"] }`
- **성공 응답 JSON:** `{ "recommendations": [{ "id": "reply-4", "content": "현재 공부 중이라 잠시 후 전화드려도 될까요?" }] }`
- **오류 응답 JSON:** `{ "error": { "code": "REGENERATION_FAILED", "message": "새 답장을 만들지 못했습니다." } }`
- **상태 코드:** `200`, `400`, `404`, `429`, `502`, `500`

## GET /api/replies/history

- **목적:** 사용자의 최근 답장 기록을 조회한다.
- **요청 JSON:** 없음. 선택 쿼리: `?date=2026-07-20&limit=20&cursor=history-20`
- **성공 응답 JSON:** `{ "items": [{ "id": "history-1", "message": "지금 통화 가능해?", "reply": "수업 후 연락드릴게요.", "createdAt": "2026-07-20T10:00:00+09:00" }], "nextCursor": null }`
- **오류 응답 JSON:** `{ "error": { "code": "UNAUTHORIZED", "message": "로그인이 필요합니다." } }`
- **상태 코드:** `200`, `400`, `401`, `500`

## GET /api/dashboard/summary

- **목적:** 특정 날짜의 처리 활동 요약을 조회한다.
- **요청 JSON:** 없음. 선택 쿼리: `?date=2026-07-20`
- **성공 응답 JSON:** `{ "date": "2026-07-20", "processedCount": 8, "copiedCount": 5, "mostUsedTone": "polite" }`
- **오류 응답 JSON:** `{ "error": { "code": "INVALID_DATE", "message": "날짜 형식이 올바르지 않습니다." } }`
- **상태 코드:** `200`, `400`, `401`, `500`

## PATCH /api/users/context

- **목적:** 사용자의 현재 상황을 변경한다.
- **요청 JSON:** `{ "context": "working" }`
- **성공 응답 JSON:** `{ "userId": "user-1", "context": "working", "updatedAt": "2026-07-20T10:30:00+09:00" }`
- **오류 응답 JSON:** `{ "error": { "code": "INVALID_CONTEXT", "message": "지원하지 않는 상태입니다." } }`
- **상태 코드:** `200`, `400`, `401`, `404`, `500`
