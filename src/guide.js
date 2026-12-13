// 가상 운영 가이드. 시연을 위해 새로 작성한 내용이며 실제 ENSAPIA 내부 문서가 아니다.
export const GUIDE_TITLE = 'ENSAPIA 디지털 월드 출시 전 점검 가이드 (가상)';

export const GUIDE = [
  { id: 'G-1', title: '필수 기재 항목',
    text: '출시 전 이상 현상 보고에는 테스트 환경(서버, 빌드 번호, 기기·OS), 번호를 붙인 재현 절차, 기대 결과와 실제 결과, 재현 빈도, 사용자 영향을 적는다.' },
  { id: 'G-2.P1', title: '우선순위 P1 · 출시 차단',
    text: '확인 절차 없이 재화가 차감되거나, 앱이 종료되거나, 진행이 불가능하면 P1로 분류하고 출시를 보류한다.' },
  { id: 'G-2.P2', title: '우선순위 P2 · 출시 전 수정',
    text: '기능은 동작하지만 화면 변화 때문에 사용자가 의도하지 않은 조작을 할 수 있으면 P2로 분류하고 출시 전에 수정한다.' },
  { id: 'G-2.P3', title: '우선순위 P3 · 출시 후 수정 가능',
    text: '조작과 결과에 영향이 없는 외관상 문제는 P3로 분류하고 출시 후에 수정할 수 있다.' },
  { id: 'G-3.STORE', title: '담당 분류 · 상점 클라이언트',
    text: '상점 화면의 버튼 배치와 목록 표시 문제는 상점 클라이언트 담당이 맡는다.' },
  { id: 'G-3.PAY', title: '담당 분류 · 결제 플랫폼',
    text: '재화 차감과 결제 처리 오류는 결제 플랫폼 담당이 맡는다.' },
  { id: 'G-3.AVATAR', title: '담당 분류 · 아바타 콘텐츠',
    text: '배경·아바타 리소스가 깨지거나 표시되지 않는 문제는 아바타 콘텐츠 담당이 맡는다.' },
  { id: 'G-4.PRIORITY', title: '판단 보류 · 우선순위',
    text: '사용자 영향이 비어 있거나 재현 빈도를 알 수 없으면 우선순위를 정하지 않고 보고자에게 보완을 요청한다.' },
  { id: 'G-4.OWNER', title: '판단 보류 · 담당',
    text: '담당을 가를 근거 문장이 없으면 운영 총괄이 직접 분류한다.' },
  { id: 'G-5.RECHECK', title: '후속 확인 · 재확인',
    text: 'P1과 P2는 수정 빌드에서 같은 절차로 5회 재확인한다.' },
  { id: 'G-5.SCOPE', title: '후속 확인 · 재현 범위',
    text: '같은 화면의 다른 상품에서도 재현되는지 범위를 확인한다.' },
];

export const PRIORITIES = ['P1', 'P2', 'P3'];
export const OWNERS = ['상점 클라이언트 담당', '결제 플랫폼 담당', '아바타 콘텐츠 담당'];
export const HOLD = 'HOLD';

export const FIELDS = [
  { key: 'environment', label: '테스트 환경' },
  { key: 'steps', label: '재현 절차' },
  { key: 'observed', label: '관찰 결과' },
  { key: 'impact', label: '사용자 영향' },
];

export const guideById = (id) => GUIDE.find((g) => g.id === id);
