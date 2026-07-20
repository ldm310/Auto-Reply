import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Bell,
  Bot,
  CheckCircle2,
  Clock3,
  Copy,
  LayoutDashboard,
  Link2,
  Mail,
  MessageCircle,
  Moon,
  PlayCircle,
  Share2,
  Settings,
  ShieldCheck,
  Sparkles,
  Zap
} from 'lucide-react';
import { getNotificationReplies, notifications } from './data/notifications';
import { lengthOptions, rewriteMessage, toneOptions, toneTemplates } from './data/toneTemplates';
import './styles.css';

const featureCards = [
  {
    icon: Sparkles,
    title: 'AI 답장 추천',
    description: '상황과 말투를 고려해 바로 사용할 수 있는 답장 후보를 제안합니다.'
  },
  {
    icon: Zap,
    title: '조건부 자동답장',
    description: '공부, 운전, 근무처럼 미리 정한 상황에서 안전하게 자동답장을 돕습니다.'
  },
  {
    icon: Link2,
    title: '메신저 Extension 연결',
    description: '카카오톡, 라인 등 메신저 연결은 별도 Extension에서 관리합니다.'
  }
];

const activityRows = [
  ['09:12', '카카오톡', '민지', '회의 10분 늦을 것 같아요', '답장 추천'],
  ['10:34', '라인', '팀장님', '오후 자료 확인 가능할까요?', '자동답장 완료'],
  ['13:20', '문자', '택배 기사님', '배송 위치 확인 요청', '사용자 확인 대기'],
  ['16:05', '인스타 DM', '지훈', '저녁 약속 시간 문의', '긴급 키워드 차단']
];

const quickModes = [
  { id: 'study', title: '공부 중', description: '수업이나 공부가 끝난 뒤 답장한다고 안내합니다.', icon: BookIcon },
  { id: 'driving', title: '운전 중', description: '운전 중이라 바로 답장하기 어렵다고 안내합니다.', icon: DriveIcon },
  { id: 'work', title: '근무 중', description: '업무가 끝난 뒤 확인한다고 안내합니다.', icon: BriefcaseIcon },
  { id: 'sleep', title: '취침 중', description: '현재 답장이 어렵고 이후 확인한다고 안내합니다.', icon: Moon }
];

const todayStats = [
  {
    id: 'suggestions',
    label: '답장 추천',
    count: 8,
    unit: '건',
    description: 'AI가 답장 후보를 생성한 메시지',
    icon: Sparkles,
    tone: 'suggestions'
  },
  {
    id: 'autoReplies',
    label: '자동답장',
    count: 3,
    unit: '건',
    description: '설정한 모드에 따라 자동으로 처리된 메시지',
    icon: MessageCircle,
    tone: 'auto-replies'
  },
  {
    id: 'urgentMessages',
    label: '긴급 메시지 감지',
    count: 1,
    unit: '건',
    description: '긴급 메시지로 판단되어 자동답장이 중단된 메시지',
    icon: ShieldCheck,
    tone: 'urgent'
  }
];

const initialRecommendations = [
  { id: 1, text: '지금은 수업 중이라 끝나고 답장할게.', createdAt: '방금 생성됨' },
  { id: 2, text: '조금 있다가 다시 연락할게.', createdAt: '방금 생성됨' },
  { id: 3, text: '지금은 확인이 어려워.', createdAt: '방금 생성됨' }
];

const generationPresets = {
  basic: {
    label: '기본 추천',
    texts: ['지금은 수업 중이라 끝나고 답장할게.', '조금 있다가 다시 연락할게.', '지금은 확인이 어려워.']
  },
  polite: {
    label: '더 정중하게',
    texts: ['죄송합니다. 현재 수업 중이라 종료 후 다시 연락드리겠습니다.', '죄송하지만 조금 뒤에 다시 답변드리겠습니다.', '확인 후 바로 연락드리겠습니다.']
  },
  short: {
    label: '더 짧게',
    texts: ['조금 뒤에!', '확인 후 답할게.', '지금은 어려워.']
  },
  natural: {
    label: '더 자연스럽게',
    texts: ['지금은 조금 바빠. 끝나면 바로 연락할게.', '조금만 기다려줘!', '이따가 답장할게.']
  },
  decline: {
    label: '거절하는 답장으로 바꾸기',
    badgeLabel: '거절하는 답장',
    texts: ['죄송하지만 이번에는 어려울 것 같습니다.', '이번에는 참여하기 힘들 것 같아요.', '다음 기회에 함께하겠습니다.']
  }
};

const contextOptions = {
  study: { label: '공부 중', tone: 'study', keyword: '수업 중', icon: Sparkles },
  driving: { label: '운전 중', tone: 'driving', keyword: '운전 중', icon: Zap },
  work: { label: '근무 중', tone: 'work', keyword: '업무 중', icon: Mail },
  sleep: { label: '취침 중', tone: 'sleep', keyword: '취침 중', icon: Moon },
  suggestionOnly: { label: '답장 추천만 사용', tone: 'suggestion-only', keyword: '현재 상황', icon: MessageCircle }
};

const replyTemplates = {
  study: [
    '지금 수업 중이라 통화는 어렵고, 끝나고 연락할게.',
    '수업이 끝난 뒤 다시 연락드릴게요.',
    '지금은 수업 중이라 바로 통화하기 어렵습니다.'
  ],
  driving: [
    '지금 운전 중이라 통화가 어렵습니다. 도착 후 연락드리겠습니다.',
    '운전 중이라 확인이 늦을 수 있습니다.',
    '도착하면 바로 연락드릴게요.'
  ],
  work: [
    '현재 업무 중이라 끝난 뒤 연락드리겠습니다.',
    '지금은 근무 중입니다. 잠시 후 확인하겠습니다.',
    '업무 종료 후 연락드리겠습니다.'
  ],
  sleep: [
    '현재는 취침 중이라 아침에 확인 후 답장드리겠습니다.',
    '늦은 시간이라 내일 다시 연락드릴게요.',
    '확인이 늦을 수 있습니다. 양해 부탁드립니다.'
  ],
  suggestionOnly: [
    '지금은 통화가 어려워요. 조금 뒤에 연락할게요.',
    '잠시 후 다시 연락드려도 될까요?',
    '지금은 확인이 어렵습니다. 확인 후 연락드리겠습니다.'
  ]
};

const messengers = [
  ['카카오톡', '연결 안 됨', 'disconnected'],
  ['라인', '연결됨', 'connected'],
  ['문자', '준비 중', 'pending'],
  ['인스타 DM', '연결 안 됨', 'disconnected']
];

function App() {
  const [screen, setScreen] = useState('landing');

  if (screen === 'login') {
    return <AuthScreen type="login" onNavigate={setScreen} />;
  }

  if (screen === 'signup') {
    return <AuthScreen type="signup" onNavigate={setScreen} />;
  }

  if (screen === 'dashboard') {
    return <AppShell active="dashboard" onNavigate={setScreen} />;
  }

  if (screen === 'extension') {
    return <AppShell active="extension" onNavigate={setScreen} />;
  }

  if (screen === 'recommendations') {
    return <AppShell active="recommendations" onNavigate={setScreen} />;
  }

  if (screen === 'context-reply') {
    return <AppShell active="context-reply" onNavigate={setScreen} />;
  }

  if (screen === 'notification-preview') {
    return <AppShell active="notification-preview" onNavigate={setScreen} />;
  }

  if (screen === 'tone-rewrite') {
    return <AppShell active="tone-rewrite" onNavigate={setScreen} />;
  }

  return <LandingScreen onNavigate={setScreen} />;
}

function LandingScreen({ onNavigate }) {
  return (
    <main className="landing-page">
      <nav className="top-nav">
        <Logo />
        <div className="nav-actions">
          <button className="ghost-button" onClick={() => onNavigate('login')}>
            로그인
          </button>
          <button className="primary-button small" onClick={() => onNavigate('signup')}>
            회원가입
          </button>
        </div>
      </nav>

      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">AI Reply Automation Service</span>
          <h1>바쁠 때 자연스럽게 도움을 줍니다</h1>
          <p>AI 답장 추천과 자동답장 서비스로 중요한 메시지를 놓치지 않도록 도와드립니다.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => onNavigate('signup')}>
              시작하기
            </button>
            <button className="secondary-button">
              <PlayCircle size={18} />
              데모 보기
            </button>
          </div>
        </div>

        <div className="hero-panel">
          <div className="panel-header">
            <span>실시간 답장 추천</span>
            <span className="status-pill on">ON</span>
          </div>
          <div className="message-card incoming">
            <span>민지</span>
            <p>지금 통화 가능해? 급한 건 아니야.</p>
          </div>
          <div className="suggestion-card">
            <Sparkles size={18} />
            <p>지금은 집중 중이라 30분 뒤에 연락드릴게요.</p>
          </div>
          <div className="panel-footer">
            <button>선택</button>
            <button>수정</button>
            <button>보류</button>
          </div>
        </div>
      </section>

      <section className="feature-grid">
        {featureCards.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </section>

      <section className="flow-section">
        <div>
          <span className="eyebrow">How it works</span>
          <h2>서비스 작동 흐름</h2>
        </div>
        <div className="flow-grid">
          <FlowStep number="01" title="메시지 수신" />
          <FlowStep number="02" title="답장 추천 생성" />
          <FlowStep number="03" title="사용자가 선택하거나 조건에 따라 자동답장" />
        </div>
      </section>
    </main>
  );
}

function AuthScreen({ type, onNavigate }) {
  const isLogin = type === 'login';

  return (
    <main className="auth-page">
      <button className="brand-return" onClick={() => onNavigate('landing')}>
        <Logo />
      </button>
      <section className="auth-card">
        <div className="auth-visual">
          <div className="visual-icon">
            <ShieldCheck size={36} />
          </div>
          <h2>허용한 범위 안에서만 안전하게 자동화합니다</h2>
          <p>
            ReplyFlow는 추천, 확인, 차단 흐름을 명확히 분리해 중요한 메시지에
            신중하게 대응할 수 있도록 설계되었습니다.
          </p>
          <div className="trust-list">
            <span><CheckCircle2 size={16} /> 사용자 승인 중심</span>
            <span><CheckCircle2 size={16} /> 긴급 키워드 자동 차단</span>
            <span><CheckCircle2 size={16} /> Extension 연결 분리</span>
          </div>
        </div>

        <form className="auth-form" onSubmit={(event) => event.preventDefault()}>
          <span className="eyebrow">{isLogin ? 'Welcome back' : 'Create account'}</span>
          <h1>{isLogin ? '로그인' : '회원가입'}</h1>

          {!isLogin && <TextInput label="이름" placeholder="홍길동" />}
          <TextInput label="이메일" placeholder="reply@assistant.kr" type="email" />
          <TextInput label="비밀번호" placeholder="비밀번호 입력" type="password" />
          {!isLogin && (
            <>
              <TextInput label="비밀번호 확인" placeholder="비밀번호 다시 입력" type="password" />
              <label className="checkbox-row">
                <input type="checkbox" />
                <span>서비스 이용약관과 개인정보 처리방침에 동의합니다.</span>
              </label>
            </>
          )}

          <button className="primary-button full" onClick={() => onNavigate('dashboard')}>
            {isLogin ? '로그인' : '회원가입'}
          </button>

          <p className="auth-link">
            {isLogin ? '아직 계정이 없나요?' : '이미 계정이 있나요?'}
            <button onClick={() => onNavigate(isLogin ? 'signup' : 'login')}>
              {isLogin ? '회원가입' : '로그인'}
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}

function AppShell({ active, onNavigate }) {
  const [currentContext, setCurrentContext] = useState('study');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <nav className="side-nav">
          <SideItem icon={LayoutDashboard} label="대시보드" active={active === 'dashboard'} onClick={() => onNavigate('dashboard')} />
          <SideItem icon={Sparkles} label="답장 추천" active={active === 'recommendations'} onClick={() => onNavigate('recommendations')} />
          <SideItem icon={MessageCircle} label="말투 다듬기" active={active === 'tone-rewrite'} onClick={() => onNavigate('tone-rewrite')} />
          <SideItem icon={Bot} label="자동답장 모드" active={active === 'context-reply'} onClick={() => onNavigate('context-reply')} />
          <SideItem icon={Bell} label="알림 미리보기" active={active === 'notification-preview'} onClick={() => onNavigate('notification-preview')} />
          <SideItem icon={Link2} label="Extension 연결" active={active === 'extension'} onClick={() => onNavigate('extension')} />
          <SideItem icon={Clock3} label="답장 기록" />
          <SideItem icon={Settings} label="설정" />
        </nav>
      </aside>
      <main className="dashboard-main">
        {active === 'extension' && <ExtensionPage />}
        {active === 'recommendations' && <ReplyRecommendationEditor />}
        {active === 'tone-rewrite' && <ToneRewritePage />}
        {active === 'context-reply' && <ContextReplyPage currentContext={currentContext} setCurrentContext={setCurrentContext} />}
        {active === 'notification-preview' && <NotificationPreview currentContext={currentContext} />}
        {active === 'dashboard' && <DashboardPage />}
      </main>
    </div>
  );
}

function DashboardPage() {
  const [replySuggestionEnabled, setReplySuggestionEnabled] = useState(true);
  const [activeAutoReplyMode, setActiveAutoReplyMode] = useState(null);

  const turnEverythingOff = () => {
    setActiveAutoReplyMode(null);
    setReplySuggestionEnabled(false);
  };

  return (
    <>
      <header className="dashboard-header">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>안녕하세요, 사용자님</h1>
        </div>
        <div className="status-group">
          <span className={`status-pill ${replySuggestionEnabled ? 'on' : 'off'}`}>
            답장 추천 {replySuggestionEnabled ? 'ON' : 'OFF'}
          </span>
          <span className={`status-pill ${activeAutoReplyMode ? 'on' : 'off'}`}>
            자동답장 {activeAutoReplyMode ? 'ON' : 'OFF'}
          </span>
        </div>
      </header>

      <AutoReplyStatusCard
        replySuggestionEnabled={replySuggestionEnabled}
        activeAutoReplyMode={activeAutoReplyMode}
        onTurnEverythingOff={turnEverythingOff}
        onEnable={() => setReplySuggestionEnabled(true)}
      />

      <QuickModeActions
        replySuggestionEnabled={replySuggestionEnabled}
        setReplySuggestionEnabled={setReplySuggestionEnabled}
        activeAutoReplyMode={activeAutoReplyMode}
        setActiveAutoReplyMode={setActiveAutoReplyMode}
      />

      <TodayMessageSummary stats={todayStats} />

      <section className="section-card">
        <div className="section-heading">
          <h2>최근 활동</h2>
          <p>더미 데이터로 구성된 답장 처리 기록입니다.</p>
        </div>
        <table className="activity-table">
          <thead>
            <tr>
              <th>시간</th>
              <th>메신저</th>
              <th>보낸 사람</th>
              <th>메시지 요약</th>
              <th>처리 상태</th>
            </tr>
          </thead>
          <tbody>
            {activityRows.map((row) => (
              <tr key={`${row[0]}-${row[2]}`}>
                {row.map((cell, index) => (
                  <td key={`${row[0]}-${index}`}>{index === 4 ? <span className="table-pill">{cell}</span> : cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

const autoReplyStatuses = {
  off: {
    label: '자동답장 꺼짐',
    description: '현재 자동답장 기능이 비활성화되어 있습니다.',
    tone: 'off',
    icon: Bot
  },
  study: {
    label: '공부 중 모드 실행 중',
    description: '공부 중 모드가 실행 중이며, 설정된 조건에 따라 자동답장이 동작합니다.',
    tone: 'study',
    icon: Sparkles
  },
  driving: {
    label: '운전 중 모드 실행 중',
    description: '운전 중 모드가 실행 중이며, 설정된 조건에 따라 자동답장이 동작합니다.',
    tone: 'study',
    icon: Zap
  },
  work: {
    label: '근무 중 모드 실행 중',
    description: '근무 중 모드가 실행 중이며, 설정된 조건에 따라 자동답장이 동작합니다.',
    tone: 'study',
    icon: Mail
  },
  sleep: {
    label: '취침 중 모드 실행 중',
    description: '취침 중 모드가 실행 중이며, 설정된 조건에 따라 자동답장이 동작합니다.',
    tone: 'study',
    icon: Moon
  },
  suggestion: {
    label: '답장 추천 모드만 사용 중',
    description: '메시지를 자동으로 보내지 않고 답장 후보만 추천합니다.',
    tone: 'suggestion',
    icon: MessageCircle
  }
};

function AutoReplyStatusCard({
  replySuggestionEnabled,
  activeAutoReplyMode,
  onTurnEverythingOff,
  onEnable
}) {
  const statusKey = activeAutoReplyMode || (replySuggestionEnabled ? 'suggestion' : 'off');
  const status = autoReplyStatuses[statusKey];
  const StatusIcon = status.icon;
  const enabled = statusKey !== 'off';

  const handleToggle = () => {
    if (enabled) {
      onTurnEverythingOff();
      return;
    }
    onEnable();
  };

  return (
    <section className="auto-reply-status-section" aria-labelledby="auto-reply-status-title">
      <div className={`auto-reply-status-card ${status.tone}`}>
        <div className="auto-reply-status-header">
          <div>
            <span className="status-card-kicker">Auto Reply</span>
            <h2 id="auto-reply-status-title">현재 자동답장 상태</h2>
          </div>
          <div className="status-toggle-group">
            <span>{enabled ? 'ON' : 'OFF'}</span>
            <button
              className={`status-toggle ${enabled ? 'enabled' : ''}`}
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label="자동답장 상태 전환"
              onClick={handleToggle}
            >
              <span />
            </button>
          </div>
        </div>

        <div className="auto-reply-status-content" aria-live="polite">
          <div className="status-symbol" aria-hidden="true">
            <span className="status-dot" />
            <StatusIcon size={24} />
          </div>
          <div>
            <strong>{status.label}</strong>
            <p>{status.description}</p>
          </div>
        </div>

        <div className="auto-reply-status-actions">
          <button className="status-detail-button" type="button">상세 설정</button>
          <button className="status-off-button" type="button" onClick={onTurnEverythingOff}>
            전체 끄기
          </button>
        </div>
      </div>
    </section>
  );
}

function QuickModeActions({
  replySuggestionEnabled,
  setReplySuggestionEnabled,
  activeAutoReplyMode,
  setActiveAutoReplyMode
}) {
  const toggleAutoReplyMode = (modeId) => {
    setActiveAutoReplyMode((currentMode) => currentMode === modeId ? null : modeId);
  };

  return (
    <section className="section-card quick-mode-section" aria-labelledby="quick-mode-title">
      <div className="section-heading">
        <h2 id="quick-mode-title">모드 빠른 실행</h2>
        <p>자주 사용하는 답장 모드를 홈에서 바로 실행할 수 있어요.</p>
      </div>

      <div className={`suggestion-mode-card ${replySuggestionEnabled ? 'active' : ''}`}>
        <div className="suggestion-mode-icon"><Sparkles size={24} /></div>
        <div className="suggestion-mode-copy">
          <div className="mode-title-line">
            <h3>답장 추천 모드</h3>
            {replySuggestionEnabled && <span className="active-badge"><CheckCircle2 size={14} /> 활성</span>}
          </div>
          <p>메시지를 자동으로 보내지 않고 답장 후보만 추천합니다.</p>
        </div>
        <div className="status-toggle-group">
          <span>{replySuggestionEnabled ? 'ON' : 'OFF'}</span>
          <button
            className={`status-toggle suggestion-toggle ${replySuggestionEnabled ? 'enabled' : ''}`}
            type="button"
            role="switch"
            aria-checked={replySuggestionEnabled}
            aria-label="답장 추천 모드 전환"
            onClick={() => setReplySuggestionEnabled((enabled) => !enabled)}
          >
            <span />
          </button>
        </div>
      </div>

      <div className="quick-mode-grid">
        {quickModes.map((mode) => (
          <QuickModeCard
            key={mode.id}
            {...mode}
            active={activeAutoReplyMode === mode.id}
            onToggle={() => toggleAutoReplyMode(mode.id)}
          />
        ))}
      </div>

      <div className="quick-mode-off-row">
        <div>
          <strong>자동답장 모드 종료</strong>
          <p>실행 중인 모든 자동답장 모드를 종료합니다. 답장 추천 모드는 유지됩니다.</p>
        </div>
        <button className="quick-mode-off-button" type="button" onClick={() => setActiveAutoReplyMode(null)}>
          전체 자동답장 끄기
        </button>
      </div>
    </section>
  );
}

function QuickModeCard({ title, description, icon: Icon, active, onToggle }) {
  return (
    <article className={`quick-mode-card ${active ? 'active' : ''}`}>
      <div className="quick-mode-card-header">
        <div className="quick-mode-icon"><Icon size={22} /></div>
        {active && <span className="active-badge"><CheckCircle2 size={14} /> 활성</span>}
      </div>
      <div className="quick-mode-card-copy">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div className="quick-mode-card-footer">
        <span className={`mode-state ${active ? 'active' : ''}`}>
          <span /> {active ? '현재 실행 중' : '현재 꺼짐'}
        </span>
        <button type="button" className={active ? 'active' : ''} onClick={onToggle} aria-pressed={active}>
          {active ? '실행 중' : '실행하기'}
        </button>
      </div>
    </article>
  );
}

function TodayMessageSummary({ stats }) {
  const hasNoMessages = stats.every((stat) => stat.count === 0);

  return (
    <section className="section-card today-summary-section" aria-labelledby="today-summary-title">
      <div className="today-summary-heading">
        <div>
          <h2 id="today-summary-title">오늘 처리된 메시지</h2>
          <p>오늘 자동답장 앱이 처리한 메시지 활동을 확인할 수 있어요.</p>
        </div>
        <span className="today-date-label">오늘</span>
      </div>

      <div className="today-summary-grid">
        {stats.map((stat) => <SummaryStatCard key={stat.id} {...stat} />)}
      </div>

      {hasNoMessages && (
        <p className="today-summary-empty" role="status">오늘 처리된 메시지가 아직 없습니다.</p>
      )}
    </section>
  );
}

function SummaryStatCard({ label, count, unit, description, icon: Icon, tone }) {
  return (
    <article className={`summary-stat-card ${tone}`}>
      <div className="summary-stat-top">
        <span className="summary-stat-label">{label}</span>
        <div className="summary-stat-icon" aria-hidden="true"><Icon size={22} /></div>
      </div>
      <div className="summary-stat-value">
        <strong>{count}</strong>
        <span>{unit}</span>
      </div>
      <p>{description}</p>
    </article>
  );
}

function ReplyRecommendationEditor() {
  const [recommendations, setRecommendations] = useState(initialRecommendations);
  const [editingId, setEditingId] = useState(null);
  const [editedText, setEditedText] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [shareSupported] = useState(() => typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  const [modalOpen, setModalOpen] = useState(false);
  const [generationMode, setGenerationMode] = useState('basic');
  const [isGenerating, setIsGenerating] = useState(false);
  const toastTimerRef = useRef(null);
  const generationTimerRef = useRef(null);

  useEffect(() => () => {
    clearTimeout(toastTimerRef.current);
    clearTimeout(generationTimerRef.current);
  }, []);

  const showToast = (message) => {
    setToastMessage(message);
    setToastVisible(true);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 2000);
  };

  const startEditing = (recommendation) => {
    setEditingId(recommendation.id);
    setEditedText(recommendation.text);
  };

  const saveEdit = () => {
    const nextText = editedText.trim();
    if (!nextText) return;
    setRecommendations((current) => current.map((recommendation) => (
      recommendation.id === editingId ? { ...recommendation, text: nextText } : recommendation
    )));
    setEditingId(null);
    setEditedText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditedText('');
  };

  const copyReply = async (text, message = '답장이 복사되었습니다.\n카카오톡에 붙여넣어 보내세요.') => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(message);
      return true;
    } catch {
      return false;
    }
  };

  const shareReply = async (text) => {
    if (!shareSupported) {
      await copyReply(text, '공유를 지원하지 않아 답장을 복사했습니다.');
      return;
    }

    try {
      await navigator.share({ title: '추천 답장', text });
      showToast('공유가 완료되었습니다.');
    } catch (error) {
      if (error?.name !== 'AbortError') {
        await copyReply(text, '공유할 수 없어 답장을 복사했습니다.');
      }
    }
  };

  const regenerateReplies = (mode) => {
    if (isGenerating) return;
    setEditingId(null);
    setEditedText('');
    setGenerationMode(mode);
    setIsGenerating(true);

    clearTimeout(generationTimerRef.current);
    generationTimerRef.current = setTimeout(() => {
      setRecommendations(generationPresets[mode].texts.map((text, index) => ({
        id: index + 1,
        text,
        createdAt: '방금 생성됨'
      })));
      setIsGenerating(false);
      showToast('새로운 추천 답장이 생성되었습니다.');
    }, 1000);
  };

  return (
    <>
      <header className="dashboard-header recommendation-page-header">
        <div>
          <span className="eyebrow">AI Reply</span>
          <h1>추천 답장</h1>
          <p className="page-description">AI가 생성한 답장을 원하는 표현으로 수정한 뒤 사용할 수 있습니다.</p>
        </div>
      </header>

      <ReplyRegenerationMenu
        generationMode={generationMode}
        isGenerating={isGenerating}
        onRegenerate={regenerateReplies}
      />

      {isGenerating ? (
        <GenerationLoading />
      ) : (
        <RecommendationList
          recommendations={recommendations}
          editingId={editingId}
          editedText={editedText}
          onEditedTextChange={setEditedText}
          onStartEditing={startEditing}
          onSave={saveEdit}
          onCancel={cancelEdit}
          onCopy={copyReply}
          onOpenMessenger={() => OpenMessenger(() => setModalOpen(true))}
          onShare={shareReply}
        />
      )}

      <MessengerGuideModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
      <Toast visible={toastVisible} message={toastMessage} />
    </>
  );
}

function ReplyRegenerationMenu({ generationMode, isGenerating, onRegenerate }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const currentPreset = generationPresets[generationMode];

  return (
    <div className="regeneration-toolbar">
      <span className="generation-mode-badge">
        <Sparkles size={14} /> {currentPreset.badgeLabel || currentPreset.label}
      </span>
      <div className="regeneration-menu-wrap">
        <button
          className="regenerate-button"
          type="button"
          aria-haspopup="menu"
          aria-expanded={dropdownOpen}
          disabled={isGenerating}
          onClick={() => setDropdownOpen((open) => !open)}
        >
          <Sparkles size={17} /> {isGenerating ? '생성 중...' : '다시 추천'}
          <span aria-hidden="true">▾</span>
        </button>
        {dropdownOpen && (
          <GenerationDropdown
            generationMode={generationMode}
            onSelect={(mode) => {
              setDropdownOpen(false);
              onRegenerate(mode);
            }}
          />
        )}
      </div>
    </div>
  );
}

function GenerationDropdown({ generationMode, onSelect }) {
  const optionIcons = {
    basic: Sparkles,
    polite: ShieldCheck,
    short: Zap,
    natural: MessageCircle,
    decline: Bot
  };

  return (
    <div className="generation-dropdown" role="menu" aria-label="답장 다시 생성 방식">
      {Object.entries(generationPresets).map(([mode, preset]) => {
        const OptionIcon = optionIcons[mode];
        const selected = generationMode === mode;
        return (
          <button
            key={mode}
            type="button"
            role="menuitemradio"
            aria-checked={selected}
            className={selected ? 'selected' : ''}
            onClick={() => onSelect(mode)}
          >
            <span className="generation-option-icon"><OptionIcon size={16} /></span>
            <span>{mode === 'basic' ? '다시 추천' : preset.label}</span>
            {selected && <CheckCircle2 className="generation-option-check" size={16} />}
          </button>
        );
      })}
    </div>
  );
}

function RecommendationList({
  recommendations,
  editingId,
  editedText,
  onEditedTextChange,
  onStartEditing,
  onSave,
  onCancel,
  onCopy,
  onOpenMessenger,
  onShare
}) {
  return (
    <section className="recommendation-list" aria-label="추천 답장 목록">
      {recommendations.map((recommendation, index) => (
        <RecommendationCard
          key={recommendation.id}
          recommendation={recommendation}
          number={index + 1}
          editing={editingId === recommendation.id}
          editedText={editedText}
          onEditedTextChange={onEditedTextChange}
          onEdit={() => onStartEditing(recommendation)}
          onSave={onSave}
          onCancel={onCancel}
          onCopy={() => onCopy(recommendation.text)}
          onOpenMessenger={onOpenMessenger}
          onShare={() => onShare(recommendation.text)}
        />
      ))}
    </section>
  );
}

function GenerationLoading() {
  return (
    <section className="generation-loading" aria-live="polite" aria-busy="true">
      <div className="generation-loading-message"><span className="generation-spinner" /> AI가 새로운 답장을 생성하고 있습니다...</div>
      {[1, 2, 3].map((item) => (
        <div className="generation-skeleton-card" key={item}>
          <span className="skeleton-chip" />
          <span className="skeleton-line wide" />
          <span className="skeleton-line" />
          <span className="skeleton-actions" />
        </div>
      ))}
    </section>
  );
}

function RecommendationCard({
  recommendation,
  number,
  editing,
  editedText,
  onEditedTextChange,
  onEdit,
  onSave,
  onCancel,
  onCopy,
  onOpenMessenger,
  onShare
}) {
  return (
    <article className={`recommendation-card ${editing ? 'editing' : ''}`}>
      <div className="recommendation-card-top">
        <span className="recommendation-number">추천 {number}</span>
        <div className="recommendation-card-meta">
          <span className="recommendation-time">{recommendation.createdAt}</span>
          {!editing && <button className="edit-reply-button compact" type="button" onClick={onEdit}>수정하기</button>}
        </div>
      </div>

      {editing ? (
        <EditReplyModal
          value={editedText}
          onChange={onEditedTextChange}
          onSave={onSave}
          onCancel={onCancel}
        />
      ) : (
        <>
          <p className="recommendation-text">{recommendation.text}</p>
          <ReplyActionBar onCopy={onCopy} onOpenMessenger={onOpenMessenger} onShare={onShare} />
        </>
      )}
    </article>
  );
}

function ReplyActionBar({ onCopy, onOpenMessenger, onShare }) {
  return (
    <div className="reply-action-section">
      <p>추천 답장을 복사하거나 공유하여 메신저에서 바로 사용할 수 있습니다.</p>
      <div className="recommendation-actions">
        <CopyButton onClick={onCopy} />
        <OpenMessengerButton onClick={onOpenMessenger} />
        <ShareButton onClick={onShare} />
      </div>
    </div>
  );
}

function CopyButton({ onClick }) {
  return <button className="copy-reply-button" type="button" onClick={onClick}><Copy size={17} /> 복사하기</button>;
}

function OpenMessengerButton({ onClick }) {
  return <button className="open-messenger-button" type="button" onClick={onClick}><Link2 size={17} /> 앱 열기</button>;
}

function ShareButton({ onClick }) {
  return <button className="share-reply-button" type="button" onClick={onClick}><Share2 size={17} /> 공유하기</button>;
}

function EditReplyModal({ value, onChange, onSave, onCancel }) {
  const resizeTextarea = (event) => {
    event.currentTarget.style.height = 'auto';
    event.currentTarget.style.height = `${event.currentTarget.scrollHeight}px`;
    onChange(event.currentTarget.value);
  };

  return (
    <div className="edit-reply-area" aria-label="추천 답장 편집 영역">
      <label htmlFor="edited-reply">추천 답장</label>
      <textarea id="edited-reply" value={value} onChange={resizeTextarea} autoFocus />
      <div className="edit-reply-actions">
        <button type="button" className="save-reply-button" onClick={onSave} disabled={!value.trim()}>저장</button>
        <button type="button" className="cancel-reply-button" onClick={onCancel}>취소</button>
      </div>
    </div>
  );
}

function OpenMessenger(openGuide) {
  // 향후 이 지점에서 messenger 종류별 Deep Link를 실행할 수 있습니다.
  openGuide();
}

function MessengerGuideModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="reply-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="reply-modal messenger-guide-modal" role="dialog" aria-modal="true" aria-labelledby="messenger-modal-title">
        <div className="reply-modal-icon"><Link2 size={22} /></div>
        <h2 id="messenger-modal-title">메신저 사용 안내</h2>
        <p>현재는 자동 전송 기능이 제공되지 않습니다.</p>
        <p>복사한 답장을 카카오톡, LINE, 문자 등 원하는 메신저에 붙여넣어 사용할 수 있습니다.</p>
        <div className="reply-modal-actions">
          <button className="messenger-confirm-button" type="button" onClick={onClose}>확인</button>
        </div>
      </section>
    </div>
  );
}

function Toast({ visible, message }) {
  return (
    <div className={`copy-toast ${visible ? 'visible' : ''}`} role="status" aria-live="polite">
      <CheckCircle2 size={18} /> <span>{message}</span>
    </div>
  );
}

function ToneRewritePage() {
  const [originalText, setOriginalText] = useState('아 지금 못 한다니까');
  const [tone, setTone] = useState('polite');
  const [length, setLength] = useState('normal');
  const [generatedTone, setGeneratedTone] = useState('polite');
  const [generatedLength, setGeneratedLength] = useState('normal');
  const [results, setResults] = useState(() => toneTemplates.polite.normal.slice(0, 3).map((text, index) => ({
    id: `initial-${index}`,
    text,
    sourceText: '아 지금 못 한다니까'
  })));
  const [selectedResult, setSelectedResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const generationVariantRef = useRef(0);
  const toastTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  const runRewrite = async () => {
    if (loading || !originalText.trim()) return;
    setLoading(true);
    setSelectedResult(null);
    generationVariantRef.current += 1;
    const nextResults = await rewriteMessage({
      originalText: originalText.trim(),
      tone,
      length,
      variant: generationVariantRef.current
    });
    setResults(nextResults);
    setGeneratedTone(tone);
    setGeneratedLength(length);
    setLoading(false);
  };

  const copyResult = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setToastVisible(true);
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setToastVisible(false), 2000);
    } catch {
      // Clipboard 권한이 없는 환경에서는 성공 알림을 표시하지 않습니다.
    }
  };

  return (
    <>
      <header className="dashboard-header tone-page-header">
        <div>
          <span className="eyebrow">Tone Rewriter</span>
          <h1>말투 다듬기</h1>
          <p className="page-description">작성한 문장을 원하는 분위기와 길이에 맞게 자연스럽게 수정합니다.</p>
        </div>
      </header>

      <section className="tone-rewrite-workspace">
        <OriginalTextEditor value={originalText} onChange={setOriginalText} />
        <div className="rewrite-options-grid">
          <ToneSelector value={tone} onChange={setTone} />
          <LengthSelector value={length} onChange={setLength} />
        </div>
        <RewriteButton loading={loading} disabled={!originalText.trim()} onClick={runRewrite} />
      </section>

      <RewriteResultList
        results={results}
        tone={generatedTone}
        length={generatedLength}
        selectedResult={selectedResult}
        loading={loading}
        onCopy={copyResult}
        onRegenerate={runRewrite}
        onUse={setSelectedResult}
      />
      <CopyToast visible={toastVisible} />
    </>
  );
}

function OriginalTextEditor({ value, onChange }) {
  return (
    <label className="original-text-editor">
      <span>원본 문장</span>
      <textarea value={value} placeholder="예) 아 지금 못 한다니까" onChange={(event) => onChange(event.target.value)} />
      <small>{value.length}자</small>
    </label>
  );
}

function ToneSelector({ value, onChange }) {
  return (
    <fieldset className="rewrite-selector">
      <legend>분위기</legend>
      <div className="rewrite-choice-chips">
        {toneOptions.map((option) => (
          <button key={option.id} type="button" className={value === option.id ? 'selected' : ''} aria-pressed={value === option.id} onClick={() => onChange(option.id)}>
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function LengthSelector({ value, onChange }) {
  return (
    <fieldset className="rewrite-selector length-selector">
      <legend>길이</legend>
      <div className="rewrite-choice-chips">
        {lengthOptions.map((option) => (
          <button key={option.id} type="button" className={value === option.id ? 'selected' : ''} aria-pressed={value === option.id} onClick={() => onChange(option.id)}>
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function RewriteButton({ loading, disabled, onClick }) {
  return (
    <button className="rewrite-primary-button" type="button" disabled={disabled || loading} onClick={onClick}>
      {loading ? <><span className="generation-spinner" /> AI가 문장을 다듬고 있습니다...</> : <><Sparkles size={18} /> 말투 다듬기</>}
    </button>
  );
}

function RewriteResultList({ results, tone, length, selectedResult, loading, onCopy, onRegenerate, onUse }) {
  const toneLabel = toneOptions.find(({ id }) => id === tone)?.label;
  const lengthLabel = lengthOptions.find(({ id }) => id === length)?.label;

  return (
    <section className="rewrite-results-section" aria-labelledby="rewrite-results-title" aria-busy={loading}>
      <div className="rewrite-results-heading">
        <div>
          <h2 id="rewrite-results-title">AI 수정 결과</h2>
          <p>마음에 드는 문장을 선택하거나 다시 생성할 수 있습니다.</p>
        </div>
        <span>{toneLabel} · {lengthLabel}</span>
      </div>
      {loading ? (
        <div className="rewrite-loading-state">
          <span className="generation-spinner" />
          <strong>AI가 문장을 다듬고 있습니다...</strong>
        </div>
      ) : (
        <div className="rewrite-result-list">
          {results.map((result, index) => (
            <RewriteResultCard
              key={result.id}
              result={result}
              number={index + 1}
              selected={selectedResult === result.id}
              onCopy={() => onCopy(result.text)}
              onRegenerate={onRegenerate}
              onUse={() => onUse(result.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function RewriteResultCard({ result, number, selected, onCopy, onRegenerate, onUse }) {
  return (
    <article className={`rewrite-result-card ${selected ? 'selected' : ''}`}>
      <div className="rewrite-result-top">
        <span>추천 {number}</span>
        {selected && <span className="rewrite-selected-badge"><CheckCircle2 size={14} /> 선택됨</span>}
      </div>
      <p>{result.text}</p>
      <div className="rewrite-result-actions">
        <button type="button" className="rewrite-copy-button" onClick={onCopy}><Copy size={16} /> 복사</button>
        <button type="button" className="rewrite-again-button" onClick={onRegenerate}><Sparkles size={16} /> 다시 생성</button>
        <button type="button" className="rewrite-use-button" onClick={onUse}><CheckCircle2 size={16} /> 사용하기</button>
      </div>
    </article>
  );
}

function CopyToast({ visible }) {
  return (
    <div className={`copy-toast ${visible ? 'visible' : ''}`} role="status" aria-live="polite">
      <CheckCircle2 size={18} /> <span>수정된 문장이 복사되었습니다.</span>
    </div>
  );
}

function ContextReplyPage({ currentContext, setCurrentContext }) {
  const [receivedMessage, setReceivedMessage] = useState('지금 통화 가능해?');
  const [recommendations, setRecommendations] = useState(() => replyTemplates[currentContext]);
  const [selectorOpen, setSelectorOpen] = useState(false);

  const changeContext = (context) => {
    setCurrentContext(context);
    setRecommendations(replyTemplates[context]);
    setSelectorOpen(false);
  };

  return (
    <>
      <header className="dashboard-header context-page-header">
        <div>
          <span className="eyebrow">Context-Aware Reply</span>
          <h1>상황 반영 답장</h1>
          <p className="page-description">현재 상태를 고려하여 더욱 자연스러운 답장을 추천합니다.</p>
        </div>
      </header>

      <div className="context-reply-layout">
        <CurrentContextCard currentContext={currentContext} onChange={() => setSelectorOpen(true)} />
        <ReceivedMessageCard value={receivedMessage} onChange={setReceivedMessage} />

        <section className="context-recommendation-section" aria-labelledby="context-recommendation-title">
          <div className="context-ai-notice">
            <div className="context-ai-icon"><Sparkles size={20} /></div>
            <div>
              <strong>현재 상태를 반영하여 답장을 생성했습니다.</strong>
              {currentContext === 'suggestionOnly' ? (
                <p>특정 상황을 언급하지 않고 자연스러운 답장 후보를 추천합니다.</p>
              ) : (
                <p><b>{contextOptions[currentContext].label}</b> 상태에 맞춰 답장에 <em>“{contextOptions[currentContext].keyword}”</em> 표현을 반영했습니다.</p>
              )}
            </div>
          </div>

          <div className="context-list-heading">
            <div>
              <h2 id="context-recommendation-title">추천 답장</h2>
              <p>현재 상태에 맞는 답장 후보를 선택해 보세요.</p>
            </div>
            <span>3개 추천</span>
          </div>
          <ReplyRecommendationList recommendations={recommendations} context={currentContext} />
        </section>
      </div>

      <ContextSelectorModal
        open={selectorOpen}
        currentContext={currentContext}
        onSelect={changeContext}
        onClose={() => setSelectorOpen(false)}
      />
    </>
  );
}

function CurrentContextCard({ currentContext, onChange }) {
  const context = contextOptions[currentContext];
  const ContextIcon = context.icon;

  return (
    <section className={`current-context-card ${context.tone}`} aria-labelledby="current-context-title">
      <div className="current-context-copy">
        <span className="context-card-label" id="current-context-title">현재 상태</span>
        <div className="current-context-value">
          <div className="current-context-icon"><ContextIcon size={22} /></div>
          <span className={`context-badge ${context.tone}`}><span /> {context.label}</span>
        </div>
      </div>
      <button className="change-context-button" type="button" onClick={onChange}>변경</button>
    </section>
  );
}

function ContextSelectorModal({ open, currentContext, onSelect, onClose }) {
  if (!open) return null;

  return (
    <div className="reply-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="context-selector-modal" role="dialog" aria-modal="true" aria-labelledby="context-selector-title">
        <div className="context-selector-heading">
          <div>
            <span className="eyebrow">Current Status</span>
            <h2 id="context-selector-title">현재 상태 변경</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="상태 선택 닫기">닫기</button>
        </div>
        <p className="context-selector-description">선택한 상태에 맞춰 추천 답장이 즉시 변경됩니다.</p>
        <div className="context-selector-options">
          {Object.entries(contextOptions).map(([value, option]) => {
            const OptionIcon = option.icon;
            const selected = currentContext === value;
            return (
              <button
                key={value}
                type="button"
                className={`${option.tone} ${selected ? 'selected' : ''}`}
                aria-pressed={selected}
                onClick={() => onSelect(value)}
              >
                <span className="selector-option-icon"><OptionIcon size={19} /></span>
                <span>{option.label}</span>
                {selected && <CheckCircle2 size={18} />}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ReceivedMessageCard({ value, onChange }) {
  return (
    <section className="received-message-card" aria-labelledby="received-message-title">
      <div className="received-message-heading">
        <div className="received-message-icon"><MessageCircle size={20} /></div>
        <div>
          <h2 id="received-message-title">수신 메시지</h2>
          <p>답장을 추천받을 메시지를 입력하세요.</p>
        </div>
      </div>
      <textarea
        value={value}
        placeholder="예) 지금 통화 가능해?"
        aria-label="수신 메시지 내용"
        onChange={(event) => onChange(event.target.value)}
      />
    </section>
  );
}

function ReplyRecommendationList({ recommendations, context }) {
  return (
    <div className="context-recommendation-list" aria-live="polite">
      {recommendations.map((reply, index) => (
        <ReplyRecommendationCard key={`${context}-${index}`} number={index + 1} reply={reply} />
      ))}
    </div>
  );
}

function ReplyRecommendationCard({ number, reply }) {
  return (
    <article className="context-reply-card">
      <span className="context-reply-number">{number}</span>
      <p>{reply}</p>
    </article>
  );
}

function NotificationPreview({ currentContext }) {
  const [notification, setNotification] = useState(notifications[0]);
  const [replySuggestions, setReplySuggestions] = useState(() => getNotificationReplies(notifications[0].id, currentContext));
  const [selectedReply, setSelectedReply] = useState(() => getNotificationReplies(notifications[0].id, currentContext)[0]);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const nextReplies = getNotificationReplies(notification.id, currentContext);
    setReplySuggestions(nextReplies);
    setSelectedReply(nextReplies[0] || '');
  }, [currentContext, notification.id]);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  const showNotificationToast = (message) => {
    setToastMessage(message);
    setToastVisible(true);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 2000);
  };

  const createNotification = () => {
    const candidates = notifications.filter(({ id }) => id !== notification.id);
    const nextNotification = candidates[Math.floor(Math.random() * candidates.length)];
    setNotification(nextNotification);
    showNotificationToast('새로운 메시지가 도착했습니다.');
  };

  const copySelectedReply = async () => {
    if (!selectedReply) return;
    try {
      await navigator.clipboard.writeText(selectedReply);
      showNotificationToast('답장이 복사되었습니다.');
    } catch {
      // Clipboard 권한이 없는 환경에서는 성공 알림을 표시하지 않습니다.
    }
  };

  return (
    <>
      <header className="dashboard-header notification-page-header">
        <div>
          <span className="eyebrow">Quick Reply Preview</span>
          <h1>알림에서 바로 답장</h1>
          <p className="page-description">새로운 메시지가 오면 AI가 추천 답장을 즉시 제공합니다.</p>
        </div>
        <button className="new-notification-button" type="button" onClick={createNotification}>
          <Bell size={17} /> 새 알림 생성
        </button>
      </header>

      <section className="notification-demo-shell" aria-label="알림 빠른 답장 미리보기">
        <div className="notification-demo-note">
          <span>웹 미리보기</span>
          실제 운영체제 알림을 전송하지 않는 체험용 화면입니다.
        </div>
        <NotificationCard notification={notification} />
        <div className="notification-context-row">
          <span>현재 상태 반영</span>
          <span className={`notification-context-badge ${contextOptions[currentContext].tone}`}>
            <span /> {contextOptions[currentContext].label}
          </span>
        </div>
        <ReplySuggestionButtons
          suggestions={replySuggestions}
          selectedReply={selectedReply}
          onSelect={setSelectedReply}
        />
        <ReplyPreview selectedReply={selectedReply} onCopy={copySelectedReply} />
      </section>

      <NotificationToast visible={toastVisible} message={toastMessage} />
    </>
  );
}

function NotificationCard({ notification }) {
  return (
    <article className="os-notification-card">
      <div className="notification-app-icon"><MessageCircle size={24} /></div>
      <div className="notification-content">
        <div className="notification-app-row">
          <span>{notification.app}</span>
          <time>{notification.time}</time>
        </div>
        <strong>{notification.sender}</strong>
        <p>{notification.message}</p>
      </div>
    </article>
  );
}

function ReplySuggestionButtons({ suggestions, selectedReply, onSelect }) {
  return (
    <section className="notification-ai-replies" aria-labelledby="notification-ai-title">
      <div className="notification-ai-heading">
        <Sparkles size={17} />
        <h2 id="notification-ai-title">AI 추천</h2>
      </div>
      <div className="notification-reply-pills">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            className={selectedReply === suggestion ? 'selected' : ''}
            aria-pressed={selectedReply === suggestion}
            onClick={() => onSelect(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </section>
  );
}

function ReplyPreview({ selectedReply, onCopy }) {
  return (
    <section className="selected-reply-preview" aria-labelledby="selected-reply-title">
      <span id="selected-reply-title">선택된 답장</span>
      <p aria-live="polite">{selectedReply}</p>
      <button type="button" onClick={onCopy} disabled={!selectedReply}><Copy size={17} /> 복사하기</button>
    </section>
  );
}

function NotificationToast({ visible, message }) {
  return (
    <div className={`copy-toast ${visible ? 'visible' : ''}`} role="status" aria-live="polite">
      <CheckCircle2 size={18} /> <span>{message}</span>
    </div>
  );
}

function ExtensionPage() {
  return (
    <>
      <header className="dashboard-header">
        <div>
          <span className="eyebrow">Extension</span>
          <h1>Extension 연결 관리</h1>
          <p className="page-description">
            카카오톡, 라인 등 메신저와 연결하려면 별도 Extension 설치가 필요합니다.
          </p>
        </div>
      </header>

      <section className="extension-status">
        <div className="section-card status-card-wide">
          <div className="extension-icon"><Bell size={26} /></div>
          <div>
            <h2>Extension 상태</h2>
            <div className="status-lines">
              <span>Extension 설치 상태: <strong>설치 안 됨</strong></span>
              <span>연결 상태: <strong>연결 대기 중</strong></span>
            </div>
          </div>
          <button className="primary-button">설치하기</button>
        </div>
      </section>

      <section className="messenger-grid">
        {messengers.map(([name, status, tone]) => (
          <div className="messenger-card" key={name}>
            <div>
              <h3>{name}</h3>
              <span className={`connection-pill ${tone}`}>{status}</span>
            </div>
            <button className="secondary-button compact">연결하기</button>
          </div>
        ))}
      </section>

      <section className="guide-box">
        <h2>안내</h2>
        <p>Extension은 메신저 앱의 알림 또는 웹 메시지 내용을 읽어 답장 추천을 생성합니다.</p>
        <p>사용자의 허용 없이 자동으로 답장을 보내지 않습니다.</p>
        <p>중요한 키워드가 감지되면 자동답장을 차단합니다.</p>
      </section>
    </>
  );
}

function Logo() {
  return (
    <div className="logo">
      <span className="logo-mark">
        <MessageCircle size={19} />
        <Zap size={13} />
      </span>
      ReplyFlow
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }) {
  return (
    <article className="feature-card">
      <div className="feature-icon"><Icon size={24} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

function FlowStep({ number, title }) {
  return (
    <div className="flow-step">
      <span>{number}</span>
      <h3>{title}</h3>
    </div>
  );
}

function TextInput({ label, type = 'text', placeholder }) {
  return (
    <label className="input-group">
      <span>{label}</span>
      <input type={type} placeholder={placeholder} />
    </label>
  );
}

function SideItem({ icon: Icon, label, active = false, onClick }) {
  return (
    <button className={`side-item ${active ? 'active' : ''}`} onClick={onClick}>
      <Icon size={19} />
      {label}
    </button>
  );
}

function Toggle({ enabled }) {
  return (
    <button className={`toggle ${enabled ? 'enabled' : ''}`} aria-label="모드 토글">
      <span />
    </button>
  );
}

function BookIcon(props) {
  return <Sparkles {...props} />;
}

function DriveIcon(props) {
  return <Zap {...props} />;
}

function BriefcaseIcon(props) {
  return <Mail {...props} />;
}

createRoot(document.getElementById('root')).render(<App />);
