import type { LearningContent } from "./contracts";

type PracticeStep = LearningContent["steps"][number];

const materials = "/onboarding/employee/resources";
export const commonTrainingSources = {
  checkin: { title: "환경과 재현 단계", url: materials },
  releaseGuide: { title: "출시 전 점검 자료", url: materials },
  changes: { title: "확정 정보 공유", url: materials },
  baggage: { title: "운영 인계 기준", url: materials },
  assistance: { title: "계정과 접근 지원", url: materials },
} as const;

type TrainingCase = {
  title: string;
  context: string;
  source: keyof typeof commonTrainingSources;
  related: string;
  example: string;
  step: PracticeStep;
};

export const commonTrainingCases: readonly TrainingCase[] = [
  {
    "title": "아바타 아이템 착용 확인",
    "context": "테스트 이용자가 보유한 아이템을 선택했지만 재접속하면 착용 상태가 초기화된다고 합니다.",
    "source": "checkin",
    "related": "공통교육 · 환경과 재현 단계",
    "example": "“스테이징 빌드와 계정 유형을 확인한 뒤 착용·저장·재접속 순으로 다시 확인하겠습니다.”",
    "step": {
      "id": "studio-common-checkin",
      "prompt": "먼저 어떤 정보를 확인할까요?",
      "contextCard": "아이템 보유 확인 · 재접속 후 초기화 · 빌드 미확인",
      "choices": [
        {
          "id": "entry-direct",
          "label": "보유 목록에 있으므로 문제가 없다고 답한다.",
          "correct": false,
          "feedback": "보유 상태와 재접속 후 착용 상태는 별도로 확인해요."
        },
        {
          "id": "confirm-bag-drop",
          "label": "빌드와 기기를 확인하고 착용, 저장, 재접속을 같은 순서로 수행한다.",
          "correct": true,
          "feedback": "같은 환경과 순서가 있어야 동료가 결과를 다시 확인할 수 있어요."
        },
        {
          "id": "old-counter",
          "label": "지난 버전에서 정상 동작했으므로 이번 버전도 정상으로 기록한다.",
          "correct": false,
          "feedback": "재현은 보고가 발생한 버전에서 확인해요."
        }
      ]
    }
  },
  {
    "title": "이벤트 입장 구역 변경 안내",
    "context": "가상 이벤트 EVT-24의 입장 구역이 24번에서 30번으로 변경되었습니다. 운영자가 15:20에 확인했고 시작 시각은 아직 미정입니다.",
    "source": "changes",
    "related": "공통교육 · 변경 기록",
    "example": "“EVT-24 / 15:20 확인 / 입장 구역 B 확정 / 시작 시각 확인 중 / 공지 담당에게 공유.”",
    "step": {
      "id": "studio-common-entry",
      "prompt": "팀에 공유할 내용으로 적절한 것은 무엇인가요?",
      "contextCard": "확정: 입장 구역 30번 · 확인 중: 시작 시각",
      "choices": [
        {
          "id": "infer-time",
          "label": "30번 구역과 예상 시작 시각을 모두 확정으로 알린다.",
          "correct": false,
          "feedback": "확인된 항목과 예상한 항목을 구별해요."
        },
        {
          "id": "wait-until-all",
          "label": "시작 시각이 확정될 때까지 구역 변경 정보도 기록하지 않는다.",
          "correct": false,
          "feedback": "확정된 변경부터 공유하고 미정 항목은 별도로 남겨요."
        },
        {
          "id": "share-confirmed",
          "label": "이벤트와 확인 시각, 새 입장 구역을 알리고 시작 시각은 확인 중으로 남긴다.",
          "correct": true,
          "feedback": "운영과 문의 담당자가 같은 사실을 확인할 수 있어요."
        }
      ]
    }
  },
  {
    "title": "이벤트 입장 도움 연결",
    "context": "이용자가 이벤트 입장 버튼을 찾지 못했습니다. 기기나 계정 유형에 따라 노출 조건이 다를 수 있습니다.",
    "source": "assistance",
    "related": "공통교육 · 문의 지원",
    "example": "“사용 기기와 입장 화면을 확인한 뒤 이용 가능한 도움말과 담당자를 안내하겠습니다.”",
    "step": {
      "id": "studio-common-assistance",
      "prompt": "먼저 어떤 조치를 할까요?",
      "contextCard": "입장 버튼 미표시 · 기본 환경 확인 전",
      "choices": [
        {
          "id": "assist-handoff",
          "label": "기기와 이용 단계를 묻고, 확인된 지원 경로로 연결한다.",
          "correct": true,
          "feedback": "당사자가 어려움을 겪는 지점과 발생 조건을 먼저 확인해요."
        },
        {
          "id": "assist-kiosk",
          "label": "계정 조건을 확인하기 전에 다시 가입하라고 안내한다.",
          "correct": false,
          "feedback": "원인을 확인하기 전에 계정을 다시 만들게 하지 않아요."
        },
        {
          "id": "assist-guess",
          "label": "문의자의 계정 정보를 단체 대화에 올려 확인을 요청한다.",
          "correct": false,
          "feedback": "개인을 식별할 수 있는 정보는 공유 범위를 확인해요."
        }
      ]
    }
  },
  {
    "title": "이벤트 보상 누락 인계",
    "context": "참여한 이용자가 보상을 받지 못했다고 문의합니다. 테스트 접수 번호는 있으나 지급 시점은 확인되지 않았습니다.",
    "source": "baggage",
    "related": "공통교육 · 인계와 수신 확인",
    "example": "“DEMO-14 / 참여 기록 확인 / 지급 상태 확인 중 / 운영 담당이 결과 확인 후 문의 담당에게 공유.”",
    "step": {
      "id": "studio-common-baggage",
      "prompt": "이용자에게 어떻게 안내하고 인계할까요?",
      "contextCard": "가상 접수 번호 있음 · 지급 결과 확인 전",
      "choices": [
        {
          "id": "promise-delivery",
          "label": "확인 전에 보상이 오늘 지급된다고 약속한다.",
          "correct": false,
          "feedback": "확정 전에는 처리 시간을 약속할 수 없어요."
        },
        {
          "id": "report-baggage",
          "label": "공식 문의 경로로 연결하고 확인한 사실과 남은 조치를 인계한다.",
          "correct": true,
          "feedback": "다음 담당이 인계를 확인했는지도 기록해요."
        },
        {
          "id": "share-personal",
          "label": "이용자 연락처와 계정 화면을 공개 채팅에 올린다.",
          "correct": false,
          "feedback": "공개 공간에는 이용자를 식별할 수 있는 자료를 올리지 않아요."
        }
      ]
    }
  }
];
