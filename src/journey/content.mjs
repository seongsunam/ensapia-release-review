// ENSAPIA 맥락 콘텐츠. 회사 정보는 2026-12-13 기준 공개 자료 조사(reports/ENSAPIA 기업 조사.md)에서 확인된 내용만 쓰고,
// 공개 자료가 없는 프리보딩·OJT 절차, 인물, 공간, 일정은 모두 이 시연을 위해 새로 만든 가상 예시다.

export const sourceNote = '회사 정보는 2026년 12월 기준 공개 자료를 정리한 것이고, 입사 절차·인물·공간·일정은 시연용 가상 예시입니다.';

export const companySections = [
  { id: 'intro', section: '회사 소개', title: 'ENSAPIA는 어떤 회사인가요?', body:
    'ENSAPIA(엔세이피아)는 2008년 9월 도쿄에서 창업한 구 코코네 그룹입니다. 2026년 4월 지주사가, 6월에 자회사들이 사명을 바꾸며 "제2의 창업"을 선언했습니다. 이름은 라틴어 en-(안에 존재함)과 sapiens(지혜)를 합친 말입니다.\n'
    + '회사 발표 기준 그룹 구성원은 약 1,000명, 누적 고객은 1.6억 명 이상입니다. 도쿄·후쿠오카·서울·부산·상하이·홍콩·뉴욕·런던·탈린에 거점이 있습니다.\n'
    + '출처: ENSAPIA 공식 사이트 연혁·회사개요, 한국 사이트(2026년). 인원 수치는 자료마다 기준 시점이 다릅니다.' },
  { id: 'services', section: '서비스', title: '어떤 서비스를 만드나요?', body:
    '포트폴리오의 축은 두 가지입니다. 포케코로는 2011년부터 운영해 온 아바타 꾸미기 앱이고, 쌍둥이 아바타를 꾸미는 포케코로 트윈과 2026년 3월에 나온 포케코로 유니버스가 같은 계열입니다. 리브리 아일랜드는 2021년 7월 스마트폰 앱으로 다시 나온 육성형 서비스이고, 2026년 5월 LIVING with LIVLIES가 더해졌습니다.\n'
    + '수익은 기본 무료에 디지털 아이템을 판매하는 방식에서 나옵니다. 2026년 10월에는 그룹 공통 ID인 EMID와 웹 커뮤니티 Entos가 시작됐습니다.\n'
    + '출처: ENSAPIA Tokyo 서비스 페이지, 회사 보도자료(2026년). 매출 비중은 공개되지 않았습니다.' },
  { id: 'principles', section: '미션과 가치', title: '감성을 형태로, 감성을 가까이에', body:
    '그룹의 미션은 "감성을 형태로, 감성을 가까이에"이고, 비전은 디지털 온토스(Digital Ontos)를 만드는 것입니다. 슬로건은 "Beyond the Platform, Into the Ontos"입니다.\n'
    + '핵심 가치는 다양성 존중, 연결, 두려워하지 않음, 융합 네 가지입니다. 회사는 이용자를 유저가 아니라 고객이라고 부릅니다.\n'
    + '출처: 그룹 소개 자료(2026년 7월), ENSAPIA 한국 사이트, 2023년 경영진 인터뷰.' },
  { id: 'collaboration', section: '조직과 협업', title: '법인이 곧 기능 조직이에요', body:
    '서비스 기획·운영·디자인은 ENSAPIA Tokyo, 개발은 ENSAPIA Engineering, 인사·총무·경리 같은 백오피스는 ENSAPIA Business Partners가 맡습니다. 소속은 기능별 법인에 두고 실무는 서비스 단위로 모이는 구조입니다.\n'
    + '기획 직군은 사내에서 서비스 디자이너라고 부릅니다. 2026년 그룹 자료 기준 직군 구성은 디자인 39%, 서비스 27%, 개발 21%, 코퍼레이트 12%로, 디자인이 제품을 이끄는 조직입니다.\n'
    + '한국은 서비스 사업을 맡는 서울지점과 개발 법인이 함께 있습니다. 전사 공식 조직도는 공개되어 있지 않아, 이 화면의 조직도는 채용 공고를 바탕으로 재구성한 것에 가상 팀을 더한 예시입니다.' },
  { id: 'workstyle', section: '근무와 복지', title: '네 가지 환원과 근무 방식', body:
    '회사는 구성원에게 보수·보람·건강·시간 네 가지를 환원한다는 웰빙 방침을 밝히고 있습니다.\n'
    + '한국 채용 공고(2026년)에 적힌 제도는 유연근무제, 반차·반반차, 월급날 점심 2시간, 생일·기념일 휴가, 5년 근속마다 유급 1개월 리프레시 휴가, 교육비·도서 구입비 지원, 의료진이 상주하는 사내 의원, 카페테리아입니다.\n'
    + '일본 본사에는 사원 식당, 트레이너가 상주하는 짐, 메디컬 센터, 5년 완주 휴가, 육아 프리타임이 있습니다(2026년 7월 그룹 자료).\n'
    + '리모트 근무는 2026년 자료에 기재가 없어, 적용 여부는 입사 후 인사 담당자에게 확인해 주세요.' },
  { id: 'onboarding', section: '온보딩', title: '입사 후 3개월은 이렇게 흘러가요', body:
    '공개된 가장 구체적인 근거는 2022년 4월 구 코코네 일본 법인 핸드북입니다. 당시 온보딩은 입사 후 약 3개월에 걸쳐 1개월 면담, 목표 설정 설명, 가치관 연수, CX 연수, 사업 이해, 팀 빌딩, 1.5개월 시점 인사 면담으로 구성됐고, 멘토 제도가 있었으며 3개월 차에 자기소개·성과·과제를 발표했습니다.\n'
    + '수습 3개월은 2026년 채용 공고에도 적혀 있습니다. 그 밖의 항목이 지금도 운영되는지, 한국에도 적용되는지는 공개 자료로 확인되지 않습니다.\n'
    + '이 시연의 온보딩 여정은 이 3개월 구조를 본떠 만든 가상 프로그램입니다.' },
  { id: 'report', section: '첫 업무', title: '출시 점검 보고서는 이렇게 써요', body:
    '첫 주 실습에서는 가상 아바타 상점의 출시 전 점검 보고서를 씁니다. 테스트 환경, 재현 절차, 관찰 결과, 사용자 영향 네 가지를 적으면 출시 점검 에이전트가 누락 정보와 권장 우선순위를 근거와 함께 정리합니다.\n'
    + '운영자는 에이전트가 표시한 근거를 확인한 뒤 보완을 요청하거나 승인합니다. 근거가 부족하면 판단을 보류하는 것이 원칙입니다. (시연용 가상 절차)' },
  { id: 'security', section: '정보보호', title: '이 시연에서 다루는 정보', body:
    '이 해커톤 데모는 새로 만든 가상 입사자 기록과 테스트 시나리오만 사용합니다. 실제 신분증, 연락처, 계약서와 고객 제보는 입력하지 않습니다.' },
  { id: 'team', section: '팀 소개·첫 주', title: '디지털 월드 운영팀과 첫 주', body:
    '디지털 월드 운영팀은 이 시연을 위해 만든 가상 팀입니다. 아바타 콘텐츠, 상점 화면, 시즌 공개 준비를 함께 점검합니다. 첫 주에는 캠퍼스를 둘러보고 웰컴 세션을 들은 다음 샘플 월드의 상점 문제를 재현합니다.' },
  { id: 'faq', section: 'FAQ', title: '첫 주에 자주 묻는 질문', body:
    '첫날 일정은 입사 담당 김지온에게, 스튜디오와 테스트 환경은 버디 유다온에게 문의합니다. 출시 점검 실습의 담당 멘토는 문하진입니다. 세 사람 모두 가상 인물입니다.' },
];

export const orgUnits = [
  { id: 'company', parentId: null, name: 'ENSAPIA 그룹' },
  { id: 'org-sd', parentId: 'company', name: '서비스 조직 · ENSAPIA Tokyo' },
  { id: 'team-ops-support', parentId: 'org-sd', name: '디지털 월드 운영팀 (가상)' },
  { id: 'team-ops-planning', parentId: 'org-sd', name: '콘텐츠 운영기획팀 (가상)' },
  { id: 'org-design', parentId: 'company', name: '디자인 조직 · 아바타·아이템' },
  { id: 'org-ux', parentId: 'company', name: 'UX 조직 · UI·모션·프로모션' },
  { id: 'org-eng', parentId: 'company', name: '개발 조직 · ENSAPIA Engineering' },
  { id: 'org-ax', parentId: 'org-eng', name: 'AX Division · AI 전환' },
  { id: 'org-bp', parentId: 'company', name: '백오피스 · ENSAPIA Business Partners' },
  { id: 'dept-hr', parentId: 'org-bp', name: '인사·채용' },
  { id: 'dept-it', parentId: 'org-bp', name: '코퍼레이트 IT' },
  { id: 'dept-general', parentId: 'org-bp', name: '총무' },
];

const choice = (text, feedback, correct = false) => ({ text, feedback, correct });

export const missions = {
  'act-mind': { place: 'gallery', kind: '원칙 확인', partner: '김지온', title: 'ENSAPIA의 말 익히기', intro: '갤러리에 걸린 안내문을 읽고 세 가지를 확인해요.', steps: [
    { prompt: 'ENSAPIA는 서비스를 쓰는 사람을 뭐라고 부르나요?', choices: [
      choice('유저', '회사는 유저 대신 다른 말을 씁니다. 갤러리 첫 안내문을 다시 볼까요?'),
      choice('고객', '맞아요. 2023년 인터뷰에서 경영진이 유저가 아니라 고객이라고 부른다고 밝혔어요.', true),
      choice('플레이어', '게임을 만드는 것이 목적이 아니라고 말하는 회사예요. 다시 골라 보세요.') ] },
    { prompt: '그룹의 미션 문장은 무엇인가요?', choices: [
      choice('감성을 형태로, 감성을 가까이에', '맞아요. 2026년 그룹 소개 자료의 미션이에요.', true),
      choice('더 빠르게, 더 많이', '속도보다 감성을 앞세운 문장이에요. 다시 골라 보세요.'),
      choice('기술로 세상을 연결한다', '연결은 핵심 가치 중 하나지만 미션 문장은 아니에요.') ] },
    { prompt: '회사가 구성원에게 환원한다고 밝힌 네 가지는?', choices: [
      choice('보수·직급·휴가·장비', '네 가지 중 일부만 맞아요. 웰빙 방침을 다시 확인해 보세요.'),
      choice('보수·보람·건강·시간', '맞아요. 사원 식당, 짐, 메디컬 센터, 리프레시 휴가가 이 방침에서 나왔어요.', true),
      choice('성장·도전·속도·성과', '웰빙 방침의 네 단어는 따로 있어요.') ] } ] },
  'act-cx': { place: 'studio', kind: '상황 판단', partner: '윤서하', title: '고객 제보를 받았을 때', intro: '팀장과 함께 가상 제보 한 건을 어떻게 다룰지 정해요.', steps: [
    { prompt: '"시즌 배경을 미리 본 뒤 구매 버튼 위치가 바뀌었다"는 제보가 들어왔어요. 가장 먼저 할 일은?', choices: [
      choice('바로 최우선(P1)으로 올린다', '근거 없이 우선순위를 정하면 판단이 흔들려요. 먼저 확인할 것이 있어요.'),
      choice('테스트 환경과 재현 절차를 기록한다', '맞아요. 서버·빌드·단말과 번호를 붙인 절차가 있어야 다른 사람이 같은 문제를 볼 수 있어요.', true),
      choice('담당 디자이너에게 수정을 요청한다', '담당을 정하기 전에 재현이 되는지부터 확인해요.') ] },
    { prompt: '재현은 됐지만 사용자 영향을 적을 근거가 부족해요. 우선순위는?', choices: [
      choice('일단 중간(P2)으로 적는다', '추측으로 채우면 승인하는 사람이 근거를 확인할 수 없어요.'),
      choice('판단을 보류하고 필요한 정보를 요청한다', '맞아요. 출시 점검에서는 근거가 부족하면 보류가 원칙이에요.', true),
      choice('영향이 없다고 적는다', '확인하지 않은 내용을 결론으로 적으면 안 돼요.') ] } ] },
};

export const hallSessions = [
  { code: '01', title: '환영합니다', minutes: 3, lead: 'ENSAPIA에 오신 것을 환영해요.', points: ['2008년 도쿄에서 시작한 구 코코네 그룹', '2026년 사명 변경과 "제2의 창업"', '9개 도시, 약 1,000명의 동료'] },
  { code: '02', title: '미션과 비전', minutes: 4, lead: '감성을 형태로, 감성을 가까이에.', points: ['비전: 디지털 온토스(Digital Ontos)', '슬로건: Beyond the Platform, Into the Ontos', '이용자를 고객이라고 부르는 이유'] },
  { code: '03', title: '핵심 가치와 네 가지 환원', minutes: 4, lead: '다양성 존중 · 연결 · 두려워하지 않음 · 융합', points: ['구성원에게 보수·보람·건강·시간을 환원', '디자인 39%, 서비스 27%, 개발 21%의 디자인 주도 조직', '직군을 넘어 과제별로 모이는 협업'] },
  { code: '04', title: '서비스와 고객', minutes: 5, lead: '포케코로와 리브리 아일랜드, 두 축을 이해해요.', points: ['포케코로: 2011년부터 운영한 아바타 꾸미기', '리브리 아일랜드: 2021년 다시 시작한 육성형 서비스', '기본 무료 + 디지털 아이템 판매'],
    practice: { prompt: 'ENSAPIA 서비스의 주된 수익 방식은?', choices: [
      choice('월 구독료', '공개 자료에서 확인되는 방식은 따로 있어요.'),
      choice('기본 무료에 디지털 아이템 판매', '맞아요. 아바타·인테리어 아이템을 가챠와 숍에서 판매해요.', true),
      choice('광고 수익', '광고 매출은 공개 자료에서 확인되지 않았어요.') ] } },
  { code: '05', title: '앞으로의 3개월', minutes: 3, lead: '첫 주부터 수습 발표까지의 여정이에요.', points: ['첫 주: 캠퍼스 탐방, 가치 미션, 출시 점검 실습', '1개월: 멘토 면담과 목표 설정', '3개월: 자기소개·성과·과제 발표 (시연용 가상 프로그램)'] },
  { code: '06', title: '세션 마무리', minutes: 1, lead: '오늘 확인한 내용이에요.', summary: true, points: ['미션: 감성을 형태로, 감성을 가까이에', '고객이라는 말과 네 가지 환원', '다음: 디지털 캠퍼스 둘러보기'] },
];

export const places = [
  { id: 'lobby', name: '웰컴 로비', floor: '1층 · 안내데스크', desc: '첫날 인사 담당자를 만나는 곳이에요. 사원증과 첫날 일정을 여기서 받아요.', note: '첫날 일정과 준비물은 "첫 출근" 메뉴에서도 볼 수 있어요.', link: ['first', '첫날 일정 보기'] },
  { id: 'people', name: '피플 데스크', floor: '2층 · 인사·총무·IT', npc: 'person-people', desc: '인사, 총무, 코퍼레이트 IT가 모여 있어요. 서류와 계정, 장비를 여기서 도와줘요.', note: '그룹에서는 백오피스를 ENSAPIA Business Partners가 맡아요.', link: ['docs', '서류 상태 보기'] },
  { id: 'studio', name: '운영팀 스튜디오', floor: '3층 · 디지털 월드 운영팀', npc: 'person-lead', desc: '함께 일할 팀의 자리예요. 시즌 공개 일정과 점검 현황판이 걸려 있어요.', note: '기획 직군은 사내에서 서비스 디자이너라고 불러요.', mission: 'act-cx', link: ['org', '조직도·동료 보기'] },
  { id: 'gallery', name: '서비스 갤러리', floor: '2층 · 포케코로·리브리', desc: '포케코로와 리브리 아일랜드의 아바타와 아이템이 전시돼 있어요.', note: '포케코로는 2011년부터, 리브리 아일랜드는 2021년부터 운영 중이에요.', mission: 'act-mind', link: ['culture', '회사 소개 읽기'] },
  { id: 'testworld', name: '테스트 월드', floor: '3층 · QA 룸', npc: 'person-mentor', desc: '출시 전 빌드를 점검하는 방이에요. 첫 실습 보고서를 여기서 써요.', note: '근거가 부족하면 판단을 보류하는 것이 출시 점검의 원칙이에요.', ojt: true, link: ['ojt', '출시 점검 실습 열기'] },
  { id: 'lounge', name: '웰빙 라운지', floor: '1층 · 카페테리아', npc: 'person-buddy', desc: '점심과 휴식을 위한 공간이에요. 첫날 버디와 여기서 점심을 먹어요.', note: '한국 사옥에는 카페테리아와 의료진이 상주하는 사내 의원이 있어요(2026년 채용 공고).' },
];

export const stages = [
  { id: 'day1', name: '첫날', when: '입사일', activities: [
    { id: 'act-welcome', title: '웰컴 세션', where: '온보딩 홀', minutes: 20, required: true, how: 'hall' },
    { id: 'act-campus', title: '캠퍼스 여섯 곳 둘러보기', where: '디지털 캠퍼스', minutes: 10, required: true, how: 'tour' } ] },
  { id: 'week1', name: '첫 주', when: '입사 1주 차', activities: [
    { id: 'act-mind', title: 'ENSAPIA의 말 익히기', where: '서비스 갤러리', minutes: 5, required: true, how: 'mission' },
    { id: 'act-cx', title: '고객 제보를 받았을 때', where: '운영팀 스튜디오', minutes: 5, required: true, how: 'mission' },
    { id: 'act-ojt', title: '아바타 상점 출시 전 점검 실습', where: '테스트 월드', minutes: 30, required: true, how: 'review' },
    { id: 'act-lounge', title: '버디와 웰빙 라운지 가 보기', where: '웰빙 라운지', minutes: 5, required: false, how: 'visit', place: 'lounge' } ] },
  { id: 'month1', name: '1개월', when: '입사 1개월 차', upcoming: true, activities: [
    { id: 'act-month1', title: '멘토 면담과 목표 설정', where: '운영팀 스튜디오', required: true, how: 'attendance' },
    { id: 'act-cxclass', title: 'CX 연수와 사업 이해', where: '온보딩 홀', required: true, how: 'attendance' } ] },
  { id: 'month2', name: '1.5개월', when: '입사 6주 차', upcoming: true, activities: [
    { id: 'act-hrtalk', title: '인사 면담', where: '피플 데스크', required: true, how: 'attendance' },
    { id: 'act-team', title: '팀 빌딩', where: '웰빙 라운지', required: false, how: 'attendance' } ] },
  { id: 'month3', name: '3개월', when: '수습 종료 시점', upcoming: true, activities: [
    { id: 'act-probation', title: '자기소개·성과·과제 발표', where: '온보딩 홀', required: true, how: 'attendance' } ] },
];

export const hallSeat = 'D-07';
