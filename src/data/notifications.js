export const notifications = [
  { id: 'plans', app: 'KakaoTalk', sender: '민수', message: '오늘 가능해?', time: '방금 전' },
  { id: 'meeting', app: 'KakaoTalk', sender: '철수', message: '회의 언제 끝나?', time: '방금 전' },
  { id: 'call', app: 'KakaoTalk', sender: '엄마', message: '전화 좀 해줘', time: '방금 전' },
  { id: 'document', app: 'KakaoTalk', sender: '팀장님', message: '자료 확인 부탁드립니다.', time: '방금 전' }
];

export const notificationReplyTemplates = {
  plans: {
    study: ['수업이 끝나면 가능해!', '공부 끝나고 연락할게.', '오늘은 조금 어려워.'],
    driving: ['도착한 뒤 가능해!', '운전 끝나고 연락할게.', '오늘은 조금 어려워.'],
    work: ['업무가 끝나면 가능해요.', '퇴근 후 연락드릴게요.', '오늘은 어렵습니다.'],
    sleep: ['아침에 확인하고 알려줄게.', '내일 연락할게.', '오늘은 어려워.'],
    suggestionOnly: ['가능해!', '조금 늦을 것 같아.', '오늘은 어려워.']
  },
  meeting: {
    study: ['지금 수업 중이라 끝난 뒤 연락할게.', '수업이 끝나면 확인할게.', '지금은 답하기 어려워.'],
    driving: ['운전 중이라 도착 후 연락할게.', '조금 있다가 확인할게.', '지금은 운전 중이야.'],
    work: ['30분 뒤 가능합니다.', '조금 있다가 연락드릴게요.', '현재 회의 중입니다.'],
    sleep: ['아침에 확인 후 연락할게.', '내일 다시 알려줄게.', '지금은 확인이 어려워.'],
    suggestionOnly: ['30분 뒤 가능해.', '조금 있다가 연락할게.', '아직 회의 중이야.']
  },
  call: {
    study: ['수업 끝나고 바로 전화할게.', '공부 중이라 조금 뒤에 전화할게.', '지금은 통화가 어려워.'],
    driving: ['운전 중이야. 도착하면 전화할게.', '안전한 곳에 도착해서 연락할게.', '지금은 통화가 어려워.'],
    work: ['업무 끝나고 전화드릴게요.', '잠시 후 연락드릴게요.', '현재는 통화가 어렵습니다.'],
    sleep: ['아침에 일어나서 전화할게.', '내일 연락드릴게요.', '지금은 통화가 어려워.'],
    suggestionOnly: ['조금 있다가 전화할게.', '무슨 일이야?', '지금은 통화가 어려워.']
  },
  document: {
    study: ['수업 종료 후 확인드리겠습니다.', '공부가 끝나는 대로 검토하겠습니다.', '현재 수업 중이라 확인이 늦을 수 있습니다.'],
    driving: ['도착 후 안전하게 확인하겠습니다.', '운전 종료 후 검토드리겠습니다.', '현재 운전 중이라 확인이 어렵습니다.'],
    work: ['곧 확인해서 말씀드리겠습니다.', '업무 중 확인 후 회신드리겠습니다.', '잠시 후 검토하겠습니다.'],
    sleep: ['내일 오전에 확인드리겠습니다.', '아침에 확인 후 회신드리겠습니다.', '확인이 늦어 양해 부탁드립니다.'],
    suggestionOnly: ['확인 후 말씀드리겠습니다.', '곧 검토하겠습니다.', '잠시 후 회신드리겠습니다.']
  }
};

export function getNotificationReplies(notificationId, context) {
  const templates = notificationReplyTemplates[notificationId];
  return templates?.[context] || templates?.suggestionOnly || [];
}
