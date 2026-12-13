/**
 * Onboarding world route — turns the onboarding plan (+ preboarding milestones) into
 * the waypoints drawn on the employee journey map.
 *
 * Pure and framework-free so it can be unit tested. Completion still comes only from
 * the plan (which reads `hire.completions`); explore items (HQ/world visits)
 * are shown on the route but never decide whether a waypoint is complete.
 */
import type { OnboardingPlan, PlanItem, PlanLegId } from "./onboarding-plan";

export type RouteWaypointId = "pre" | PlanLegId | "finish";
/** `open`: already passed (the marker is further along) but still has unfinished items. */
export type RouteWaypointStatus = "done" | "current" | "open" | "upcoming";

export interface PrepStep {
  id: "prep" | "documents" | "first-day";
  title: string;
  summary: string;
  done: boolean;
}

interface WaypointBase {
  id: RouteWaypointId;
  code: string;
  passCode: string;
  title: string;
  subtitle: string;
  status: RouteWaypointStatus;
  doneCount: number;
  totalCount: number;
}

export type RouteWaypoint =
  | (WaypointBase & { kind: "prep"; steps: PrepStep[] })
  | (WaypointBase & { kind: "leg"; items: PlanItem[] })
  | (WaypointBase & { kind: "finish" });

export interface OnboardingRoute {
  waypoints: RouteWaypoint[];
  currentId: RouteWaypointId;
}

const LEG_META: Record<
  PlanLegId,
  { code: string; passCode: string; title: string; subtitle: string }
> = {
  day1: { code: "D1", passCode: "PRE102", title: "첫날", subtitle: "환영과 회사 이해" },
  week1: { code: "W1", passCode: "PRE103", title: "첫 주", subtitle: "일하는 곳과 사람" },
  month1: { code: "M1", passCode: "PRE104", title: "첫 달", subtitle: "적응과 회고" },
};

/** Items that decide whether a leg is complete: everything except explore (visit) items. */
function countable(items: PlanItem[]) {
  return items.filter((item) => item.kind !== "explore");
}

/** A leg with required training is complete once all of it is done; explore-only legs never hold up progress. */
function legComplete(items: PlanItem[]) {
  const counted = countable(items);
  return counted.length === 0 || counted.every((item) => item.status === "done");
}

export function buildOnboardingRoute(
  plan: OnboardingPlan,
  prep: readonly PrepStep[],
): OnboardingRoute {
  const prepDone = prep.length > 0 && prep.every((step) => step.done);
  const legs = plan.legs.filter((leg) => leg.items.length > 0);
  const legsDone = legs.map((leg) => legComplete(leg.items));
  const nextLeg = plan.next?.legId ?? null;

  // The marker sits where the hire's next action is ("지금 할 일"), so the map and the
  // NEXT ACTION card always agree. Unfinished preparation behind it is marked `open`.
  // Without a next action, the marker waits at unfinished preparation or the first open leg.
  let currentId: RouteWaypointId;
  if (nextLeg && legs.some((leg) => leg.id === nextLeg)) currentId = nextLeg;
  else if (prep.length > 0 && !prepDone) currentId = "pre";
  else if (plan.allRequiredDone) currentId = "finish";
  else {
    const firstOpen = legs.find((_, index) => !legsDone[index]);
    currentId = firstOpen ? firstOpen.id : "finish";
  }

  const order: RouteWaypointId[] = [
    ...(prep.length > 0 ? ["pre" as const] : []),
    ...legs.map((leg) => leg.id),
    "finish",
  ];
  const currentIndex = order.indexOf(currentId);
  const statusAt = (index: number, done: boolean): RouteWaypointStatus =>
    index === currentIndex
      ? "current"
      : done
        ? "done"
        : index < currentIndex
          ? "open"
          : "upcoming";

  const waypoints: RouteWaypoint[] = [];
  if (prep.length > 0) {
    waypoints.push({
      kind: "prep",
      id: "pre",
      code: "PRE",
      passCode: "PRE101",
      title: "입사 준비",
      subtitle: "합격부터 첫 출근 준비까지",
      status: statusAt(0, prepDone),
      doneCount: prep.filter((step) => step.done).length,
      totalCount: prep.length,
      steps: [...prep],
    });
  }
  legs.forEach((leg, index) => {
    const meta = LEG_META[leg.id];
    const counted = countable(leg.items);
    waypoints.push({
      kind: "leg",
      id: leg.id,
      ...meta,
      status: statusAt(order.indexOf(leg.id), legsDone[index]!),
      doneCount: counted.filter((item) => item.status === "done").length,
      totalCount: counted.length,
      items: leg.items,
    });
  });
  const allDone = prepDone && plan.allRequiredDone;
  waypoints.push({
    kind: "finish",
    id: "finish",
    code: "★",
    passCode: "PRE199",
    title: "완주",
    subtitle: allDone ? "필수 온보딩 완주" : "모든 구간을 마치면 도착해요",
    status: currentId === "finish" ? "current" : "upcoming",
    doneCount: allDone ? 1 : 0,
    totalCount: 1,
  });

  return { waypoints, currentId };
}

/* ---------------- Route geometry (percent coordinates inside the route stage) ---------------- */

export interface RoutePoint {
  x: number;
  y: number;
}

/** A gentle climbing arc: departs low on the left, cruises high, arrives on the right. */
export function routePoint(index: number, count: number): RoutePoint {
  const t = count <= 1 ? 0.5 : index / (count - 1);
  return {
    x: 8 + t * 84,
    y: 74 - 46 * Math.sin(t * Math.PI * 0.82) + 6 * Math.sin(t * Math.PI * 2.4),
  };
}

export function routePath(points: readonly RoutePoint[]): string {
  return points
    .map((point, index) => {
      const previous = points[index - 1];
      if (!previous) return `M ${point.x} ${point.y}`;
      const dx = (point.x - previous.x) / 2.2;
      return `C ${previous.x + dx} ${previous.y}, ${point.x - dx} ${point.y}, ${point.x} ${point.y}`;
    })
    .join(" ");
}
