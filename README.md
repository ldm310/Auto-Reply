# AI 자동답장 앱

사용자의 메시지와 현재 상황을 분석해 적절한 답장을 추천하고, 작성한 문장을 원하는 말투와 길이에 맞게 다듬어 주는 AI 커뮤니케이션 도우미 웹 애플리케이션입니다.

## 문제 정의

메시지에 바로 답하기 어렵거나 적절한 표현이 떠오르지 않을 때 사용자는 답장을 미루거나, 상황과 관계에 맞지 않는 문장을 보낼 수 있습니다. 특히 운전·업무·학습 등 즉시 대응하기 어려운 상황에서는 짧고 적절한 답장을 만드는 과정 자체가 부담이 됩니다.

## 해결하려는 사용자 문제

- 받은 메시지와 현재 상황을 함께 고려한 답장 초안을 빠르게 얻습니다.
- 관계와 목적에 맞는 말투와 길이로 문장을 다듬습니다.
- 직접 전송 대신 사용자가 검토하고 복사하는 안전한 흐름을 제공합니다.
- 하루 동안 처리한 메시지와 답장 활동을 요약해 확인합니다.

## 주요 기능

- 현재 자동답장 상태 표시 및 상황 설정
- 빠른 실행 모드와 오늘 처리된 메시지 요약
- AI 추천 답장 3개 표시, 수정 및 재생성
- 현재 상황을 반영한 추천
- 답장 복사, 앱 열기 안내 및 공유
- 알림창 형태의 추천 답장 미리보기
- 분위기 7종과 길이 3종을 이용한 말투 다듬기

## 현재 MVP 범위

초기 MVP는 더미 데이터 기반 웹 UI로 검증할 예정입니다. 메시지 입력, 상태 선택, 추천 답장 3개 확인, 수정·재생성, 복사·공유 안내, 알림 미리보기, 답장 기록과 일일 요약, 말투 및 길이별 문장 다듬기가 포함됩니다. 상세 범위는 [docs/scope.md](docs/scope.md)를 참고하세요.

## 초기 범위에서 제외한 기능

- 카카오톡 및 LINE 직접 전송
- 완전 자동 답장 전송
- 실제 모바일 알림 감지
- 실제 브라우저 확장 프로그램 구현
- 결제 및 관리자 페이지
- 실제 AI API 연동
- 실제 사용자 인증 및 데이터베이스 저장

## 기술 스택

- Frontend: React, TypeScript, Vite, Tailwind CSS, React Router
- State: React Context API(초기), Zustand(확장 시 검토)
- Backend: Node.js, Express, TypeScript
- Database / Authentication: Supabase
- AI: OpenAI API
- Testing: Vitest, React Testing Library
- Quality: ESLint, Prettier
- Deployment: Vercel, Render 또는 Railway

선정 근거는 [docs/tech-stack.md](docs/tech-stack.md)에 정리되어 있습니다.

## 프로젝트 폴더 구조

```text
auto-reply-app/
├── apps/
│   ├── web/             # 웹 앱(향후 구현)
│   ├── server/          # Backend API(향후 구현)
│   └── extension/       # 브라우저 확장(향후 구현)
├── packages/
│   ├── shared-types/    # 공유 타입
│   ├── shared-utils/    # 공유 유틸리티
│   └── ui/              # 공유 UI
├── docs/                # 설계 및 요구사항 문서
├── .github/             # 협업 템플릿과 향후 CI
└── package.json         # npm workspaces 루트
```

> 저장소 루트의 기존 `src/`, `index.html`, `dist/`, `node_modules/`, `package-lock.json`은 요청 이전에 존재하던 프로토타입 자산으로 삭제하지 않고 보존했습니다. 정식 웹 앱 코드는 향후 `apps/web/`로 이관할 예정입니다.

## 향후 개발 단계

1. UX 와이어프레임과 더미 데이터 스키마 확정
2. `apps/web`에 React/TypeScript 기반 화면 골격 구성
3. Context API와 더미 데이터로 MVP 상호작용 구현
4. 테스트·린트·포맷 자동화 구성
5. `apps/server` API와 Supabase 기반 구현
6. 백엔드 AI 프록시를 통한 OpenAI API 연동
7. 별도 브라우저 확장 및 모바일 연동 검토

## 설치 및 실행 방법

현재 프로젝트는 초기 설계 및 문서화 단계입니다.
애플리케이션 코드가 추가된 이후 실행 방법을 업데이트할 예정입니다.

## 환경 변수

`.env.example`을 기준으로 향후 로컬 환경 파일을 만듭니다. `VITE_API_BASE_URL`과 `SERVER_PORT`는 앱 연결 정보를, `OPENAI_API_KEY`는 백엔드 전용 AI 인증 정보를, Supabase 변수들은 프로젝트 연결과 권한별 키를 나타냅니다. 실제 비밀값은 저장소에 커밋하지 않습니다.

## 개발 상태

버전 `0.1.0` — 프로젝트 구조와 문서, 협업 규칙만 준비된 초기 설계 단계입니다. 실제 기능 UI, 서버, API 호출, AI, 인증 및 데이터베이스 기능은 아직 구현되지 않았습니다.
