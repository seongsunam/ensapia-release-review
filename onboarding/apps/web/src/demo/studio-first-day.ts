export const onboardingPlan = [
  {
    milestone: "첫 출근",
    dayOffset: 0,
    title: "신규입사자 OT와 오피스 투어 후 오후 현업 배치",
    place: "ENSAPIA 서울 오피스 (1층 웰컴 로비)",
    events: [
      {
        time: "09:20",
        name: "사옥 도착 · 1층 안쪽 로비 소파에서 대기",
        place: "ENSAPIA 서울 오피스",
        person: "유하린 · 입사 담당자",
      },
      {
        time: "09:30",
        name: "신규입사자 OT (오전 공통 온보딩) · 근로계약서·연봉계약서 안내",
        place: "ENSAPIA 서울 오피스",
        person: "유하린 · 입사 담당자",
      },
      {
        time: "15:00",
        name: "현업 부서 배치 및 소속팀 인사",
        place: "소속팀 업무 공간",
        person: "문가람 팀 리더 · 한이든 선임",
      },
    ],
    outcome: "신규입사자 OT에서 회사와 근무 제도를 익히고 근로·연봉계약서를 작성한 뒤, 오피스 투어를 마치고 소속팀 현업에 배치되어 첫 주 업무 방향을 확인해요",
  },
  {
    milestone: "2일차",
    dayOffset: 1,
    title: "소속팀 실무 협업 방식과 시스템 활용 익히기",
    place: "소속팀 업무 공간",
    events: [
      {
        time: "10:00",
        name: "소속팀 협업 채널·공유 보드 및 직무 시스템 권한 점검",
        place: "소속팀 업무 공간",
        person: "한이든 · HR Operations 선임",
      },
    ],
    outcome: "소속팀 문서·커뮤니케이션 채널과 협업 기준 파악",
  },
  {
    milestone: "3일차",
    dayOffset: 2,
    title: "업무 요청 접수 및 절차 확인",
    place: "소속팀 업무 공간",
    events: [
      {
        time: "14:00",
        name: "선임과 함께 업무 요청 확인·산출물·기한 합의 절차 익히기",
        place: "서울 오피스 인사팀",
        person: "한이든 · HR Operations 선임",
      },
    ],
    outcome: "처리 범위와 확인이 필요한 항목을 구분해 기록하기",
  },
  {
    milestone: "2주차",
    dayOffset: 7,
    title: "데이터·문서 정리 및 유관 부서 협업",
    place: "소속팀 및 유관 부서",
    events: [
      {
        time: "10:00",
        name: "확정 사항과 확인 필요 항목을 구분해 협업 부서와 공유하기",
        place: "서울 오피스 회의실",
        person: "고솔아 · 노무팀 협업 담당",
      },
    ],
    outcome: "업무 진행 현황과 근거 자료를 일관되게 정리하기",
  },
  {
    milestone: "첫 달",
    dayOffset: 14,
    title: "초기 업무 회고 및 인계 기준 정착",
    place: "소속팀 회의실",
    events: [
      {
        time: "15:00",
        name: "팀 리더·선임과 초기 업무 피드백 및 다음 학습 목표 점검",
        place: "서울 오피스 회의실",
        person: "문가람 · 인사팀 리더",
      },
    ],
    outcome: "담당 업무의 완료 내역과 후속 조치를 명확히 인계하기",
  },
] as const;
