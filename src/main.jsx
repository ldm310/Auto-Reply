import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Bell,
  Bot,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  Link2,
  LockKeyhole,
  Mail,
  MessageCircle,
  Moon,
  PlayCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  Zap
} from 'lucide-react';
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

const modes = [
  ['공부 중', '집중 시간을 방해하지 않도록 정중하게 응답', true, BookIcon],
  ['운전 중', '운전 중임을 알리고 나중에 확인한다고 안내', false, DriveIcon],
  ['근무 중', '업무 중에는 필요한 메시지만 우선 확인', true, BriefcaseIcon],
  ['취침 중', '늦은 시간에는 아침에 답한다고 안내', false, Moon]
];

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
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <nav className="side-nav">
          <SideItem icon={LayoutDashboard} label="대시보드" active={active === 'dashboard'} onClick={() => onNavigate('dashboard')} />
          <SideItem icon={Sparkles} label="답장 추천" />
          <SideItem icon={Bot} label="자동답장 모드" />
          <SideItem icon={Link2} label="Extension 연결" active={active === 'extension'} onClick={() => onNavigate('extension')} />
          <SideItem icon={Clock3} label="답장 기록" />
          <SideItem icon={Settings} label="설정" />
        </nav>
      </aside>
      <main className="dashboard-main">
        {active === 'extension' ? <ExtensionPage /> : <DashboardPage />}
      </main>
    </div>
  );
}

function DashboardPage() {
  return (
    <>
      <header className="dashboard-header">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>안녕하세요, 사용자님</h1>
        </div>
        <div className="status-group">
          <span className="status-pill on">답장 추천 ON</span>
          <span className="status-pill off">자동답장 OFF</span>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard title="오늘 답장 추천" value="12건" icon={Sparkles} />
        <StatCard title="자동답장" value="3건" icon={MessageCircle} />
        <StatCard title="긴급 차단" value="1건" icon={LockKeyhole} />
      </section>

      <section className="section-card">
        <div className="section-heading">
          <h2>빠른 실행 모드</h2>
          <p>상황별 답장 정책을 빠르게 전환하세요.</p>
        </div>
        <div className="mode-grid">
          {modes.map(([title, description, enabled, Icon]) => (
            <div className="mode-card" key={title}>
              <div className="mode-icon"><Icon size={22} /></div>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <Toggle enabled={enabled} />
            </div>
          ))}
        </div>
      </section>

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

function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="stat-card">
      <div>
        <p>{title}</p>
        <strong>{value}</strong>
      </div>
      <div className="stat-icon"><Icon size={22} /></div>
    </div>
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
