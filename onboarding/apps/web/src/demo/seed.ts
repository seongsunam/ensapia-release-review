import type {
  AuditoriumCourseConfig,
  DemoState,
  JourneyActivity,
  LearningContent,
  OnboardingCohort,
  OnboardingProgram,
  PreboardingConfig,
  ProgramStage,
  SyntheticHire,
  SyntheticSource,
  VirtualSpaceOverride,
  VirtualSpaceState,
} from "./contracts";

export const SYNTHETIC_SOURCES: SyntheticSource[] = [
  {
    id: "src-collab",
    title: "2026 ENSAPIA 신규입사자 협업 핸드북",
    classification: "approved_education",
    excerpt:
      "일정·산출물·결정 사항은 개인 메모가 아닌 팀 공유 보드에 기록하고, 승인된 기준과 미결 항목을 분리해 공유합니다.",
  },
  {
    id: "src-security",
    title: "사내 문서 공유 및 보안 수칙 가이드",
    classification: "approved_education",
    excerpt:
      "입사 서류·처우·개인정보는 HR 전용 경로로만 제출하며 교육 콘텐츠나 외부 도구에 고객·직원 개인정보를 포함하지 않습니다.",
  },
  {
    id: "src-onboarding-guide",
    title: "2026 ENSAPIA 신규 입사자 온보딩 안내",
    classification: "approved_education",
    excerpt:
      "신규 입사자가 첫 달 동안 숙지해야 할 사내 정보 취급 원칙, 문서 공유 기준 및 초기 적응 정리 가이드입니다.",
  },
];

export const INITIAL_PREBOARDING_CONFIG: PreboardingConfig = {
  welcomeHeadline: "새로운 ENSAPIA 동료가 되신 것을 축하합니다.",
  welcomeSubcopy:
    "ENSAPIA 서울 오피스에서 함께 일할 여정이 시작됩니다. 첫 출근 전 필요한 준비와 함께할 조직을 만나보세요.",
  companyIntro:
    "ENSAPIA(엔세이피아)는 아바타 꾸미기 앱 '포케코로'와 육성형 서비스 '리브리 아일랜드'를 운영하는 그룹입니다. 기본 무료로 제공하고 아바타·인테리어 디지털 아이템을 판매하며, 이용자를 '고객'이라고 부릅니다.",
  mission: "감성을 형태로, 감성을 가까이에",
  vision: "디지털 온토스(Digital Ontos) 구축",
  teamIntroTitle: "함께 일하게 될 인사팀을 소개합니다.",
  teamIntroSummary:
    "BP조직(백오피스) 소속으로 구성원의 입사·성장·제도 운영을 지원합니다.",
  teamDuties: [
    {
      title: "HR 데이터 및 시스템 운영",
      detail:
        "인사정보 입력·검증과 최신 상태 관리, 인사 데이터 보고자료 작성, HR 대시보드 관리를 수행합니다.",
    },
    {
      title: "구성원 라이프사이클 관리",
      detail:
        "신규 입사자 온보딩과 수습 3개월 면담 일정, 퇴사 절차 운영, 평가·교육 제도 운영을 지원합니다.",
    },
    {
      title: "HR 프로젝트",
      detail:
        "AX Division과 함께 반복 업무 자동화 기회를 찾고 인사 운영 프로세스를 개선합니다.",
    },
  ],
  departments: [
    {
      name: "SD조직 · 서비스 기획·운영",
      teams: [
        {
          name: "포케코로 트윈 서비스팀",
          description: "서비스 디자이너(기획)가 기획서·정책서·화면정의서를 쓰고 출시 후 지표를 분석",
        },
        {
          name: "리브리 아일랜드 서비스팀",
          description: "육성형 서비스의 이벤트 기획과 운영",
        },
        {
          name: "글로벌 CX팀",
          description: "영어권 고객 문의 대응과 운영 공지",
        },
        {
          name: "로컬라이즈 파트",
          description: "서비스 문구와 공지의 다국어 현지화",
        },
        {
          name: "SNS 운영 파트",
          description: "서비스 공식 채널 운영",
        },
      ],
    },
    {
      name: "디자인조직",
      teams: [
        {
          name: "아이템 디자인팀",
          description: "2D 아바타·아이템 디자인과 출시 전 표시 검수",
        },
        {
          name: "디자인 디렉션 파트",
          description: "아이템 시리즈의 콘셉트와 품질 기준 관리",
        },
      ],
    },
    {
      name: "UX조직",
      teams: [
        {
          name: "UI/UX팀",
          description: "앱 화면과 이용 흐름 설계",
        },
        {
          name: "모션·그래픽 파트",
          description: "앱·IP 그래픽과 모션 제작",
        },
        {
          name: "프로모션 크리에이티브 파트",
          description: "이벤트·프로모션 시각물 제작",
        },
      ],
    },
    {
      name: "마케팅·데이터 부문",
      teams: [
        {
          name: "마케팅실",
          description: "서비스 마케팅 계획과 IP 협업",
        },
        {
          name: "디지털마케팅실",
          description: "온라인 광고와 고객 유입 성과 관리",
        },
        {
          name: "프로모션실",
          description: "가챠·이벤트 프로모션 운영",
        },
        {
          name: "데이터 분석 파트",
          description: "서비스 지표와 아이템 판매 분석",
        },
      ],
    },
    {
      name: "개발조직 (Engineering)",
      teams: [
        {
          name: "서버 개발팀",
          description: "서비스 서버사이드 개발",
        },
        {
          name: "프런트엔드 개발팀",
          description: "앱 클라이언트와 웹 개발",
        },
        {
          name: "QA 파트",
          description: "출시 전 점검과 재현 확인",
        },
        {
          name: "인프라실 보안팀",
          description: "서비스 보안과 접근 권한 관리",
        },
        {
          name: "AX Division",
          description: "AI 전환 과제와 사내 AI 도구 확산",
        },
      ],
    },
    {
      name: "BP조직 (Business Partners)",
      teams: [
        {
          name: "인사팀",
          description: "인사 운영, 구성원 경험, 교육",
        },
        {
          name: "채용팀",
          description: "채용 전형 운영과 입사 서류 안내",
        },
        {
          name: "노무팀",
          description: "급여·사회보험, 노무 관리, 복리후생",
        },
        {
          name: "경리·총무 파트",
          description: "경비 처리와 사무 환경 지원",
        },
        {
          name: "코퍼레이트 IT",
          description: "사내 계정·장비와 기술 지원",
        },
      ],
    },
  ],
  floors: [
    {
      floor: "4층",
      title: "BP조직 · 교육 공간",
      places: "인사팀 · 채용팀 · 세미나룸 · 코퍼레이트 IT 데스크",
    },
    {
      floor: "3층",
      title: "서비스 TF · 회의 공간",
      places: "서비스 TF룸 · 협업 회의실 · 포케코로 트윈 서비스팀 · 아이템 디자인팀",
    },
    {
      floor: "2층",
      title: "협업 · 업무 공간",
      places: "소속팀 업무 공간(자율좌석) · 집중 업무 존",
    },
    {
      floor: "1층",
      title: "로비 · 카페테리아",
      places: "안내 데스크 · 카페테리아 · 사내 의원",
    },
  ],
  teamMembers: [
    {
      id: "mem-lead",
      name: "문가람",
      relation: "팀장",
      jobTitle: "인사팀 · 팀 리더",
      level: "팀장",
      department: "인사팀",
      photo: "/onboarding/media/member-lead.svg",
      workSummary: "인사팀 방향·우선순위 조율 및 역할 안착 지원",
      helpWhen: "초기 역할, 팀 목표, 업무 우선순위",
      firstDayTime: "15:00",
      firstDayPlace: "소속 팀 자리 · 팀 합류 인사",
      officeSpotId: "team-library",
    },
    {
      id: "mem-mentor",
      name: "한이든",
      relation: "사수",
      jobTitle: "인사팀 · HR Operations 선임",
      level: "선임 매니저",
      department: "인사팀",
      photo: "/onboarding/media/member-mentor.svg",
      workSummary: "인사 데이터, 온·오프보딩, HR 대시보드 실무",
      helpWhen: "첫 업무 절차, 데이터 검증, 실무 적응",
      firstDayTime: "12:30",
      firstDayPlace: "첫날 점심 · 소속 팀과 함께",
      officeSpotId: "ops-board",
    },
    {
      id: "mem-buddy",
      name: "고솔아",
      relation: "버디",
      jobTitle: "노무팀 · 급여·복리후생 지원",
      level: "매니저",
      department: "노무팀",
      photo: "/onboarding/media/member-buddy.svg",
      workSummary: "급여·사회보험 인계, 복리후생, 사무환경 지원",
      helpWhen: "급여정보 인계, 복리후생, 사무공간",
      firstDayTime: "11:40",
      firstDayPlace: "OT 장소 · 근로계약·근무 제도 안내",
      officeSpotId: "break-lounge",
    },
    {
      id: "mem-hr",
      name: "유하린",
      relation: "인사 담당자",
      jobTitle: "인사팀 · 온보딩 운영",
      level: "매니저",
      department: "인사팀",
      photo: "/onboarding/media/member-hr.svg",
      workSummary: "입사 서류 확인, 첫 출근 환영 및 공통교육 안내",
      helpWhen: "입사일 일정, 서류 확인, 행정 절차",
      firstDayTime: "09:20",
      firstDayPlace: "1층 안쪽 로비 소파",
      officeSpotId: "hr-office",
    },
  ],
  firstDayLocation: "ENSAPIA 서울 오피스(논현동 사옥) · 1층 웰컴 로비",
  firstDayTime: "오전 09:20",
  firstDayDirections: [
    "첫 출근 장소는 ENSAPIA 서울 논현동 사옥(서울 강남구 학동로9길 19) 1층 웰컴 로비입니다.",
    "오시는 길은 이 화면의 네이버 지도 링크에서 확인해 주세요.",
    "사옥에 도착하면 1층 안쪽 로비 소파에서 잠시 기다려 주세요. 인사팀 담당자가 직접 맞이해 신규입사자 OT 장소로 안내합니다.",
    "신규입사자 OT는 09:30에 시작합니다. 프로그램 순서와 진행 시간은 사정에 따라 바뀔 수 있으니 인사 담당자의 최신 안내를 확인해 주세요.",
  ],
  firstDayPrepItems:
    "본인 확인용 신분증 원본 (근로계약서·연봉계약서 서명용) · 사전 안내 준비물 · 오피스 이동 경로 확인",
  firstDaySchedule: [
    {
      id: "evt-1",
      time: "09:20",
      title: "[도착] 사옥 도착 · 1층 안쪽 로비 소파에서 대기",
      place: "ENSAPIA 서울 논현동 사옥 1층 웰컴 로비",
      personName: "유하린 · 입사 담당자",
      tasks: ["1층 안쪽 로비 소파에서 잠시 대기", "인사팀 담당자가 직접 맞이해 신규입사자 OT 장소로 안내"],
    },
    {
      id: "evt-2",
      time: "09:30",
      title: "[오전 공통 온보딩 ①] 신규입사자 OT — ENSAPIA 히스토리와 서비스",
      place: "신규입사자 OT 장소",
      personName: "유하린 · 입사 담당자",
      tasks: ["회사가 걸어온 길과 운영 중인 아바타 서비스 소개", "미션·비전, 핵심가치와 Work Code 소개"],
    },
    {
      id: "evt-3",
      time: "10:30",
      title: "[오전 공통 온보딩 ②] 신규입사자 OT — 조직 문화·평가·복지 제도 (~11:30)",
      place: "신규입사자 OT 장소",
      personName: "유하린 · 입사 담당자",
      tasks: ["협업 방식과 일하는 문화 안내", "평가 제도와 복지 제도 소개 및 질의응답"],
    },
    {
      id: "evt-4",
      time: "11:40",
      title: "[오전 공통 온보딩 ③] 근로계약서·연봉계약서, 사내 규정·근무 제도 안내 (~12:00)",
      place: "신규입사자 OT 장소",
      personName: "고솔아 · 노무 담당",
      tasks: ["근로계약서·연봉계약서 내용 확인 및 서명, 궁금한 점은 노무 담당자에게 직접 질문", "근태관리 시스템 화면을 함께 보며 사용 방법 익히기"],
    },
    {
      id: "evt-5",
      time: "12:10",
      title: "[오전 공통 온보딩 ④] 프로필 사진 촬영 (~12:20)",
      place: "사내 촬영 공간",
      personName: "인사팀",
      tasks: ["사내 시스템에서 사용할 프로필 사진 촬영"],
    },
    {
      id: "evt-6",
      time: "12:30",
      title: "점심시간 · 소속 팀과 함께하는 첫 점심 (~13:30)",
      place: "오피스 인근",
      personName: "한이든 선임 · 소속 팀 동료",
      tasks: ["첫날 점심은 회사가 준비", "소속 팀 멤버들과 함께 식사하며 인사 나누기"],
    },
    {
      id: "evt-7",
      time: "13:40",
      title: "[오후 공통 온보딩 ①] 협업 시스템·업무 도구 OT (~14:30)",
      place: "신규입사자 OT 장소",
      personName: "인사팀 · 코퍼레이트 IT 담당",
      tasks: ["사내 메신저 기초 설정과 사내 서비스 신청 방법", "메일·캘린더·스프레드시트·공유 드라이브 등 협업 도구 활용법"],
    },
    {
      id: "evt-8",
      time: "14:30",
      title: "[오후 공통 온보딩 ②] 오피스 투어 — 루프탑부터 1층까지 (~15:00)",
      place: "ENSAPIA 서울 논현동 사옥 전 층",
      personName: "유하린 · 입사 담당자",
      tasks: ["루프탑에서 1층까지 내려오며 층별 업무 공간 둘러보기", "투어를 끝으로 첫날 신규입사자 OT 마무리"],
    },
    {
      id: "evt-9",
      time: "15:00",
      title: "[오후 현업 배치] 소속 팀 자리로 이동 · 팀 합류",
      place: "소속팀 업무 공간",
      personName: "문가람 팀 리더 · 한이든 선임",
      tasks: ["소속 팀 현업 배치 및 좌석·장비 확인", "팀 리더·담당 선임·온보딩 멘토와 인사하고 첫 주 일정 확인"],
    },
  ],
  welcomeKitEnabled: true,
  welcomeKitTitle: "새로운 여정을 위한 웰컴 키트",
  welcomeKitDescription:
    "ENSAPIA에서의 첫 시작을 기념하는 웰컴 키트를 준비했어요. 원하는 수령 방식을 선택해 주세요.",
};

export const INITIAL_CONTENTS: LearningContent[] = [
  {
    id: "cnt-welcome",
    title: "ENSAPIA 신규 입사자 환영식 · 공통교육",
    kind: "A",
    sourceId: "src-collab",
    sourceTitle: "2026 ENSAPIA 신규입사자 협업 핸드북",
    generatedByMockAi: false,
    status: "published",
    version: 1,
    editRevision: 1,
    summaryCards: [
      "원칙 1 · 모든 일정 변경과 결정 근거는 개인 메신저가 아닌 팀 공유 보드에 1차 기록합니다.",
      "원칙 2 · HR 개인정보·서류는 전용 보안 경로로만 제출하며 외부 도구에 입력하지 않습니다.",
      "원칙 3 · 불명확한 요청은 추측으로 시작하지 않고 목적·산출물·기한을 먼저 확인합니다.",
    ],
    steps: [
      {
        id: "welcome-s1",
        prompt:
          "업무 진행 중 중요한 의사결정 사항이 변경되었습니다. ENSAPIA의 협업 방식에 따르면 어떻게 행동하는 것이 좋을까요?",
        contextCard:
          "신규 입사자 환영식 · SESSION 04 우리가 일하는 방식 — 사내 협업 및 정보 공유 기준 적용",
        choices: [
          {
            id: "confirm-read",
            label:
              "변경된 의사결정 배경과 최신 기준을 팀 공유 보드에 1차 기록하고 관련 동료와 공유한다.",
            correct: true,
            feedback:
              "정확합니다! 팀 공유 보드에 1차 기록해야 모든 협업 구성원이 동일한 맥락으로 일할 수 있습니다.",
          },
          {
            id: "personal-chat-only",
            label:
              "내 개인 메모에만 적어 두고, 나중에 물어보는 동료에게만 구두로 전달한다.",
            correct: false,
            feedback:
              "개인 메모나 구두 전달만 남기면 다른 팀원이 이전 기준으로 작업할 위험이 있어요. 공유 보드 기록 원칙을 떠올려 보세요.",
          },
          {
            id: "external-paste",
            label:
              "사내 문서와 관련자 연락처를 외부 개인 메신저 방에 복사해 빠르게 공유한다.",
            correct: false,
            feedback:
              "사내 문서 및 개인정보는 승인된 사내 협업 공간과 전용 보안 경로에서만 다루어야 해요.",
          },
        ],
      },
    ],
    updatedAt: "2026-11-29 09:00",
  },
  {
    id: "cnt-collab",
    title: "팀의 협업 방식",
    kind: "B",
    sourceId: "src-collab",
    sourceTitle: "2026 ENSAPIA 신규입사자 협업 핸드북",
    generatedByMockAi: false,
    status: "published",
    version: 1,
    editRevision: 1,
    summaryCards: [
      "변경 사항은 관련 팀 모두가 즉시 추적할 수 있는 단일 공유 위치에 남깁니다.",
    ],
    steps: [
      {
        id: "collab-s1",
        prompt:
          "일정이 하루 밀렸어요. 관련 팀 모두가 변경 사항을 확인하려면 어디에 남기는 게 좋을까요?",
        contextCard: "팀 협업 상황 · 출발 일정 변경과 고객 안내",
        choices: [
          {
            id: "shared-board",
            label: "공유 작업 보드에 변경 사유와 새 일정을 남긴다",
            correct: true,
            feedback:
              "정답입니다! 공유 작업 보드에 기록해야 모든 이해관계자가 최신 일정을 확인합니다.",
          },
          {
            id: "private-note",
            label: "나만 보는 개인 메모에 먼저 적어둔다",
            correct: false,
            feedback:
              "개인 메모만 남기면 다른 팀이 변경 사실을 알 수 없어요. 다시 선택해 보세요.",
          },
        ],
      },
    ],
    updatedAt: "2026-11-29 09:10",
  },
  {
    id: "cnt-security-basics",
    title: "사내 정보보안 및 문서 공유 기준",
    kind: "A",
    sourceId: "src-security",
    sourceTitle: "사내 문서 공유 및 보안 수칙 가이드",
    generatedByMockAi: false,
    status: "published",
    version: 1,
    editRevision: 1,
    summaryCards: [
      "개인정보·인사 서류·내부 정책 문서는 승인된 사내 경로에서만 공유하고 외부 메신저에 입력하지 않습니다.",
      "공용 문서 공유 시 최소 권한 원칙에 따라 열람·편집 대상을 먼저 확인합니다.",
    ],
    steps: [
      {
        id: "sec-s1",
        prompt:
          "1단계 · 정보 취급 원칙: 사내 인사 안내 문서와 구성원 연락처가 함께 있는 파일을 공유해야 할 때 올바른 행동은 무엇일까요?",
        contextCard:
          "사내 정보보안 기본 수칙 · 개인정보 분리 및 승인된 경로 이용 기준",
        choices: [
          {
            id: "sec-external",
            label: "빠른 확인을 위해 외부 개인 메신저에 파일 전체를 업로드한다.",
            correct: false,
            feedback:
              "외부 메신저로 사내 문서나 개인정보를 전송하면 유출 위험이 커집니다. 승인된 사내 협업 경로를 사용해 주세요.",
          },
          {
            id: "sec-separate",
            label:
              "공용 안내 내용만 분리해 사내 협업 공간에 공유하고, 개인정보는 권한이 있는 전용 경로에서만 다룬다.",
            correct: true,
            feedback:
              "정확합니다! 공용 정보와 개인정보를 분리해 승인된 경로로 공유하는 것이 기본 원칙입니다.",
          },
        ],
      },
      {
        id: "sec-s2",
        prompt:
          "2단계 · 공유 권한 확인: 팀 공유 폴더의 문서를 다른 부서 담당자에게 전달할 때 가장 안전한 방식은 무엇일까요?",
        contextCard: "사내 문서 공유 권한 설정 · 최소 권한 원칙",
        choices: [
          {
            id: "sec-min-scope",
            label:
              "확인이 필요한 담당자에게만 읽기 권한을 부여하고 공유 범위와 목적을 함께 남긴다.",
            correct: true,
            feedback:
              "완벽합니다! 최소 권한 원칙과 공유 목적 기록으로 정보보안 기준을 준수했습니다.",
          },
          {
            id: "sec-open-all",
            label: "링크가 있는 모든 사용자가 편집할 수 있도록 전체 공개로 전환한다.",
            correct: false,
            feedback:
              "불필요한 전체 공개·편집 권한은 의도치 않은 수정이나 유출로 이어질 수 있습니다. 다시 선택해 보세요.",
          },
        ],
      },
    ],
    updatedAt: "2026-11-29 09:20",
  },
  {
    id: "cnt-onboarding-wrapup",
    title: "첫 달 온보딩 정리 및 적응 회고",
    kind: "B",
    sourceId: "src-onboarding-guide",
    sourceTitle: "2026 ENSAPIA 신규 입사자 온보딩 안내",
    generatedByMockAi: false,
    status: "published",
    version: 1,
    editRevision: 1,
    summaryCards: [
      "첫 달 온보딩을 마치며 이해한 팀 목표, 협업 채널, 추가 확인이 필요한 질문을 한 페이지로 정리합니다.",
    ],
    steps: [
      {
        id: "wrap-s1",
        prompt:
          "1단계 · 초기 적응 점검: 입사 첫 달 회고에서 팀 리더·사수와 함께 정리하면 가장 도움이 되는 내용은 무엇일까요?",
        contextCard: "첫 달 온보딩 마무리 · 역할 이해 및 지원 요청 정리",
        choices: [
          {
            id: "wrap-structured",
            label:
              "익힌 핵심 업무 기준, 스스로 수행할 수 있는 항목, 추가로 확인이 필요한 질문을 나눠 공유한다.",
            correct: true,
            feedback:
              "정확합니다! 파악된 기준과 추가 지원이 필요한 영역을 분리해 공유하면 다음 적응 계획을 세우기 좋습니다.",
          },
          {
            id: "wrap-vague",
            label: "별도 기록 없이 구두로만 “적응 완료했습니다”라고 전달한다.",
            correct: false,
            feedback:
              "구체적인 기록과 질문이 있어야 팀 리더와 사수가 필요한 지원을 제때 제공할 수 있어요.",
          },
        ],
      },
    ],
    updatedAt: "2026-11-29 09:30",
  },
  {
    id: "cnt-track-hr",
    title: "[인사팀 맞춤] 임직원 개인정보 보호 및 온보딩 운영 실무",
    kind: "A",
    sourceId: "src-security",
    sourceTitle: "2026 ENSAPIA 사내 문서 공유 및 보안 수칙 가이드",
    generatedByMockAi: false,
    status: "published",
    version: 1,
    editRevision: 1,
    targetDepartments: ["인사팀", "채용팀"],
    summaryCards: [
      "임직원 인사 서류·연봉·계좌 정보는 전용 e-HR 및 승인된 HR 보안 폴더에서만 처리합니다.",
      "입사자 안내 메일·공지 발송 전 수신 대상과 첨부파일 개인정보 포함 여부를 반드시 이중 점검합니다.",
    ],
    steps: [
      {
        id: "hr-track-s1",
        prompt: "신규 입사자 급여계좌·신분증 사본 확인이 필요할 때 올바른 처리 방식은?",
        contextCard: "인사팀 직무 맞춤 · 임직원 개인정보 최소 권한 취급 원칙",
        choices: [
          {
            id: "hr-track-c1",
            label: "전용 HR 보안 경로(e-HR/승인 서류함)에서 본인 확인 후 즉시 열람 권한을 최소화한다.",
            correct: true,
            feedback: "정확합니다. 인사 민감 서류는 전용 보안 경로에서만 처리하고 최소 권한을 유지해야 합니다.",
          },
          {
            id: "hr-track-c2",
            label: "빠른 공유를 위해 팀 전체 공용 메신저 방에 파일을 올려 확인한다.",
            correct: false,
            feedback: "개인정보가 포함된 인사 서류는 공용 메신저에 업로드할 수 없습니다.",
          },
        ],
      },
    ],
    updatedAt: "2026-12-01 10:00",
  },
  {
    id: "cnt-track-worldops",
    title: "[글로벌 CX팀 맞춤] 이벤트 장애 고객 안내 및 보상 응대 기준",
    kind: "B",
    sourceId: "src-collab",
    sourceTitle: "2026 ENSAPIA 신규입사자 협업 핸드북",
    generatedByMockAi: false,
    status: "published",
    version: 1,
    editRevision: 1,
    targetDepartments: ["글로벌 CX팀"],
    summaryCards: [
      "이벤트 지연·이벤트 입장 구역 변경 시 이벤트 ID·확정 시각·변경 사유를 운영팀 공식 공지 기준으로 먼저 확인합니다.",
      "보상 누락·이동 지원 요청은 고객 요청 사항을 기록하고 전담 데스크로 정확히 인계합니다.",
    ],
    steps: [
      {
        id: "studio-track-s1",
        prompt: "시작 시각이 미확정된 지연 상황에서 대기 중인 이용자에게 안내할 때 올바른 기준은?",
        contextCard: "글로벌 CX팀 직무 맞춤 · 확정 정보 기반 고객 안내 원칙",
        choices: [
          {
            id: "studio-track-c1",
            label: "확인된 현재 상태와 다음 공식 안내 예정 시각을 명확히 전달하고, 추정 시각은 단정하지 않는다.",
            correct: true,
            feedback: "정확합니다. 미확정 정보를 단정하지 않고 확인 시각과 다음 안내 기준을 투명하게 전달해야 합니다.",
          },
          {
            id: "studio-track-c2",
            label: "고객 불안을 줄이기 위해 임의로 예상 시작 시각을 확정 안내한다.",
            correct: false,
            feedback: "확정되지 않은 시각을 임의로 안내하면 현장 혼선과 신뢰 저하로 이어집니다.",
          },
        ],
      },
    ],
    updatedAt: "2026-12-01 10:00",
  },
  {
    id: "cnt-track-platform",
    title: "[포케코로 트윈 서비스팀 맞춤] 이벤트 변경 상황 전파 및 교대 인계 기준",
    kind: "B",
    sourceId: "src-collab",
    sourceTitle: "2026 ENSAPIA 신규입사자 협업 핸드북",
    generatedByMockAi: false,
    status: "published",
    version: 1,
    editRevision: 1,
    targetDepartments: ["포케코로 트윈 서비스팀"],
    summaryCards: [
      "이벤트 변경 사항은 확정 여부, 확인 시각, 영향 이벤트 ID을 구분해 공식 전파 보드에 1차 기록합니다.",
      "교대 인계 시 미결 이슈와 후속 확인 담당자·기한을 함께 명시합니다.",
    ],
    steps: [
      {
        id: "platform-track-s1",
        prompt: "교대 직전 기상 영향으로 출발 조정이 검토 중인 편이 있을 때 올바른 인계 방식은?",
        contextCard: "포케코로 트윈 서비스팀 직무 맞춤 · 이벤트 변경 기록 및 교대 인계 기준",
        choices: [
          {
            id: "platform-track-c1",
            label: "이벤트 ID·현재 검토 상태·확인 시각·다음 판단 시점과 담당자를 인계 보드에 구분해 남긴다.",
            correct: true,
            feedback: "정확합니다. 확정·검토 중 상태를 명확히 구분해 인계해야 후속 판단 오류를 막을 수 있습니다.",
          },
          {
            id: "platform-track-c2",
            label: "아직 확정이 아니므로 인계 기록은 생략하고 구두로만 짧게 언급한다.",
            correct: false,
            feedback: "진행 중인 변동 사항은 누락 없이 문서로 인계해야 합니다.",
          },
        ],
      },
    ],
    updatedAt: "2026-12-01 10:00",
  },
  {
    id: "cnt-track-review",
    title: "[아이템 디자인팀 맞춤] 신규 아이템 등록 기준 및 권한 점검",
    kind: "A",
    sourceId: "src-security",
    sourceTitle: "2026 ENSAPIA 사내 문서 공유 및 보안 수칙 가이드",
    generatedByMockAi: false,
    status: "published",
    version: 1,
    editRevision: 1,
    targetDepartments: ["아이템 디자인팀"],
    summaryCards: [
      "아이템 권한 관련 자료는 필수 인증 항목과 사용 권한 기준을 사전 체크리스트로 검증합니다.",
      "제휴사 계약 문서와 정산 정보는 대외비 기준에 따라 승인된 채널로만 공유합니다.",
    ],
    steps: [
      {
        id: "review-track-s1",
        prompt: "아이템 등록 중 필수 보안·리소스 사용 서류가 누락된 경우 올바른 조치는?",
        contextCard: "아이템 디자인팀 직무 맞춤 · 안전 및 보안 서류 선확인 원칙",
        choices: [
          {
            id: "review-track-c1",
            label: "아이템 발행을 보류하고 누락 서류 목록과 보완 기한을 공식 경로로 요청·기록한다.",
            correct: true,
            feedback: "정확합니다. 서비스 이용과 정보보호 서류 확인 전에는 발행을 확정하지 않는 것이 원칙입니다.",
          },
          {
            id: "review-track-c2",
            label: "일정이 촉박하므로 먼저 선적 승인한 뒤 사후에 서류를 받는다.",
            correct: false,
            feedback: "보안·안전 필수 서류는 반드시 사전 확인 후 진행해야 합니다.",
          },
        ],
      },
    ],
    updatedAt: "2026-12-01 10:00",
  },
];

export const INITIAL_PROGRAM_STAGES: ProgramStage[] = [
  {
    id: "stg-day1",
    title: "Day 1 · 회사 이해",
    dayOffset: 0,
    durationDays: 1,
    legacyStageId: "day1",
  },
  {
    id: "stg-day2",
    title: "Day 2 · 조직 적응",
    dayOffset: 1,
    durationDays: 1,
    legacyStageId: "week1",
  },
  {
    id: "stg-day3",
    title: "Day 3 · 실무 경험",
    dayOffset: 2,
    durationDays: 2,
    legacyStageId: "week1",
  },
  {
    id: "stg-week2",
    title: "Week 2 · 협업 심화",
    dayOffset: 7,
    durationDays: 5,
    legacyStageId: "month1",
  },
  {
    id: "stg-month1",
    title: "Month 1 · 인계·마무리",
    dayOffset: 14,
    durationDays: 14,
    legacyStageId: "month1",
  },
];

export const INITIAL_JOURNEY_V1_ACTIVITIES: JourneyActivity[] = [
  {
    id: "act-1",
    stageId: "day1",
    stageKey: "stg-day1",
    contentId: "cnt-welcome",
    title: "신규 입사자 환영식 · 공통교육",
    kind: "A",
    required: true,
    zoneId: "auditorium",
    activityType: "auditorium",
    deliveryMode: "online",
    dayOffset: 0,
    startTime: "09:30",
    durationMinutes: 170,
    ownerName: "유하린 매니저 (인사팀)",
    locationLabel: "가상 대강의장",
    completionPolicy: "auditorium_sessions",
    auditoriumCourseId: "course-welcome",
    trackScope: "common",
    description:
      "첫 출근 09:30에 시작하는 신규입사자 OT(회사 히스토리·서비스, 조직 문화·평가·복지, 근로·연봉계약서와 근무 제도 안내)를 듣고, 점심 뒤 협업 도구 OT와 오피스 투어를 마치면 15:00 현업 배치로 이어집니다.",
  },
  {
    id: "act-5",
    stageId: "day1",
    stageKey: "stg-day1",
    contentId: "cnt-collab",
    title: "오후 현업 배치 · 팀 리더 및 온보딩 멘토 만나기",
    kind: "B",
    required: false,
    zoneId: "team-library",
    activityType: "team_meeting",
    deliveryMode: "offline",
    dayOffset: 0,
    startTime: "15:00",
    durationMinutes: 45,
    ownerName: "문가람 팀 리더 · 고솔아 온보딩 멘토",
    locationLabel: "서울 오피스 소속팀 업무 공간",
    completionPolicy: "admin_attendance",
    trackScope: "common",
    description:
      "신규입사자 OT와 오피스 투어를 마친 뒤 15:00에 소속 팀 자리로 이동해 팀 리더·온보딩 멘토와 첫 인사를 나누고 첫 주 적응 일정을 조율합니다.",
  },
  {
    id: "act-2",
    stageId: "week1",
    stageKey: "stg-day2",
    contentId: "cnt-collab",
    title: "팀의 협업 방식",
    kind: "B",
    required: true,
    zoneId: "team-library",
    activityType: "office_explore",
    deliveryMode: "online",
    dayOffset: 1,
    startTime: "10:00",
    durationMinutes: 30,
    ownerName: "문가람 팀장",
    locationLabel: "가상 오피스 · 소속팀 업무 공간",
    completionPolicy: "office_visit_pass",
    description:
      "가상 오피스 소속팀 공간을 둘러보고 공유 보드 기반 협업 기준을 확인합니다.",
  },
  {
    id: "act-3",
    stageId: "week1",
    stageKey: "stg-day3",
    contentId: "cnt-security-basics",
    title: "사내 정보보안 및 문서 공유 기준",
    kind: "A",
    required: true,
    zoneId: "ops-board",
    activityType: "online_learning",
    deliveryMode: "online",
    dayOffset: 2,
    startTime: "14:00",
    durationMinutes: 30,
    ownerName: "한이든 사수",
    locationLabel: "온라인 학습실 · 서비스 TF룸",
    completionPolicy: "learning_pass",
    description:
      "신규 입사자가 반드시 숙지해야 할 사내 정보 취급 원칙과 문서 공유 기준을 학습합니다.",
  },
  {
    id: "act-4",
    stageId: "month1",
    stageKey: "stg-month1",
    contentId: "cnt-onboarding-wrapup",
    title: "첫 달 온보딩 정리 및 적응 회고",
    kind: "B",
    required: false,
    zoneId: "handoff-lounge",
    activityType: "project_task",
    deliveryMode: "hybrid",
    dayOffset: 14,
    startTime: "15:00",
    durationMinutes: 40,
    ownerName: "고솔아 버디",
    locationLabel: "세미나룸 · 회의실",
    completionPolicy: "admin_review",
    description:
      "첫 달 온보딩 내용과 추가 확인이 필요한 질문을 정리해 담당자와 회고를 마무리합니다.",
  },
];

export const INITIAL_HYBRID_TEMPLATE_ACTIVITIES: JourneyActivity[] = [
  {
    id: "hyb-1",
    stageId: "day1",
    stageKey: "stg-day1",
    contentId: "cnt-welcome",
    title: "신규 입사자 환영식 · 공통교육",
    kind: "A",
    required: true,
    zoneId: "auditorium",
    activityType: "auditorium",
    deliveryMode: "online",
    dayOffset: 0,
    startTime: "09:30",
    durationMinutes: 60,
    ownerName: "유하린 매니저 (HR)",
    locationLabel: "가상 대강의장",
    completionPolicy: "auditorium_sessions",
    auditoriumCourseId: "course-welcome",
    description:
      "ENSAPIA 비전·미션·핵심가치 및 협업 기준을 대강의장 세션으로 학습합니다.",
  },
  {
    id: "hyb-2",
    stageId: "day1",
    stageKey: "stg-day1",
    contentId: "cnt-collab",
    title: "팀장 및 버디 오프라인 미팅",
    kind: "B",
    required: true,
    zoneId: "team-library",
    activityType: "team_meeting",
    deliveryMode: "offline",
    dayOffset: 0,
    startTime: "14:00",
    durationMinutes: 45,
    ownerName: "문가람 팀장 · 고솔아 버디",
    locationLabel: "오피스 3층 미팅룸",
    completionPolicy: "admin_attendance",
    description:
      "대면 팀장·버디 미팅 참석 후 담당자의 확인을 통해 완료 반영됩니다.",
  },
  {
    id: "hyb-3",
    stageId: "week1",
    stageKey: "stg-day2",
    contentId: "cnt-collab",
    title: "가상 오피스 탐험 및 팀 협업 방식",
    kind: "B",
    required: true,
    zoneId: "team-library",
    activityType: "office_explore",
    deliveryMode: "online",
    dayOffset: 1,
    startTime: "10:00",
    durationMinutes: 35,
    ownerName: "문가람 팀장",
    locationLabel: "가상 오피스 · 소속팀 업무 공간",
    completionPolicy: "office_visit_pass",
    description:
      "2.5D 가상 오피스의 주요 공간과 소속팀 협업 방식을 직접 탐험하며 익힙니다.",
  },
  {
    id: "hyb-4",
    stageId: "week1",
    stageKey: "stg-day2",
    contentId: "cnt-welcome",
    title: "사내 보안·협업 핸드북 집합 워크숍",
    kind: "A",
    required: false,
    zoneId: "handoff-lounge",
    activityType: "offline_training",
    deliveryMode: "offline",
    dayOffset: 1,
    startTime: "15:00",
    durationMinutes: 60,
    ownerName: "유하린 매니저 (HR)",
    locationLabel: "서울 오피스 세미나룸",
    completionPolicy: "admin_attendance",
    description:
      "기수 입사자들이 함께 참여하는 오프라인 Q&A 및 보안 가이드 워크숍입니다.",
  },
  {
    id: "hyb-5",
    stageId: "week1",
    stageKey: "stg-day3",
    contentId: "cnt-security-basics",
    title: "사내 정보보안 및 문서 공유 기준",
    kind: "A",
    required: true,
    zoneId: "ops-board",
    activityType: "online_learning",
    deliveryMode: "online",
    dayOffset: 2,
    startTime: "14:00",
    durationMinutes: 30,
    ownerName: "한이든 사수",
    locationLabel: "온라인 학습실 · 서비스 TF룸",
    completionPolicy: "learning_pass",
    description: "사내 정보 취급 원칙과 안전한 문서 공유 기준을 온라인으로 학습합니다.",
  },
  {
    id: "hyb-6",
    stageId: "month1",
    stageKey: "stg-week2",
    contentId: "cnt-collab",
    title: "유관 부서 협업 기준 점검",
    kind: "B",
    required: true,
    zoneId: "team-library",
    activityType: "online_learning",
    deliveryMode: "online",
    dayOffset: 7,
    startTime: "11:00",
    durationMinutes: 30,
    ownerName: "한이든 사수",
    locationLabel: "소속팀 업무 공간",
    completionPolicy: "learning_pass",
    description: "팀 공유 보드 기반 일정 공유와 유관 부서 협업 원칙을 점검합니다.",
  },
  {
    id: "hyb-7",
    stageId: "month1",
    stageKey: "stg-month1",
    contentId: "cnt-onboarding-wrapup",
    title: "첫 달 적응 미니 프로젝트 정리",
    kind: "B",
    required: false,
    zoneId: "handoff-lounge",
    activityType: "project_task",
    deliveryMode: "hybrid",
    dayOffset: 14,
    startTime: "15:00",
    durationMinutes: 60,
    ownerName: "문가람 팀장 · 한이든 사수",
    locationLabel: "서비스 TF룸 / 공유 보드",
    completionPolicy: "admin_review",
    description:
      "첫 달 학습 내용을 1페이지 요약으로 제출하고 담당자 검토 확인을 받습니다.",
  },
];

export function createInitialVirtualSpaceRooms(): Record<
  string,
  VirtualSpaceOverride
> {
  return {
    lobby: {
      roomId: "lobby",
      label: "웰컴 로비 · 리셉션",
      shortTag: "로비",
      detail:
        "ENSAPIA의 일하는 방식과 온보딩 시작 안내를 확인할 수 있는 메인 리셉션 공간입니다.",
      npcName: "안내 리셉션 데스크",
      linkedContentId: "cnt-welcome",
      guideMessage:
        "첫 출근 날 1층 안쪽 로비 소파에서 기다리면 인사팀 담당자가 맞이해 신규입사자 OT 장소로 안내해요.",
      visible: true,
    },
    "hr-office": {
      roomId: "hr-office",
      label: "인사팀 데스크",
      shortTag: "인사팀",
      detail:
        "입사 서류, 장비 지급, 전자근로계약 등 온보딩 행정 문의를 지원하는 전용 오피스입니다.",
      npcName: "유하린 매니저 (인사 담당자)",
      linkedContentId: null,
      guideMessage:
        "인사팀 유하린 매니저가 입사 첫 달 적응과 행정 절차를 전담 지원해요.",
      visible: true,
    },
    "team-library": {
      roomId: "team-library",
      label: "소속팀 업무 공간",
      shortTag: "팀 공간",
      detail:
        "팀의 협업 방식과 문서 공유·피드백 기준을 익히는 소속팀 업무 공간입니다.",
      npcName: "문가람 팀장",
      linkedContentId: "cnt-collab",
      guideMessage:
        "문가람 팀장과 함께 공유 보드 기반 협업 기준과 소통 방식을 확인해 보세요.",
      visible: true,
    },
    "break-lounge": {
      roomId: "break-lounge",
      label: "카페테리아 라운지",
      shortTag: "카페테리아",
      detail:
        "동료들과 가볍게 커피를 나누며 팀 문화를 익히는 1층 카페테리아 라운지입니다.",
      npcName: "고솔아 매니저 (버디)",
      linkedContentId: null,
      guideMessage:
        "버디 고솔아 매니저와 웰컴 커피챗을 나누며 사내 생활 팁을 편하게 물어보세요.",
      visible: true,
    },
    "ops-board": {
      roomId: "ops-board",
      label: "서비스 TF룸 · 요청 보드",
      shortTag: "TF룸",
      detail:
        "사내 정보보안·문서 공유 기준 등 공통 온보딩 학습과 기획·디자인·개발이 함께하는 과제 협업을 진행하는 TF룸입니다.",
      npcName: "한이든 사수",
      linkedContentId: "cnt-security-basics",
      guideMessage:
        "서비스 TF룸에서 한이든 사수와 함께 사내 정보보안 및 문서 공유 기준을 확인해 보세요.",
      visible: true,
    },
    "handoff-lounge": {
      roomId: "handoff-lounge",
      label: "세미나룸 · 회의실",
      shortTag: "세미나룸",
      detail:
        "첫 달 온보딩 회고와 3개월 차 수습 발표, 심화 공통교육을 진행하는 대형 회의 공간입니다.",
      npcName: "고솔아 매니저 (버디)",
      linkedContentId: "cnt-onboarding-wrapup",
      guideMessage:
        "첫 달 온보딩 회고에서 익힌 기준과 추가 확인 사항을 정리해 공유해 보세요.",
      visible: true,
    },
  };
}

export function createInitialAuditoriumCourses(): Record<
  string,
  AuditoriumCourseConfig
> {
  return {
    "course-welcome": {
      id: "course-welcome",
      title: "ENSAPIA 신규 입사자 환영식 · 공통교육",
      ownerName: "유하린 매니저 (인사팀)",
      objective:
        "신규 입사자가 ENSAPIA의 미션·비전·핵심가치와 일하는 방식 3원칙을 이해하고 실무 판단 활동을 완료합니다.",
      linkedContentId: "cnt-welcome",
      required: true,
      completionRule: "all_required_and_practice",
      sessions: [
        {
          id: "aud-s1",
          code: "SESSION 01",
          title: "새로운 시작",
          subtitle: "신규 입사자 환영식 · 환영 인사",
          format: "video",
          headline: "ENSAPIA 합류를 진심으로 환영합니다",
          leadCopy:
            "첫날은 09:30 신규입사자 OT로 시작해 회사 히스토리와 서비스, 조직 문화·평가·복지를 익히고, 오피스 투어를 마친 뒤 소속 팀 현업 배치로 이어집니다.",
          bullets: [
            "오전(09:30~12:20) 신규입사자 OT: 회사·문화·평가·복지 소개, 근로·연봉계약서와 근무 제도 안내, 프로필 사진 촬영",
            "오후(13:40~15:00) 협업 도구 OT와 오피스 투어 후 현업 부서 배치: 소속 팀 자리 이동 및 팀 리더·담당 선임·멘토 인사",
            "진행: 인사팀 유하린 매니저",
          ],
          linkedContentId: "cnt-welcome",
          required: true,
          guideMessage:
            "자리에 도착했어요. 이제 앞쪽 대형 스크린에서 환영 영상과 메시지를 확인해 보세요.",
        },
        {
          id: "aud-s2",
          code: "SESSION 02",
          title: "사업 이해 · 미션과 비전",
          subtitle: "ENSAPIA의 두 서비스 계열과 방향",
          format: "slides",
          headline: "감성을 형태로, 감성을 가까이에",
          leadCopy:
            "ENSAPIA의 아바타 서비스를 예시로, 이용자가 자신의 아바타와 아이템을 사용할 때 필요한 운영 업무를 연습해요.",
          bullets: [
            "미션: 감성을 형태로, 감성을 가까이에",
            "비전: 디지털 온토스(Digital Ontos) 구축",
            "서비스: 포케코로 계열과 리브리 아일랜드 — 기본 무료에 디지털 아이템 판매",
            "이벤트 변경과 고객 문의는 확인한 사실을 공유하고 다음 담당자에게 인계합니다.",
          ],
          linkedContentId: "cnt-welcome",
          required: true,
          guideMessage:
            "우리 회사의 미션과 비전이 소속 팀의 실제 일과 어떻게 연결되는지 확인해 보세요.",
        },
        {
          id: "aud-s3",
          code: "SESSION 03",
          title: "CX 연수 · 이벤트 운영과 고객 안내 흐름",
          subtitle: "이벤트 운영 변경 · 고객 안내 · 유관 부서 인계",
          format: "slides",
          headline: "고객 안내와 부서 협업 전에 무엇을 확인할까요?",
          leadCopy: "ENSAPIA 전사 구성원이 공통으로 알아야 할 이벤트 운영·고객 응대 및 유관 부서 협업의 기본 흐름을 익힙니다.",
          bullets: [
            "확정된 안내와 확인 중인 사항을 구분해 기록하고, 확인 시각과 출처를 함께 남깁니다.",
            "일정·이벤트 변경이나 고객 요청은 담당 부서로 인계할 때 핵심 배경과 후속 조치를 명확히 전달합니다.",
            "고객·구성원의 개인정보는 승인된 전용 시스템에서만 다루고 공개 채널에 게시하지 않습니다.",
          ],
          linkedContentId: "cnt-welcome",
          required: true,
          guideMessage:
            "전사 공통 고객 안내·협업 흐름을 확인하고, 다음 세션에서 실무 판단 기준을 살펴보세요.",
        },
        {
          id: "aud-s4",
          code: "SESSION 04",
          title: "우리가 일하는 방식",
          subtitle: "협업 원칙 및 상황별 판단 활동",
          format: "mission",
          headline: "투명한 공유 · 안전한 정보 관리 · 명확한 선확인",
          leadCopy:
            "ENSAPIA의 일하는 방식 원칙을 확인한 뒤, 실제 업무 상황 판단 활동을 완료해 주세요.",
          bullets: [
            "원칙 1 · 모든 일정 변경과 결정 근거는 개인 메신저가 아닌 팀 공유 보드에 1차 기록합니다.",
            "원칙 2 · HR 개인정보·서류는 전용 보안 경로로만 제출하며 외부 도구에 입력하지 않습니다.",
            "원칙 3 · 불명확한 요청은 추측으로 시작하지 않고 목적·산출물·기한을 먼저 확인합니다.",
          ],
          linkedContentId: "cnt-welcome",
          required: true,
          guideMessage:
            "방금 배운 ENSAPIA 협업 원칙을 실제 업무 상황 판단 활동에 적용해 볼까요?",
        },
        {
          id: "aud-s5",
          code: "SESSION 05",
          title: "오후 현업 배치와 첫 3개월 온보딩 여정",
          subtitle: "신규입사자 OT·오피스 투어 완료 → 소속팀 현업 배치",
          format: "slides",
          headline: "오후 현업 배치와 첫 주·첫 달 온보딩 흐름",
          leadCopy:
            "신규입사자 OT와 오피스 투어를 마치면 15:00부터 소속팀에 현업 배치되어 팀 리더·담당 선임·온보딩 멘토와 실무 적응을 시작합니다.",
          bullets: [
            "오후 현업 배치(15:00~) · 소속팀 좌석 안내, 팀 협업 도구 권한 점검, 팀 리더와 첫 주 기대치 확인",
            "첫 주(W1) · 팀의 협업 방식, 사내 정보보안·문서 공유 기준 이수 및 첫 주 적응 체크인",
            "첫 달(M1) · 직무·부서별 맞춤 교육 점검 및 첫 달 온보딩 회고·체크인 완료",
          ],
          linkedContentId: "cnt-welcome",
          required: false,
          guideMessage:
            "오후 현업 배치 후 만나게 될 팀 리더·담당 선임·온보딩 멘토와 첫 주·첫 달 온보딩 흐름을 확인해 보세요.",
        },
        {
          id: "aud-s6",
          code: "SESSION 06",
          title: "교육 완료",
          subtitle: "핵심 요약 · 이수 기록 반영 · 다음 공간 이동",
          format: "summary",
          headline: "신규 입사자 환영식 · 공통교육 수료 확인",
          leadCopy:
            "필수 세션과 실무 판단 활동을 모두 마치셨다면 아래 ‘공통교육 완료 기록하기’를 눌러 온보딩 여정 지도와 담당자 현황에 반영해 주세요.",
          bullets: [
            "환영 메시지 및 기업 미션·비전·핵심가치 확인",
            "팀 공유 보드 기록 · 보안 수칙 · 선확인 후착수 원칙 학습 및 판단 활동 완료",
            "완료 기록은 온보딩 Journey Map 및 기업 관리자 현황에 실시간 반영됩니다.",
          ],
          linkedContentId: "cnt-welcome",
          required: true,
          guideMessage:
            "필수 세션을 모두 마쳤어요! 완료를 기록한 뒤 이제 우리 팀의 업무 공간으로 이동해 볼까요?",
        },
      ],
    },
    "course-collab-townhall": {
      id: "course-collab-townhall",
      title: "사내 협업·보안 수칙 심화 세션",
      ownerName: "문가람 팀장 · 유하린 매니저",
      objective:
        "부서 간 협업 보드 운영 기준과 문서 보안 수칙을 사례 중심으로 점검하는 추가 대강의장 과정입니다.",
      linkedContentId: "cnt-collab",
      required: true,
      completionRule: "all_required_and_practice",
      sessions: [
        {
          id: "aud-c1",
          code: "SESSION 01",
          title: "부서 간 협업 보드 운영",
          subtitle: "단일 기준 출처(SSOT) 협업 원칙",
          format: "slides",
          headline: "일정·결정 근거는 팀 공유 보드에 한 번에 남깁니다",
          leadCopy:
            "여러 부서가 동시에 일할 때 개인 메모나 구두 전달만 남기면 기준이 어긋납니다.",
          bullets: [
            "이벤트·회의 일정 변경 시 공유 작업 보드에 사유와 새 일정을 함께 기록합니다.",
            "승인된 확정 사항과 확인 대기 중인 미결 항목을 구분해 표시합니다.",
          ],
          linkedContentId: "cnt-collab",
          required: true,
          guideMessage:
            "여러 팀과 협업할 때 기준이 어긋나지 않는 기록 원칙을 확인해 보세요.",
        },
        {
          id: "aud-c2",
          code: "SESSION 02",
          title: "협업 상황 실무 판단",
          subtitle: "팀 일정 변경 대응 퀴즈",
          format: "mission",
          headline: "이벤트 일정 변경 시 가장 안전한 공유 방식은?",
          leadCopy:
            "실제 팀 협업 상황에서 관련 부서 전체가 최신 기준을 확인하도록 판단 활동을 완료하세요.",
          bullets: [
            "변경 사유와 새 일정을 단일 공유 보드에 기록하는 습관을 점검합니다.",
          ],
          linkedContentId: "cnt-collab",
          required: true,
          guideMessage:
            "실무 판단 미션을 완료해 부서 협업 원칙을 점검해 보세요.",
        },
        {
          id: "aud-c3",
          code: "SESSION 03",
          title: "심화 세션 수료 확인",
          subtitle: "학습 요약 및 이수 기록",
          format: "summary",
          headline: "사내 협업·보안 수칙 심화 세션 완료",
          leadCopy:
            "필수 세션과 실무 판단을 마치셨다면 완료 기록을 남겨 온보딩 여정에 반영해 주세요.",
          bullets: [
            "단일 공유 보드 기록 및 변경 이력 공유 원칙 확인",
            "상황별 판단 활동 완료 및 이수 기록 반영",
          ],
          linkedContentId: "cnt-collab",
          required: true,
          guideMessage: "수료 기록을 저장하면 여정 지도에 바로 반영돼요.",
        },
      ],
    },
  };
}

export function createInitialVirtualSpaceState(): VirtualSpaceState {
  const cloneRooms = (
    src: Record<string, VirtualSpaceOverride>,
  ): Record<string, VirtualSpaceOverride> =>
    Object.fromEntries(Object.entries(src).map(([k, v]) => [k, { ...v }]));
  const cloneCourses = (
    src: Record<string, AuditoriumCourseConfig>,
  ): Record<string, AuditoriumCourseConfig> =>
    Object.fromEntries(
      Object.entries(src).map(([k, c]) => [
        k,
        {
          ...c,
          sessions: c.sessions.map((s) => ({ ...s, bullets: [...s.bullets] })),
        },
      ]),
    );
  const rooms = createInitialVirtualSpaceRooms();
  const courses = createInitialAuditoriumCourses();
  return {
    draftRooms: cloneRooms(rooms),
    publishedRooms: cloneRooms(rooms),
    draftCourses: cloneCourses(courses),
    publishedCourses: cloneCourses(courses),
    dirty: false,
    lastPublishedAt: "2026-11-29 09:35",
  };
}

export function createInitialPrograms(
  standardDraftActivities?: JourneyActivity[],
  publishedVersionNumbers?: number[],
): OnboardingProgram[] {
  const cloneStages = () => INITIAL_PROGRAM_STAGES.map((s) => ({ ...s }));
  const stdActs = (
    standardDraftActivities ?? INITIAL_JOURNEY_V1_ACTIVITIES
  ).map((a) => ({ ...a }));
  return [
    {
      id: "prog-standard",
      name: "신규 입사자 표준 온보딩",
      description:
        "ENSAPIA 전사 신규 입사자를 위한 기본 온보딩 프로그램입니다. 대강의장 환영식, 팀장·버디 미팅, 가상 오피스 탐험, 공통 온라인 교육으로 구성됩니다.",
      stages: cloneStages(),
      draftActivities: stdActs,
      dirty: false,
      savedAt: "2026-11-29 09:35",
      publishedVersions: publishedVersionNumbers?.length
        ? [...publishedVersionNumbers]
        : [1],
    },
    {
      id: "prog-hybrid",
      name: "ENSAPIA 첫 3개월 온보딩 (예시)",
      description:
        "첫 주 공통교육 뒤 1개월 면담, 1.5개월 인사 면담, 3개월 차 수습 발표로 이어지는 예시 커리큘럼입니다. 2022년 공개 핸드북의 구조를 참고해 새로 구성했습니다.",
      stages: cloneStages(),
      draftActivities: INITIAL_HYBRID_TEMPLATE_ACTIVITIES.map((a) => ({
        ...a,
      })),
      dirty: true,
      savedAt: null,
      publishedVersions: [],
    },
  ];
}

export function createInitialCohorts(
  hires?: SyntheticHire[],
): OnboardingCohort[] {
  const hireIds = hires ? hires.map((h) => h.id) : null;
  const decMembers = hireIds
    ? hireIds.filter((id) => id !== "hire-haeun")
    : ["hire-jimin", "hire-seoyeon", "hire-junho", "hire-minsu"];
  const novMembers = hireIds
    ? hireIds.filter((id) => id === "hire-haeun")
    : ["hire-haeun"];
  return [
    {
      id: "cohort-2026-12",
      name: "2026년 12월 신규 입사자",
      startDate: "2026-12-07",
      status: "active",
      programId: "prog-standard",
      targetJourneyVersion: 1,
      hireIds: decMembers,
      roleAddons: [
        {
          department: "글로벌 CX팀",
          extraContentId: "cnt-track-worldops",
          extraActivityTitle: "[글로벌 CX팀] 이벤트 장애 고객 안내 및 보상 응대 기준",
          extraZoneId: "team-library",
          required: true,
          stageId: "week1",
        },
        {
          department: "포케코로 트윈 서비스팀",
          extraContentId: "cnt-track-platform",
          extraActivityTitle: "[포케코로 트윈 서비스팀] 이벤트 변경 상황 전파 및 교대 인계 기준",
          extraZoneId: "ops-board",
          required: true,
          stageId: "week1",
        },
        {
          department: "아이템 디자인팀",
          extraContentId: "cnt-track-review",
          extraActivityTitle: "[아이템 디자인팀] 신규 아이템 등록 기준 및 권한 점검",
          extraZoneId: "handoff-lounge",
          required: true,
          stageId: "week1",
        },
        {
          department: "인사팀",
          extraContentId: "cnt-track-hr",
          extraActivityTitle: "[인사팀] 임직원 개인정보 보호 및 온보딩 운영 실무",
          extraZoneId: "team-library",
          required: true,
          stageId: "week1",
        },
      ],
      createdAt: "2026-11-29 09:30",
    },
    {
      id: "cohort-2026-11",
      name: "2026년 11월 수시 입사자",
      startDate: "2026-11-25",
      status: "completed",
      programId: "prog-standard",
      targetJourneyVersion: 1,
      hireIds: novMembers,
      roleAddons: [],
      createdAt: "2026-11-20 09:00",
    },
  ];
}

function clonePreboardingConfig(): PreboardingConfig {
  return {
    ...INITIAL_PREBOARDING_CONFIG,
    teamDuties: INITIAL_PREBOARDING_CONFIG.teamDuties.map((d) => ({ ...d })),
    departments: INITIAL_PREBOARDING_CONFIG.departments.map((dep) => ({
      ...dep,
      teams: dep.teams.map((t) => ({ ...t })),
    })),
    floors: INITIAL_PREBOARDING_CONFIG.floors.map((f) => ({ ...f })),
    teamMembers: INITIAL_PREBOARDING_CONFIG.teamMembers.map((m) => ({ ...m })),
    firstDayDirections: [...INITIAL_PREBOARDING_CONFIG.firstDayDirections],
    firstDaySchedule: INITIAL_PREBOARDING_CONFIG.firstDaySchedule.map((ev) => ({
      ...ev,
      tasks: [...ev.tasks],
    })),
  };
}

export function createInitialDemoState(): DemoState {
  const cloneActivities = (): JourneyActivity[] =>
    INITIAL_JOURNEY_V1_ACTIVITIES.map((item) => ({ ...item }));
  const virtualSpaces = createInitialVirtualSpaceState();
  const cloneStages = (): ProgramStage[] =>
    INITIAL_PROGRAM_STAGES.map((s) => ({ ...s }));
  const cloneCoursesSnap = () =>
    Object.fromEntries(
      Object.entries(virtualSpaces.publishedCourses).map(([k, c]) => [
        k,
        {
          ...c,
          sessions: c.sessions.map((s) => ({ ...s, bullets: [...s.bullets] })),
        },
      ]),
    );
  const cloneRoomsSnap = () =>
    Object.fromEntries(
      Object.entries(virtualSpaces.publishedRooms).map(([k, v]) => [
        k,
        { ...v },
      ]),
    );

  return {
    version: 3,
    revision: 1,
    writeId: "init-v3-r1",
    resetEpoch: 0,
    companyName: "ENSAPIA",
    activeHireId: "hire-jimin",
    reviewerAccessMode: "assigned",
    preboardingConfig: clonePreboardingConfig(),
    sources: SYNTHETIC_SOURCES.map((s) => ({ ...s })),
    contents: INITIAL_CONTENTS.map((c) => ({
      ...c,
      summaryCards: [...c.summaryCards],
      steps: c.steps.map((st) => ({
        ...st,
        choices: st.choices.map((ch) => ({ ...ch })),
      })),
    })),
    draftJourney: {
      version: 2,
      title: "신규 입사자 표준 온보딩 (편집 중)",
      published: false,
      publishedAt: null,
      activities: cloneActivities(),
      programId: "prog-standard",
      stages: cloneStages(),
    },
    publishedJourneys: [
      {
        version: 1,
        title: "신규 입사자 표준 온보딩 v1",
        published: true,
        publishedAt: "2026-11-29 09:35",
        activities: cloneActivities(),
        programId: "prog-standard",
        stages: cloneStages(),
        auditoriumCoursesSnapshot: cloneCoursesSnap(),
        spaceOverridesSnapshot: cloneRoomsSnap(),
      },
    ],
    hires: [
      {
        id: "hire-jimin",
        code: "EMP-2600",
        name: "백나윤",
        roleTitle: "HR Operations 담당자",
        department: "인사팀",
        startDate: "2026-12-07",
        hrContactName: "유하린 매니저 (인사팀)",
        offerSummary:
          "정규직 · 인사팀 · HR Operations 담당자 · 1층 웰컴 로비",
        offerAccepted: false,
        offerAcceptedAt: null,
        offerSignatureName: null,
        onboardingPhase: "preboarding",
        preboardingStep: 0,
        preboardingCompletedSteps: [],
        preboardingFinished: false,
        welcomeKitChoice: "none",
        assignedJourneyVersion: 1,
        assignedAt: "2026-11-29 09:38",
        spaceEnabled: true,
        assignedActivities: cloneActivities(),
        completions: {},
        discoveredSpaces: ["lobby"],
        checklist: [
          {
            id: "chk-jm1",
            label: "오피스 출입 보안 카드 사전 신청",
            kind: "prep",
            completed: false,
          },
          {
            id: "chk-jm2",
            label: "업무용 장비(노트북·모니터) 구성 확인",
            kind: "prep",
            completed: false,
          },
          {
            id: "chk-jm3",
            label: "전자근로계약서 확인",
            kind: "external_contract",
            completed: false,
            contractVisited: false,
            hrConfirmed: false,
          },
        ],
      },
      {
        id: "hire-seoyeon",
        code: "EMP-2601",
        name: "배유라",
        roleTitle: "글로벌 CX 담당자",
        department: "글로벌 CX팀",
        startDate: "2026-12-01",
        hrContactName: "유하린 매니저 (인사팀)",
        offerSummary:
          "정규직 · 글로벌 CX팀 · 근무 조건은 개별 안내 · 웰컴 키트 및 장비 지급",
        offerAccepted: true,
        offerAcceptedAt: "2026-11-24 14:20",
        offerSignatureName: "배유라",
        onboardingPhase: "onboarding",
        preboardingStep: 5,
        preboardingCompletedSteps: [0, 1, 2, 3, 4],
        preboardingFinished: true,
        welcomeKitChoice: "office_pickup",
        assignedJourneyVersion: 1,
        assignedAt: "2026-11-29 09:40",
        spaceEnabled: true,
        assignedActivities: cloneActivities(),
        completions: {
          "act-1": {
            activityId: "act-1",
            completedAt: "2026-11-29 10:05",
            channel: "journey",
            attempts: 1,
          },
        },
        discoveredSpaces: ["lobby"],
        checklist: [
          {
            id: "chk-1",
            label: "오피스 출입 보안 카드 사전 신청",
            kind: "prep",
            completed: true,
          },
          {
            id: "chk-2",
            label: "업무용 노트북·계정 초기 점검",
            kind: "prep",
            completed: false,
          },
          {
            id: "chk-3",
            label: "전자근로계약서 확인",
            kind: "external_contract",
            completed: false,
            contractVisited: false,
            hrConfirmed: false,
          },
        ],
      },
      {
        id: "hire-junho",
        code: "EMP-2602",
        name: "류시안",
        roleTitle: "서비스 디자이너(기획)",
        department: "포케코로 트윈 서비스팀",
        startDate: "2026-12-01",
        hrContactName: "유하린 매니저 (인사팀)",
        offerSummary:
          "정규직 · 포케코로 트윈 서비스팀 · 근무 조건은 개별 안내 · 업무 장비 안내",
        offerAccepted: true,
        offerAcceptedAt: "2026-11-25 11:00",
        offerSignatureName: "류시안",
        onboardingPhase: "onboarding",
        preboardingStep: 5,
        preboardingCompletedSteps: [0, 1, 2, 3, 4],
        preboardingFinished: true,
        welcomeKitChoice: "office_pickup",
        assignedJourneyVersion: 1,
        assignedAt: "2026-11-29 09:40",
        spaceEnabled: true,
        assignedActivities: cloneActivities(),
        completions: {
          "act-1": {
            activityId: "act-1",
            completedAt: "2026-11-29 09:50",
            channel: "journey",
            attempts: 1,
          },
          "act-2": {
            activityId: "act-2",
            completedAt: "2026-11-29 10:20",
            channel: "space",
            attempts: 1,
          },
        },
        discoveredSpaces: ["lobby", "team-library"],
        checklist: [
          {
            id: "chk-j1",
            label: "오피스 출입 보안 카드 사전 신청",
            kind: "prep",
            completed: true,
          },
          {
            id: "chk-j2",
            label: "전자근로계약서 확인",
            kind: "external_contract",
            completed: true,
            contractVisited: true,
            hrConfirmed: true,
          },
        ],
      },
      {
        id: "hire-haeun",
        code: "EMP-2603",
        name: "은소원",
        roleTitle: "채용 담당자",
        department: "채용팀",
        startDate: "2026-11-25",
        hrContactName: "유하린 매니저 (인사팀)",
        offerSummary:
          "정규직 · 채용팀 · 근무 조건은 개별 안내 · 웰컴 키트 수령 완료",
        offerAccepted: true,
        offerAcceptedAt: "2026-11-20 10:15",
        offerSignatureName: "은소원",
        onboardingPhase: "onboarding",
        preboardingStep: 5,
        preboardingCompletedSteps: [0, 1, 2, 3, 4],
        preboardingFinished: true,
        welcomeKitChoice: "office_pickup",
        assignedJourneyVersion: 1,
        assignedAt: "2026-11-25 09:00",
        spaceEnabled: false,
        assignedActivities: cloneActivities(),
        completions: {
          "act-1": {
            activityId: "act-1",
            completedAt: "2026-11-28 11:00",
            channel: "journey",
            attempts: 1,
          },
          "act-2": {
            activityId: "act-2",
            completedAt: "2026-11-28 14:15",
            channel: "journey",
            attempts: 1,
          },
          "act-3": {
            activityId: "act-3",
            completedAt: "2026-11-28 16:40",
            channel: "journey",
            attempts: 2,
          },
        },
        discoveredSpaces: ["lobby"],
        checklist: [
          {
            id: "chk-h1",
            label: "오피스 출입 보안 카드 사전 신청",
            kind: "prep",
            completed: true,
          },
          {
            id: "chk-h2",
            label: "전자근로계약서 확인",
            kind: "external_contract",
            completed: true,
            contractVisited: true,
            hrConfirmed: true,
          },
        ],
      },
      {
        id: "hire-minsu",
        code: "EMP-2604",
        name: "도해준",
        roleTitle: "2D 아이템 디자이너",
        department: "아이템 디자인팀",
        startDate: "2026-12-08",
        hrContactName: "유하린 매니저 (인사팀)",
        offerSummary:
          "정규직 · 아이템 디자인팀 · 입사 예정일 2026-12-08 · 근무 조건은 개별 안내",
        offerAccepted: false,
        offerAcceptedAt: null,
        offerSignatureName: null,
        onboardingPhase: "preboarding",
        preboardingStep: 0,
        preboardingCompletedSteps: [],
        preboardingFinished: false,
        welcomeKitChoice: "none",
        assignedJourneyVersion: null,
        assignedAt: null,
        spaceEnabled: true,
        assignedActivities: [],
        completions: {},
        discoveredSpaces: ["lobby"],
        checklist: [
          {
            id: "chk-m1",
            label: "오피스 출입 보안 카드 사전 신청",
            kind: "prep",
            completed: false,
          },
          {
            id: "chk-m2",
            label: "전자근로계약서 확인",
            kind: "external_contract",
            completed: false,
            contractVisited: false,
            hrConfirmed: false,
          },
        ],
      },
    ],
    documents: [
      {
        id: "doc-jimin-security",
        hireId: "hire-jimin",
        title: "정보보안 관련 확인서",
        required: true,
        category: "core",
        ownerLabel: "인프라실 보안팀 · 인사팀",
        materialGuide: "회사의 정보 취급 및 보안 관련 안내사항을 확인합니다.",
        dueLabel: "입사일 전 제출",
        latestReceivedVersion: 0,
        latestReviewableVersion: null,
        latestApprovedVersion: null,
        scanState: "none",
        reviewStatus: "not_submitted",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-jimin-bank",
        hireId: "hire-jimin",
        title: "급여계좌 확인서",
        required: true,
        category: "core",
        ownerLabel: "Payroll · 인사팀",
        materialGuide: "급여 지급을 위한 계좌정보 확인 절차입니다.",
        dueLabel: "입사일 전 제출",
        latestReceivedVersion: 0,
        latestReviewableVersion: null,
        latestApprovedVersion: null,
        scanState: "none",
        reviewStatus: "not_submitted",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-jimin-career",
        hireId: "hire-jimin",
        title: "경력증명서",
        required: false,
        category: "conditional",
        ownerLabel: "인사팀",
        materialGuide: "경력 확인이 필요한 입사자에게 적용되는 항목입니다.",
        triggerCondition: "경력 확인이 필요한 경우",
        dueLabel: "해당 시 입사일 전 제출",
        latestReceivedVersion: 0,
        latestReviewableVersion: null,
        latestApprovedVersion: null,
        scanState: "none",
        reviewStatus: "not_submitted",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-jimin-education",
        hireId: "hire-jimin",
        title: "졸업증명서",
        required: false,
        category: "conditional",
        ownerLabel: "인사팀",
        materialGuide: "학력 확인이 필요한 경우 준비하는 항목입니다.",
        triggerCondition: "학력 확인이 필요한 경우",
        dueLabel: "해당 시 입사일 전 제출",
        latestReceivedVersion: 0,
        latestReviewableVersion: null,
        latestApprovedVersion: null,
        scanState: "none",
        reviewStatus: "not_submitted",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-jimin-cert",
        hireId: "hire-jimin",
        title: "자격 증빙 자료",
        required: false,
        category: "conditional",
        ownerLabel: "인사팀",
        materialGuide: "직무에 따라 필요한 자격 증빙 항목입니다.",
        triggerCondition: "직무상 자격 증빙이 필요한 경우",
        dueLabel: "해당 시 입사일 전 제출",
        latestReceivedVersion: 0,
        latestReviewableVersion: null,
        latestApprovedVersion: null,
        scanState: "none",
        reviewStatus: "not_submitted",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-seoyeon-security",
        hireId: "hire-seoyeon",
        title: "정보보안 서약서",
        required: true,
        category: "core",
        ownerLabel: "정보보호 담당자",
        materialGuide: "사내 자료 취급 기준 확인 및 서약서 예시 파일 제출",
        dueLabel: "입사일 전 제출",
        latestReceivedVersion: 1,
        latestReviewableVersion: 1,
        latestApprovedVersion: null,
        scanState: "passed",
        reviewStatus: "pending_review",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [
          {
            version: 1,
            fileName: "배유라_정보보안서약서_v1.pdf",
            scanState: "passed",
            submittedAt: "2026-11-29 10:15",
          },
        ],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-seoyeon-bank",
        hireId: "hire-seoyeon",
        title: "급여계좌 확인서",
        required: true,
        category: "core",
        ownerLabel: "급여 담당자",
        materialGuide: "본인 명의 계좌 확인 예시 자료 제출",
        dueLabel: "입사일 +3일 내",
        latestReceivedVersion: 0,
        latestReviewableVersion: null,
        latestApprovedVersion: null,
        scanState: "none",
        reviewStatus: "not_submitted",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-seoyeon-career",
        hireId: "hire-seoyeon",
        title: "경력증명서",
        required: false,
        category: "conditional",
        ownerLabel: "인사팀",
        materialGuide: "이전 근무처 근무 기간·담당 업무 확인서 (해당 시)",
        triggerCondition: "채용 시 경력 확인을 요청받은 경우",
        dueLabel: "해당 시 입사일 전 제출",
        latestReceivedVersion: 0,
        latestReviewableVersion: null,
        latestApprovedVersion: null,
        scanState: "none",
        reviewStatus: "not_submitted",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-junho-degree",
        hireId: "hire-junho",
        title: "경력·학위 확인서",
        required: true,
        category: "core",
        ownerLabel: "인사팀",
        materialGuide: "최종 학력 또는 경력 증빙 예시 자료",
        dueLabel: "입사일 전 제출",
        latestReceivedVersion: 1,
        latestReviewableVersion: 1,
        latestApprovedVersion: null,
        scanState: "passed",
        reviewStatus: "pending_review",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [
          {
            version: 1,
            fileName: "류시안_경력학위확인서_v1.pdf",
            scanState: "passed",
            submittedAt: "2026-11-29 09:40",
          },
        ],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-haeun-pledge",
        hireId: "hire-haeun",
        title: "정보보안 서약서",
        required: true,
        category: "core",
        ownerLabel: "정보보호 담당자",
        materialGuide: "사내 자료 취급 기준 확인 및 서약서",
        dueLabel: "제출 완료",
        latestReceivedVersion: 1,
        latestReviewableVersion: 1,
        latestApprovedVersion: 1,
        scanState: "passed",
        reviewStatus: "approved",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [
          {
            version: 1,
            fileName: "은소원_정보보안서약서_v1.pdf",
            scanState: "passed",
            submittedAt: "2026-11-28 09:30",
          },
        ],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-minsu-pledge",
        hireId: "hire-minsu",
        title: "정보보안 서약서",
        required: true,
        category: "core",
        ownerLabel: "정보보호 담당자",
        materialGuide: "사내 자료 취급 기준 확인 및 서약서 예시 파일 제출",
        dueLabel: "입사일 전 제출",
        latestReceivedVersion: 0,
        latestReviewableVersion: null,
        latestApprovedVersion: null,
        scanState: "none",
        reviewStatus: "not_submitted",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-minsu-bank",
        hireId: "hire-minsu",
        title: "급여계좌 확인서",
        required: true,
        category: "core",
        ownerLabel: "급여 담당자",
        materialGuide: "본인 명의 계좌 확인 예시 자료 제출",
        dueLabel: "입사일 +3일 내",
        latestReceivedVersion: 0,
        latestReviewableVersion: null,
        latestApprovedVersion: null,
        scanState: "none",
        reviewStatus: "not_submitted",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
      {
        id: "doc-minsu-education",
        hireId: "hire-minsu",
        title: "졸업·학력증명서",
        required: false,
        category: "conditional",
        ownerLabel: "인사팀",
        materialGuide: "학교 발급 졸업(예정)증명서 예시 자료 (해당 시)",
        triggerCondition: "채용 시 학력 확인을 요청받은 경우",
        dueLabel: "해당 시 입사일 전 제출",
        latestReceivedVersion: 0,
        latestReviewableVersion: null,
        latestApprovedVersion: null,
        scanState: "none",
        reviewStatus: "not_submitted",
        revisionReason: null,
        reviewerAssigned: true,
        submissions: [],
        resubmitNotices: {},
        resubmitNoticeCount: 0,
      },
    ],
    learningCheckpoints: {},
    auditLogs: [
      {
        id: "aud-1",
        timestamp: "09:35",
        actorRole: "CA",
        actorName: "유하린 (HR)",
        action: "여정 게시",
        detail: "신규 입사자 표준 온보딩 v1 게시 (필수 3개 · 선택 2개)",
      },
      {
        id: "aud-2",
        timestamp: "10:05",
        actorRole: "EM",
        actorName: "배유라",
        action: "학습 이수",
        detail: "ENSAPIA 일하는 방식 핵심 요약 완료 (일반 여정)",
      },
      {
        id: "aud-3",
        timestamp: "10:15",
        actorRole: "EM",
        actorName: "배유라",
        action: "서류 제출",
        detail: "정보보안 서약서 v1 업로드 · 보안 검사 통과",
      },
      {
        id: "aud-4",
        timestamp: "10:20",
        actorRole: "EM",
        actorName: "류시안",
        action: "학습 이수",
        detail: "팀의 협업 방식 완료 (가상 오피스)",
      },
    ],
    programs: createInitialPrograms(cloneActivities(), [1]),
    activeProgramId: "prog-standard",
    virtualSpaces,
    cohorts: createInitialCohorts(),
    attendanceRecords: {},
    synchronousSeats: {
      "cohort-2026-12::act-1": {
        "hire-jimin": "D-07",
        "hire-seoyeon": "D-09",
        "hire-junho": "C-07",
      },
    },
    checkIns: {
      "hire-seoyeon::week1": {
        id: "chk-seoyeon-w1",
        hireId: "hire-seoyeon",
        milestone: "week1",
        mood: 3,
        clarityScore: 4,
        supportScore: 4,
        highlights: "오전 공통 온보딩 후 오후 팀 배치에서 동료들이 빠르게 업무 흐름을 안내해 주어 좋았습니다.",
        blockers: "CX 문의함과 서비스 운영 보드 조회 권한 승인 일정이 아직 확정되지 않아 확인이 필요합니다.",
        needsFollowUp: true,
        submittedAt: "2026-12-06 16:40",
        followUpStatus: "open",
      },
      "hire-haeun::week1": {
        id: "chk-haeun-w1",
        hireId: "hire-haeun",
        milestone: "week1",
        mood: 5,
        clarityScore: 5,
        supportScore: 5,
        highlights: "팀 공유 보드와 문서 기준이 명확해서 첫 주 적응이 수월했습니다.",
        blockers: "특이사항 없습니다.",
        needsFollowUp: false,
        submittedAt: "2026-12-02 15:10",
        followUpStatus: "resolved",
        followUpNote: "1주차 1:1 체크인 완료 — 직무 자료 접근 이상 없음 확인.",
        followUpBy: "유하린 (HR)",
        followUpAt: "2026-12-03 10:00",
      },
      "hire-haeun::month1": {
        id: "chk-haeun-m1",
        hireId: "hire-haeun",
        milestone: "month1",
        mood: 5,
        clarityScore: 5,
        supportScore: 4,
        highlights: "담당 업무의 독립 수행 범위와 유관 부서 협업 절차가 잘 자리 잡혔습니다.",
        blockers: "다음 분기 목표 설정(첫 주 진행표) 일정 안내를 미리 받고 싶습니다.",
        needsFollowUp: false,
        submittedAt: "2026-12-07 11:20",
        followUpStatus: "resolved",
        followUpNote: "분기 첫 주 진행표 목표 설정 가이드 전달 및 팀 리더 공유 완료.",
        followUpBy: "유하린 (HR)",
        followUpAt: "2026-12-07 14:00",
      },
    },
  };
}
