import { app, modal, bindState, x, lines, icon, count, badge, btn, brand, avatar, dialog, notify, meter, notice,
  checked, disabled, selected, stamp, fmtDate, docBadge, offerBadge, docLabels, offerLabels, doneDoc, empty, ojtLabels, tone } from './ui.mjs';

const menu = [
  ['dashboard', '운영 홈', 'grid'], ['docs', '서류 검토', 'file'], ['content', '회사 소개 관리', 'book'],
  ['org', '조직도·프로필', 'people'], ['first', '첫날 준비', 'cal'], ['program', '온보딩 프로그램', 'check'], ['spaces', '가상 공간', 'pin'],
  ['ojt', '교육·OJT', 'work'], ['audit', '활동 기록', 'log'],
];
const titles = Object.fromEntries(menu.map(([id, title]) => [id, title]));
const events = {
  reset: '시연 데이터 복원', import: '합격자 모의 인계', invite: '입사 안내 발송', accept: '입사 수락', decline: '입사 거절',
  clock: '시연 시계 이동', expire: '응답 마감', contentSave: '콘텐츠 초안 저장', contentPublish: '콘텐츠 게시',
  orgSave: '조직도 초안 저장', orgPublish: '조직도·프로필 게시', read: '콘텐츠 읽음 확인', profileOpen: '프로필 열람',
  requestDoc: '조건부 서류 요청', submitDoc: '입사 서류 제출·확인', reviewDoc: '서류 검수', checkDoc: '모의 형식 점검',
  candidateCheck: '입사자 준비 확인', companyCheck: '회사 준비 확인', checkin: '출근 확인',
  ojtAssign: 'OJT 과제 배정', spaceVisit: '캠퍼스 공간 방문', missionComplete: '공간 미션 완료', hallSeat: '온보딩 홀 착석',
  hallView: '웰컴 세션 확인', hallPractice: '웰컴 세션 확인 문제', hallComplete: '웰컴 세션 수료', attend: '참석 확인', placeToggle: '공간 공개 설정', welcomeKit: '환영 안내 선택', ojtAsk: '멘토 문의', ojtResolve: '멘토 문의 확인',
};
const accessLabels = { hr: '인사팀', hr_restricted: '인사팀 · 제한', payroll_only: '급여 담당', hr_general_affairs: '인사팀 · 총무' };
let state;
let page = 'dashboard';
let selectedDoc = 'BANK_PROOF';
let selectedContent = 'principles';
let selectedOrg = 'person-mentor';
let docFilter = 'all';
let payroll = false;
let dirty = false;
let queueTab = 'hr';

const act = (action, label, variant, extra = '') => btn(label, 'data-action="' + action + '" ' + extra, variant);
const link = (page, text, style = 'secondary') => '<a class="btn ' + style + '" href="#' + page + '">' + text + '</a>';
const tile = (glyph, color = '') => '<span class="tile ' + color + '">' + icon(glyph) + '</span>';
const titleRow = (title, description, actions = '') => '<div class="admin-page-head"><div><h1>' + title + '</h1><p>' + description + '</p></div><div class="row wrap">' + actions + '</div></div>';
const panelHeading = (title, extra = '') => '<div class="panel-heading row spread"><h2>' + title + '</h2>' + extra + '</div>';
const field = (label, name, value, max = 90) => '<label class="field">' + label + '<input name="' + name + '" value="' + x(value) + '" required maxlength="' + max + '"></label>';
const textarea = (label, name, value, max = 600) => '<div class="field"><label for="field-' + name + '">' + label
  + '</label><textarea id="field-' + name + '" name="' + name + '" rows="3" maxlength="' + max + '" required>' + x(value) + '</textarea></div>';
const option = (value, label, choice) => '<option value="' + x(value) + '"' + selected(value === choice) + '>' + x(label) + '</option>';
const joinText = () => stamp(state.journey.joinAt);
const unreconciled = () => state.documents.filter((doc) => doc.requested && !doneDoc(doc));
const missingCompany = () => state.firstDay.companyChecks.filter(({ id }) => !state.firstDay.companyDone[id]);
const nextAction = {
  unimported: '데모 인계함에서 모의 합격자를 가져오면 여정이 시작됩니다.',
  review: '인계 내용을 확인하고 입사 예정자에게 모의 안내를 보내세요.',
  invited: '입사 예정자 화면에서 입사 수락을 기다리고 있어요.',
  accepted: '서류 검토와 첫날 준비를 이어서 진행하세요.',
  declined: '입사 예정자가 거절 응답을 남겼습니다.',
  expired: '새 수락 기한으로 입사 안내를 다시 보낼 수 있습니다.',
};

// 운영 홈의 할 일은 화면 상태에서 매번 다시 계산한다. who: hr(내가 처리) · hire(입사자 응답 대기) · later(예정)
function queueRows() {
  const rows = [];
  const add = (who, kind, title, detail, href, label, urgent = false) => rows.push({ who, kind, title, detail, href, label, urgent });
  const calendarDay = (time) => new Date(time + 9 * 3_600_000).toISOString().slice(0, 10);
  const days = (Date.parse(calendarDay(state.journey.joinAt)) - Date.parse(calendarDay(state.now))) / 86_400_000;
  const soon = days <= 3;
  if (state.offer === 'unimported') add('hr', '안내', '가상 합격자 인계', '인계함에서 합격자를 가져오면 여정이 시작됩니다.', '#dashboard', '상단에서 가져오기');
  if (['review', 'expired'].includes(state.offer)) add('hr', '안내', '입사 안내 발송', '정하람 · 인계 내용 확인 후 발송', '#dashboard', '아래 표에서 발송', true);
  if (state.offer === 'invited') add('hire', '안내', '입사 수락 대기', '수락 기한 ' + stamp(state.offerDeadline), '#dashboard', '초대 링크 확인');
  if (state.offer !== 'accepted') return rows;
  for (const doc of state.documents) {
    if (['submitted', 'review_pending', 'exemption_pending'].includes(doc.state)) add('hr', '서류', doc.name + ' 검수', (doc.version > 1 ? '재제출 v' + doc.version : '제출 v' + doc.version) + ' · ' + docLabels[doc.state], '#docs', '검수하기', soon);
    else if (doc.requested && doc.state === 'requested') add('hire', '서류', doc.name + ' 제출 대기', '기한 ' + stamp(doc.due), '#docs', '상태 보기');
    else if (doc.state === 'revision_requested') add('hire', '서류', doc.name + ' 재제출 대기', '보완 사유 전달됨', '#docs', '상태 보기');
  }
  const checkedIn = Boolean(state.firstDay.checkinAt);
  if (!checkedIn && missingCompany().length) add('hr', '첫날', '회사 준비 ' + missingCompany().length + '건', missingCompany().map(({ title }) => title).slice(0, 2).join(', ') + (missingCompany().length > 2 ? ' 외' : ''), '#first', '준비 확인', soon);
  if (!checkedIn && state.now >= state.journey.joinAt) add('hr', '첫날', '출근 확인 기록', '입사 예정 시각이 지났습니다.', '#first', '출근 확인', true);
  if (!checkedIn && state.now < state.journey.joinAt) add('later', '첫날', '첫 출근', stamp(state.journey.joinAt) + ' · ' + state.firstDay.place, '#first', '첫날 준비');
  if (state.content.some(({ draft }) => draft)) add('hr', '콘텐츠', '회사 소개 게시 대기', '저장된 초안이 있습니다.', '#content', '초안 확인');
  if (state.org.draft) add('hr', '콘텐츠', '조직도 게시 대기', '저장된 초안이 있습니다.', '#org', '초안 확인');
  if (!checkedIn) return rows;
  const task = state.ojt;
  if (task.state === 'unassigned') add('hr', '교육', '실습 과제 배정', '문하진 멘토 · 아바타 상점 출시 전 점검', '#ojt', '배정하기', true);
  if (task.state === 'submitted') add('hr', '교육', '실습 보고서 검토', task.reportId + ' · v' + task.version + ' · 출시 점검 에이전트에서 처리', '#ojt', '검토 열기', true);
  if (['assigned', 'revision'].includes(task.state)) add('hire', '교육', task.state === 'revision' ? '실습 보고서 재제출 대기' : '실습 보고서 제출 대기', '정하람 · 테스트 월드', '#ojt', '상태 보기');
  for (const item of task.inquiries.filter(({ status }) => status === '대기')) add('hr', '교육', '멘토 문의 확인', item.topic, '#ojt', '문의 확인');
  for (const stage of state.course.stages) {
    for (const activity of stage.activities.filter(({ required }) => required)) {
      if (activity.how === 'attendance' && activity.status !== 'done') add('later', '참석', activity.title, stage.when + ' · ' + activity.where, '#program', '참석 기록');
      else if (['hall', 'tour', 'mission'].includes(activity.how) && activity.status !== 'done') add('hire', '교육', activity.title, stage.name + ' · ' + activity.where + (activity.status === 'in_progress' ? ' · 진행 중' : ''), '#program', '진행 보기');
    }
  }
  return rows;
}

function queue() {
  const rows = queueRows();
  const tabs = [['hr', '처리할 일'], ['hire', '입사자 응답 대기'], ['later', '예정']];
  const shown = rows.filter(({ who }) => who === queueTab).sort((a, b) => Number(b.urgent) - Number(a.urgent));
  const emptyText = { hr: ['지금 처리할 일이 없습니다', '입사자 응답 대기 탭에서 진행 상황을 확인하세요.'], hire: ['입사자 차례인 일이 없습니다', '처리할 일 탭을 확인하세요.'], later: ['예정된 일정이 없습니다', '출근 확인 후 1개월 이후 일정이 표시됩니다.'] }[queueTab];
  return '<section class="card queue-card">' + panelHeading('오늘 할 일', '<div class="queue-tabs" role="tablist" aria-label="처리 주체">' + tabs.map(([id, name]) =>
      '<button type="button" role="tab" aria-selected="' + (queueTab === id) + '" data-action="queueTab" data-id="' + id + '" data-focus-key="queue-' + id + '">' + name + ' <b>' + rows.filter(({ who }) => who === id).length + '</b></button>').join('') + '</div>')
    + (shown.length ? '<ul class="queue-rows">' + shown.map((row) => '<li>' + badge(row.kind, row.urgent ? 'amber' : 'neutral') + '<span><strong>' + x(row.title) + '</strong><small>' + x(row.detail) + '</small></span>'
      + (row.urgent ? badge('먼저 처리', 'amber') : '') + '<a class="btn secondary mini" href="' + row.href + '">' + x(row.label) + '</a></li>').join('') + '</ul>'
      : empty(emptyText[0], emptyText[1], 'check')) + '</section>';
}

const courseStatus = { done: ['완료', 'green'], waiting: ['확인 대기', 'blue'], action: ['보완 요청', 'amber'], in_progress: ['진행 중', 'amber'], todo: ['시작 전', 'neutral'] };
const howLabel = { hall: '온보딩 홀 세션', tour: '캠퍼스 탐방', mission: '공간 미션', review: '에이전트 검토', visit: '공간 방문', attendance: '참석 확인' };

function program() {
  const course = state.course;
  const joined = Boolean(state.firstDay.checkinAt);
  const all = course.stages.flatMap((stage) => stage.activities);
  const tries = all.filter(({ how, attempts }) => how === 'mission' && attempts);
  const metrics = [
    ['첫 주 필수 이수', count(course.progress), '완료한 필수 활동 / 전체 필수 활동'],
    ['캠퍼스 탐방', course.discovered.length + '/' + course.places.length, '방문한 공개 공간'],
    ['웰컴 세션', course.hall.viewed.length + '/5', course.hall.practice ? '확인 문제 통과' : '확인 문제 미통과'],
    ['미션 평균 시도', tries.length ? (tries.reduce((sum, { attempts }) => sum + attempts, 0) / tries.length).toFixed(1) + '회' : '—', '완료한 미션 ' + tries.length + '건 기준'],
  ];
  return titleRow('온보딩 프로그램', '입사 후 3개월 여정의 단계와 활동, 정하람님의 진행을 확인합니다.', '<a class="btn secondary" href="/journey/candidate#onboarding" target="_blank" rel="noopener">입사자 화면 열기</a>')
    + notice('단계 구성은 2022년 구 코코네 일본 법인 핸드북의 3개월 구조(1개월 면담, 가치·CX 연수, 1.5개월 인사 면담, 3개월 차 발표)를 본뜬 가상 프로그램입니다. 현행 제도와 한국 적용 여부는 공개 자료로 확인되지 않습니다.')
    + (joined ? '' : notice('출근 확인 전입니다. 첫날 준비에서 출근을 기록하면 입사자에게 여정이 열립니다.', 'warn'))
    + '<section class="metrics" aria-label="프로그램 진행">' + metrics.map(([title, value, detail]) => '<div class="metric card"><span class="metric-label">' + title + '</span><strong>' + value + '</strong><small>' + detail + '</small></div>').join('') + '</section>'
    + course.stages.map((stage) => '<section class="card">' + panelHeading(x(stage.name) + ' · ' + x(stage.when), badge(stage.upcoming ? '예정 단계' : '진행 단계', stage.upcoming ? 'neutral' : 'blue'))
      + '<div class="table-wrap"><table><thead><tr><th>활동</th><th>장소</th><th>완료 방식</th><th>필수</th><th>상태</th><th>처리</th></tr></thead><tbody>'
      + stage.activities.map((activity) => '<tr><td><strong>' + x(activity.title) + '</strong>' + (activity.minutes ? '<small>' + activity.minutes + '분</small>' : '') + '</td><td>' + x(activity.where) + '</td><td>' + howLabel[activity.how] + '</td><td>' + (activity.required ? '필수' : '선택') + '</td>'
        + '<td>' + badge(courseStatus[activity.status][0], courseStatus[activity.status][1]) + (activity.at ? '<small>' + x(stamp(activity.at)) + (activity.attempts > 1 ? ' · 시도 ' + activity.attempts + '회' : '') + '</small>' : '') + '</td><td>'
        + (activity.how === 'attendance' ? act('attend', activity.status === 'done' ? '확인 대기로 되돌리기' : '참석 확인', 'secondary', 'data-id="' + activity.id + '" data-value="' + (activity.status !== 'done') + '"' + disabled(!joined))
          : activity.how === 'review' ? link('ojt', '교육·OJT') : '<span class="muted small">입사자가 직접 완료</span>') + '</td></tr>').join('') + '</tbody></table></div></section>').join('');
}

function spaces() {
  const course = state.course;
  const required = new Set(course.stages.flatMap((stage) => stage.activities).filter(({ required }) => required).map(({ id }) => id));
  const warnings = course.allPlaces.filter(({ id, mission, ojt }) => course.hidden.includes(id) && (required.has(mission) || ojt)).map(({ name }) => '숨긴 공간 ‘' + name + '’에 필수 활동이 연결되어 있습니다.');
  return titleRow('가상 공간', '디지털 캠퍼스의 공개 범위와 입사자의 탐방·세션 진행을 확인합니다.', '<a class="btn secondary" href="/journey/candidate#space" target="_blank" rel="noopener">입사자 화면 열기</a>')
    + notice('디지털 캠퍼스는 시연용 가상 공간이며 실제 사옥 배치와 무관합니다. 공간 안내문의 회사 정보는 공개 자료에서 확인된 내용만 사용합니다.')
    + (warnings.length ? notice('<strong>운영 전 점검 ' + warnings.length + '건</strong><br>' + warnings.map(x).join('<br>'), 'warn') : '')
    + '<div class="admin-split first-split"><section class="card">' + panelHeading('캠퍼스 공간', badge('공개 ' + (course.allPlaces.length - course.hidden.length) + '/' + course.allPlaces.length, 'blue'))
    + '<div class="table-wrap"><table><thead><tr><th>공간</th><th>연결 활동</th><th>입사자 방문</th><th>공개</th></tr></thead><tbody>'
    + course.allPlaces.map((item) => { const hidden = course.hidden.includes(item.id); const live = course.places.find(({ id }) => id === item.id);
      return '<tr><td><strong>' + x(item.name) + '</strong><small>' + x(item.floor) + '</small></td><td>' + (item.mission ? '공간 미션' : item.ojt ? '출시 점검 실습' : '안내') + '</td><td>'
        + (hidden ? badge('숨김') : badge(live?.visited ? '방문' : '미방문', live?.visited ? 'green' : 'neutral')) + '</td><td>'
        + (item.id === 'lobby' ? '<span class="muted small">시작 지점</span>' : act('placeToggle', hidden ? '공개하기' : '숨기기', 'secondary', 'data-id="' + item.id + '"')) + '</td></tr>'; }).join('') + '</tbody></table></div></section>'
    + '<section class="card">' + panelHeading('온보딩 홀 · 웰컴 세션', badge(course.stages[0].activities[0].status === 'done' ? '수료' : '미수료', course.stages[0].activities[0].status === 'done' ? 'green' : 'neutral'))
    + '<div class="panel-body stack"><div class="progress-row"><div class="row spread"><span>필수 세션 확인</span><b>' + course.hall.viewed.length + '/5</b></div>' + meter([course.hall.viewed.length, 5]) + '</div>'
    + '<dl class="key-values"><div><dt>배정 좌석</dt><dd>' + course.seat + ' · 96석 중</dd></div><div><dt>착석</dt><dd>' + (course.hall.seated ? '착석함' : '입장 전') + '</dd></div><div><dt>확인 문제</dt><dd>' + (course.hall.practice ? '통과' : '미통과') + '</dd></div></dl>'
    + '<p class="small muted">수료 조건: 요약을 제외한 세션 5개 확인과 세션 04 확인 문제 통과.</p></div></section></div>';
}

function dashboard() {
  const pendingReviews = state.documents.filter(({ state }) => ['submitted', 'review_pending', 'exemption_pending'].includes(state));
  const revisions = state.documents.filter(({ state }) => state === 'revision_requested');
  const hasJourney = state.offer !== 'unimported';
  const stats = [
    ['입사 예정자', hasJourney ? 1 : 0, '합격자 모의 인계', 'people', 'dashboard', ''],
    ['검토할 서류', pendingReviews.length, '제출 및 형식 점검 대기', 'file', 'docs', 'tile-0'],
    ['보완 요청', revisions.length, '입사 예정자 응답 대기', 'alert', 'docs', 'tile-2'],
    ['회사 준비', count(state.progress.company), '첫 출근 준비 항목', 'cal', 'first', 'tile-1'],
  ];
  const sendLabel = state.offer === 'expired' ? '입사 안내 다시 발송 (모의)' : '입사 안내 발송 승인 (모의)';
  return titleRow('운영 홈', '지금 처리할 일과 입사자 응답을 기다리는 일을 나눠 봅니다.',
    act('import', '가상 합격자 가져오기 (모의)', 'primary', 'data-focus-key="import"' + disabled(state.offer !== 'unimported')))
    + queue()
    + '<section class="metrics" aria-label="운영 현황">' + stats.map(([title, value, detail, glyph, page, color]) =>
      '<a class="metric card" href="#' + page + '"><span class="row spread"><span class="metric-label">' + title + '</span>' + tile(glyph, color) + '</span><strong>' + value + '</strong><small>' + detail + '</small></a>').join('') + '</section>'
    + '<section class="card queue">' + panelHeading('입사 예정자', badge('시연 여정 ' + (hasJourney ? '1건' : '0건'), 'blue'))
    + (hasJourney ? '<div class="table-wrap"><table><thead><tr><th>입사 예정자</th><th>직무</th><th>입사 예정일</th><th>여정 상태</th><th>응답 기한</th></tr></thead><tbody><tr>'
      + '<td><div class="row">' + avatar('정하람', 0) + '<div><strong>정하람</strong><small>ENS-JOURNEY-01 · ENS-APPLICATION-01</small></div></div></td><td>디지털 월드 운영 · 서비스 QA</td><td>' + x(joinText()) + '</td><td>' + offerBadge(state.offer) + '</td><td>' + x(stamp(state.offerDeadline)) + '</td></tr></tbody></table></div>'
      + '<div class="queue-foot row spread"><span>' + nextAction[state.offer] + '</span>'
      + (['review', 'expired'].includes(state.offer) ? act('invite', sendLabel, 'primary') : state.offer === 'invited'
        ? '<a class="btn secondary" href="/journey/candidate?invite=' + state.inviteVersion + '" target="_blank" rel="noopener">모의 초대 링크 열기</a>'
        : state.offer === 'accepted' ? link('docs', '서류 검토') : '') + '</div>'
      : empty('아직 인계된 지원건이 없습니다', '상단의 가상 합격자 가져오기로 시연을 시작하세요.', 'people')) + '</section>'
    + '<div class="dashboard-bottom"><section class="card">' + panelHeading('입사자 진행 현황')
    + '<div class="panel-body stack">' + [['회사 소개 읽음', 'content'], ['공개 프로필 열람', 'org'], ['서류 검수·확정', 'docs'], ['첫날 안내 확인', 'first']].map(([title, key]) =>
      '<div class="progress-row"><div class="row spread"><span>' + title + '</span><b>' + count(state.progress[key]) + '</b></div>' + meter(state.progress[key]) + '</div>').join('') + '</div></section>'
    + '<section class="card">' + panelHeading('운영 예외', state.offer === 'accepted' ? badge(unreconciled().length + missingCompany().length + '건', 'amber') : '')
    + '<div class="panel-body stack">'
    + (state.offer === 'accepted' ? '<a class="exception-link" href="#docs">' + tile('file', 'tile-2') + '<span><strong>검수 미완료 서류</strong><small>제출 대기, 검토, 보완 확인</small></span><b>' + unreconciled().length + '</b></a>'
      + '<a class="exception-link" href="#first">' + tile('cal', 'tile-2') + '<span><strong>회사 준비 미완료</strong><small>인사팀·IT·총무·현업 담당</small></span><b>' + missingCompany().length + '</b></a>'
      + (state.content.some(({ draft }) => draft) || state.org.draft ? '<a class="text-link" href="#' + (state.content.some(({ draft }) => draft) ? 'content' : 'org') + '">게시 대기 콘텐츠 확인</a>' : '')
      : '<p class="muted">입사 수락 후 서류와 첫날 준비의 미완료 항목이 표시됩니다.</p>')
    + '</div></section></div>';
}

function docDetail(doc) {
  const permitted = doc.access !== 'payroll_only' || payroll;
  const lastSample = doc.history.find((entry) => entry.sample);
  const canReview = ['submitted', 'review_pending', 'exemption_pending'].includes(doc.state);
  const seq = doc.history.length;
  return '<aside class="card review-panel">' + panelHeading('서류 상세', docBadge(doc.state))
    + '<div class="panel-body stack"><div><h3>' + x(doc.name) + '</h3><p class="small muted">' + x(doc.purpose) + '</p></div>'
    + '<dl class="key-values"><div><dt>접근 담당</dt><dd>' + accessLabels[doc.access] + '</dd></div><div><dt>제출 기한</dt><dd>' + x(stamp(doc.due)) + '</dd></div><div><dt>제출 버전</dt><dd>' + (doc.version ? 'v' + doc.version : '—') + '</dd></div></dl>'
    + (doc.notice ? notice(x(doc.notice), 'warn') : '')
    + (!permitted ? notice('이 항목의 모의 증빙과 검수 기능은 상단의 급여 담당 모드에서 열 수 있습니다.')
      : (lastSample ? '<div class="sample-file">' + icon('file', 19) + '<span>' + x(lastSample.sample) + '</span>' + act('previewDoc', '미리보기', 'mini', 'data-id="' + doc.id + '"') + '</div>' : '')
      + (doc.reason ? notice('<strong>최근 보완 사유</strong><br>' + lines(doc.reason), 'warn') : '')
      + (doc.state === 'review_pending' ? notice('모의 형식·누락 점검 · ' + (lastSample?.sample.includes('항목누락') ? '예시 항목이 누락됐습니다.' : '샘플 파일명과 형식을 확인했습니다.')) : '')
      + (doc.state === 'not_requested' ? act('requestDoc', '가상 샘플 요청', 'secondary', 'data-id="' + doc.id + '" data-sequence="' + seq + '"') : '')
      + (doc.state === 'submitted' ? act('checkDoc', '모의 형식 점검 시작', 'secondary', 'data-id="' + doc.id + '" data-sequence="' + seq + '"') : '')
      + (canReview ? '<form class="stack" data-form="reviewDoc" data-id="' + doc.id + '" data-sequence="' + seq + '"><label class="field">보완 사유<textarea name="reason" rows="2" maxlength="500" placeholder="보완 요청 시 이유를 입력하세요"></textarea></label><div class="row wrap"><button class="btn secondary" name="decision" value="revise">보완 요청</button><button class="btn primary" name="decision" value="approve">' + (doc.state === 'exemption_pending' ? '해당 없음 확정' : 'HR 승인') + '</button></div></form>' : '')
      + (doc.history.length ? '<details class="history"><summary>처리 이력 ' + seq + '건</summary><ol>'
        + doc.history.map((entry) => '<li><strong>' + x(docLabels[entry.to]) + (entry.version ? ' · v' + entry.version : '') + '</strong><small>' + x(entry.actor) + ' · ' + x(stamp(entry.at)) + '</small>'
          + (entry.reason ? '<small>' + lines(entry.reason) + '</small>' : '') + '</li>').join('') + '</ol></details>' : ''))
    + '</div></aside>';
}

function docs() {
  const visible = state.documents.filter((doc) => docFilter === 'all' || (docFilter === 'waiting' && ['submitted', 'review_pending', 'exemption_pending'].includes(doc.state)) || doc.state === docFilter);
  const doc = visible.find(({ id }) => id === selectedDoc) ?? visible[0];
  return titleRow('서류 검토', '정하람님의 가상 제출본을 확인하고 승인하거나 보완을 요청합니다.',
    '<label class="inline-select">검토 모드 <select id="review-mode">' + option('hr', '인사팀', payroll ? 'payroll' : 'hr') + option('payroll', '급여 담당 (모의)', payroll ? 'payroll' : 'hr') + '</select></label>')
    + (state.offer !== 'accepted' ? '<section class="card">' + empty('입사 수락을 기다리고 있습니다', '입사 예정자가 수락하면 검토할 서류를 볼 수 있습니다.', 'file') + '</section>'
      : '<div class="admin-split doc-split"><section class="card">' + panelHeading('요청 서류', '<label class="inline-select">상태 <select id="doc-filter">'
        + [['all', '전체'], ['waiting', '검토할 서류'], ['revision_requested', '보완 요청'], ['approved', '승인']].map(([id, label]) => option(id, label, docFilter)).join('') + '</select></label>')
        + (visible.length ? '<div class="table-wrap"><table><thead><tr><th>서류명</th><th>상태</th><th>버전</th></tr></thead><tbody>' + visible.map((item) =>
          '<tr class="' + (doc?.id === item.id ? 'current-row' : '') + '"><td><button class="table-button" data-action="selectDoc" data-id="' + item.id + '" aria-pressed="' + (doc?.id === item.id) + '">' + x(item.name) + '</button><small>'
          + (item.requiredLevel === 'conditional_legal_review' ? '조건부 · 법무 검토 예시' : item.requiredLevel === 'conditional_experienced' ? '경력직 조건부' : accessLabels[item.access]) + '</small></td><td>' + docBadge(item.state) + '</td><td>' + (item.version ? 'v' + item.version : '—') + '</td></tr>').join('') + '</tbody></table></div>'
          : empty('해당 상태의 서류가 없습니다', '다른 상태를 선택하세요.', 'file'))
        + '</section>' + (doc ? docDetail(doc) : '') + '</div>');
}

function content() {
  const item = state.content.find(({ id }) => id === selectedContent);
  const entry = item?.draft ?? item?.published ?? {};
  return titleRow('회사 소개 관리', '운영원칙, 근무문화, 팀 소개를 작성하고 입사자 공개본을 관리합니다.',
    act('selectContent', '새 섹션 작성', 'primary', 'data-id="new"'))
    + '<div class="admin-split editor-split"><section class="card picker">' + panelHeading('콘텐츠 섹션', badge(state.content.length + '개', 'blue'))
    + state.content.map((row) => '<button class="picker-row ' + (row.id === selectedContent ? 'current-row' : '') + '" data-action="selectContent" data-id="' + x(row.id) + '" aria-pressed="' + (row.id === selectedContent) + '">'
      + '<span><strong>' + x(row.section) + '</strong><small>' + x(row.draft?.title ?? row.published?.title) + '</small></span>'
      + badge(row.draft ? '초안' : '게시 v' + row.published.version, row.draft ? 'amber' : 'green') + '</button>').join('') + '</section>'
    + '<section class="card">' + panelHeading(item ? x(item.section) : '새 섹션', item?.published ? badge('입사 전 공개 · v' + item.published.version, 'blue') : badge('게시 전'))
    + '<div class="panel-body stack"><form id="content-form" class="stack" data-form="contentSave" data-id="' + x(item?.id ?? 'new') + '" data-base="' + (entry.revision ?? entry.version ?? 0) + '">'
    + (item ? '' : field('섹션 이름', 'section', '', 40)) + field('제목', 'title', entry.title, 80) + textarea('본문', 'body', entry.body, 4000)
    + '<div class="row wrap"><button class="btn secondary">초안 저장</button>' + act('contentPreview', '입사자 화면 미리보기', 'secondary')
    + (item?.draft ? act('contentPublishPrompt', '게시', 'primary') : '') + '</div></form>'
    + (item?.published ? '<details class="history"><summary>현재 게시본 · v' + item.published.version + ' · ' + x(stamp(item.published.at)) + '</summary><p>' + lines(item.published.body) + '</p></details>' : '')
    + (item?.history.length ? '<details class="history"><summary>이전 게시 이력 ' + item.history.length + '건</summary><ol>'
      + item.history.map((row) => '<li>v' + row.version + ' · ' + x(stamp(row.at)) + ' · ' + x(row.title) + '</li>').join('') + '</ol></details>' : '')
    + '</div></section></div>';
}

function org() {
  const snapshot = state.org.draft ?? state.org.published;
  const { units, profiles } = snapshot;
  const person = profiles.find(({ id }) => id === selectedOrg);
  const unit = units.find(({ id }) => id === selectedOrg);
  const base = snapshot.revision ?? snapshot.version;
  const depth = (unit) => unit.parentId ? 1 + depth(units.find(({ id }) => id === unit.parentId)) : 0;
  const unitOptions = (value, hideCompany) => units.filter(({ id }) => !hideCompany || id !== 'company').map((item) => option(item.id, item.name, value)).join('');
  const unitRows = (parent) => units.filter(({ parentId }) => parentId === parent).map((item) => '<button class="picker-row unit-row depth-' + Math.min(depth(item), 3) + (selectedOrg === item.id ? ' current-row' : '') + '" data-action="selectOrg" data-id="' + item.id + '">'
    + icon('building', 16) + '<strong>' + x(item.name) + '</strong></button>' + unitRows(item.id)).join('');
  let form;
  if (person) {
    form = '<form class="stack" id="org-form" data-form="orgSave" data-mode="person" data-id="' + person.id + '" data-base="' + base + '">'
      + '<div class="form-grid">' + field('이름', 'name', person.name, 30) + field('직책', 'title', person.title, 60)
      + '<label class="field">소속 조직<select name="orgUnitId">' + unitOptions(person.orgUnitId, true) + '</select></label>' + field('입사자와의 관계', 'relation', person.relation, 50) + '</div>'
      + textarea('공개 경력', 'career', person.career, 500) + textarea('현재 업무', 'currentWork', person.currentWork) + textarea('문의하면 좋은 상황', 'askWhen', person.askWhen)
      + textarea('협업 관계', 'collaboration', person.collaboration) + '<div class="form-grid">' + field('첫 만남', 'firstMeeting', person.firstMeeting, 120)
      + '<label class="field">부재 시 문의<select name="backupContactId">' + option('', '인사팀 공용 문의처', person.backupContactId ?? '')
      + profiles.filter(({ id }) => id !== person.id).map((item) => option(item.id, item.name, person.backupContactId)).join('') + '</select></label></div>'
      + '<div class="row wrap"><label class="checkline"><input type="checkbox" name="visible"' + checked(person.visible) + '>공개 승인</label>'
      + '<label class="checkline"><input type="checkbox" name="preboarding"' + checked(person.preboarding) + '>입사 전 접근 허용</label></div>'
      + '<div class="row wrap"><button class="btn secondary">프로필 초안 저장</button>' + act('personPreview', '프로필 미리보기', 'secondary') + '</div></form>';
  } else if (unit?.id === 'company') {
    form = '<p class="muted">최상위 회사입니다. 하위 조직을 선택해 소속이나 순서를 변경할 수 있습니다.</p>';
  } else {
    const siblings = unit ? units.filter(({ parentId }) => parentId === unit.parentId) : [];
    form = '<form class="stack" id="org-form" data-form="orgSave" data-mode="unit" data-id="' + (unit?.id ?? 'new') + '" data-base="' + base + '">'
      + field('조직 이름', 'name', unit?.name, 50) + '<label class="field">상위 조직<select name="parentId">' + unitOptions(unit?.parentId ?? 'company') + '</select></label>'
      + '<div class="row wrap"><button class="btn secondary">조직 초안 저장</button>'
      + (unit ? act('unitOrder', '위로 이동', 'secondary', 'data-direction="up" data-id="' + unit.id + '" data-base="' + base + '"' + disabled(siblings[0] === unit))
        + act('unitOrder', '아래로 이동', 'secondary', 'data-direction="down" data-id="' + unit.id + '" data-base="' + base + '"' + disabled(siblings.at(-1) === unit)) : '') + '</div></form>';
  }
  return titleRow('조직도·프로필', '운영 조직과 다섯 명의 구성원 정보를 편집하고 입사 전 공개 범위를 지정합니다.',
    act('selectOrg', '조직 추가', 'secondary', 'data-id="new"') + act('orgPreview', '조직도 미리보기', 'secondary')
    + (state.org.draft ? act('orgPublishPrompt', '조직도·프로필 게시', 'primary') : ''))
    + '<div class="admin-split editor-split"><section class="card picker">' + panelHeading('조직 구조', badge(state.org.draft ? '초안' : '게시 v' + state.org.published.version, state.org.draft ? 'amber' : 'green'))
    + unitRows(null) + '<div class="panel-heading"><h2>구성원</h2></div>' + profiles.map((item, index) =>
      '<button class="picker-row person-picker ' + (item.id === selectedOrg ? 'current-row' : '') + '" data-action="selectOrg" data-id="' + item.id + '">'
      + avatar(item.name, index) + '<span><strong>' + x(item.name) + '</strong><small>' + x(item.relation) + '</small></span>' + badge(item.visible && item.preboarding ? '공개' : '비공개', item.visible && item.preboarding ? 'green' : '') + '</button>').join('') + '</section>'
    + '<section class="card">' + panelHeading(x(person ? person.name + ' 프로필' : unit?.name ?? '조직 추가')) + '<div class="panel-body stack">' + form
    + '<p class="small muted">현재 게시본 v' + state.org.published.version + ' · ' + x(stamp(state.org.published.at)) + ' · ENSAPIA</p></div></section></div>';
}

function first() {
  const first = state.firstDay;
  const docsOpen = state.offer === 'accepted' ? unreconciled() : [];
  const canCheckin = state.offer === 'accepted' && state.now >= state.journey.joinAt && !first.checkinAt;
  return titleRow('첫날 준비', '입사자 확인, 회사 준비, 당일 출근 기록을 각각 관리합니다.')
    + '<div class="admin-split first-split"><section class="card">' + panelHeading('회사 준비 체크리스트', badge(count(state.progress.company) + ' 완료', 'blue'))
    + '<div class="panel-body stack">' + first.companyChecks.map(({ id, title, owner }) => '<label class="admin-checkline"><input type="checkbox" data-company-check="' + id + '"' + checked(first.companyDone[id]) + '><span><strong>' + x(title) + '</strong><small>' + x(owner) + '</small></span><span class="small muted">기한 ' + x(fmtDate(first.whenKST)) + '</span></label>').join('') + '</div></section>'
    + '<section class="card">' + panelHeading('출근 확인', badge(first.checkinAt ? '출근 기록 완료' : '출근 미기록', first.checkinAt ? 'green' : ''))
    + '<div class="panel-body stack"><h3>' + x(joinText()) + '</h3><p>' + x(first.place) + '</p><p class="small muted">입사자 확인 ' + count(state.progress.first) + ' · 서류 검수 ' + count(state.progress.docs) + '</p>'
    + (first.checkinAt ? '<p>기록 시각 ' + x(stamp(first.checkinAt)) + '</p>' + (first.exceptionNote ? notice('예외 메모 · ' + lines(first.exceptionNote), 'warn') : '')
      : '<form class="stack" data-form="checkin">' + (canCheckin && (docsOpen.length || missingCompany().length) ? textarea('예외 처리 메모', 'note', '', 500) : '')
      + '<button class="btn primary"' + disabled(!canCheckin) + '>HR 출근 확인 기록</button></form>'
      + (!canCheckin ? '<p class="small muted">수락한 입사자의 예정 출근 시각부터 기록할 수 있습니다. 시연 시계는 활동 기록에서 이동하세요.</p>' : '')) + '</div></section></div>'
    + '<section class="card">' + panelHeading('미완료 예외', badge(docsOpen.length + missingCompany().length + '건', 'amber')) + '<div class="table-wrap"><table><thead><tr><th>항목</th><th>분류</th><th>상태</th></tr></thead><tbody>'
    + docsOpen.map((doc) => '<tr><td>' + x(doc.name) + '</td><td>' + (doc.notice ? '조건부 · 법무 검토 대상' : '목적별 행정 서류') + '</td><td>' + docBadge(doc.state) + '</td></tr>').join('')
    + missingCompany().map((item) => '<tr><td>' + x(item.title) + '</td><td>회사 준비 · ' + x(item.owner) + '</td><td>' + badge('미완료', 'amber') + '</td></tr>').join('')
    + (!docsOpen.length && !missingCompany().length ? '<tr><td colspan="3">미완료 예외가 없습니다.</td></tr>' : '')
    + '</tbody></table></div></section>';
}

function ojt() {
  const task = state.ojt;
  return titleRow('교육·OJT', '문하진 멘토의 대표 과제와 문의를 관리합니다.')
    + (!state.firstDay.checkinAt ? '<section class="card">' + empty('출근 확인 후 열립니다', '첫날 준비에서 실제 출근을 기록하면 첫 과제를 배정할 수 있습니다.', 'work') + '</section>'
      : '<div class="admin-split first-split"><section class="card">' + panelHeading('아바타 상점 출시 전 점검', badge(ojtLabels[task.state], tone(task.state))) + '<div class="panel-body stack">'
      + (task.state === 'unassigned' ? act('ojtAssign', '문하진 멘토 과제 배정', 'primary') : '<p>정하람 · 문하진 멘토' + (task.reportId ? ' · ' + x(task.reportId) + ' · v' + task.version : '') + '</p>')
      + (task.reportId ? '<a class="btn primary" href="/?report=' + encodeURIComponent(task.reportId) + '#operator">출시 점검 에이전트에서 열기</a>' : '')
      + (task.feedback ? notice(x(task.feedback), 'warn') : '') + '</div></section>'
      + '<section class="card">' + panelHeading('멘토 문의', badge(task.inquiries.length + '건', 'blue')) + '<div class="panel-body stack">'
      + (task.inquiries.length ? task.inquiries.map((item) => '<div class="row spread"><span>' + x(item.topic) + '</span>'
        + (item.status === '대기' ? act('ojtResolve', '문의 확인', 'secondary', 'data-id="' + item.id + '"') : badge(item.status, 'green')) + '</div>').join('')
        : '<p class="muted">입사자가 연결한 문의가 여기에 표시됩니다.</p>') + '</div></section></div>');
}

function audit() {
  const display = (value) => x(offerLabels[value] ?? docLabels[value] ?? (value === true ? '완료' : value === false ? '미완료' : value ?? '—'));
  return titleRow('활동 기록', '가상 시스템과 시연 데이터에 남은 변경 이력을 확인합니다.')
    + '<section class="card">' + panelHeading('시연 도구', badge('시연 시각 ' + stamp(state.now), 'blue')) + '<div class="panel-body stack">'
    + '<div class="row wrap">' + act('clock', '하루 이동', 'secondary', 'data-step="day"') + act('clock', '수락 마감으로 이동', 'secondary', 'data-step="deadline"' + disabled(state.now >= state.offerDeadline))
    + act('clock', '입사일로 이동', 'secondary', 'data-step="join"' + disabled(state.now >= state.journey.joinAt)) + '</div>'
    + '<div class="row wrap">' + act('resetPrompt', '초기 데이터 복원', 'secondary', 'data-preset="initial"') + act('resetPrompt', '학력 ATS 기제출 프리셋', 'secondary', 'data-preset="existing"') + '</div>'
    + '<div class="row wrap">' + state.systems.map((name) => badge(name + ' · 모의')).join('') + '</div></div></section>'
    + '<section class="card">' + panelHeading('감사 로그', badge(state.audit.length + '건', 'blue')) + (state.audit.length ?
      '<div class="table-wrap"><table><thead><tr><th>가상 시각</th><th>변경자</th><th>이벤트</th><th>대상</th><th>상태 변경</th></tr></thead><tbody>'
      + state.audit.map((event) => '<tr><td>' + x(stamp(event.when)) + '</td><td>' + x(event.actor) + '</td><td>' + x(events[event.action]) + '</td><td>' + x(event.target) + '</td><td>' + display(event.from) + ' → ' + display(event.to) + '</td></tr>').join('') + '</tbody></table></div>'
      : empty('기록된 변경이 없습니다', '합격자 인계와 이후 처리 내역이 여기에 쌓입니다.', 'log')) + '</section>';
}

const routes = { dashboard, docs, content, org, first, program, spaces, ojt, audit };
function render() {
  const active = document.activeElement?.dataset.focusKey;
  app.innerHTML = '<div class="admin-shell"><aside class="sidebar" id="admin-sidebar"><div class="brand">' + brand() + '</div><p class="sidebar-role">회사 운영 콘솔</p>'
    + '<nav aria-label="회사 담당자 메뉴">' + menu.map(([id, name, glyph]) => '<a href="#' + id + '" ' + (page === id ? 'aria-current="page"' : '') + '>' + icon(glyph, 18) + '<span>' + name + '</span></a>').join('') + '</nav>'
    + '<div class="sidebar-footer">' + avatar('김지온', 0) + '<span><strong>김지온</strong><small>인사팀 · 모의 운영</small></span></div></aside>'
    + '<div class="admin-main-wrap"><header class="admin-top"><div class="row"><button type="button" class="icon-btn sidebar-toggle" aria-label="운영 메뉴 열기" aria-expanded="false" data-action="toggleNav">' + icon('menu') + '</button>'
    + '<span>입사 여정 운영</span><span class="breadcrumb-divider">/</span><strong>' + titles[page] + '</strong></div>'
    + '<div class="row top-status">' + badge('가상 데모', 'blue') + '<span>' + icon('clock', 15) + ' ' + x(stamp(state.now)) + '</span></div></header>'
    + '<main class="admin-main" id="main">' + routes[page]() + '</main></div></div>';
  if (active && !modal.open) document.querySelector('[data-focus-key="' + CSS.escape(active) + '"]')?.focus({ preventScroll: true });
}

const send = bindState('admin', (snapshot, remote) => {
  state = snapshot;
  if (!dirty || !remote) render();
});

window.addEventListener('hashchange', () => {
  if (!state) return;
  page = Object.hasOwn(routes, location.hash.slice(1)) ? location.hash.slice(1) : 'dashboard';
  dirty = false;
  if (modal.open) modal.close();
  render();
  window.scrollTo(0, 0);
});
page = Object.hasOwn(routes, location.hash.slice(1)) ? location.hash.slice(1) : 'dashboard';

function confirmAction(title, message, action, label, attrs = '') {
  dialog(title, '<div class="stack"><p>' + message + '</p><div class="row wrap">' + btn('취소', 'data-close') + act(action, label, 'primary', attrs) + '</div></div>');
}

async function perform(action, data, message, close = false) {
  const fresh = await send(action, data);
  if (!fresh) return null;
  dirty = false;
  if (close) modal.close();
  notify(message);
  return fresh;
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id, step, preset, sequence } = button.dataset;
  switch (action) {
    case 'toggleNav': {
      const open = document.querySelector('.sidebar').classList.toggle('sidebar-open');
      button.setAttribute('aria-expanded', String(open));
      break;
    }
    case 'queueTab':
      queueTab = id;
      render();
      break;
    case 'attend':
      await perform('attend', { id, value: button.dataset.value === 'true' }, button.dataset.value === 'true' ? '참석을 확인했습니다.' : '확인 대기로 되돌렸습니다.');
      break;
    case 'placeToggle':
      await perform('placeToggle', { id }, '공간 공개 설정을 바꿨습니다.');
      break;
    case 'import':
      await perform('import', {}, '가상 합격자 1건을 가져왔습니다.');
      break;
    case 'invite':
      await perform('invite', {}, '입사 안내가 모의 발송되었습니다.');
      break;
    case 'selectDoc':
    case 'selectContent':
    case 'selectOrg':
      if (action === 'selectDoc') selectedDoc = id;
      if (action === 'selectContent') selectedContent = id;
      if (action === 'selectOrg') selectedOrg = id;
      dirty = false;
      render();
      break;
    case 'checkDoc':
    case 'requestDoc':
      await perform(action, { id, sequence: Number(sequence), payroll }, action === 'checkDoc' ? '형식 점검 결과를 기록했습니다.' : '입사자에게 가상 샘플을 요청했습니다.');
      break;
    case 'previewDoc': {
      const doc = state.documents.find((item) => item.id === id);
      if (doc.access === 'payroll_only' && !payroll) break;
      const lastSample = doc.history.find((entry) => entry.sample);
      if (!lastSample) break;
      dialog(doc.name + ' 미리보기', '<div class="sample-preview">' + icon('file', 36) + '<strong>' + x(lastSample.sample) + '</strong><p>가상 데이터 · 파일명과 제출 버전 v' + doc.version + '만 제공합니다.</p></div>');
      break;
    }
    case 'contentPreview': {
      const form = document.querySelector('#content-form');
      if (!form.reportValidity()) break;
      const fields = new FormData(form);
      dialog('입사자 화면 미리보기', '<article class="preview-card"><small>ENSAPIA · 편집 중</small><h3>' + x(fields.get('title')) + '</h3><p>' + lines(fields.get('body')) + '</p></article>');
      break;
    }
    case 'contentPublishPrompt': {
      const form = document.querySelector('#content-form');
      if (dirty) { notify('편집 내용을 초안으로 먼저 저장해 주세요.', true); break; }
      confirmAction('회사 콘텐츠 게시', '저장된 초안을 입사 예정자에게 공개합니다.', 'contentPublish', '게시 확정', 'data-id="' + x(form.dataset.id) + '" data-base="' + form.dataset.base + '"');
      break;
    }
    case 'contentPublish':
      await perform(action, { id, base: Number(button.dataset.base) }, '게시본이 입사자 화면에 반영되었습니다.', true);
      break;
    case 'orgPreview': {
      const { units, profiles } = state.org.draft ?? state.org.published;
      const list = (parent) => '<ul>' + units.filter(({ parentId }) => parentId === parent).map((unit) => '<li><strong>' + x(unit.name) + '</strong>'
        + profiles.filter((person) => person.orgUnitId === unit.id && person.visible && person.preboarding).map((person) => '<p>' + x(person.name) + ' · ' + x(person.title) + '</p>').join('')
        + (units.some(({ parentId }) => parentId === unit.id) ? list(unit.id) : '') + '</li>').join('') + '</ul>';
      dialog('입사자 조직도 미리보기', '<div class="preview-tree">' + list(null) + '</div>');
      break;
    }
    case 'personPreview': {
      const form = document.querySelector('#org-form');
      if (!form.reportValidity()) break;
      const fields = new FormData(form);
      const publicPerson = fields.has('visible') && fields.has('preboarding');
      const facts = [['역할', 'relation'], ['공개 경력', 'career'], ['현재 업무', 'currentWork'], ['문의 상황', 'askWhen'], ['협업 관계', 'collaboration'], ['첫 만남', 'firstMeeting']];
      dialog('프로필 미리보기', publicPerson ? '<div class="preview-card"><h3>' + x(fields.get('name')) + '</h3><p>' + x(fields.get('title')) + '</p><dl class="profile-facts">'
        + facts.map(([label, name]) => '<div><dt>' + label + '</dt><dd>' + lines(fields.get(name)) + '</dd></div>').join('') + '</dl></div>' : notice('현재 공개 설정으로는 입사자 조직도에 표시되지 않습니다.'));
      break;
    }
    case 'orgPublishPrompt': {
      if (dirty) { notify('편집 내용을 초안으로 먼저 저장해 주세요.', true); break; }
      confirmAction('조직도·프로필 게시', '저장한 조직 구조와 구성원의 공개 설정이 입사자 화면에 함께 적용됩니다.', 'orgPublish', '게시 확정', 'data-base="' + state.org.draft.revision + '"');
      break;
    }
    case 'orgPublish':
      await perform(action, { base: Number(button.dataset.base) }, '조직도와 프로필을 게시했습니다.', true);
      break;
    case 'unitOrder':
      if (dirty) { notify('편집 내용을 초안으로 먼저 저장해 주세요.', true); break; }
      await perform('orgSave', { id, base: Number(button.dataset.base), direction: button.dataset.direction, mode: 'unitOrder' }, '조직 순서를 초안에 저장했습니다.');
      break;
    case 'clock':
      await perform(action, { step }, '가상 시계를 이동했습니다.');
      break;
    case 'resetPrompt':
      confirmAction('가상 데이터를 복원하시겠어요?', '이 시연의 입사·서류·콘텐츠·활동 기록을 선택한 프리셋으로 교체합니다.', 'reset', '복원 확인', 'data-preset="' + preset + '"');
      break;
    case 'reset':
      payroll = false;
      selectedContent = 'principles';
      selectedOrg = 'person-mentor';
      selectedDoc = 'BANK_PROOF';
      docFilter = 'all';
      await perform(action, { preset }, '시연 데이터를 복원했습니다.', true);
      break;
    case 'ojtAssign':
      await perform(action, {}, '입사자에게 첫 업무를 배정했습니다.');
      break;
    case 'ojtResolve':
      await perform(action, { id: Number(id) }, '문의 확인을 기록했습니다.');
      break;
  }
});

app.addEventListener('input', ({ target }) => {
  if (target.closest('form[data-form]')) dirty = true;
});
app.addEventListener('change', async ({ target }) => {
  if (target.id === 'review-mode' || target.id === 'doc-filter') {
    if (target.id === 'review-mode') payroll = target.value === 'payroll';
    else docFilter = target.value;
    dirty = false;
    render();
  } else if (target.dataset.companyCheck) {
    if (!await perform('companyCheck', { id: target.dataset.companyCheck, value: target.checked }, '회사 준비 상태를 기록했습니다.')) target.checked = !target.checked;
  }
});
app.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!form.dataset.form) return;
  event.preventDefault();
  const values = new FormData(form);
  const { id, base, mode, sequence } = form.dataset;
  const decision = event.submitter?.value;
  switch (form.dataset.form) {
    case 'reviewDoc':
      await perform('reviewDoc', { id, sequence: Number(sequence), payroll, decision, reason: values.get('reason') },
        decision === 'approve' ? '검수 확정을 입사자에게 반영했습니다.' : '보완 사유를 입사자에게 전달했습니다.');
      break;
    case 'contentSave': {
      const result = await perform('contentSave', { id, base: Number(base), ...Object.fromEntries(values) }, '회사 콘텐츠를 초안으로 저장했습니다.');
      if (result && id === 'new') { selectedContent = result.content.at(-1).id; render(); }
      break;
    }
    case 'orgSave': {
      const result = await perform('orgSave', { id, base: Number(base), mode, ...Object.fromEntries(values), visible: values.has('visible'), preboarding: values.has('preboarding') }, '조직도 변경을 초안으로 저장했습니다.');
      if (result && id === 'new') { selectedOrg = result.org.draft.units.at(-1).id; render(); }
      break;
    }
    case 'checkin':
      await perform('checkin', { note: values.get('note') }, '출근 확인을 기록했습니다.');
      break;
  }
});
