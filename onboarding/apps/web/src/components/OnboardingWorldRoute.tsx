import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import type { OnboardingPlan, PlanItem } from "../demo/onboarding-plan";
import {
  routePoint,
  type OnboardingRoute,
  type PrepStep,
  type RoutePoint,
  type RouteWaypoint,
  type RouteWaypointId,
} from "../demo/onboarding-route";
import { JourneyNextAction, PlanItemRow } from "./OnboardingRoutePlan";
import "./studio-onboarding.css";
import "./studio-world-route.css";

/* ---------------- Geometry: the same cubic curve as routePath(), evaluated in pixels ---------------- */

interface Sample {
  x: number;
  y: number;
  s: number;
}

const SAMPLES_PER_LEG = 48;

function buildSamples(points: RoutePoint[]): { samples: Sample[]; stops: number[] } {
  const samples: Sample[] = [];
  const stops: number[] = [0];
  let length = 0;
  if (points.length === 0) return { samples, stops };
  samples.push({ ...points[0]!, s: 0 });
  for (let i = 1; i < points.length; i += 1) {
    const p0 = points[i - 1]!;
    const p3 = points[i]!;
    const dx = (p3.x - p0.x) / 2.2;
    const p1 = { x: p0.x + dx, y: p0.y };
    const p2 = { x: p3.x - dx, y: p3.y };
    for (let k = 1; k <= SAMPLES_PER_LEG; k += 1) {
      const t = k / SAMPLES_PER_LEG;
      const u = 1 - t;
      const x =
        u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
      const y =
        u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
      const prev = samples[samples.length - 1]!;
      length += Math.hypot(x - prev.x, y - prev.y);
      samples.push({ x, y, s: length });
    }
    stops.push(length);
  }
  return { samples, stops };
}

function sampleAt(samples: Sample[], s: number) {
  if (samples.length === 0) return { x: 0, y: 0, angle: 0 };
  const last = samples[samples.length - 1]!;
  const target = Math.max(0, Math.min(s, last.s));
  let i = 1;
  while (i < samples.length - 1 && samples[i]!.s < target) i += 1;
  const a = samples[i - 1]!;
  const b = samples[i]!;
  const f = b.s === a.s ? 0 : (target - a.s) / (b.s - a.s);
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    angle: Math.atan2(b.y - a.y, b.x - a.x),
  };
}

function partialPath(samples: Sample[], s: number) {
  const pts = samples.filter((p) => p.s <= s);
  const end = sampleAt(samples, s);
  if (pts.length === 0) return "";
  return `M ${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
}

const STATUS_TEXT: Record<RouteWaypoint["status"], string> = {
  done: "완료",
  current: "지금 구간",
  open: "남은 항목 있음",
  upcoming: "예정",
};

/* ---------------- Marker: a guide light with a short trail ---------------- */

function MarkerGlyph() {
  return (
    <svg viewBox="0 0 120 44" aria-hidden="true" focusable="false">
      <circle className="asr-marker-trail" cx="28" cy="22" r="3" />
      <circle className="asr-marker-trail" cx="46" cy="22" r="4.5" />
      <circle className="asr-marker-trail" cx="67" cy="22" r="6.5" />
      <circle className="asr-marker-body" cx="97" cy="22" r="14" />
      <circle className="asr-marker-core" cx="97" cy="22" r="6.5" />
    </svg>
  );
}

/* ---------------- Component ---------------- */

const PHASE: Record<RouteWaypointId, string> = {
  pre: "dusk",
  day1: "dusk",
  week1: "twilight",
  month1: "night",
  finish: "dawn",
};

export function OnboardingWorldRoute({
  route,
  plan,
  selectedId,
  onSelect,
  onDismiss,
  pendingPrep,
  spaceEnabled,
  itemAction,
  prepAction,
  passExtras,
}: {
  route: OnboardingRoute;
  plan: OnboardingPlan;
  selectedId: RouteWaypointId | null;
  onSelect: (id: RouteWaypointId) => void;
  onDismiss: () => void;
  pendingPrep: boolean;
  spaceEnabled: boolean;
  itemAction?: (item: PlanItem) => ReactNode | undefined;
  prepAction?: (step: PrepStep) => ReactNode | undefined;
  passExtras?: Partial<Record<RouteWaypointId, ReactNode>>;
}) {
  const { waypoints, currentId } = route;
  const currentIndex = Math.max(0, waypoints.findIndex((w) => w.id === currentId));
  const selectedIndex = Math.max(
    0,
    waypoints.findIndex((w) => w.id === (selectedId ?? currentId)),
  );
  const selected = waypoints[selectedIndex]!;

  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastOpenedIdRef = useRef<RouteWaypointId | null>(null);
  const wasOpenRef = useRef(false);
  const [focusedBeacon, setFocusedBeacon] = useState<RouteWaypointId | null>(null);
  const passOpen = selectedId !== null;

  const stageRef = useRef<HTMLDivElement>(null);
  const beaconRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (passOpen) {
      lastOpenedIdRef.current = selected.id;
      if (!dialog.open) dialog.showModal();
    } else if (wasOpenRef.current) {
      if (dialog.open) dialog.close();
      const targetId = lastOpenedIdRef.current;
      const targetIndex = targetId
        ? waypoints.findIndex((w) => w.id === targetId)
        : -1;
      const targetBtn =
        targetIndex >= 0 ? beaconRefs.current[targetIndex] : null;
      if (targetBtn && document.activeElement !== targetBtn) {
        targetBtn.focus();
      }
    }
    wasOpenRef.current = passOpen;
  }, [passOpen, selected.id, waypoints]);

  const [size, setSize] = useState({ w: 1000, h: 440 });

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) setSize({ w: rect.width, h: rect.height });
    };
    measure();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  const percentPoints = useMemo(
    () => waypoints.map((_, i) => routePoint(i, waypoints.length)),
    [waypoints],
  );
  const { samples, stops } = useMemo(
    () =>
      buildSamples(
        percentPoints.map((p) => ({ x: (p.x / 100) * size.w, y: (p.y / 100) * size.h })),
      ),
    [percentPoints, size.w, size.h],
  );
  const fullPath = useMemo(
    () => partialPath(samples, Number.POSITIVE_INFINITY),
    [samples],
  );

  // Positions are tracked as a fraction of the way between waypoints (index space) so they survive resizes.
  const [markerAt, setMarkerAt] = useState(() =>
    prefersReducedMotion() ? selectedIndex : Math.max(0, currentIndex - 1),
  );
  const [trailAt, setTrailAt] = useState(() =>
    prefersReducedMotion() ? currentIndex : Math.max(0, currentIndex - 1),
  );
  const markerRef = useRef(markerAt);
  const frame = useRef<number | null>(null);
  const [flying, setFlying] = useState(false);

  const toLength = (at: number) => {
    const i = Math.floor(at);
    const f = at - i;
    const a = stops[Math.min(i, stops.length - 1)] ?? 0;
    const b = stops[Math.min(i + 1, stops.length - 1)] ?? a;
    return a + (b - a) * f;
  };

  // Move the marker to the selected waypoint; on first mount the trail is drawn up to the current one.
  const mounted = useRef(false);
  useEffect(() => {
    const from = markerRef.current;
    const to = selectedIndex;
    const intro = !mounted.current;
    mounted.current = true;
    const trailFrom = intro ? Math.max(0, currentIndex - 1) : currentIndex;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    if (prefersReducedMotion() || (from === to && !intro)) {
      markerRef.current = to;
      setMarkerAt(to);
      setTrailAt(currentIndex);
      return;
    }
    const legs = Math.max(Math.abs(to - from), intro ? 1 : 0);
    const duration = Math.min(1700, 750 + legs * 260);
    const start = performance.now();
    setFlying(true);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const e = easeInOut(t);
      const at = from + (to - from) * e;
      markerRef.current = at;
      setMarkerAt(at);
      if (intro) setTrailAt(trailFrom + (currentIndex - trailFrom) * e);
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else {
        frame.current = null;
        setTrailAt(currentIndex);
        setFlying(false);
      }
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [selectedIndex, currentIndex]);

  const marker = sampleAt(samples, toLength(markerAt));
  const ahead = sampleAt(samples, toLength(markerAt) + 2);
  const heading = Math.atan2(ahead.y - marker.y, ahead.x - marker.x);
  const trailPath = partialPath(samples, toLength(trailAt));

  function onBeaconKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const nextIndex = Math.max(0, Math.min(waypoints.length - 1, index + delta));
    beaconRefs.current[nextIndex]?.focus();
  }

  const next = plan.next;
  return (
    <section className="asr asr-fullscreen" aria-label="온보딩 여정 경로 지도">
      <div className={`asr-world asr-phase-${PHASE[currentId]}`}>
        <div className="asr-stars" aria-hidden="true" />
        <div className="asr-horizon" aria-hidden="true" />
        <div className="asr-clouds asr-clouds-far" aria-hidden="true" />
        <div className="asr-clouds asr-clouds-mid" aria-hidden="true" />

        <JourneyNextAction plan={plan} pendingPrep={pendingPrep} />

        <div className="asr-stage" ref={stageRef}>
          <svg
            className="asr-route"
            viewBox={`0 0 ${size.w} ${size.h}`}
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <linearGradient id="asr-trail-grad" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
                <stop offset="70%" stopColor="#ffe3c7" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
              </linearGradient>
            </defs>
            <path className="asr-track" d={fullPath} />
            {trailPath && (
              <>
                <path className="asr-trail-glow" d={trailPath} />
                <path
                  className="asr-trail-core"
                  d={trailPath}
                  stroke="url(#asr-trail-grad)"
                />
                <path className="asr-trail-spark" d={trailPath} />
              </>
            )}
          </svg>

          <ol className="asr-beacons" aria-label="온보딩 여정 경로 구간">
            {waypoints.map((w, index) => {
              const p = percentPoints[index]!;
              const below = p.y < 45;
              const statusText = STATUS_TEXT[w.status];
              return (
                <li
                  key={w.id}
                  className={`asr-beacon asr-beacon-${w.status}${
                    index === selectedIndex ? " is-selected" : ""
                  }${below ? " is-label-below" : ""}`}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                >
                  <button
                    type="button"
                    ref={(el) => {
                      beaconRefs.current[index] = el;
                    }}
                    aria-current={w.status === "current" ? "step" : undefined}
                    aria-pressed={index === selectedIndex}
                    aria-label={`${w.code} ${w.title} · ${statusText}${
                      w.kind !== "finish" && w.totalCount > 0
                        ? ` · ${w.doneCount}/${w.totalCount}`
                        : ""
                    }`}
                    aria-haspopup="dialog"
                    onClick={() => onSelect(w.id)}
                    onFocus={() => setFocusedBeacon(w.id)}
                    onKeyDown={(event) => onBeaconKey(event, index)}
                    tabIndex={w.id === (focusedBeacon ?? selected.id) ? 0 : -1}
                  >
                    <span className="asr-beacon-ring" aria-hidden="true">
                      <span className="asr-beacon-core">
                        {w.status === "done"
                          ? "✓"
                          : w.status === "open"
                            ? "!"
                            : w.code === "★"
                              ? "★"
                              : ""}
                      </span>
                    </span>
                    <span className="asr-beacon-label" aria-hidden="true">
                      <b>{w.code === "★" ? "GOAL" : w.code}</b>
                      <span>{w.title}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div
            className={`asr-marker${flying ? " is-moving" : ""}`}
            style={{
              transform: `translate(${marker.x}px, ${marker.y}px) translate(-50%, -50%) rotate(${
                (heading * 180) / Math.PI
              }deg)${Math.cos(heading) < 0 ? " scaleY(-1)" : ""}`,
            }}
            aria-hidden="true"
          >
            <MarkerGlyph />
          </div>
        </div>

        <div className="asr-clouds asr-clouds-near" aria-hidden="true" />
        <p className="asr-world-hint">구간을 선택하면 상세 일정을 볼 수 있어요</p>
      </div>

      <dialog
        ref={dialogRef}
        className="asr-pass-modal"
        aria-label={`${selected.title} 상세 일정`}
        onCancel={(event) => {
          event.preventDefault();
          onDismiss();
        }}
        onClick={(event) => {
          if (event.currentTarget === event.target) onDismiss();
        }}
      >
        {passOpen && (
          <JourneyPass
            waypoint={selected}
            previous={waypoints[selectedIndex - 1] ?? null}
            nextId={next?.id ?? null}
            allRequiredDone={plan.allRequiredDone}
            requiredDone={plan.requiredDone}
            requiredTotal={plan.requiredTotal}
            itemAction={itemAction}
            prepAction={prepAction}
            extras={passExtras?.[selected.id]}
            spaceEnabled={spaceEnabled}
            onClose={onDismiss}
          />
        )}
      </dialog>
    </section>
  );
}

function JourneyPass({
  waypoint,
  previous,
  nextId,
  allRequiredDone,
  requiredDone,
  requiredTotal,
  itemAction,
  prepAction,
  extras,
  onClose,
  spaceEnabled,
}: {
  waypoint: RouteWaypoint;
  previous: RouteWaypoint | null;
  nextId: string | null;
  allRequiredDone: boolean;
  requiredDone: number;
  requiredTotal: number;
  itemAction?: ((item: PlanItem) => ReactNode | undefined) | undefined;
  prepAction?: ((step: PrepStep) => ReactNode | undefined) | undefined;
  extras?: ReactNode;
  onClose: () => void;
  spaceEnabled: boolean;
}) {
  const statusText =
    waypoint.status === "current" ? "입장 중" : STATUS_TEXT[waypoint.status];
  return (
    <article
      className={`asr-pass asr-pass-${waypoint.status}`}
      aria-live="polite"
      aria-label={`${waypoint.title} 이용 권한`}
    >
      <header className="asr-pass-head">
        <div className="asr-pass-brand">
          <span>ONBOARDING PASS</span>
          <strong>{waypoint.passCode}</strong>
        </div>
        <div className="asr-pass-route">
          <div>
            <small>FROM</small>
            <b>{previous ? (previous.code === "★" ? "GOAL" : previous.code) : "PRE"}</b>
          </div>
          <span className="asr-pass-arrow" aria-hidden="true">
            →
          </span>
          <div>
            <small>TO</small>
            <b>{waypoint.code === "★" ? "GOAL" : waypoint.code}</b>
          </div>
        </div>
        <div className="asr-pass-title">
          <h3>{waypoint.title}</h3>
          <p>{waypoint.subtitle}</p>
        </div>
        <div className="asr-pass-seat">
          <small>{waypoint.kind === "finish" ? "STATUS" : "PROGRESS"}</small>
          <b>
            {waypoint.kind === "finish"
              ? statusText
              : `${waypoint.doneCount}/${waypoint.totalCount}`}
          </b>
          <span className={`asr-pass-status asr-pass-status-${waypoint.status}`}>
            {statusText}
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            className="asr-pass-close"
            onClick={onClose}
            aria-label="상세 일정 닫기"
          >
            ✕
          </button>
        )}
      </header>

      <div className="asr-pass-body">
        {waypoint.kind === "leg" && (
          <ul className="asr-pass-items">
            {waypoint.items.map((item) => (
              <PlanItemRow
                key={item.id}
                item={item}
                isNext={nextId === item.id}
                action={itemAction?.(item)}
              />
            ))}
          </ul>
        )}
        {waypoint.kind === "prep" && (
          <ul className="asr-pass-steps">
            {waypoint.steps.map((step) => (
              <li key={step.id} className={step.done ? "is-done" : ""}>
                <span className="asr-step-mark" aria-hidden="true">
                  {step.done ? "✓" : ""}
                </span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.summary}</p>
                </div>
                {prepAction?.(step)}
              </li>
            ))}
          </ul>
        )}
        {waypoint.kind === "finish" && (
          <div className="asr-pass-finish">
            {allRequiredDone || waypoint.doneCount > 0 ? (
              <div
                style={{
                  padding: "16px 18px",
                  borderRadius: 14,
                  background: "linear-gradient(135deg, #fff7ed 0%, #eff6ff 100%)",
                  border: "1px solid #fed7aa",
                  marginBottom: 14,
                }}
              >
                <strong style={{ display: "block", fontSize: "1.05rem", color: "#182749", marginBottom: 4 }}>
                  🎉 ENSAPIA 온보딩 완주를 축하합니다!
                </strong>
                <p style={{ margin: 0, color: "#334155", lineHeight: 1.55 }}>
                  필수 온보딩 교육({requiredDone}/{requiredTotal})을 모두 완주하셨어요. ENSAPIA에서의 새로운 여정과 빛나는 첫 여정을 응원합니다!
                </p>
              </div>
            ) : (
              <p>
                입사 준비와 배정된 온보딩 구간을 마치면 이곳에 도착해요.
              </p>
            )}
            <div>
              <Link className="aob-btn aob-btn-outline" to="/employee/profile">
                내 온보딩 기록
              </Link>
              <Link className="aob-btn aob-btn-outline" to="/employee/profile#check-in">
                첫 주 체크인 작성
              </Link>
              {spaceEnabled && (
                <Link className="aob-btn aob-btn-outline" to="/employee/space">
                  가상 근무공간 둘러보기
                </Link>
              )}
            </div>
          </div>
        )}
        {extras}
      </div>
    </article>
  );
}
