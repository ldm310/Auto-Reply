# 시스템 아키텍처

## 원칙과 현재 경계

- 웹 애플리케이션은 다른 메신저의 알림을 직접 읽지 않는다.
- 카카오톡 및 LINE 직접 전송은 초기 범위가 아니다.
- 브라우저 확장 프로그램과 모바일 연동은 웹과 분리된 별도 구성요소다.
- OpenAI API 키는 프론트엔드에 노출하지 않고 백엔드에서만 사용한다.
- 현재 단계에서는 아래 목표 구조만 정의하며 구성요소를 구현하지 않는다.

## 구성요소와 책임

1. **Web Frontend:** 메시지·상태 입력, 추천 후보 검토·수정·복사, 말투 다듬기와 요약 UI를 담당한다.
2. **Backend API:** 입력 검증, 권한, 비즈니스 규칙, AI 요청 중계, 기록 저장의 경계를 담당한다.
3. **AI Provider:** 메시지·상황·말투 조건을 바탕으로 답장 또는 재작성 후보를 생성한다.
4. **Database:** 사용자 설정, 동의된 답장 기록과 일일 요약 데이터를 저장한다.
5. **Browser Extension:** 향후 지원 웹 환경에서 사용자 동의하에 메시지 컨텍스트와 웹 앱 흐름을 연결한다.
6. **Mobile Notification Integration:** 향후 별도 앱/Android 구성요소로 알림 권한과 미리보기 경험을 담당한다.

## 데이터 흐름

메시지 입력 또는 알림 수신 → Frontend 또는 Extension → Backend API → AI Provider → 추천 답장 반환 → 사용자 선택 → 복사 또는 공유 → 필요하면 기록 저장

```mermaid
flowchart LR
  U[사용자 메시지 입력] --> W[Web Frontend]
  N[알림 수신] --> M[Mobile Notification Integration]
  X[지원 웹 컨텍스트] --> E[Browser Extension]
  W --> B[Backend API]
  M --> B
  E --> B
  B --> A[AI Provider]
  A --> B
  B --> W
  B --> M
  B --> E
  W --> S[사용자 선택]
  M --> S
  E --> S
  S --> C[복사 또는 공유]
  S -. 사용자 동의 시 .-> D[(Database)]
  B <--> D
```

초기 MVP에서는 Web Frontend의 더미 데이터 흐름만 구현할 예정이다. Backend API, AI Provider, Database, Extension, Mobile Integration 연결은 이후 단계다.
