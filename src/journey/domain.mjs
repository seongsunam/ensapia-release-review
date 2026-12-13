import { readFileSync } from 'node:fs';
import { companySections, orgUnits, missions, hallSessions, places, stages, hallSeat, sourceNote } from './content.mjs';

const fixture = JSON.parse(readFileSync(new URL('./fixtures.json', import.meta.url), 'utf8'));
const day = 86_400_000;
const profileCollaboration = {
  'person-lead': '콘텐츠 운영기획팀과 일정 이견을 조율하고 문하진 멘토의 검토 결과를 바탕으로 공유 여부를 결정합니다.',
  'person-mentor': '윤서하 팀장과 출시 점검 결과를 확인하고 콘텐츠 운영기획팀에 후속 확인 항목을 공유합니다.',
  'person-buddy': '인사팀과 IT 헬프데스크로 출입·계정 문의를 연결합니다.',
  'person-planning': '디지털 월드 운영팀에 업무 배경을 넘기고 콘텐츠 운영기획팀과 후속 일정을 정리합니다.',
  'person-people': '총무·IT·현업과 입사 일정 및 준비 현황을 조율합니다.',
};
const purposes = {
  EDUCATION_CERT: '채용 때 확인한 최종 학력을 이어서 확인합니다.',
  RESIDENT_CERT: '주민등록등본 요청 화면을 가상 샘플로 시연합니다.',
  BANK_PROOF: '급여 지급 수단 확인 절차를 시연합니다.',
  PRIVACY: '입사 준비에 필요한 처리 목적과 선택 항목을 확인합니다.',
  EMERGENCY_CONTACT: '입사 후 비상 상황에 사용할 연락 경로를 준비합니다.',
  CAREER_CERT: '경력직에 한해 채용 단계의 경력 확인을 이어갑니다.',
  BADGE_PHOTO: '사원증 제작에 사용할 사진 규격과 미리보기를 확인합니다.',
  ID_CHECK: '신분 확인 화면을 가상 샘플로 시연합니다. 현장 확인도 검토 대상입니다.',
};
const storageSamples = {
  EDUCATION_CERT: ['학력확인_시연-A.pdf', '학력확인_시연-B.pdf'],
  RESIDENT_CERT: ['인사확인_시연.pdf'],
  BANK_PROOF: ['급여준비_시연-A_항목누락.pdf', '급여준비_시연-B.pdf'],
  CAREER_CERT: ['경력확인_시연-A.pdf', '경력확인_시연-B.pdf'],
  BADGE_PHOTO: ['아바타프로필_시연-A.png', '아바타프로필_시연-B.jpg'],
  ID_CHECK: ['신분확인_시연.png'],
};
const actorName = { candidate: '정하람', hr: '김지온', payroll: '급여 담당', mentor: '문하진' };
const candidateChecks = [
  { id: 'arrival', title: '출근 시간·장소를 확인했어요' },
  { id: 'route', title: '출입 방법과 지참물을 확인했어요' },
  { id: 'buddy', title: '복장과 버디 약속을 확인했어요' },
];
const companyChecks = [
  { id: 'schedule', title: '첫날·첫 주 일정 확정', owner: 'HR · 김지온' },
  { id: 'account', title: '업무 계정과 권한 발급', owner: 'IT 헬프데스크' },
  { id: 'equipment', title: '좌석·노트북·출입증 준비', owner: '총무' },
  { id: 'badge', title: '사원증 제작 준비', owner: '총무' },
  { id: 'buddy', title: '버디·멘토 지정', owner: '현업 · 문하진' },
  { id: 'materials', title: '첫 과업·인수인계 자료 준비', owner: '현업 · 문하진' },
];

export function createState(preset = 'initial', revision = 0) {
  const { candidateId, journeyId, atsApplicationId, jobTrack, orgUnitId, source } = fixture.candidate;
  return {
    preset, revision, now: Date.parse(fixture.clock.startKST), offer: 'unimported',
    inviteVersion: 0, offerDeadline: Date.parse(fixture.clock.offerReplyDeadlineKST),
    journey: { candidateId, journeyId, atsApplicationId, jobTrack, orgUnitId, source,
      name: '정하람', joinAt: Date.parse(fixture.clock.joinKST), contact: fixture.company.hrInbox },
    content: companySections.map(({ id, title, section, body }) => ({
      id, section, draft: null, history: [],
      published: { title, body, version: 1, at: fixture.clock.startKST },
    })),
    org: {
      draft: null, history: [],
      published: { version: 1, at: fixture.clock.startKST,
        units: orgUnits.map((unit) => ({ ...unit })),
        profiles: fixture.profiles.map(({ publishState, candidateVisibility, currentWork, askWhen, ...profile }) => ({
          ...profile, currentWork: currentWork.join('\n'), askWhen: askWhen.join('\n'),
          collaboration: profileCollaboration[profile.id], visible: candidateVisibility, preboarding: true,
        })),
      },
    },
    acknowledgments: {}, profilesOpened: {},
    documents: fixture.documentTypes.map((item) => ({
      id: item.type, name: {
        PRIVACY: '개인정보 처리 안내·동의', BADGE_PHOTO: '사원증용 증명사진', ID_CHECK: '신분증 사전 확인',
      }[item.type] ?? item.name,
      purpose: purposes[item.type], requiredLevel: item.requiredLevel, access: item.accessRole,
      notice: item.notice, due: '2026-12-20T18:00:00+09:00',
      requested: item.defaultRequest === 'requested',
      state: item.defaultRequest === 'requested' ? 'requested' : 'not_requested',
      version: 0, reason: '', history: [],
      existing: item.type === 'EDUCATION_CERT' && preset === 'existing',
      samples: storageSamples[item.type] ?? [],
    })),
    firstDay: { ...fixture.firstDay, candidateChecks, companyChecks, candidateDone: {}, companyDone: {}, checkinAt: null, exceptionNote: '' },
    welcomeKit: null,
    ojt: { state: 'unassigned', inquiries: [] },
    program: { completions: {}, discovered: ['lobby'], hidden: [], hall: { seated: false, viewed: [], practice: false } },
    audit: [],
  };
}

export function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

function audit(state, role, action, target, from, to) {
  state.audit.unshift({ id: state.revision, when: new Date(state.now).toISOString(), actor: actorName[role], role, action, target, from, to, simulation: true });
}

function editableText(value, max, field) {
  requireThat(typeof value === 'string' && value.trim() && value.length <= max, field + ' 내용을 확인해 주세요.');
  return value.trim();
}

function publicOrg(state) {
  const { units, profiles, version, at } = state.org.published;
  const visible = profiles.filter((person) => person.visible && person.preboarding);
  const knownIds = new Set(visible.map((person) => person.id));
  return {
    units, version, at,
    profiles: visible.map(({ visible, preboarding, backupContactId, ...person }) => ({
      ...person, backupContactId: knownIds.has(backupContactId) ? backupContactId : null,
      collaboration: profiles.filter((item) => !knownIds.has(item.id)).reduce(
        (value, hidden) => value.replaceAll(hidden.name, '담당자'), person.collaboration,
      ),
    })),
  };
}

export const doneDocument = (doc) => ['approved', 'existing_verified', 'not_applicable'].includes(doc.state);

export function projection(state, portal) {
  const org = publicOrg(state);
  const published = state.content.filter((item) => item.published);
  const requested = state.documents.filter((doc) => doc.requested);
  const progress = {
    content: [published.filter((item) => state.acknowledgments[item.id] === item.published.version).length, published.length],
    org: [org.profiles.filter((person) => state.profilesOpened[person.id]).length, org.profiles.length],
    docs: [requested.filter(doneDocument).length, requested.length],
    submitted: [requested.filter((doc) => doc.version > 0 || doneDocument(doc)).length, requested.length],
    first: [Object.values(state.firstDay.candidateDone).filter(Boolean).length, candidateChecks.length],
    company: [Object.values(state.firstDay.companyDone).filter(Boolean).length, companyChecks.length],
  };
  const base = {
    revision: state.revision, now: state.now, offer: state.offer, inviteVersion: state.inviteVersion,
    offerDeadline: state.offerDeadline, journey: state.journey, company: fixture.company.displayName, sourceNote,
  };
  if (portal === 'admin') return { ...state, progress, systems: fixture.mockSystems };
  if (state.offer !== 'accepted') return base;
  const { companyChecks: internalChecks, companyDone, exceptionNote, ...firstDay } = state.firstDay;
  return {
    ...base, progress, org,
    content: published.map(({ id, section, published }) => ({ id, section, ...published, read: state.acknowledgments[id] === published.version })),
    documents: state.documents.map(({ history, access, ...doc }) => ({ ...doc, sequence: history.length, lastSample: history.find((entry) => entry.sample)?.sample })),
    firstDay: { ...firstDay, companyProgress: progress.company }, welcomeKit: state.welcomeKit,
    ojt: { ...state.ojt, inquiries: state.ojt.inquiries.map(({ id, topic, status }) => ({ id, topic, status })) },
  };
}

const activities = stages.flatMap((stage) => stage.activities.map((activity) => ({ ...activity, stage: stage.id, upcoming: !!stage.upcoming })));
const visiblePlaces = (state) => places.filter(({ id }) => !state.program.hidden.includes(id));

// 여정 지도, 캠퍼스, 운영 콘솔이 같은 완료 기록을 보도록 한곳에서 계산한다.
export function courseView(state, ojtState, portal) {
  const { completions, discovered, hidden, hall } = state.program;
  const statusOf = (activity) => {
    if (activity.how === 'review') return { passed: 'done', submitted: 'waiting', revision: 'action', assigned: 'todo' }[ojtState] ?? 'waiting';
    if (completions[activity.id]) return 'done';
    if (activity.how === 'attendance') return 'waiting';
    if (activity.how === 'hall' && (hall.seated || hall.viewed.length)) return 'in_progress';
    if (activity.how === 'tour' && discovered.length > 1) return 'in_progress';
    return 'todo';
  };
  const shown = visiblePlaces(state);
  const view = stages.map((stage) => ({ ...stage, activities: stage.activities.map((activity) => ({
    ...activity, status: statusOf(activity), at: completions[activity.id]?.at, attempts: completions[activity.id]?.attempts,
    place: activity.place ?? missions[activity.id]?.place ?? (activity.how === 'review' ? 'testworld' : undefined),
  })) }));
  const firstWeek = view.filter((stage) => !stage.upcoming).flatMap((stage) => stage.activities).filter(({ required }) => required);
  const done = firstWeek.filter(({ status }) => status === 'done').length;
  const course = {
    stages: view, progress: [done, firstWeek.length], complete: done === firstWeek.length,
    next: firstWeek.find(({ status }) => ['todo', 'in_progress', 'action'].includes(status)) ?? null,
    discovered: discovered.filter((id) => shown.some((place) => place.id === id)), hall, seat: hallSeat,
    places: shown.map((place) => ({ ...place, visited: discovered.includes(place.id),
      missionDone: place.mission ? !!completions[place.mission] : place.ojt ? ojtState === 'passed' : null })),
  };
  if (portal === 'admin') return { ...course, hidden, allPlaces: places.map(({ id, name, floor, mission, ojt }) => ({ id, name, floor, mission, ojt })) };
  return { ...course, missions, sessions: hallSessions };
}

export function command(state, portal, action, data = {}) {
  const admin = portal === 'admin';
  const role = admin ? 'hr' : 'candidate';
  let actor = role;
  let target = state.journey.journeyId;
  let from = state.offer;
  let to = from;
  const requireAdmin = () => requireThat(admin, '회사 담당자 메뉴에서 처리할 수 있습니다.');
  const accepted = () => requireThat(!admin && state.offer === 'accepted', '입사 수락 후 사용할 수 있습니다.');
  const getDoc = () => {
    requireThat(state.offer === 'accepted', '입사 수락 후 서류를 처리할 수 있습니다.');
    const doc = state.documents.find((item) => item.id === data.id);
    requireThat(doc, '서류를 찾을 수 없습니다.');
    target = doc.name;
    from = doc.state;
    return doc;
  };
  const checkDocVersion = (doc) => requireThat(doc.history.length === data.sequence, '서류가 변경되었습니다. 최신 상태를 확인해 주세요.');
  const updateDoc = (doc, status, extra = {}) => {
    to = status;
    doc.history.unshift({ from: doc.state, to, actor: actorName[actor], at: new Date(state.now).toISOString(), version: doc.version, ...extra });
    doc.state = status;
  };
  const checkRevision = (revision) => requireThat(revision === data.base, '다른 편집이 저장되었습니다. 새로고침 후 다시 시도해 주세요.');
  state.revision += 1;

  switch (action) {
    case 'reset': {
      requireAdmin();
      requireThat(['initial', 'existing'].includes(data.preset), '시연 데이터가 올바르지 않습니다.');
      const fresh = createState(data.preset, state.revision);
      audit(fresh, role, action, target, null, data.preset);
      return fresh;
    }
    case 'import':
      requireAdmin();
      requireThat(state.offer === 'unimported', '같은 지원건이 이미 등록되어 있습니다.');
      state.offer = 'review';
      break;
    case 'invite':
      requireAdmin();
      requireThat(['review', 'expired'].includes(state.offer), '현재 상태에서는 초대할 수 없습니다.');
      if (state.now >= state.offerDeadline) state.offerDeadline = state.now + 2 * day;
      state.inviteVersion += 1;
      state.offer = 'invited';
      break;
    case 'accept':
    case 'decline':
      requireThat(!admin && state.offer === 'invited' && state.now < state.offerDeadline, '응답 가능한 안내가 없습니다.');
      requireThat(data.inviteVersion === state.inviteVersion, '이전 안내입니다. 최신 안내를 열어 주세요.');
      requireThat(action === 'decline' || data.confirmed === true, '가상 이름 서명과 입사 의사를 확인해 주세요.');
      state.offer = action === 'accept' ? 'accepted' : 'declined';
      break;
    case 'clock': {
      requireAdmin();
      const next = { day: state.now + day, join: state.journey.joinAt, deadline: state.offerDeadline }[data.step];
      requireThat(next > state.now, '이미 지난 시각입니다.');
      from = new Date(state.now).toISOString();
      state.now = next;
      to = new Date(next).toISOString();
      if (state.offer === 'invited' && next >= state.offerDeadline) {
        state.offer = 'expired';
        audit(state, actor, 'expire', target, 'invited', 'expired');
        state.revision += 1;
      }
      break;
    }
    case 'contentSave':
    case 'contentPublish': {
      requireAdmin();
      if (action === 'contentSave' && data.id === 'new') {
        const section = editableText(data.section, 40, '섹션');
        state.content.push({ id: 'content-' + state.revision, section, published: null, history: [], draft: {
          title: editableText(data.title, 80, '제목'), body: editableText(data.body, 4000, '본문'), revision: state.revision,
        } });
        target = section;
        from = null;
        to = 'draft';
        break;
      }
      const item = state.content.find((entry) => entry.id === data.id);
      requireThat(item, '콘텐츠를 찾을 수 없습니다.');
      checkRevision(item.draft?.revision ?? item.published?.version);
      target = item.section;
      from = item.draft ? 'draft' : 'v' + item.published.version;
      if (action === 'contentSave') {
        item.draft = { title: editableText(data.title, 80, '제목'), body: editableText(data.body, 4000, '본문'), revision: state.revision };
        to = 'draft';
      } else {
        requireThat(item.draft, '먼저 초안을 저장해 주세요.');
        const { title, body } = item.draft;
        const version = (item.published?.version ?? 0) + 1;
        if (item.published) item.history.unshift(item.published);
        item.published = { title, body, version, at: new Date(state.now).toISOString() };
        item.draft = null;
        to = 'v' + version;
      }
      break;
    }
    case 'orgSave':
    case 'orgPublish': {
      requireAdmin();
      const source = state.org.draft ?? state.org.published;
      checkRevision(source.revision ?? source.version);
      target = '조직도·프로필';
      from = state.org.draft ? 'draft' : 'v' + source.version;
      if (action === 'orgPublish') {
        requireThat(state.org.draft, '게시할 조직도 초안이 없습니다.');
        state.org.history.unshift(state.org.published);
        const { units, profiles } = source;
        const version = state.org.published.version + 1;
        state.org.published = { units, profiles, version, at: new Date(state.now).toISOString() };
        state.org.draft = null;
        to = 'v' + version;
        break;
      }
      const { units, profiles } = structuredClone(source);
      if (data.mode === 'person') {
        const profile = profiles.find((person) => person.id === data.id);
        requireThat(profile, '프로필을 찾을 수 없습니다.');
        requireThat(units.some(({ id }) => id === data.orgUnitId && id !== 'company'), '소속 조직을 선택해 주세요.');
        requireThat(!data.backupContactId || profiles.some(({ id }) => id === data.backupContactId && id !== profile.id), '대체 문의처를 확인해 주세요.');
        for (const [field, limit, label] of [['name', 30, '이름'], ['title', 60, '직책'], ['relation', 50, '관계'], ['career', 500, '경력'], ['currentWork', 600, '현재 업무'], ['askWhen', 600, '문의 상황'], ['collaboration', 600, '협업 관계'], ['firstMeeting', 120, '첫 만남']]) {
          profile[field] = editableText(data[field], limit, label);
        }
        Object.assign(profile, { orgUnitId: data.orgUnitId, backupContactId: data.backupContactId || null, visible: data.visible === true, preboarding: data.preboarding === true });
        target = profile.name + ' 프로필';
      } else {
        const unit = units.find(({ id }) => id === data.id);
        requireThat(unit?.id !== 'company', '최상위 회사는 이동할 수 없습니다.');
        if (data.mode === 'unitOrder') {
          requireThat(unit && ['up', 'down'].includes(data.direction), '이동할 조직을 확인해 주세요.');
          const siblings = units.filter(({ parentId }) => parentId === unit.parentId);
          const other = siblings[siblings.indexOf(unit) + (data.direction === 'up' ? -1 : 1)];
          requireThat(other, '이미 해당 방향의 끝에 있습니다.');
          const a = units.indexOf(unit);
          const b = units.indexOf(other);
          [units[a], units[b]] = [units[b], units[a]];
        } else {
          requireThat(data.id === 'new' || unit, '조직을 찾을 수 없습니다.');
          let parent = units.find(({ id }) => id === data.parentId);
          requireThat(parent, '상위 조직을 선택해 주세요.');
          while (parent) {
            requireThat(parent.id !== unit?.id, '자기 조직이나 하위 조직으로 이동할 수 없습니다.');
            parent = units.find(({ id }) => id === parent.parentId);
          }
          const name = editableText(data.name, 50, '조직 이름');
          if (unit) Object.assign(unit, { name, parentId: data.parentId });
          else units.push({ id: 'unit-' + state.revision, name, parentId: data.parentId });
        }
      }
      state.org.draft = { units, profiles, revision: state.revision };
      to = 'draft';
      break;
    }
    case 'read': {
      accepted();
      const item = state.content.find((entry) => entry.id === data.id);
      requireThat(item?.published?.version === data.version, '게시본이 변경되었습니다.');
      target = item.section;
      from = state.acknowledgments[data.id] ?? null;
      state.acknowledgments[data.id] = data.version;
      to = data.version;
      break;
    }
    case 'profileOpen': {
      accepted();
      const profile = publicOrg(state).profiles.find(({ id }) => id === data.id);
      requireThat(profile, '입사 전 공개된 프로필이 아닙니다.');
      if (state.profilesOpened[data.id]) {
        state.revision -= 1;
        return state;
      }
      target = profile.name;
      from = '미열람';
      to = '열람';
      state.profilesOpened[data.id] = true;
      break;
    }
    case 'requestDoc': {
      requireAdmin();
      const doc = getDoc();
      checkDocVersion(doc);
      requireThat(doc.state === 'not_requested', '이미 요청된 서류입니다.');
      doc.requested = true;
      updateDoc(doc, 'requested');
      break;
    }
    case 'submitDoc': {
      accepted();
      const doc = getDoc();
      checkDocVersion(doc);
      requireThat(doc.requested && ['requested', 'revision_requested'].includes(doc.state), '제출할 수 있는 상태가 아닙니다.');
      if (data.mode === 'existing') {
        requireThat(doc.existing, '확인된 ATS 제출본이 없습니다.');
        updateDoc(doc, 'existing_verified');
        break;
      }
      if (data.mode === 'exempt') {
        requireThat(doc.id === 'CAREER_CERT', '해당 없음으로 처리할 수 없습니다.');
        updateDoc(doc, 'exemption_pending');
        break;
      }
      requireThat(!doc.existing, '이 항목은 ATS 기존 제출본을 사용합니다.');
      const sample = Number.isInteger(data.sampleIndex) ? doc.samples[data.sampleIndex] : undefined;
      const info = { PRIVACY: '처리 안내 확인', EMERGENCY_CONTACT: '비상연락처 가상 샘플' }[doc.id];
      requireThat(info ? data.confirmed === true : typeof data.sampleIndex === 'number' && sample, '가상 샘플 또는 안내 확인을 선택해 주세요.');
      doc.version += 1;
      updateDoc(doc, 'submitted', { sample: sample ?? info, ...(doc.id === 'PRIVACY' ? { optional: data.optional === true } : {}) });
      break;
    }
    case 'reviewDoc':
    case 'checkDoc': {
      requireAdmin();
      const doc = getDoc();
      checkDocVersion(doc);
      if (doc.access === 'payroll_only') {
        requireThat(data.payroll === true, '급여 담당 모드를 선택해 주세요.');
        actor = 'payroll';
      }
      requireThat(['submitted', 'review_pending', 'exemption_pending'].includes(doc.state), '검토할 서류 제출본이 없습니다.');
      if (action === 'checkDoc') {
        requireThat(doc.state === 'submitted', '이미 검토를 시작했습니다.');
        updateDoc(doc, 'review_pending');
      } else if (data.decision === 'approve') {
        doc.reason = '';
        const exempt = doc.state === 'exemption_pending';
        if (exempt) doc.requested = false;
        updateDoc(doc, exempt ? 'not_applicable' : 'approved');
      } else {
        requireThat(data.decision === 'revise', '검토 결과를 선택해 주세요.');
        doc.reason = editableText(data.reason, 500, '보완 사유');
        updateDoc(doc, 'revision_requested', { reason: doc.reason });
      }
      break;
    }
    case 'candidateCheck':
    case 'companyCheck': {
      if (action === 'candidateCheck') accepted();
      else requireAdmin();
      const done = action === 'candidateCheck' ? state.firstDay.candidateDone : state.firstDay.companyDone;
      const checks = action === 'candidateCheck' ? candidateChecks : companyChecks;
      const item = checks.find(({ id }) => id === data.id);
      requireThat(item && typeof data.value === 'boolean', '준비 항목을 확인해 주세요.');
      target = item.title;
      from = !!done[item.id];
      done[item.id] = data.value;
      to = data.value;
      break;
    }
    case 'checkin':
      requireAdmin();
      requireThat(state.offer === 'accepted' && state.now >= state.journey.joinAt && !state.firstDay.checkinAt, '수락한 입사자의 출근 예정 시각 이후에 기록할 수 있습니다.');
      if (state.documents.some((doc) => doc.requested && !doneDocument(doc)) || companyChecks.some(({ id }) => !state.firstDay.companyDone[id])) {
        state.firstDay.exceptionNote = editableText(data.note, 500, '예외 처리 메모');
      }
      state.firstDay.checkinAt = new Date(state.now).toISOString();
      from = '출근 미기록';
      to = '출근 확인';
      break;
    case 'welcomeKit': {
      accepted();
      requireThat(['digital', 'studio', 'skip'].includes(data.choice), '환영 안내 선택지를 확인해 주세요.');
      target = '환영 키트';
      from = state.welcomeKit;
      state.welcomeKit = data.choice;
      to = data.choice;
      break;
    }
    case 'ojtAssign':
    case 'ojtAsk':
    case 'ojtResolve': {
      requireThat(state.firstDay.checkinAt, '출근 확인 후 이용할 수 있습니다.');
      const ojt = state.ojt;
      from = ojt.state;
      target = '아바타 상점 출시 전 점검';
      if (action === 'ojtAssign') {
        requireAdmin();
        requireThat(ojt.state === 'unassigned', '이미 배정되어 있습니다.');
        ojt.state = 'assigned';
        actor = 'mentor';
      } else if (action === 'ojtAsk') {
        accepted();
        requireThat(data.topic === '근거가 없는 질문' || data.topic === '테스트 환경·재현 조건 관련 질문', '문의 주제를 선택해 주세요.');
        requireThat(!ojt.inquiries.some((item) => item.topic === data.topic && item.status === '대기'), '같은 주제의 문의가 대기 중입니다.');
        ojt.inquiries.push({ id: state.revision, topic: data.topic, status: '대기' });
        target = data.topic;
        from = null;
        to = '대기';
      } else {
        requireAdmin();
        const inquiry = ojt.inquiries.find(({ id }) => id === data.id);
        requireThat(inquiry?.status === '대기', '대기 중인 문의가 없습니다.');
        actor = 'mentor';
        target = inquiry.topic;
        from = inquiry.status;
        inquiry.status = '확인 완료';
        to = inquiry.status;
      }
      if (action !== 'ojtAsk' && action !== 'ojtResolve') to = ojt.state;
      break;
    }
    case 'spaceVisit':
    case 'missionComplete':
    case 'hallSeat':
    case 'hallView':
    case 'hallPractice':
    case 'hallComplete': {
      accepted();
      requireThat(state.firstDay.checkinAt, '출근 확인 후 이용할 수 있습니다.');
      const program = state.program;
      const complete = (id, via, attempts = 1) => {
        program.completions[id] ??= { at: new Date(state.now).toISOString(), via, attempts };
      };
      const unchanged = () => { state.revision -= 1; return state; };
      from = null;
      if (action === 'spaceVisit') {
        const place = visiblePlaces(state).find(({ id }) => id === data.id);
        requireThat(place, '공개된 공간이 아닙니다.');
        if (program.discovered.includes(place.id)) return unchanged();
        program.discovered.push(place.id);
        if (place.id === 'lounge') complete('act-lounge', 'space');
        if (visiblePlaces(state).every(({ id }) => program.discovered.includes(id))) complete('act-campus', 'space');
        target = place.name;
        to = '방문';
      } else if (action === 'missionComplete') {
        const mission = missions[data.id];
        requireThat(mission && !program.hidden.includes(mission.place), '진행할 수 있는 미션이 아닙니다.');
        requireThat(Array.isArray(data.answers) && data.answers.length === mission.steps.length
          && mission.steps.every((step, index) => step.choices[data.answers[index]]?.correct), '모든 단계의 답을 다시 확인해 주세요.');
        if (program.completions[data.id]) return unchanged();
        complete(data.id, 'space', Number.isInteger(data.attempts) ? Math.min(Math.max(data.attempts, mission.steps.length), 99) : mission.steps.length);
        target = mission.title;
        to = '완료';
      } else {
        const hall = program.hall;
        target = '웰컴 세션';
        if (action === 'hallSeat') {
          if (hall.seated) return unchanged();
          hall.seated = true;
          to = '착석 ' + hallSeat;
        } else if (action === 'hallView') {
          requireThat(hall.seated && hallSessions[data.index], '자리에 앉은 뒤 세션을 볼 수 있습니다.');
          if (hall.viewed.includes(data.index)) return unchanged();
          hall.viewed.push(data.index);
          to = '세션 ' + hallSessions[data.index].code;
        } else if (action === 'hallPractice') {
          const practice = hallSessions.find((session) => session.practice).practice;
          requireThat(hall.seated && practice.choices[data.answer]?.correct, '답을 다시 확인해 주세요.');
          if (hall.practice) return unchanged();
          hall.practice = true;
          to = '확인 문제 통과';
        } else {
          requireThat(hallSessions.every((session, index) => session.summary || hall.viewed.includes(index)) && hall.practice, '필수 세션과 확인 문제를 먼저 마쳐 주세요.');
          if (program.completions['act-welcome']) return unchanged();
          complete('act-welcome', 'hall');
          to = '수료';
        }
      }
      break;
    }
    case 'attend': {
      requireAdmin();
      requireThat(state.firstDay.checkinAt, '출근 확인 후 기록할 수 있습니다.');
      const activity = activities.find(({ id, how }) => id === data.id && how === 'attendance');
      requireThat(activity, '참석을 기록할 수 있는 활동이 아닙니다.');
      target = activity.title;
      from = state.program.completions[activity.id] ? '참석 확인' : '미확인';
      if (data.value === false) delete state.program.completions[activity.id];
      else state.program.completions[activity.id] ??= { at: new Date(state.now).toISOString(), via: 'attendance', attempts: 1 };
      to = data.value === false ? '미확인' : '참석 확인';
      break;
    }
    case 'placeToggle': {
      requireAdmin();
      const place = places.find(({ id }) => id === data.id);
      requireThat(place && place.id !== 'lobby', '공개 여부를 바꿀 수 없는 공간입니다.');
      const hidden = state.program.hidden;
      target = place.name;
      from = hidden.includes(place.id) ? '숨김' : '공개';
      if (hidden.includes(place.id)) hidden.splice(hidden.indexOf(place.id), 1);
      else hidden.push(place.id);
      to = hidden.includes(place.id) ? '숨김' : '공개';
      break;
    }
    default:
      throw new Error('알 수 없는 동작입니다.');
  }
  if (['import', 'invite', 'accept', 'decline'].includes(action)) to = state.offer;
  audit(state, actor, action, target, from, to);
  return state;
}
