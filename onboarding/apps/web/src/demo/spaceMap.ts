import type { ZoneId } from "./contracts";

export type SpaceSpotId =
  | "lobby"
  | "hr-office"
  | "team-library"
  | "break-lounge"
  | "ops-board"
  | "handoff-lounge";

export interface NavWaypoint {
  id: string;
  /** Horizontal percentage (0..100) aligned to /onboarding/media/studio-spaces/hq.png */
  x: number;
  /** Vertical percentage (0..100) aligned to /onboarding/media/studio-spaces/hq.png */
  y: number;
  roomId?: SpaceSpotId | undefined;
}

export interface SpaceRoom {
  id: SpaceSpotId;
  zoneId: ZoneId | null;
  waypointId: string;
  /** Room label pin anchor (%) */
  pinX: number;
  pinY: number;
  /** Resident NPC position (%) if present */
  npcId?: string | undefined;
  npcX?: number | undefined;
  npcY?: number | undefined;
  label: string;
  shortTag: string;
  subtitle: string;
  detail: string;
  discoveryNote: string;
  category: "mission" | "culture";
}

/**
 * Spacious collision-free open-promenade navigation graph calibrated to the
 * expanded 16:9 isometric cutaway floorplan (/onboarding/media/studio-spaces/hq.png).
 * Wide central oak promenade + open room aisles let the employee stroll freely
 * between all 6 spaces and the Auditorium Portal without crossing partitions or desks.
 */
// ENSAPIA HQ 2.5D cutaway scene (1672x941); calibrated to curved beige promenade & 6 zones.
export const OFFICE_WAYPOINTS: ReadonlyArray<NavWaypoint> = [
  { id: "wp-lobby", x: 50, y: 79, roomId: "lobby" },
  { id: "wp-entry-foyer", x: 50, y: 90 },
  { id: "wp-prom-s", x: 34, y: 77 },
  { id: "wp-prom-w", x: 34, y: 55 },
  { id: "wp-prom-nw", x: 35, y: 41 },
  { id: "wp-prom-n", x: 39, y: 40 },
  { id: "wp-portal", x: 64, y: 44 },
  { id: "wp-prom-ne", x: 66, y: 46 },
  { id: "wp-prom-c", x: 50, y: 40 },
  { id: "wp-prom-e", x: 66, y: 61 },
  { id: "wp-prom-se", x: 67, y: 77 },
  { id: "wp-hr", x: 34, y: 38, roomId: "hr-office" },
  { id: "wp-edu", x: 72, y: 39, roomId: "handoff-lounge" },
  { id: "wp-proj-door", x: 63, y: 38 },
  { id: "wp-proj", x: 63, y: 33, roomId: "ops-board" },
  { id: "wp-lounge", x: 71, y: 76, roomId: "break-lounge" },
  { id: "wp-team", x: 30, y: 55, roomId: "team-library" },
  { id: "wp-team-w", x: 22, y: 55 },
  { id: "wp-team-nw", x: 30, y: 42 },
];
export const OFFICE_EDGES: ReadonlyArray<[string, string]> = [
  ["wp-entry-foyer", "wp-lobby"],
  ["wp-lobby", "wp-prom-s"],
  ["wp-lobby", "wp-prom-se"],
  ["wp-prom-s", "wp-prom-w"],
  ["wp-prom-w", "wp-prom-nw"],
  ["wp-prom-nw", "wp-prom-n"],
  ["wp-prom-n", "wp-prom-c"],
  ["wp-prom-c", "wp-portal"],
  ["wp-portal", "wp-prom-ne"],
  ["wp-prom-ne", "wp-prom-e"],
  ["wp-prom-e", "wp-prom-se"],
  ["wp-prom-se", "wp-lounge"],
  ["wp-prom-nw", "wp-hr"],
  ["wp-prom-ne", "wp-edu"],
  ["wp-portal", "wp-proj-door"],
  ["wp-proj-door", "wp-proj"],
  ["wp-prom-w", "wp-team"],
  ["wp-team", "wp-team-w"],
  ["wp-team", "wp-team-nw"],
];

const WAYPOINT_MAP = new Map(OFFICE_WAYPOINTS.map((w) => [w.id, w]));

const ADJACENCY = (() => {
  const map = new Map<string, string[]>();
  for (const w of OFFICE_WAYPOINTS) {
    map.set(w.id, []);
  }
  for (const [a, b] of OFFICE_EDGES) {
    map.get(a)?.push(b);
    map.get(b)?.push(a);
  }
  return map;
})();

export function getWaypoint(id: string): NavWaypoint {
  return WAYPOINT_MAP.get(id) ?? OFFICE_WAYPOINTS[0]!;
}

/**
 * Find the best connected neighbor waypoint in a given screen direction (dx, dy)
 * for smooth WASD / Arrow-key keyboard exploration.
 */
export function findNeighborInDirection(
  fromId: string,
  dx: number,
  dy: number,
): string | null {
  const origin = WAYPOINT_MAP.get(fromId);
  if (!origin) return null;
  const neighbors = ADJACENCY.get(fromId) ?? [];
  let bestId: string | null = null;
  let bestScore = 0.25; // require clear directional alignment
  for (const nbId of neighbors) {
    const nb = WAYPOINT_MAP.get(nbId);
    if (!nb) continue;
    const vx = nb.x - origin.x;
    const vy = nb.y - origin.y;
    const len = Math.hypot(vx, vy);
    if (len < 0.01) continue;
    const dot = (vx / len) * dx + (vy / len) * dy;
    if (dot > bestScore) {
      bestScore = dot;
      bestId = nbId;
    }
  }
  return bestId;
}

/**
 * BFS shortest path across the collision-free corridor navigation graph.
 * Returns intermediate & destination waypoint IDs excluding `fromId`.
 */
export function findWaypointPath(fromId: string, toId: string): string[] {
  if (!WAYPOINT_MAP.has(fromId) || !WAYPOINT_MAP.has(toId)) return [];
  if (fromId === toId) return [];

  const parents = new Map<string, string>([[fromId, fromId]]);
  const queue = [fromId];

  for (let i = 0; i < queue.length; i += 1) {
    const current = queue[i];
    if (!current) continue;
    if (current === toId) {
      const route = [toId];
      let cursor = toId;
      while (cursor !== fromId) {
        const parent = parents.get(cursor);
        if (!parent) break;
        route.unshift(parent);
        cursor = parent;
      }
      return route.slice(1);
    }
    for (const neighbor of ADJACENCY.get(current) ?? []) {
      if (!parents.has(neighbor)) {
        parents.set(neighbor, current);
        queue.push(neighbor);
      }
    }
  }
  return [];
}

/**
 * Given a click at percentage coordinates (x, y) inside the office canvas,
 * returns the nearest reachable walkable waypoint ID.
 */
export function findNearestWaypoint(x: number, y: number): NavWaypoint {
  let best = OFFICE_WAYPOINTS[0]!;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const wp of OFFICE_WAYPOINTS) {
    const dx = wp.x - x;
    const dy = wp.y - y;
    const dist = dx * dx + dy * dy;
    if (dist < bestDist) {
      bestDist = dist;
      best = wp;
    }
  }
  return best;
}

export const SPACE_ROOMS: ReadonlyArray<SpaceRoom> = [
  {
    id: "lobby",
    zoneId: "lobby",
    waypointId: "wp-lobby",
    pinX: 50,
    pinY: 68,
    label: "웰컴 로비 · 리셉션",
    shortTag: "로비",
    subtitle: "1층 · 안내 데스크 & 카페테리아 입구",
    detail:
      "ENSAPIA의 일하는 방식과 온보딩 시작 안내를 확인할 수 있는 메인 리셉션 공간입니다.",
    discoveryNote:
      "유연근무제로 출근 시간을 조정하며(데모 설정), 첫 출근 날에는 1층 안쪽 로비 소파에서 기다리면 인사팀 담당자가 맞이해요. 로비 옆에는 카페테리아와 사내 의원이 있어요.",
    category: "mission",
  },
  {
    id: "hr-office",
    zoneId: null,
    waypointId: "wp-hr",
    pinX: 19,
    pinY: 20,
    npcId: "mem-hr",
    npcX: 35,
    npcY: 36,
    label: "인사팀 데스크",
    shortTag: "인사팀",
    subtitle: "4층 · BP조직 인사팀 입사 지원",
    detail:
      "입사 서류, 장비 지급, 전자근로계약 등 온보딩 행정 문의를 지원하는 전용 오피스입니다.",
    discoveryNote:
      "인사팀 유하린 매니저가 입사 첫 달 적응을 전담 지원합니다. 수습 3개월 동안의 면담 일정도 여기서 안내해요.",
    category: "culture",
  },
  {
    id: "team-library",
    zoneId: "team-library",
    waypointId: "wp-team",
    pinX: 18,
    pinY: 45,
    npcId: "mem-lead",
    npcX: 30,
    npcY: 55,
    label: "소속팀 업무 공간",
    shortTag: "팀 공간",
    subtitle: "2층 · 자율좌석 협업 공간",
    detail:
      "팀의 협업 방식과 문서 검토·피드백 반영 등 실무 협업 미션을 진행하는 업무 공간입니다.",
    discoveryNote:
      "문가람 팀 리더와 함께 매주 짧은 실행·리뷰를 진행하며, 모든 의사결정 근거는 팀 공유 보드에 투명하게 기록해요.",
    category: "mission",
  },
  {
    id: "break-lounge",
    zoneId: null,
    waypointId: "wp-lounge",
    pinX: 81,
    pinY: 55,
    npcId: "mem-buddy",
    npcX: 72,
    npcY: 75,
    label: "카페테리아 라운지",
    shortTag: "카페테리아",
    subtitle: "1층 · 카페테리아 & 버디 커피챗",
    detail:
      "동료들과 가볍게 커피를 나누며 팀 문화를 익히는 1층 카페테리아 라운지입니다.",
    discoveryNote:
      "온보딩 멘토 고솔아 매니저와 함께 첫 주 웰컴 커피챗을 진행해요. 카페테리아 음료와 간식은 할인된 가격에 이용할 수 있어요.",
    category: "culture",
  },
  {
    id: "ops-board",
    zoneId: "ops-board",
    waypointId: "wp-proj",
    pinX: 50,
    pinY: 18,
    npcId: "mem-mentor",
    npcX: 63,
    npcY: 33,
    label: "서비스 TF룸 · 요청 보드",
    shortTag: "TF룸",
    subtitle: "3층 · 직종 횡단 TF & 요청 보드",
    detail:
      "사내 정보보안·문서 공유 기준 등 공통 온보딩 학습과 기획·디자인·개발이 함께하는 과제 협업을 진행하는 TF룸입니다.",
    discoveryNote:
      "담당 선임 한이든 매니저와 함께 일하는 공간입니다. 모호한 요청은 추측으로 시작하지 않고 목적·대상·산출물·기한 4가지를 먼저 합의해요.",
    category: "mission",
  },
  {
    id: "handoff-lounge",
    zoneId: "handoff-lounge",
    waypointId: "wp-edu",
    pinX: 79,
    pinY: 19,
    label: "세미나룸 · 회의실",
    shortTag: "세미나룸",
    subtitle: "4층 · 업무 인계 · 수습 발표 & 세미나",
    detail:
      "첫 달 온보딩 회고와 3개월 차 수습 발표, 심화 공통교육을 진행하는 대형 회의 공간입니다.",
    discoveryNote:
      "업무 인계는 링크 전달로 끝내지 않고, 최종본·남은 과제·담당자의 명시적 수신 확인까지 남겨 안전하게 마무리합니다.",
    category: "mission",
  },
];

// Legacy grid helpers retained for backward compatibility with regression assertions
export const GRID_SIZE = 6;
export const WALL_CELLS = new Set([7, 8, 14, 20, 21, 27]);

export function findShortestPath(from: number, to: number): number[] {
  const isWalkable = (cell: number) =>
    Number.isInteger(cell) &&
    cell >= 0 &&
    cell < GRID_SIZE * GRID_SIZE &&
    !WALL_CELLS.has(cell);
  if (!isWalkable(from) || !isWalkable(to)) return [];
  const parents = new Map<number, number>([[from, from]]);
  const queue = [from];
  for (let i = 0; i < queue.length; i += 1) {
    const current = queue[i];
    if (current === undefined) continue;
    if (current === to) {
      const route = [to];
      let cursor = to;
      while (cursor !== from) {
        const parent = parents.get(cursor);
        if (parent === undefined) break;
        route.unshift(parent);
        cursor = parent;
      }
      return route.slice(1);
    }
    const col = current % GRID_SIZE;
    const neighbors = [
      col > 0 ? current - 1 : -1,
      col < GRID_SIZE - 1 ? current + 1 : -1,
      current - GRID_SIZE,
      current + GRID_SIZE,
    ];
    for (const next of neighbors) {
      if (isWalkable(next) && !parents.has(next)) {
        parents.set(next, current);
        queue.push(next);
      }
    }
  }
  return [];
}
