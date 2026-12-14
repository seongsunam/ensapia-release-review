export type ContentSourceStatus =
  | "OFFICIAL"
  | "PUBLIC_JOB_POST"
  | "PUBLIC_CASE"
  | "PARAPHRASED"
  | "SCENARIO"
  | "UNVERIFIED";

export interface ContentSourceMeta {
  status: ContentSourceStatus;
  sources: readonly string[];
  verifiedDate: string;
}

export interface WorkCodeItem {
  number: string;
  title: string;
  description: string;
}

export interface CoreValueGroup {
  id: "authenticity" | "excellence" | "collaboration";
  order: string;
  title: string;
  description: string;
  workCodes: readonly WorkCodeItem[];
}

export interface StudioWorkToolGuide {
  readonly name: string;
  readonly description: string;
  readonly scope: string;
  readonly accessType: "전사 공통" | "직무별 권한";
  readonly setupSteps: readonly string[];
  readonly usageGuide: string;
  readonly ownerDept: string;
  readonly contactRole: "hr" | "senior" | "mentor" | "leader";
  readonly inquiryPrompt: string;
}

const resources = "/onboarding/employee/resources";
const media = "/onboarding/media/welcome-ensapia.webm";
const scenario = {
  status: "SCENARIO",
  sources: [],
  verifiedDate: "",
} as const satisfies ContentSourceMeta;

/** Paraphrased from the public-material survey kept in reports/ (not shipped with the app). */
const surveyed = {
  status: "PARAPHRASED",
  sources: ["ENSAPIA 공개 자료 조사 (2026-12-13 기준)"],
  verifiedDate: "2026-12-13",
} as const satisfies ContentSourceMeta;

const jobPost = {
  status: "PUBLIC_JOB_POST",
  sources: ["2026년 한국 채용 공고"],
  verifiedDate: "2026-12-13",
} as const satisfies ContentSourceMeta;

export const ENSAPIA_BRAND = {
  companyLegalName: "ENSAPIA",
  companyEnglishName: "ENSAPIA",
  sloganEn: "Beyond the Platform, Into the Ontos",
  sloganKo: "감성을 형태로, 감성을 가까이에",
  careerHomeUrl: "/onboarding/",
  companyHomeUrl: "/onboarding/",
  meta: surveyed,
} as const;

export const ENSAPIA_CULTURE_VIDEO = {
  title: "ENSAPIA 첫 주 환영 영상",
  channel: "ENSAPIA 온보딩",
  publishedAt: "데모 콘텐츠",
  videoId: "welcome",
  watchUrl: media,
  embedUrl: media,
  description: "서울 오피스에서 함께 일할 동료와 첫 주에 배울 내용을 소개합니다.",
  meta: scenario,
} as const;

export const ENSAPIA_JOB_PROFILES = {
  hrOperations: {
    department: "인사팀",
    jobTitle: "온보딩 운영 담당자",
    intro: "BP조직 인사팀에서 구성원이 첫날부터 도구와 업무 기준을 익힐 수 있게 지원합니다.",
    dutyGroups: [
      { title: "첫날 준비", items: ["입사 안내 점검", "서류 검수 상태 관리", "계정과 접근 확인"] },
      { title: "학습 운영", items: ["공통 프로그램 준비", "부서별 과제 배정", "보완 대상 확인"] },
      { title: "지원 프로세스", items: ["질문과 답변 정리", "담당자 연결", "회고로 개선점 기록"] },
    ],
    meta: scenario,
  },
} as const;

export const ENSAPIA_BENEFITS = {
  items: [
    { title: "카페테리아", description: "사내 카페테리아와 간식을 할인된 가격에 이용해요." },
    { title: "사내 의원", description: "의료진이 상주하는 사내 의원을 이용할 수 있어요." },
    { title: "유연근무", description: "유연근무제와 반차·반반차를 사용해요." },
    { title: "리프레시 휴가", description: "5년 근속마다 유급 1개월 휴가가 주어져요." },
    { title: "생일·기념일 휴가", description: "생일과 기념일에 쓰는 휴가가 있어요." },
    { title: "교육비·도서비", description: "업무에 필요한 교육과 도서 구입을 지원해요." },
  ],
  footnote: "2026년 한국 채용 공고에 공개된 항목을 옮겼습니다. 적용 조건은 입사 안내에서 확인하세요.",
  meta: jobPost,
} as const;

export const ENSAPIA_COMPANY_FACTS = {
  headingTitle: "감성을 형태로, 감성을 가까이에",
  facts: [
    { label: "대표 서비스", value: "포케코로 · 리브리 아일랜드" },
    { label: "수익 모델", value: "기본 무료 + 디지털 아이템 판매" },
    { label: "그룹 규모", value: "약 1,000명 · 9개 도시 거점 (회사 발표)" },
    { label: "서울의 역할", value: "글로벌 서비스 운영 · 개발·AI" },
  ],
  meta: surveyed,
} as const;

export const ENSAPIA_SERVICE_MODEL = {
  title: "아바타 서비스 운영",
  summary: "캐릭터가 있고(Character), 꾸밀 수 있고(Coordinate), 놀 수 있는(Play) 서비스를 '고객'에게 제공합니다. 아래는 출시 전 점검 실습에서 확인하는 네 가지입니다.",
  pillars: [
    { title: "캐릭터", description: "아바타와 캐릭터가 의도대로 표시되는지 확인" },
    { title: "코디네이트", description: "아이템 착용·저장과 가챠·숍 등록 상태 확인" },
    { title: "플레이", description: "이벤트 입장과 교류 공간 이용 흐름 확인" },
    { title: "고객", description: "확정된 정보만 고객에게 안내" },
  ],
  meta: surveyed,
} as const;

export const ENSAPIA_PRACTICE_AREAS = {
  basisLabel: "첫 주 교육용",
  announcedAt: "가상 프로그램",
  summary: "아이템·이벤트 출시 전에 점검할 다섯 가지 항목",
  metrics: [
    { label: "입장", value: "접근 확인", detail: "계정과 이벤트 입장" },
    { label: "착용", value: "아이템 확인", detail: "저장·재접속 점검" },
    { label: "일정", value: "변경 확인", detail: "이벤트와 공지" },
    { label: "문의", value: "영향 확인", detail: "해당 이용 범위" },
    { label: "출시", value: "검토 요청", detail: "운영자 승인" },
  ],
  meta: scenario,
} as const;

export const ENSAPIA_CORE_VALUES_AND_WORK_CODE = {
  note: "출시 점검 실습에 쓰는 협업 기준 (교육용 가상 기준)",
  groups: [
    { id: "authenticity", order: "01", title: "이용 경험 이해", description: "무엇이 막히는지 이용자의 흐름에서 살핍니다.", workCodes: [
      { number: "01", title: "같은 환경에서 확인", description: "기기·빌드·계정 상태를 남깁니다." },
      { number: "02", title: "변경 맥락 읽기", description: "지난 버전과 달라진 기능을 확인합니다." },
      { number: "03", title: "영향 범위 확인", description: "영향받는 이용자와 해결 우회로를 살핍니다." },
      { number: "04", title: "개인정보 보호", description: "공유 전에 계정과 연락 정보를 가립니다." },
    ] },
    { id: "excellence", order: "02", title: "확인 가능한 기록", description: "동료가 같은 결과를 확인할 수 있도록 기록합니다.", workCodes: [
      { number: "05", title: "순서대로 기록", description: "재현 단계에 번호를 붙입니다." },
      { number: "06", title: "결과 구별", description: "예상 결과와 실제 결과를 적습니다." },
      { number: "07", title: "확정 여부 표시", description: "확인 중인 항목에 담당과 다음 확인 시점을 남깁니다." },
      { number: "08", title: "근거 남기기", description: "업무 기준의 해당 항목을 연결합니다." },
      { number: "09", title: "보완 후 비교", description: "보고 버전마다 이전 기록과 달라진 점을 확인합니다." },
    ] },
    { id: "collaboration", order: "03", title: "동료와 검토", description: "판단 근거를 함께 읽고 다음 담당을 정합니다.", workCodes: [
      { number: "10", title: "상태 공유", description: "검토·보완·승인 여부를 확인합니다." },
      { number: "11", title: "담당 명확히", description: "누가 다음 조치를 맡는지 기록합니다." },
      { number: "12", title: "변경 전달", description: "같은 내용을 필요한 팀에 전달합니다." },
      { number: "13", title: "인계 확인", description: "다음 담당자가 내용을 읽었는지 확인합니다." },
      { number: "14", title: "승인 기록", description: "운영자가 판단 근거와 결정을 남깁니다." },
      { number: "15", title: "회고 반영", description: "반복되는 누락을 다음 점검표에 추가합니다." },
    ] },
  ] satisfies readonly CoreValueGroup[],
  meta: scenario,
} as const;

export const ENSAPIA_AFFILIATE_LABS = {
  name: "서비스 운영 실습실",
  badge: "가상 교육 공간",
  description: "스테이징 사례로 보고서 작성, 검토 및 인계를 연습하는 곳입니다.",
  url: "/onboarding/employee/ojt",
  meta: scenario,
} as const;

export const ENSAPIA_ORG_COLLABORATION: Record<string, string> = {
  "인사팀": "입사 일정, 계정과 공통교육 등록을 확인할 때",
  "채용팀": "입사 서류와 처우 안내를 확인할 때",
  "노무팀": "급여·사회보험과 복리후생을 확인할 때",
  "글로벌 CX팀": "고객 문의의 영향 범위와 답변 기준을 확인할 때",
  "포케코로 트윈 서비스팀": "이벤트·기능 출시 일정과 변경 사항을 확인할 때",
  "리브리 아일랜드 서비스팀": "육성형 서비스 이벤트 일정을 확인할 때",
  "아이템 디자인팀": "아이템 표시와 착용 상태를 점검할 때",
  "UI/UX팀": "화면 문구와 이용 흐름을 확인할 때",
  "QA 파트": "재현 단계와 점검 결과를 전달할 때",
  "인프라실 보안팀": "고객 정보 취급과 접근 권한을 확인할 때",
  "AX Division": "AI 도구 사용 범위와 자동화 과제를 상의할 때",
  "코퍼레이트 IT": "도구 로그인과 기술 지원을 신청할 때",
};

export const ENSAPIA_HR_TEAM_PROFILE = {
  title: "함께 일하게 될 동료를 소개합니다.",
  summary: "인사팀, 서비스팀과 실습 검토자가 입사 준비와 첫 과제를 지원합니다.",
  workAreas: ["입사 안내", "계정 준비", "공통 교육", "부서 실습", "피드백", "첫 주 회고"],
  collaborators: [
    { target: "인사 담당", role: "서류와 일정 확인", when: "입사 전 준비" },
    { target: "운영 선임", role: "서비스 상황과 판단 기준 안내", when: "공통 교육 후" },
    { target: "운영자", role: "첫 보고서 확인과 승인", when: "직무 실습" },
    { target: "버디", role: "팀 자료와 일상 업무 안내", when: "첫 주" },
    { target: "팀 리더", role: "초기 목표와 피드백 정리", when: "첫 주 회고" },
  ],
  meta: scenario,
} as const;

const tools: readonly StudioWorkToolGuide[] = ([
  ["팀 메시지", "업무 질문과 인계", "협업", "mentor"],
  ["팀 자료실", "템플릿과 교육 자료", "문서", "senior"],
  ["공유 일정", "교육·면담 일정", "일정", "hr"],
  ["입사 준비 포털", "서류와 체크리스트", "HR", "hr"],
  ["서비스 운영 보드", "이벤트 운영 현황", "운영", "senior"],
  ["권한 요청함", "계정과 권한 확인", "접근", "hr"],
  ["QA 점검 목록", "출시 점검 단계", "QA", "senior"],
  ["CX 문의함", "고객 문의 분류와 인계", "CX", "mentor"],
  ["첫 주 진행표", "목표와 피드백", "학습", "leader"],
  ["출시 점검 에이전트", "보고서 초안과 분석 근거", "출시", "leader"],
] as const).map(([name, description, scope, contactRole], index) => ({
  name, description, scope, contactRole,
  accessType: index < 4 ? "전사 공통" : "직무별 권한",
  setupSteps: ["데모 역할과 연결된 화면을 확인합니다.", "처음 사용하는 기능은 실습 예시로 익힙니다."],
  usageGuide: name + " 이용 중 필요한 권한과 결과물은 담당자와 확인해요.",
  ownerDept: index < 4 ? "인사팀" : "포케코로 트윈 서비스팀",
  inquiryPrompt: name + " 이용 방법과 첫 주에 필요한 권한을 알려 주세요.",
}));

export const ENSAPIA_WORK_TOOLS = {
  title: "ENSAPIA 데모 업무 도구",
  intro: "도구를 선택하면 이용 방법과 문의할 역할을 확인할 수 있어요.",
  tools,
  footnote: "가상 계정과 예시 자료로 연습합니다.",
  meta: scenario,
} as const;

export const ENSAPIA_HQ_ARRIVAL = {
  placeName: "ENSAPIA 서울 오피스",
  address: "서울 강남구 학동로9길 19 · 1층 웰컴 로비",
  buildingName: "ENSAPIA 서울 논현동 사옥",
  transitGuide: "1층 안쪽 로비 소파에서 기다리면 인사팀 담당자가 맞이해 신규입사자 OT 장소로 안내해요.",
  mapUrl: "https://naver.me/5Q3gwy55",
  firstDayFlowSummary: "1층 웰컴 로비 소파에서 인사팀을 만나 신규입사자 OT(공통교육)와 오피스 투어를 마친 뒤 소속팀에 합류하고 첫 보고서를 연습합니다.",
  studioMapUrl: "/onboarding/employee/space",
  prepItems: [
    { title: "입사 안내 확인", tag: "안내", description: "제안과 시작 일정을 읽어 봅니다." },
    { title: "공통교육 일정 확인", tag: "교육", description: "첫날 시간표와 교육 위치를 확인합니다." },
    { title: "서류 상태 점검", tag: "서류", description: "제출과 보완 상태를 확인합니다." },
    { title: "가상 공간 둘러보기", tag: "이동", description: "로비에서 교육장과 업무 공간을 찾아봅니다." },
    { title: "첫 질문 정리", tag: "적응", description: "팀에서 같이 볼 업무 목표와 질문을 정리합니다." },
  ],
  initialExpectations: {
    title: "초기 역할 및 기대치 확인",
    intro: "첫 주에 담당자와 확인할 다섯 가지 주제입니다.",
    topics: ["팀 목표", "개인 역할", "추천 학습", "업무 지원", "검토 및 피드백"],
  },
  meta: scenario,
} as const;

export const ENSAPIA_PRIVACY_NOTICE =
  "개인정보가 포함된 실제 서류는 제출하지 말아 주세요.";

export const ENSAPIA_SYNTHETIC_DOC_PRESETS: Record<
  string,
  readonly { id: string; label: string; fileName: string; detail: string }[]
> = {
  "doc-jimin-security": [
    {
      id: "sec-std",
      label: "정보보안 확인서 (표준 서식)",
      fileName: "정보보안관련확인서_표준서식.pdf",
      detail: "개인정보가 포함되지 않은 확인서 서식",
    },
    {
      id: "sec-rev",
      label: "정보보안 확인서 (보완본)",
      fileName: "정보보안관련확인서_보완본.pdf",
      detail: "서명란과 확인 일자가 반영된 보완 서식",
    },
  ],
  "doc-jimin-bank": [
    {
      id: "bank-std",
      label: "급여계좌 확인서 (표준 서식)",
      fileName: "급여계좌확인서_표준서식.pdf",
      detail: "실제 계좌번호가 포함되지 않은 확인 서식",
    },
    {
      id: "bank-rev",
      label: "급여계좌 확인서 (보완본)",
      fileName: "급여계좌확인서_보완본.pdf",
      detail: "예금주 표기가 보완된 확인 서식",
    },
  ],
  "doc-jimin-career": [
    {
      id: "career-std",
      label: "경력증명서 (표준 서식)",
      fileName: "경력증명서_표준서식.pdf",
      detail: "경력 확인 절차용 표준 문서",
    },
  ],
  "doc-jimin-education": [
    {
      id: "edu-std",
      label: "졸업증명서 (표준 서식)",
      fileName: "졸업증명서_표준서식.pdf",
      detail: "학력 확인 절차용 표준 문서",
    },
  ],
  "doc-jimin-cert": [
    {
      id: "cert-std",
      label: "자격 증빙 자료 (표준 서식)",
      fileName: "자격증빙자료_표준서식.pdf",
      detail: "직무 자격 확인용 표준 문서",
    },
  ],
};

export const ENSAPIA_GUIDE_COPY = {
  welcome: (name: string) =>
    `안녕하세요, ${name}님. 새로운 ENSAPIA 동료가 되신 것을 축하합니다. 입사 준비부터 첫 여정까지 함께 안내해 드릴게요.`,
  offer:
    "소속팀과 담당 업무, 입사 조건을 확인해 주세요. 궁금한 내용은 담당자의 안내를 통해 확인할 수 있습니다.",
  company:
    "ENSAPIA가 추구하는 가치와 함께 일하게 될 조직을 만나보세요.",
  documents:
    "아직 처리해야 하는 서류가 있는지 확인해 주세요. 보완 요청을 받은 항목은 안내 내용을 확인한 후 다시 제출할 수 있습니다.",
  firstDay:
    "첫 출근 장소와 일정을 미리 확인해 주세요. 소속팀과 처음 만나게 될 준비를 함께해 볼까요?",
  gift: "새로운 시작을 기념하는 웰컴 키트를 확인해 보세요.",
  handoff:
    "이제 ENSAPIA에서의 온보딩 여정을 시작합니다. 남은 입사 준비사항은 언제든 다시 확인할 수 있어요.",
} as const;

