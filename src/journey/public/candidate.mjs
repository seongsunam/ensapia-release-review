import { app, modal, bindState, x, lines, icon, count, badge, btn, brand, avatar, dialog, notify, meter,
  notice, checked, disabled, stamp, fmtDate, fmtTime, docBadge, empty, offerBadge, ojtLabels, tone, criteria } from './ui.mjs';
import { spacePage, hallPage, placeAll, bindSpace, resetSpace } from './space.mjs';

let state;
let page = 'home';
let openPanel;
// PC 너비에서는 왼쪽 메뉴에 전체 메뉴를, 좁은 화면에서는 하단 탭에 다섯 개만 보여 준다.
const sideSections = (joined) => [
  ['home', '홈', 'home'], ...(joined ? [['onboarding', '온보딩 여정', 'log'], ['space', '디지털 캠퍼스', 'pin'], ['hall', '온보딩 홀', 'building'], ['ojt', '출시 점검 실습', 'work']] : []),
  ['culture', '회사와 근무문화', 'book'], ['org', '조직도·사람들', 'people'], ['docs', '서류·정보 제출', 'file'], ['first', '첫 출근 안내', 'cal'], ['welcome', '환영 안내', 'info'],
];
let profileSearch = '';
let practiceDraft = null;
let sendingPractice = false;
const expanded = new Set(['company']);
const preSections = [
  ['home', '홈', 'home'], ['culture', '회사', 'book'], ['org', '조직도', 'people'],
  ['docs', '서류', 'file'], ['first', '첫 출근', 'cal'],
];
const postSections = [
  ['home', '홈', 'home'], ['onboarding', '여정', 'log'], ['space', '캠퍼스', 'pin'],
  ['ojt', '실습', 'work'], ['culture', '회사', 'book'],
];
const inviteParameter = new URLSearchParams(location.search).get('invite');
const inviteVersion = () => inviteParameter === null ? state.inviteVersion : Number(inviteParameter);
const contact = () => x(state.journey.contact);
const tile = (symbol, color = '') => '<span class="tile ' + color + '">' + icon(symbol) + '</span>';
const dateTag = () => x(fmtDate(state.journey.joinAt)) + ' ' + x(fmtTime(state.journey.joinAt));
const labelPage = (title, description) => '<div class="mobile-page-head"><h1>' + title + '</h1><p>' + description + '</p></div>';
const navLink = (id, name, glyph) => '<a href="#' + id + '" ' + (page === id ? 'aria-current="page"' : '') + '>' + icon(glyph, 21) + '<span>' + name + '</span></a>';
const buttonAction = (name, label, variant, attrs = '') => btn(label, 'data-action="' + name + '" ' + attrs, variant);

function offer() {
  const old = inviteVersion() !== state.inviteVersion && state.inviteVersion > 0;
  const active = state.offer === 'invited' && !old;
  const statuses = {
    unimported: ['입사 안내를 기다리고 있어요', '회사 담당자가 모의 초대를 보내면 이 화면에서 안내를 확인할 수 있어요.'],
    review: ['입사 안내를 준비하고 있어요', '회사 담당자의 발송 승인이 끝나면 입사 의사를 남길 수 있어요.'],
    invited: ['정하람님, 합격을 축하드려요', '입사 의사를 남기면 첫 출근에 필요한 준비를 시작할 수 있어요.'],
    declined: ['입사 거절이 기록되었어요', '안내에 대해 궁금한 점이 있다면 인사팀에 문의해 주세요.'],
    expired: ['응답 기한이 지났어요', '새 안내가 필요하다면 인사팀에 문의해 주세요.'],
  };
  const [title, description] = old
    ? ['이전 입사 안내예요', '새로 받은 안내에서 입사 의사를 확인해 주세요.']
    : statuses[state.offer];
  return '<section class="offer-hero"><span class="tile">' + icon('mail', 25) + '</span><h1>' + title + '</h1><p>' + description + '</p></section>'
    + (active ? '<section class="card stack offer-card"><h2>입사 예정 정보</h2>'
      + '<dl class="key-values"><div><dt>회사 · 직무</dt><dd>ENSAPIA · 디지털 월드 운영팀</dd></div><div><dt>입사 예정</dt><dd>' + dateTag() + '</dd></div><div><dt>수락 기한</dt><dd>' + x(stamp(state.offerDeadline)) + '</dd></div></dl>'
      + '<form data-form="offer" class="stack"><label class="checkline"><input required type="checkbox" name="confirmed">입사 의사를 확인했어요</label>'
      + '<label class="field">가상 이름 서명<select name="signature" required><option value="">가상 이름 선택</option><option value="demo">정하람 (가상)</option></select></label>'
      + '<button class="btn primary" type="submit">입사 수락</button></form>'
      + buttonAction('declinePrompt', '입사 거절', 'ghost')
      + '<p class="muted small">입사 의사 확인용 모의 서명입니다. 근로계약은 별도 절차입니다.</p></section>' : '')
    + '<div class="help-card">' + tile('help') + '<div><strong>입사 담당 인사팀</strong>' + contact() + '</div></div>';
}

// 입사 전 할 일은 서류와 환영 선택뿐이고, 회사·조직도·첫 출근은 읽어 두는 안내다.
function preboardingNext() {
  const docs = state.documents.filter((doc) => doc.requested);
  const revise = docs.find((doc) => doc.state === 'revision_requested');
  const missing = docs.find((doc) => doc.state === 'requested');
  const [read, total] = state.progress.content;
  if (revise) return ['docs', '서류를 보완해 주세요', revise.name + ' · 담당자가 보완 사유를 남겼어요.', '보완하러 가기', 'action'];
  if (missing) return ['docs', '서류를 제출해 주세요', missing.name + (docs.filter((doc) => doc.state === 'requested').length > 1 ? ' 외 ' + (docs.filter((doc) => doc.state === 'requested').length - 1) + '건이 남았어요.' : '이 남았어요.'), '서류 제출하기', 'action'];
  if (!state.welcomeKit) return ['welcome', '환영 안내를 골라 주세요', '첫 주에 받을 안내 자료를 선택해요.', '선택하러 가기', 'action'];
  if (read < total) return ['culture', '회사 소개를 읽어 보세요', '읽지 않은 글이 ' + (total - read) + '개 있어요.', '읽으러 가기', 'info'];
  if (state.progress.first[0] < state.progress.first[1]) return ['first', '첫 출근 준비를 확인해요', '출근 시간, 장소, 지참물을 체크해요.', '확인하러 가기', 'info'];
  if (state.progress.docs[0] < state.progress.docs[1]) return ['docs', '서류 검수를 기다리고 있어요', '담당자가 확인하면 알려 드려요.', '서류 상태 보기', 'waiting'];
  return ['first', '입사 준비를 마쳤어요', '첫 출근 날 웰컴 로비에서 만나요.', '첫 출근 안내 보기', 'done'];
}

function nextCard([href, title, description, label, toneName], eyebrow = '지금 할 일') {
  return '<section class="next-card ' + toneName + '"><small>' + eyebrow + '</small><h2>' + x(title) + '</h2><p>' + x(description) + '</p><a class="btn primary" href="#' + href + '">' + label + '</a></section>';
}

function courseNext() {
  const next = state.course.next;
  if (!next) return ['onboarding', '첫 주 온보딩을 완주했어요', '남은 일정은 여정 지도에서 확인해요.', '여정 지도 보기', 'done'];
  const where = { hall: ['hall', '온보딩 홀 입장'], tour: ['space', '캠퍼스 둘러보기'], mission: ['space', '캠퍼스에서 시작'], review: ['ojt', '실습 열기'] }[next.how];
  const waiting = next.how === 'review' && state.ojt.state === 'unassigned';
  return [waiting ? 'space' : where[0], next.title, next.where + ' · ' + next.minutes + '분' + (waiting ? ' · 멘토가 과제를 배정하면 시작할 수 있어요.' : next.status === 'action' ? ' · 운영자가 보완을 요청했어요.' : ''), waiting ? '그동안 캠퍼스 둘러보기' : where[1], next.status === 'action' ? 'action' : 'info'];
}

function home() {
  const calendarDay = (time) => new Date(time + 9 * 3_600_000).toISOString().slice(0, 10);
  const days = (Date.parse(calendarDay(state.journey.joinAt)) - Date.parse(calendarDay(state.now))) / 86_400_000;
  const progress = state.progress;
  const joined = Boolean(state.firstDay.checkinAt);
  const tasks = [progress.docs[1] - progress.docs[0] === 0, Boolean(state.welcomeKit)];
  const stateOf = (pair, action) => pair[0] >= pair[1] ? 'done' : action ? 'action' : 'info';
  const items = [
    ['culture', '회사와 근무문화', '회사 소개, 서비스, 가치, 복지', 'book', progress.content, '읽음', stateOf(progress.content)],
    ['org', '조직도·사람들', '팀과 담당자, 도움받을 사람 찾기', 'people', progress.org, '열람', stateOf(progress.org)],
    ['docs', '서류·정보 제출', '제출한 항목과 검수 상태 확인', 'file', progress.docs, '검수', stateOf(progress.docs, true)],
    ['first', '첫 출근 안내', '출근 위치, 일정, 준비물 확인', 'cal', progress.first, '확인', stateOf(progress.first)],
    ['welcome', '환영 안내', '첫 주에 받을 환영 자료 살펴보기', 'info', [Number(Boolean(state.welcomeKit)), 1], '선택', state.welcomeKit ? 'done' : 'action'],
  ];
  return '<section class="candidate-hero"><div class="hero-copy"><span class="hero-eyebrow">디지털 월드 운영팀 · 정하람님</span><h1>' + (joined ? '첫 주, 함께 걸어요.' : '입사 전, 한 걸음씩.') + '</h1><div class="hero-date">' + icon('cal', 17) + dateTag() + ' 첫 출근</div></div>'
    + '<span class="day-tag">' + (days ? 'D' + (days > 0 ? '−' : '+') + Math.abs(days) : '입사일') + '</span><div class="radar" aria-hidden="true"></div></section>'
    + (joined ? nextCard(courseNext(), '온보딩 · 지금 할 일')
      + '<section class="card stack"><div class="row spread"><h2>첫 주 필수 활동</h2><b>' + count(state.course.progress) + '</b></div>' + meter(state.course.progress)
      + '<div class="row wrap"><a class="btn secondary" href="#onboarding">여정 지도</a><a class="btn secondary" href="#space">디지털 캠퍼스</a></div></section>'
      : nextCard(preboardingNext()))
    + '<section class="journey"><div class="row spread section-line"><h2>나의 입사 준비</h2><span class="row">' + badge('내 할 일 ' + tasks.filter(Boolean).length + '/' + tasks.length, tasks.every(Boolean) ? 'green' : 'amber') + offerBadge(state.offer) + '</span></div>'
    + '<div class="journey-list">' + items.map(([id, title, description, symbol, pair, label, itemState], index) =>
      '<a href="#' + id + '" class="journey-card ' + itemState + '">' + tile(itemState === 'done' ? 'check' : symbol, 'tile-' + index) + '<span class="journey-copy"><strong>' + title + '</strong><span>' + description + '</span></span><span class="journey-count"><b>' + count(pair) + '</b><span>' + label + '</span></span></a>').join('') + '</div></section>'
    + '<div class="help-card">' + tile('help') + '<div><strong>입사 준비에 도움이 필요해요</strong><span>인사팀 · ' + contact() + '</span></div></div>'
    + '<p class="small muted source-note">' + x(state.sourceNote) + '</p>';
}

function culture() {
  return labelPage('회사와 근무문화', '팀에서 쓰는 표현과 일하는 기준을 미리 확인해요.')
    + '<div class="progress-card row spread"><div><strong>회사 소개 읽음</strong>' + meter(state.progress.content) + '</div><b>' + count(state.progress.content) + '</b></div>'
    + notice(x(state.sourceNote)) + '<div class="stack tight content-list">'
    + state.content.map((item) => '<details class="card disclosure" data-section="' + x(item.id) + '"' + (expanded.has(item.id) ? ' open' : '') + '><summary>'
      + tile(item.read ? 'check' : 'book', item.read ? 'tile-1' : '') + '<span><small>' + x(item.section) + '</small><strong>' + x(item.title) + '</strong></span>' + icon('chevron', 16) + '</summary>'
      + '<div class="disclosure-body"><p>' + lines(item.body) + '</p><p class="small muted">디지털 월드 운영팀 · v' + item.version + ' · ' + x(fmtDate(item.at)) + ' 게시</p>'
      + buttonAction('read', item.read ? '읽음 확인' : '읽었어요', 'secondary', 'data-id="' + x(item.id) + '" data-version="' + item.version + '"' + disabled(item.read)) + '</div></details>').join('') + '</div>';
}

function personCard(person, index) {
  return '<button class="person-card" data-action="person" data-id="' + x(person.id) + '" data-focus-key="' + x(person.id) + '" aria-label="' + x(person.name) + ' 프로필">'
    + avatar(person.name, index) + '<span><strong>' + x(person.name) + '</strong><small>' + x(person.title) + '</small></span>' + badge(person.relation, 'blue') + '</button>';
}

function renderPeople() {
  const { units, profiles } = state.org;
  const search = profileSearch.trim().toLowerCase();
  if (search) {
    const matches = profiles.filter((person) => [person.name, person.title, person.relation, units.find(({ id }) => id === person.orgUnitId)?.name].join(' ').toLowerCase().includes(search));
    return matches.length ? '<div class="stack tight">' + matches.map(personCard).join('') + '</div>' : empty('검색 결과가 없어요', '이름, 팀 또는 관계를 다시 확인해 주세요.', 'search');
  }
  const node = (unit) => {
    const children = units.filter(({ parentId }) => parentId === unit.id);
    const people = profiles.filter(({ orgUnitId }) => orgUnitId === unit.id);
    return '<details class="org-node" data-section="' + x(unit.id) + '"' + (expanded.has(unit.id) ? ' open' : '') + '>'
      + '<summary>' + icon(unit.parentId ? 'people' : 'building', 17) + '<strong>' + x(unit.name) + '</strong>'
      + (people.length ? '<small>' + people.length + '명</small>' : '') + icon('chevron', 16) + '</summary>'
      + '<div class="org-branch">' + people.map((person) => personCard(person, profiles.indexOf(person))).join('')
      + children.map(node).join('') + (!children.length && !people.length ? '<p class="small muted org-empty">입사 전 공개된 프로필이 없어요.</p>' : '') + '</div></details>';
  };
  return '<div class="org-tree">' + units.filter(({ parentId }) => !parentId).map(node).join('') + '</div>';
}

function org() {
  return labelPage('조직도·사람들', '팀을 펼쳐서 함께 일할 사람과 문의할 곳을 찾아보세요.')
    + '<label class="search">' + icon('search', 18) + '<input id="profile-search" aria-label="이름, 팀, 관계 검색" placeholder="이름, 팀, 관계 검색" value="' + x(profileSearch) + '"></label>'
    + '<div class="row spread section-line org-label"><h2>ENSAPIA 조직도</h2>' + badge('공개 프로필 ' + state.org.profiles.length + '명', 'blue') + '</div>'
    + '<div id="org-results">' + renderPeople() + '</div>';
}

function docList() {
  return labelPage('서류·정보 제출', '가상 샘플로 제출하고 담당자의 검수 결과를 확인해요.')
    + '<div class="document-summary"><div><strong>' + count(state.progress.submitted) + '</strong><span>제출·확인</span></div><div><strong>' + count(state.progress.docs) + '</strong><span>검수·확정</span></div></div>'
    + '<div class="stack tight">' + state.documents.map((doc) => '<button class="mobile-doc" data-action="doc" data-id="' + doc.id + '" data-focus-key="' + doc.id + '">'
      + tile(doc.id === 'BADGE_PHOTO' ? 'people' : 'file') + '<span class="mobile-doc-copy"><strong>' + x(doc.name) + '</strong>'
      + '<small>' + (doc.reason ? '보완 사유 확인 후 다시 제출' : doc.state === 'existing_verified' ? '채용 단계 확인본 사용' : doc.existing ? 'ATS 제출본 확인 가능' : doc.requiredLevel === 'conditional_experienced' ? '경력직 조건부' : doc.notice ? '조건부 · 법무 검토 예시' : '제출 기한 ' + x(fmtDate(doc.due))) + '</small></span>'
      + docBadge(doc.state) + '</button>').join('') + '</div>';
}

function firstDay() {
  const first = state.firstDay;
  const pending = state.progress.docs[1] - state.progress.docs[0];
  const buddy = state.org.profiles.find(({ id }) => id === first.welcomeBuddyProfileId);
  return labelPage('첫 출근 안내', '첫날 필요한 위치, 일정, 지참물을 미리 확인해요.')
    + '<section class="card stack first-card"><h2>' + dateTag() + '</h2><div class="info-line">' + icon('pin', 19) + '<div><strong>' + x(first.place) + '</strong><p>가상 스튜디오 안내데스크에서 첫날 일정을 확인해요.</p></div></div>'
    + '<div class="info-line">' + icon('work', 19) + '<div><strong>' + x(first.dressCode) + '</strong><p>일정 메모용 필기구를 챙겨 주세요.</p></div></div>'
    + '<div class="info-line">' + icon('people', 19) + '<div><strong>' + (buddy ? '버디 ' + x(buddy.name) : '버디는 첫날 안내해요') + '</strong><p>12:00 버디와 점심 · 문의 ' + contact() + '</p></div></div></section>'
    + (pending ? notice('검수 미완료 서류가 ' + pending + '건 있어요. <a href="#docs" class="text-link">서류 상태 보기</a>', 'warn') : '')
    + '<section class="card stack"><h2>첫날 일정</h2><ol class="schedule">' + first.schedule.map(({ at, item }) => '<li><time>' + x(at) + '</time><span>' + x(item) + '</span></li>').join('') + '</ol></section>'
    + '<section class="card stack"><h2>내 준비 체크리스트</h2>' + first.candidateChecks.map(({ id, title }) => '<label class="checkline"><input type="checkbox" data-first-check="' + id + '"' + checked(first.candidateDone[id]) + '>' + x(title) + '</label>').join('') + '</section>'
    + '<section class="card stack"><div class="row spread"><h2>회사 준비</h2>' + badge(count(first.companyProgress) + ' 완료', 'blue') + '</div><p class="muted">인사팀·IT·총무·현업이 일정, 업무 계정, 좌석·장비, 사원증과 멘토를 준비해요.</p>'
    + '<p class="small">' + (first.checkinAt ? 'HR 출근 확인 · ' + x(stamp(first.checkinAt)) : '출근 기록은 입사 당일 인사팀에서 확인해요.') + '</p>'
    + (first.checkinAt ? '<a class="btn secondary full" href="#onboarding">온보딩 여정 열기</a>' : '') + '</section>';
}

function welcome() {
  const choices = [['digital', '디지털 월드 안내 카드'], ['studio', '스튜디오 첫날 안내 카드'], ['skip', '나중에 살펴보기']];
  return labelPage('환영 안내', '첫 주에 사용할 가상 안내 자료를 선택할 수 있어요.')
    + '<section class="card stack first-card"><h2>ENSAPIA에서의 첫 주</h2><p class="muted">선택한 자료는 이 시연에서만 표시돼요.</p>'
    + choices.map(([id, title]) => buttonAction('welcomeKit', x(title) + (state.welcomeKit === id ? ' · 선택함' : ''),
      state.welcomeKit === id ? 'primary' : 'secondary', 'data-id="' + id + '"')).join('')
    + (state.firstDay.checkinAt ? '<a class="btn primary" href="#onboarding">온보딩 여정 열기</a>' : '<a class="btn secondary" href="#first">첫 출근 안내로 돌아가기</a>') + '</section>';
}

const statusLabel = { done: ['완료', 'green'], waiting: ['확인 대기', 'blue'], action: ['보완 요청', 'amber'], in_progress: ['진행 중', 'amber'], todo: ['시작 전', 'neutral'] };
const activityLink = (activity) => ({ hall: ['hall', '온보딩 홀 입장'], tour: ['space', '캠퍼스 열기'], mission: ['space', '캠퍼스에서 시작'], visit: ['space', '캠퍼스 열기'], review: ['ojt', '실습 열기'] }[activity.how]);

function legs() {
  const course = state.course;
  const current = course.stages.find((stage) => stage.activities.some((activity) => activity.id === course.next?.id))?.id;
  const stageLegs = course.stages.map((stage) => {
    const required = stage.activities.filter((activity) => activity.required);
    const done = required.filter((activity) => activity.status === 'done').length;
    return { ...stage, code: { day1: 'D1', week1: 'W1', month1: '1M', month2: '6W', month3: '3M' }[stage.id], count: [done, required.length],
      state: done === required.length ? 'done' : stage.id === current ? 'current' : stage.upcoming ? 'upcoming' : 'open' };
  });
  return [{ id: 'pre', code: 'PRE', name: '입사 준비', when: '입사 전', state: 'done', count: state.progress.docs, activities: [] }, ...stageLegs,
    { id: 'goal', code: '★', name: '수습 완주', when: '입사 3개월', state: 'upcoming', count: [0, 0], activities: [] }];
}

function legDetail(leg) {
  const rows = leg.id === 'pre'
    ? [['서류 검수', count(state.progress.docs)], ['회사 소개 읽음', count(state.progress.content)], ['첫 출근 확인', state.firstDay.checkinAt ? '완료' : '대기']].map(([name, value]) => '<li><span><strong>' + name + '</strong></span>' + badge(value, 'green') + '</li>').join('')
    : leg.id === 'goal' ? '<li><span><strong>3개월 차 발표로 수습을 마쳐요</strong><small>2022년 일본 법인 핸드북의 구조를 본뜬 가상 일정이에요.</small></span></li>'
      : leg.activities.map((activity) => { const link = activityLink(activity); const [label, color] = statusLabel[activity.status];
        return '<li><span><strong>' + x(activity.title) + '</strong><small>' + x(activity.where) + (activity.minutes ? ' · ' + activity.minutes + '분' : '') + (activity.required ? '' : ' · 선택') + (activity.how === 'attendance' ? ' · 담당자가 참석을 확인해요' : '') + '</small></span>'
          + (link && activity.status !== 'done' ? '<a class="btn secondary" href="#' + link[0] + '">' + link[1] + '</a>' : badge(activity.status === 'waiting' && leg.upcoming ? '예정' : label, color)) + '</li>'; }).join('');
  dialog(leg.code + ' · ' + leg.name, '<div class="stack"><div class="leg-ticket"><div><small>언제</small><strong>' + x(leg.when) + '</strong></div><div><small>필수 진행</small><strong>' + count(leg.count) + '</strong></div></div><ul class="leg-rows">' + rows + '</ul></div>', 'bottom-sheet');
}

function onboarding() {
  const course = state.course;
  const list = legs();
  const point = (index) => [6 + index * (88 / (list.length - 1)), 62 - Math.sin(index / (list.length - 1) * Math.PI) * 38];
  const reached = Math.max(0, list.findIndex((leg) => leg.state === 'current' || leg.state === 'open'));
  const trail = (items) => items.map((_, index) => point(index).join(',')).join(' ');
  const groups = [['오전', (at) => at < '12:00'], ['점심', (at) => at >= '12:00' && at < '13:30'], ['오후', (at) => at >= '13:30']];
  return labelPage('온보딩 여정', '입사 전 준비부터 3개월 차 수습 발표까지의 길이에요.')
    + (course.complete ? '<section class="celebrate"><span aria-hidden="true">🎉</span><div><strong>첫 주 온보딩을 완주했어요</strong><p>필수 활동 ' + count(course.progress) + '을 모두 마쳤어요. 다음은 1개월 차 멘토 면담이에요.</p></div></section>' : nextCard(courseNext(), '지금 할 일'))
    + '<section class="card stack route-card"><div class="row spread"><h2>여정 지도</h2>' + badge('첫 주 필수 ' + count(course.progress), course.complete ? 'green' : 'blue') + '</div>'
    + '<div class="route" data-route><svg viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><polyline class="route-track" points="' + trail(list) + '"/><polyline class="route-trail" points="' + trail(list.slice(0, reached + 1)) + '"/></svg>'
    + list.map((leg, index) => '<button type="button" class="beacon ' + leg.state + '" data-action="leg" data-id="' + leg.id + '" data-focus-key="leg-' + leg.id + '" data-x="' + point(index)[0] + '" data-y="' + (point(index)[1] / 70 * 100) + '" aria-label="' + x(leg.name) + ', ' + { done: '완료', current: '진행 중', open: '남은 활동 있음', upcoming: '예정' }[leg.state] + '">'
      + '<span class="beacon-dot">' + (leg.state === 'done' ? icon('check', 13) : leg.state === 'open' ? '!' : '') + '</span><span class="beacon-code">' + leg.code + '</span></button>').join('') + '</div>'
    + '<p class="small muted">지점을 누르면 활동을 볼 수 있어요. ←/→ 키로도 이동해요.</p></section>'
    + '<section class="card stack"><h2>단계별 활동</h2>' + list.filter((leg) => leg.activities.length).map((leg) => '<details class="guide"' + (['current', 'open'].includes(leg.state) ? ' open' : '') + '><summary>' + x(leg.name) + ' · ' + x(leg.when) + ' ' + badge(leg.upcoming && leg.state !== 'done' ? '예정' : count(leg.count), leg.state === 'done' ? 'green' : 'neutral') + '</summary><ul class="leg-rows">'
      + leg.activities.map((activity) => '<li><span><strong>' + x(activity.title) + '</strong><small>' + x(activity.where) + (activity.required ? '' : ' · 선택') + '</small></span>' + badge(leg.upcoming && activity.status === 'waiting' ? '예정' : statusLabel[activity.status][0], statusLabel[activity.status][1]) + '</li>').join('') + '</ul></details>').join('') + '</section>'
    + '<section class="card stack"><h2>첫날 일정</h2>' + groups.map(([name, match]) => { const slots = state.firstDay.schedule.filter(({ at }) => match(at));
      return slots.length ? '<div class="day-group"><small>' + name + '</small><ol class="schedule">' + slots.map(({ at, item }) => '<li><time>' + x(at) + '</time><span>' + x(item) + '</span></li>').join('') + '</ol></div>' : ''; }).join('') + '</section>';
}

const practiceFields = [['environment', '테스트 환경'], ['steps', '재현 절차'], ['observed', '관찰 결과'], ['impact', '사용자 영향']];

function ojt() {
  const task = state.ojt;
  const values = practiceDraft ?? task.fields ?? {};
  return labelPage('입사 후 첫 업무', '문하진 멘토와 가상 출시 점검 보고서를 작성해요.')
    + '<section class="card stack"><div class="row spread"><h2>아바타 상점 출시 전 점검</h2>' + badge(ojtLabels[task.state], tone(task.state)) + '</div>'
    + '<ul class="details-list">' + criteria.map((item) => '<li>' + item + '</li>').join('') + '</ul>'
    + (task.reportId ? '<p class="muted">연결된 출시 점검 보고서 · ' + x(task.reportId) + ' · v' + task.version + '</p>' : '')
    + (task.feedback ? notice('운영자 피드백 · ' + x(task.feedback), 'warn') : '')
    + (['assigned', 'revision'].includes(task.state) ? '<form data-form="ojt" class="stack">'
      + practiceFields.map(([key, label]) => '<label class="field">' + label + '<textarea name="' + key + '" rows="3" maxlength="4000">' + x(values[key]) + '</textarea></label>').join('')
      + '<div class="row wrap">' + buttonAction('practiceSample', task.state === 'revision' ? '보완 샘플 채우기' : '시연 샘플 채우기', 'secondary')
      + '<button class="btn primary" type="submit"' + disabled(sendingPractice) + '>' + (task.state === 'revision' ? '실습 보고서 재제출' : '실습 보고서 제출') + '</button></div></form>' : '') + '</section>'
    + '<section class="card stack"><h2>업무 가이드 · 모의</h2><details class="guide"><summary>재현 절차는 어떻게 적나요?</summary><p>상점을 열고, 시즌 배경을 미리 보고, 목록으로 돌아와 버튼 위치를 확인한 순서를 적으세요.</p><p class="small muted">가상 출시 점검 가이드 · 필수 기재 항목</p></details>'
    + '<form data-form="inquiry" class="stack"><label class="field">담당자에게 물어보기<select name="topic"><option>근거가 없는 질문</option><option>테스트 환경·재현 조건 관련 질문</option></select></label><button class="btn secondary">멘토에게 연결</button></form>'
    + task.inquiries.map((item) => '<div class="row spread small">' + x(item.topic) + badge(item.status, 'blue') + '</div>').join('') + '</section>';
}

function render() {
  const ready = state.offer === 'accepted' && inviteVersion() === state.inviteVersion;
  const joined = Boolean(state.firstDay?.checkinAt && state.course);
  const routes = { home, culture, org, docs: docList, first: firstDay, welcome, ...(joined ? { onboarding, ojt, space: spacePage, hall: hallPage } : {}) };
  const hash = location.hash.slice(1);
  page = Object.hasOwn(routes, hash) ? hash : 'home';
  const active = document.activeElement?.dataset.focusKey;
  const sections = joined ? postSections : preSections;
  app.innerHTML = '<div class="candidate-shell' + (['space', 'hall'].includes(page) && ready ? ' wide' : '') + (ready ? '' : ' solo') + '"><header class="candidate-top"><div class="brand">' + brand() + '</div>' + badge('가상 데모', 'blue') + '</header>'
    + (ready ? '<nav class="side-nav" aria-label="입사 예정자 전체 메뉴"><p class="side-who"><strong>정하람님</strong><span>디지털 월드 운영팀 · ' + (joined ? '온보딩 중' : '입사 준비 중') + '</span></p>'
      + sideSections(joined).map(([id, name, glyph]) => navLink(id, name, glyph)).join('') + '<p class="side-help">' + icon('help', 16) + '<span>인사팀 · ' + contact() + '</span></p></nav>' : '')
    + '<main class="candidate-main page-' + (ready ? page : 'offer') + '" id="main">' + (ready ? routes[page]() : offer()) + '</main>'
    + (ready ? '<nav class="bottom-nav" aria-label="입사 예정자 메뉴">' + sections.map(([id, name, glyph]) => navLink(id, name, glyph)).join('') + '</nav>' : '') + '</div>';
  placeAll();
  if (active && !modal.open) document.querySelector('[data-focus-key="' + CSS.escape(active) + '"]')?.focus({ preventScroll: true });
}

function personDetail(id) {
  const person = state.org?.profiles.find((item) => item.id === id);
  if (!person) return false;
  const unit = state.org.units.find(({ id }) => id === person.orgUnitId);
  const backup = state.org.profiles.find(({ id }) => id === person.backupContactId);
  const facts = [
    ['공개 경력', person.career], ['현재 담당 업무', person.currentWork], ['이럴 때 물어보세요', person.askWhen],
    ['협업 관계', person.collaboration], ['첫 만남', person.firstMeeting], ['부재 시 문의', backup?.name ?? '인사팀 공용 문의처'],
  ];
  dialog(person.name + ' 프로필', '<div class="profile-head">' + avatar(person.name, state.org.profiles.indexOf(person), 'large-avatar')
    + '<div><strong>' + x(person.name) + '</strong><p>' + x(person.title) + ' · ' + x(unit?.name) + '</p>' + badge(person.relation, 'blue') + '</div></div>'
    + '<dl class="profile-facts">' + facts.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + lines(value) + '</dd></div>').join('') + '</dl>', 'bottom-sheet');
  return true;
}

function badgePreview(sample = '') {
  return '<div class="id-preview">' + avatar('정하람', /시연-B/.test(sample) ? 3 : 0, 'large-avatar') + '<div><small>ENSAPIA · 사원증 미리보기</small><strong>정하람</strong><span>디지털 월드 운영팀 · DEMO-0001</span></div></div>';
}

function docDetail(doc) {
  const actionable = doc.requested && ['requested', 'revision_requested'].includes(doc.state);
  let form = '';
  if (actionable && doc.existing) {
    form = '<p>채용 때 확인된 학력 서류가 있어요. 기존 제출본을 확인하면 준비가 완료됩니다.</p>'
      + buttonAction('useExisting', '기존 ATS 제출본 확인', 'primary');
  } else if (actionable) {
    let input;
    if (doc.id === 'PRIVACY') {
      input = '<p class="small">입사 일정 안내, 서류 검수, 계정과 사원증 준비를 위해 항목별로 사용 목적과 접근 범위를 지정합니다. 데모에서는 확인 여부만 기록해요.</p>'
        + '<label class="checkline"><input type="checkbox" name="confirmed" required>처리 목적과 안내를 확인했어요</label>'
        + '<label class="checkline"><input type="checkbox" name="optional">입사 만족도 설문 안내를 받는 데 동의해요 (선택)</label>';
    } else if (doc.id === 'EMERGENCY_CONTACT') {
      input = '<label class="field">가상 비상연락처<select name="confirmed" required><option value="">샘플 선택</option><option value="demo">보호자 A · 가족 · 예시 연락처</option></select></label>';
    } else {
      input = '<label class="field">첨부할 가상 샘플<select name="sampleIndex" required><option value="">샘플 선택</option>'
        + doc.samples.map((name, index) => '<option value="' + index + '">' + x(name) + '</option>').join('') + '</select></label>';
    }
    form = '<form data-form="document" class="stack">' + input + '<button type="submit" class="btn primary">'
      + icon('upload', 17) + (doc.state === 'revision_requested' ? '가상 샘플 다시 제출' : '가상 제출') + '</button></form>'
      + (doc.id === 'CAREER_CERT' ? buttonAction('exempt', '경력 제출 해당 없음', 'ghost') : '');
  } else if (doc.state === 'not_requested') {
    form = '<p class="small muted">담당자가 시연용으로 요청하면 제출할 수 있어요.</p>'
      + buttonAction('samplePreview', '가상 샘플 미리보기', 'secondary', 'data-id="' + doc.id + '"');
  }
  dialog(doc.name, '<div class="stack"><div class="row spread">' + docBadge(doc.state) + '<span class="small muted">기한 ' + x(stamp(doc.due)) + '</span></div>'
    + '<p>' + x(doc.purpose) + '</p>' + (doc.notice ? notice(x(doc.notice) + ' · 가상 샘플만 사용해요.', 'warn') : '')
    + (doc.reason ? notice('<strong>담당자 보완 사유</strong><br>' + lines(doc.reason), 'warn') : '')
    + (doc.lastSample ? '<div class="sample-file">' + icon('file', 18) + '<span>' + x(doc.lastSample) + ' · v' + doc.version + '</span></div>' : '')
    + (doc.id === 'BADGE_PHOTO' ? '<div id="badge-preview">' + badgePreview(doc.lastSample) + '</div>' : '') + form + '</div>', 'bottom-sheet');
}

const send = bindState('candidate', (snapshot) => {
  const previous = state;
  if (previous && (previous.offer !== snapshot.offer || previous.ojt?.reportId !== snapshot.ojt?.reportId || previous.ojt?.version !== snapshot.ojt?.version)) practiceDraft = null;
  if (previous && snapshot.revision < previous.revision) resetSpace();
  if (previous?.firstDay?.checkinAt && !snapshot.firstDay?.checkinAt) resetSpace();
  state = snapshot;
  render();
  if (modal.open && openPanel?.type === 'person') {
    if (!state.org?.profiles.some(({ id }) => id === openPanel.id)) modal.close();
    else if (previous?.org?.version !== state.org.version) personDetail(openPanel.id);
  }
  if (modal.open && openPanel?.type === 'doc') {
    const doc = state.documents?.find(({ id }) => id === openPanel.id);
    if (!doc) modal.close();
    else if (previous?.documents?.find(({ id }) => id === doc.id)?.sequence !== doc.sequence) docDetail(doc);
  }
});

bindSpace({ send: (...args) => send(...args), getState: () => state, render: () => render() });

window.addEventListener('hashchange', () => {
  if (!state) return;
  if (modal.open) modal.close();
  render();
  window.scrollTo(0, 0);
});
app.addEventListener('toggle', ({ target }) => {
  if (!target.dataset.section) return;
  if (target.open) expanded.add(target.dataset.section);
  else expanded.delete(target.dataset.section);
}, true);
app.addEventListener('input', (event) => {
  const practiceForm = event.target.closest('[data-form="ojt"]');
  if (practiceForm) practiceDraft = Object.fromEntries(new FormData(practiceForm));
  if (event.target.id !== 'profile-search') return;
  profileSearch = event.target.value;
  document.querySelector('#org-results').innerHTML = renderPeople();
});
app.addEventListener('change', async ({ target }) => {
  if (!target.dataset.firstCheck) return;
  if (!await send('candidateCheck', { id: target.dataset.firstCheck, value: target.checked })) target.checked = !target.checked;
});
modal.addEventListener('change', ({ target }) => {
  if (openPanel?.id !== 'BADGE_PHOTO' || target.name !== 'sampleIndex' || target.value === '') return;
  const doc = state.documents.find(({ id }) => id === openPanel.id);
  modal.querySelector('#badge-preview').innerHTML = badgePreview(doc.samples[Number(target.value)]);
});

async function submitDoc(data) {
  const doc = state.documents.find(({ id }) => id === openPanel.id);
  if (await send('submitDoc', { id: doc.id, sequence: doc.sequence, ...data })) {
    modal.close();
    notify(data.mode === 'existing' ? '기존 ATS 제출본 확인을 완료했어요.' : '제출 내용을 담당자에게 전달했어요.');
  }
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id, version } = button.dataset;
  if (action === 'declinePrompt') {
    dialog('입사를 거절하시겠어요?', '<div class="stack"><p>가상 안내에 거절 응답이 기록돼요.</p>' + buttonAction('decline', '거절 기록', 'danger') + '</div>');
  } else if (action === 'decline') {
    if (await send('decline', { inviteVersion: inviteVersion() })) modal.close();
  } else if (action === 'read') {
    if (await send('read', { id, version: Number(version) })) notify('읽음으로 표시했어요.');
  } else if (action === 'person') {
    openPanel = { type: 'person', id };
    if (personDetail(id)) send('profileOpen', { id });
  } else if (action === 'doc') {
    openPanel = { type: 'doc', id };
    docDetail(state.documents.find((item) => item.id === id));
  } else if (action === 'samplePreview') {
    const doc = state.documents.find((item) => item.id === id);
    dialog('가상 샘플 미리보기', '<div class="sample-preview">' + icon('file', 34) + '<strong>' + x(doc.samples[0]) + '</strong><p>시연용 파일명 · 개인정보와 이미지가 없는 예시</p></div>', 'bottom-sheet');
  } else if (action === 'useExisting' || action === 'exempt') {
    await submitDoc({ mode: action === 'useExisting' ? 'existing' : 'exempt' });
  } else if (action === 'welcomeKit') {
    if (await send('welcomeKit', { choice: id })) notify('환영 안내 선택을 저장했어요.');
  } else if (action === 'leg') {
    legDetail(legs().find((leg) => leg.id === id));
  } else if (action === 'practiceSample') {
    practiceDraft = { ...state.ojt.samples[state.ojt.state === 'revision' ? 'revision' : 'initial'] };
    for (const element of document.querySelectorAll('[data-form="ojt"] textarea')) element.value = practiceDraft[element.name];
  }
});

document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!form.dataset.form) return;
  event.preventDefault();
  const data = new FormData(form);
  switch (form.dataset.form) {
    case 'offer':
      if (await send('accept', { inviteVersion: inviteVersion(), confirmed: data.has('confirmed') && data.get('signature') === 'demo' })) {
        if (location.hash && location.hash !== '#home') location.hash = 'home';
        notify('입사 수락이 기록됐어요.');
      }
      break;
    case 'document':
      await submitDoc({ sampleIndex: data.has('sampleIndex') ? Number(data.get('sampleIndex')) : null, confirmed: data.has('confirmed'), optional: data.has('optional') });
      break;
    case 'ojt':
      if (sendingPractice) break;
      sendingPractice = true;
      practiceDraft = Object.fromEntries(data);
      if (event.submitter) event.submitter.disabled = true;
      try {
        if (await send('submitPractice', { fields: practiceDraft })) {
          practiceDraft = null;
          notify('출시 점검 보고서를 운영자에게 전달했어요.');
        }
      } finally {
        sendingPractice = false;
        if (event.submitter) event.submitter.disabled = false;
      }
      break;
    case 'inquiry':
      if (await send('ojtAsk', { topic: data.get('topic') })) notify('멘토에게 가상 문의를 전달했어요.');
      break;
  }
});

document.addEventListener('keydown', (event) => {
  if (location.hash !== '#onboarding' || modal.open || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  const beacons = [...document.querySelectorAll('.beacon')];
  if (!beacons.length || event.target.matches('input, textarea, select')) return;
  const index = Math.max(0, beacons.indexOf(document.activeElement));
  beacons[Math.min(beacons.length - 1, Math.max(0, index + (event.key === 'ArrowLeft' ? -1 : 1)))].focus();
});
