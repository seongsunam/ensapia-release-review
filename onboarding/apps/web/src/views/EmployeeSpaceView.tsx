import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { GuideCharacter } from "../components/GuideCharacter";
import { useGuide } from "../components/GuideContext";
import { SpaceMap, type SpaceMapHandle } from "../components/SpaceMap";
import { SpaceMissionModal } from "../components/SpaceMissionModal";
import {
  checkpointKey,
  contentKindLabel,
  isHireAssigned,
  resolvePublishedSpaceRoomOverride,
  stageLabel,
} from "../demo/helpers";
import {
  findNeighborInDirection,
  findWaypointPath,
  getWaypoint,
  SPACE_ROOMS,
  type SpaceRoom,
  type SpaceSpotId,
} from "../demo/spaceMap";
import { useDemo } from "../demo/store";
import { useOnboardingPlan } from "../demo/useOnboardingPlan";

const SPACE_VISITED_KEY = "ensapia.space.visited.v31";

const FIRST_DAY_TOUR_ORDER: ReadonlyArray<SpaceSpotId> = [
  "lobby",
  "hr-office",
  "team-library",
  "ops-board",
  "break-lounge",
  "handoff-lounge",
];

function normalizeRelationLabel(label: string): string {
  return label
    .replace(/사수/g, "담당 선임")
    .replace(/버디/g, "온보딩 멘토")
    .replace(/팀장/g, "팀 리더")
    .replace(/피플팀/g, "인사팀");
}

export function EmployeeSpaceView() {
  const { state, activeHire, recordDiscoveredSpace } = useDemo();
  const { setSpaceBridge } = useGuide();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mapRef = useRef<SpaceMapHandle | null>(null);
  const portalTimerRef = useRef<number | null>(null);

  const initialSpotParam = searchParams.get("spot") as SpaceSpotId | null;
  const targetSpotParam = searchParams.get("target") as SpaceSpotId | null;
  const enteredFromJourney = searchParams.get("from") === "journey";

  const initialRoom =
    (initialSpotParam
      ? SPACE_ROOMS.find(
          (r) => r.id === initialSpotParam || r.zoneId === initialSpotParam,
        )
      : undefined) ?? SPACE_ROOMS[0]!;

  const [isFirstVisit] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      const seen = window.sessionStorage.getItem(SPACE_VISITED_KEY);
      if (!seen) {
        window.sessionStorage.setItem(SPACE_VISITED_KEY, "1");
        return true;
      }
      return enteredFromJourney;
    } catch {
      return false;
    }
  });

  const [currentWaypointId, setCurrentWaypointId] = useState<string>(
    initialRoom.waypointId,
  );
  const [selectedRoomId, setSelectedRoomId] = useState<SpaceSpotId>(
    initialRoom.id,
  );
  // EMP-006: Detail drawer is CLOSED by default so the full-viewport 2.5D office shines!
  // Opens when a room/NPC is clicked or arrives via explicit room selection.
  const [drawerOpen, setDrawerOpen] = useState<boolean>(
    Boolean(initialSpotParam),
  );
  const [quickMenuOpen, setQuickMenuOpen] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [activeRouteIds, setActiveRouteIds] = useState<string[]>([]);
  const [accompanying, setAccompanying] = useState<boolean>(false);
  const [consentModalOpen, setConsentModalOpen] = useState<boolean>(false);
  // EMP-007: In-office interactive mission modal (keeps Virtual Office mounted underneath!)
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const [enteringPortal, setEnteringPortal] = useState<boolean>(false);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const restoreMissionFocusIdRef = useRef<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const currentWpRef = useRef<string>(currentWaypointId);
  currentWpRef.current = currentWaypointId;

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (portalTimerRef.current !== null) {
      window.clearTimeout(portalTimerRef.current);
      portalTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => stopTimer(), [stopTimer]);

  // Escape closes room drawer, quick menu, or consent modal cleanly
  // (When activeMissionId is open, SpaceMissionModal handles Escape cleanly)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !activeMissionId) {
        if (consentModalOpen) setConsentModalOpen(false);
        else if (quickMenuOpen) setQuickMenuOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeMissionId, consentModalOpen, drawerOpen, quickMenuOpen]);

  const walkToWaypoint = useCallback(
    (
      targetWaypointId: string,
      options?: {
        keepGuide?: boolean;
        targetRoom?: SpaceRoom;
        openDrawer?: boolean;
        onArrive?: () => void;
      },
    ) => {
      stopTimer();
      setEnteringPortal(false);
      const fromId = currentWpRef.current;
      const route = findWaypointPath(fromId, targetWaypointId);
      const destWp = getWaypoint(targetWaypointId);
      const destRoom =
        options?.targetRoom ??
        SPACE_ROOMS.find((r) => r.waypointId === targetWaypointId);

      if (destRoom) {
        setSelectedRoomId(destRoom.id);
        if (options?.openDrawer !== false) {
          setDrawerOpen(true);
        }
      }

      if (route.length === 0) {
        if (destRoom) {
          recordDiscoveredSpace(activeHire.id, destRoom.id);
        }
        setActiveRouteIds([]);
        options?.onArrive?.();
        return;
      }

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) {
        setCurrentWaypointId(destWp.id);
        currentWpRef.current = destWp.id;
        setActiveRouteIds([]);
        if (destRoom) {
          recordDiscoveredSpace(activeHire.id, destRoom.id);
        }
        options?.onArrive?.();
        return;
      }

      setActiveRouteIds(route);
      let idx = 0;

      const stepForward = () => {
        const nextId = route[idx];
        if (!nextId) {
          setActiveRouteIds([]);
          if (destRoom) {
            recordDiscoveredSpace(activeHire.id, destRoom.id);
          }
          options?.onArrive?.();
          return;
        }
        setCurrentWaypointId(nextId);
        currentWpRef.current = nextId;
        setActiveRouteIds(route.slice(idx + 1));
        idx += 1;
        timerRef.current = window.setTimeout(stepForward, 180);
      };

      stepForward();
    },
    [activeHire.id, recordDiscoveredSpace, stopTimer],
  );

  // Smooth WASD / Arrow-key strolling across the spacious open promenade!
  useEffect(() => {
    function onKeyMove(e: KeyboardEvent) {
      if (activeMissionId || consentModalOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      let dx = 0;
      let dy = 0;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") dy = -1;
      else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") dy = 1;
      else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") dx = -1;
      else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") dx = 1;
      else return;

      const nextWp = findNeighborInDirection(currentWpRef.current, dx, dy);
      if (nextWp) {
        e.preventDefault();
        walkToWaypoint(nextWp, { keepGuide: accompanying, openDrawer: false });
      }
    }
    window.addEventListener("keydown", onKeyMove);
    return () => window.removeEventListener("keydown", onKeyMove);
  }, [accompanying, activeMissionId, consentModalOpen, walkToWaypoint]);

  const hasPendingAuditorium = useMemo(
    () =>
      activeHire.assignedActivities.some(
        (a) =>
          a.required &&
          a.zoneId === "auditorium" &&
          !activeHire.completions[a.id],
      ),
    [activeHire.assignedActivities, activeHire.completions],
  );

  const handleEnterAuditoriumPortal = useCallback(() => {
    setDrawerOpen(false);
    setQuickMenuOpen(false);
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    walkToWaypoint("wp-portal", {
      keepGuide: accompanying,
      openDrawer: false,
      onArrive: () => {
        if (prefersReduced) {
          navigate("/employee/space/auditorium");
          return;
        }
        setEnteringPortal(true);
        portalTimerRef.current = window.setTimeout(() => {
          navigate("/employee/space/auditorium");
        }, 280);
      },
    });
  }, [accompanying, navigate, walkToWaypoint]);

  // Sync URL ?spot= param smoothly if navigated from Preboarding or Journey Map
  useEffect(() => {
    if (!initialSpotParam) return;
    const room = SPACE_ROOMS.find(
      (r) => r.id === initialSpotParam || r.zoneId === initialSpotParam,
    );
    if (room && room.waypointId !== currentWpRef.current) {
      walkToWaypoint(room.waypointId, { targetRoom: room, openDrawer: true });
    }
  }, [initialSpotParam, walkToWaypoint]);

  // Merge published Admin Virtual Space overrides + hire department context while preserving coordinates & IDs
  const resolvedRooms = useMemo<SpaceRoom[]>(
    () =>
      SPACE_ROOMS.filter((r) => {
        const ov = resolvePublishedSpaceRoomOverride(r.id, state);
        return ov ? ov.visible : true;
      }).map((r) => {
        const ov = resolvePublishedSpaceRoomOverride(r.id, state);
        const contextualSubtitle =
          r.id === "team-library"
            ? `2층 · ${activeHire.department} 협업 공간`
            : r.subtitle;
        if (!ov) {
          return contextualSubtitle === r.subtitle
            ? r
            : { ...r, subtitle: contextualSubtitle };
        }
        return {
          ...r,
          subtitle: contextualSubtitle,
          label: ov.label || r.label,
          shortTag: ov.shortTag || r.shortTag,
          detail: ov.detail || r.detail,
          discoveryNote: ov.guideMessage || r.discoveryNote,
        };
      }),
    [activeHire.department, state],
  );

  const nextUndiscoveredRoom = useMemo(() => {
    const visited = new Set(activeHire.discoveredSpaces);
    for (const id of FIRST_DAY_TOUR_ORDER) {
      if (!visited.has(id)) {
        const found = resolvedRooms.find((r) => r.id === id);
        if (found) return found;
      }
    }
    return null;
  }, [activeHire.discoveredSpaces, resolvedRooms]);

  const selectedRoom =
    resolvedRooms.find((r) => r.id === selectedRoomId) ??
    resolvedRooms[0] ??
    SPACE_ROOMS[0]!;
  const currentRoom = resolvedRooms.find(
    (r) => r.waypointId === currentWaypointId,
  );
  const residentMember = useMemo(
    () =>
      selectedRoom.npcId
        ? (state.preboardingConfig.teamMembers.find(
            (m) => m.id === selectedRoom.npcId,
          ) ?? null)
        : null,
    [selectedRoom.npcId, state.preboardingConfig.teamMembers],
  );

  const roomActivities = useMemo(
    () =>
      selectedRoom.zoneId
        ? activeHire.assignedActivities.filter(
            (a) => a.required && a.zoneId === selectedRoom.zoneId,
          )
        : [],
    [activeHire.assignedActivities, selectedRoom.zoneId],
  );

  const { next, allRequiredDone, requiredDone, requiredTotal } = useOnboardingPlan(state, activeHire);
  const nextAct = next
    ? activeHire.assignedActivities.find((activity) => activity.id === next.activityId)
    : null;
  const recommendedRoom = useMemo(
    () =>
      nextAct
        ? (SPACE_ROOMS.find((r) => r.zoneId === nextAct.zoneId) ??
          SPACE_ROOMS[0]!)
        : SPACE_ROOMS[0]!,
    [nextAct],
  );

  const handleStopGuide = useCallback(() => {
    stopTimer();
    setAccompanying(false);
    setActiveRouteIds([]);
  }, [stopTimer]);

  const nextActIsAuditorium = nextAct?.zoneId === "auditorium";

  // Highlight the next HQ room the employee should head to (from explicit ?target= or next required onboarding activity)
  const highlightedRoom = useMemo<SpaceRoom | null>(() => {
    if (targetSpotParam) {
      const explicit = resolvedRooms.find(
        (r) => r.id === targetSpotParam || r.zoneId === targetSpotParam,
      );
      if (explicit) {
        const hasPendingInExplicit =
          !explicit.zoneId ||
          activeHire.assignedActivities.some(
            (a) =>
              a.required &&
              a.zoneId === explicit.zoneId &&
              !activeHire.completions[a.id],
          );
        if (hasPendingInExplicit) return explicit;
      }
    }
    if (nextAct && nextAct.zoneId !== "auditorium") {
      return (
        resolvedRooms.find((r) => r.zoneId === nextAct.zoneId) ?? null
      );
    }
    return null;
  }, [
    activeHire.assignedActivities,
    activeHire.completions,
    nextAct,
    resolvedRooms,
    targetSpotParam,
  ]);

  const highlightedMissionTitle = useMemo<string | null>(() => {
    if (!highlightedRoom) return null;
    if (nextAct && highlightedRoom.zoneId === nextAct.zoneId) {
      return nextAct.title;
    }
    const pendingInRoom = highlightedRoom.zoneId
      ? activeHire.assignedActivities.find(
          (a) =>
            a.required &&
            a.zoneId === highlightedRoom.zoneId &&
            !activeHire.completions[a.id],
        )
      : null;
    return pendingInRoom?.title ?? null;
  }, [
    activeHire.assignedActivities,
    activeHire.completions,
    highlightedRoom,
    nextAct,
  ]);

  const handleConfirmGuide = useCallback(() => {
    setConsentModalOpen(false);
    setAccompanying(true);
    if (nextActIsAuditorium) {
      handleEnterAuditoriumPortal();
      return;
    }
    walkToWaypoint(recommendedRoom.waypointId, {
      keepGuide: true,
      targetRoom: recommendedRoom,
      openDrawer: true,
    });
  }, [
    handleEnterAuditoriumPortal,
    nextActIsAuditorium,
    recommendedRoom,
    walkToWaypoint,
  ]);

  useEffect(() => {
    setSpaceBridge({
      isGuided: accompanying,
      isFirstVisit,
      currentRoomLabel: currentRoom?.label ?? "중앙 복도",
      recommendedRoomLabel: nextActIsAuditorium
        ? "가상 대강의장"
        : recommendedRoom.label,
      recommendedMissionTitle: nextAct?.title ?? null,
      canRequestGuide: Boolean(nextAct) && !accompanying,
      onRequestConsent: () => setConsentModalOpen(true),
      onStopGuide: handleStopGuide,
    });
    return () => setSpaceBridge(null);
  }, [
    accompanying,
    currentRoom?.label,
    handleStopGuide,
    isFirstVisit,
    nextAct,
    nextActIsAuditorium,
    recommendedRoom.label,
    setSpaceBridge,
  ]);

  const activeMission = useMemo(
    () =>
      activeMissionId
        ? (activeHire.assignedActivities.find(
            (a) => a.id === activeMissionId,
          ) ?? null)
        : null,
    [activeHire.assignedActivities, activeMissionId],
  );

  const activeMissionRoomLabel = useMemo(() => {
    if (!activeMission) return selectedRoom.label;
    const room = SPACE_ROOMS.find((r) => r.zoneId === activeMission.zoneId);
    return room?.label ?? selectedRoom.label;
  }, [activeMission, selectedRoom.label]);

  const restoreSpaceFocusAfterModal = useCallback((): boolean => {
    const shell = shellRef.current;
    if (!shell) return false;
    const targetActivityId = restoreMissionFocusIdRef.current;
    const targetBtn = targetActivityId
      ? shell.querySelector<HTMLElement>(
          `[data-mission-trigger="${targetActivityId}"]`,
        )
      : null;
    const fallback =
      targetBtn ??
      shell.querySelector<HTMLElement>('[data-drawer-close="true"]') ??
      shell.querySelector<HTMLElement>(".vo-hud-btn");
    if (fallback && typeof fallback.focus === "function") {
      fallback.focus({ preventScroll: true });
      return true;
    }
    return false;
  }, []);

  if (!activeHire.spaceEnabled) {
    return (
      <section className="pb-editorial-section">
        <div className="pb-section-header">
          <span className="pb-eyebrow">2.5D VIRTUAL OFFICE</span>
          <h1>표준 온보딩 여정으로 배정되어 있어요</h1>
          <p>
            현재 {activeHire.name}님의 여정은 일반 온보딩 중심으로 운영 중이며,
            모든 필수 교육과 실무 활동을 온보딩 여정 지도에서 바로 완료할 수
            있습니다.
          </p>
          <div className="em-home-actions">
            <Link to="/employee/journey" className="btn btn-primary">
              온보딩 여정 지도로 이동 →
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const visibleDrawer = drawerOpen && !activeMission;

  return (
    <div
      ref={shellRef}
      className={`vo-fullscreen-shell ${visibleDrawer ? "vo-has-drawer" : ""} ${activeMission ? "vo-mission-active" : ""}`}
      data-drawer-open={visibleDrawer ? "true" : "false"}
      data-mission-open={activeMission ? "true" : "false"}
    >
      {/* FULL-VIEWPORT 2.5D VIRTUAL OFFICE CAMERA STAGE (Preserved live beneath mission popup) */}
      <div
        className="vo-stage-surface"
        aria-hidden={Boolean(activeMission)}
        inert={Boolean(activeMission)}
      >
        <SpaceMap
          ref={mapRef}
          hire={activeHire}
          teamMembers={state.preboardingConfig.teamMembers}
          rooms={resolvedRooms}
          currentWaypointId={currentWaypointId}
          selectedRoomId={drawerOpen ? selectedRoomId : null}
          highlightedRoomId={highlightedRoom?.id ?? null}
          highlightedMissionTitle={highlightedMissionTitle}
          activeRouteIds={activeRouteIds}
          accompanying={accompanying}
          isMoving={activeRouteIds.length > 0}
          onSelectRoom={(room) =>
            walkToWaypoint(room.waypointId, {
              keepGuide: accompanying,
              targetRoom: room,
              openDrawer: true,
            })
          }
          onWalkToWaypoint={(wpId) =>
            walkToWaypoint(wpId, { keepGuide: accompanying, openDrawer: false })
          }
          onEnterAuditoriumPortal={handleEnterAuditoriumPortal}
          auditoriumPending={hasPendingAuditorium}
          auditoriumRecommended={Boolean(nextActIsAuditorium)}
          enteringPortal={enteringPortal}
          onZoomChange={setZoomLevel}
        />
      </div>

      {enteringPortal && (
        <div className="vo-portal-toast" role="status" aria-live="polite">
          가상 대강의장으로 이동하고 있어요...
        </div>
      )}

      {/* TOP-LEFT FLOATING HUD (Minimal Space Context + Quick Jump + Back to Journey) */}
      <div
        className="vo-hud-tl"
        aria-label="가상 오피스 현재 위치 및 이동"
        aria-hidden={Boolean(activeMission)}
        inert={Boolean(activeMission)}
      >
        <Link
          to="/employee/journey"
          className="vo-hud-pill vo-hud-back"
          aria-label="온보딩 여정 지도로 돌아가기"
        >
          ← 여정 지도
        </Link>

        <div className="vo-hud-pill vo-hud-location">
          <strong>{state.companyName}</strong>
          <span aria-hidden="true">·</span>
          <span>{currentRoom?.shortTag ?? "중앙 복도"}</span>
        </div>

        <div className="vo-hud-pill vo-hud-metric">
          탐방 <strong>{activeHire.discoveredSpaces.length}/{resolvedRooms.length}</strong>
        </div>

        <div className="vo-quick-wrap">
          <button
            type="button"
            className={`vo-hud-pill vo-hud-btn ${quickMenuOpen ? "active" : ""}`}
            onClick={() => setQuickMenuOpen((v) => !v)}
            aria-expanded={quickMenuOpen}
            aria-label="공간 빠른 이동 메뉴"
          >
            빠른 이동 ▾
          </button>

          {quickMenuOpen && (
            <div className="vo-quick-dropdown" role="menu">
              <div className="vo-quick-route-head">
                <span>오피스 첫날 추천 동선</span>
                <span>{activeHire.discoveredSpaces.length}/{resolvedRooms.length}</span>
              </div>
              {FIRST_DAY_TOUR_ORDER.map((id, idx) => {
                const room = resolvedRooms.find((r) => r.id === id);
                if (!room) return null;
                const pendingCount = room.zoneId
                  ? activeHire.assignedActivities.filter(
                      (a) =>
                        a.required &&
                        a.zoneId === room.zoneId &&
                        !activeHire.completions[a.id],
                    ).length
                  : 0;
                const isHere = currentRoom?.id === room.id;
                const visited = activeHire.discoveredSpaces.includes(room.id);
                return (
                  <button
                    key={room.id}
                    type="button"
                    role="menuitem"
                    className={`vo-quick-item ${isHere ? "here" : ""}`}
                    onClick={() => {
                      setQuickMenuOpen(false);
                      walkToWaypoint(room.waypointId, {
                        keepGuide: accompanying,
                        targetRoom: room,
                        openDrawer: true,
                      });
                    }}
                  >
                    <span className="vo-quick-item-left">
                      <span
                        className={`vo-quick-check${visited ? " is-done" : ""}`}
                        aria-hidden="true"
                      >
                        {visited ? "✓" : idx + 1}
                      </span>
                      <span>{room.label}</span>
                    </span>
                    {highlightedRoom?.id === room.id ? (
                      <span className="pill pill-brand">다음</span>
                    ) : pendingCount > 0 ? (
                      <span className="vo-chip-dot">{pendingCount}</span>
                    ) : isHere ? (
                      <span className="pill pill-brand">현재</span>
                    ) : null}
                  </button>
                );
              })}
              <div className="vo-quick-sep" role="separator" />
              <Link
                to="/employee/space/auditorium"
                role="menuitem"
                className="vo-quick-item vo-quick-auditorium"
                onClick={() => setQuickMenuOpen(false)}
              >
                <span>가상 대강의장</span>
                <span className="pill pill-brand">이동 ↗</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* TOP-RIGHT FLOATING MAP CONTROLS */}
      <div
        className="vo-hud-tr"
        aria-label="지도 확대 축소 및 동행 조작"
        aria-hidden={Boolean(activeMission)}
        inert={Boolean(activeMission)}
      >
        <div className="vo-map-toolbar">
          <button
            type="button"
            className="vo-tool-btn"
            onClick={() => mapRef.current?.zoomOut()}
            aria-label="지도 축소"
            title="축소"
          >
            −
          </button>
          <span className="vo-zoom-readout">
            {Math.round(zoomLevel * 100)}%
          </span>
          <button
            type="button"
            className="vo-tool-btn"
            onClick={() => mapRef.current?.zoomIn()}
            aria-label="지도 확대"
            title="확대"
          >
            +
          </button>
          <span className="vo-tool-sep" aria-hidden="true" />
          <button
            type="button"
            className="vo-tool-btn vo-tool-text"
            onClick={() => mapRef.current?.resetView()}
          >
            전체 보기
          </button>
          <button
            type="button"
            className="vo-tool-btn vo-tool-text"
            onClick={() => mapRef.current?.centerOnAvatar()}
          >
            내 위치
          </button>
        </div>

        {accompanying ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm vo-hud-guide-btn"
            onClick={handleStopGuide}
          >
            동행 중단
          </button>
        ) : (
          nextAct && (
            <button
              type="button"
              className="btn btn-primary btn-sm vo-hud-guide-btn"
              onClick={() => setConsentModalOpen(true)}
            >
              Guide 동행
            </button>
          )
        )}
      </div>

      {/* BOTTOM-LEFT SUBTLE HINT BAR */}
      <div className="vo-hud-bl" aria-hidden="true">
        바닥 클릭 · 방향키/WASD 이동 · 드래그/휠 확대·축소 · 공간 핀 클릭
      </div>

      {/* BOTTOM-CENTER NEXT DESTINATION OR COMPLETION CELEBRATION BAR */}
      {!visibleDrawer && !activeMission && (highlightedRoom || nextActIsAuditorium) ? (
        <div
          className="vo-next-target-bar"
          role="region"
          aria-label="다음 이동 위치 안내"
        >
          <span className="vo-next-target-dot" aria-hidden="true" />
          <div className="vo-next-target-text">
            <span className="vo-next-target-kicker">다음 이동 위치</span>
            <strong>
              {highlightedRoom
                ? highlightedRoom.shortTag
                : "가상 대강의장"}
            </strong>
            {(highlightedMissionTitle || (nextActIsAuditorium && nextAct?.title)) && (
              <span className="vo-next-target-mission">
                · {highlightedMissionTitle ?? nextAct?.title}
              </span>
            )}
          </div>
          <button
            type="button"
            className="vo-next-target-btn"
            onClick={() => {
              if (highlightedRoom) {
                walkToWaypoint(highlightedRoom.waypointId, {
                  keepGuide: accompanying,
                  targetRoom: highlightedRoom,
                  openDrawer: true,
                });
              } else {
                handleEnterAuditoriumPortal();
              }
            }}
          >
            {highlightedRoom
              ? `${highlightedRoom.shortTag}으로 이동 →`
              : "대강의장 이동 →"}
          </button>
        </div>
      ) : !visibleDrawer && !activeMission && allRequiredDone ? (
        <div
          className="vo-next-target-bar vo-next-target-celebrate"
          role="status"
          aria-live="polite"
        >
          <span aria-hidden="true" style={{ fontSize: "1.05rem", flex: "none" }}>
            🎉
          </span>
          <div className="vo-next-target-text">
            <span className="vo-next-target-kicker vo-next-target-kicker-gold">
              온보딩 완주 축하
            </span>
            <strong>모든 필수 온보딩을 완료하셨습니다!</strong>
            <span className="vo-next-target-mission">
              · {requiredDone}/{requiredTotal} 수료
            </span>
          </div>
          <Link
            to="/employee/journey?leg=finish"
            className="vo-next-target-btn vo-next-target-btn-gold"
          >
            완주 여정 보기 →
          </Link>
        </div>
      ) : null}

      {/* ON-DEMAND SLIDE-OVER ROOM DETAIL DRAWER (Hidden while in-office mission popup is open!) */}
      {visibleDrawer && (
        <aside
          className="vo-floating-drawer"
          aria-label="선택된 오피스 공간 상세 정보"
        >
          <div className="vo-floating-drawer-head">
            <div>
              <span className="pb-eyebrow">{selectedRoom.subtitle}</span>
              <h2>{selectedRoom.label}</h2>
            </div>
            <button
              type="button"
              className="guide-icon-btn"
              data-drawer-close="true"
              onClick={() => setDrawerOpen(false)}
              aria-label="공간 상세 패널 닫기"
              title="닫기 (Esc)"
            >
              ×
            </button>
          </div>

          <p className="vo-drawer-desc">{selectedRoom.detail}</p>

          <div className="vo-discovery-box">
            <span className="vo-box-label">공간 역할 · 문화 노트</span>
            <p>{normalizeRelationLabel(selectedRoom.discoveryNote)}</p>
          </div>

          {residentMember && (
            <div className="vo-npc-card">
              <img
                src={residentMember.photo}
                alt={residentMember.name}
                className="vo-npc-card-photo"
              />
              <div>
                <div className="pb-doc-title-line">
                  <strong>{residentMember.name}</strong>
                  <span className="pill pill-brand">
                    {normalizeRelationLabel(residentMember.relation)}
                  </span>
                </div>
                <p className="vo-npc-card-role">{residentMember.jobTitle}</p>
                <p className="vo-npc-card-quote">
                  “{residentMember.helpWhen} 편하게 들러 주세요.”
                </p>
              </div>
            </div>
          )}

          <div className="studio-hq-route-bar">
            {nextUndiscoveredRoom ? (
              <>
                <span>
                  첫날 탐방 <strong>{activeHire.discoveredSpaces.length}/{resolvedRooms.length}</strong> · 다음: {nextUndiscoveredRoom.shortTag}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    walkToWaypoint(nextUndiscoveredRoom.waypointId, {
                      keepGuide: accompanying,
                      targetRoom: nextUndiscoveredRoom,
                      openDrawer: true,
                    })
                  }
                >
                  이동 →
                </button>
              </>
            ) : (
              <span>
                <strong>✓ 오피스 {resolvedRooms.length}개 공간 탐방 완료</strong>
              </span>
            )}
          </div>

          <div className="vo-mission-section">
            <div className="vo-mission-head">
              <strong>이 공간의 온보딩 미션</strong>
              {!isHireAssigned(activeHire) && (
                <span className="pill pill-neutral">여정 배정 대기</span>
              )}
            </div>

            {roomActivities.length === 0 ? (
              <p className="vo-empty-mission">
                이 공간은 회사 문화와 동료를 만나는 자유 탐험 구역이에요. 다른
                공간 핀을 눌러 실무 미션을 확인해 보세요.
              </p>
            ) : (
              <div className="vo-mission-list">
                {roomActivities.map((act) => {
                  const done = Boolean(activeHire.completions[act.id]);
                  const cp =
                    state.learningCheckpoints[
                      checkpointKey(activeHire.id, act.id)
                    ];
                  const hasCheckpoint =
                    !done &&
                    Boolean(cp) &&
                    cp!.assignedJourneyVersion ===
                      (activeHire.assignedJourneyVersion ?? 0) &&
                    cp!.stepIndex > 0;
                  return (
                    <div key={act.id} className="vo-mission-item">
                      <div className="pb-doc-title-line">
                        <span
                          className={`pill ${act.required ? "pill-brand" : "pill-neutral"}`}
                        >
                          {act.required ? "필수" : "선택"}
                        </span>
                        {done && (
                          <span className="pill pill-success">완료</span>
                        )}
                        {hasCheckpoint && (
                          <span className="pill pill-info">
                            진행 중 ({cp!.stepIndex + 1}단계 이어하기)
                          </span>
                        )}
                      </div>
                      <h3>{normalizeRelationLabel(act.title)}</h3>
                      <p>
                        {stageLabel(act.stageId)} ·{" "}
                        {contentKindLabel(act.kind)}
                      </p>
                      <button
                        type="button"
                        data-mission-trigger={act.id}
                        onClick={() => {
                          setQuickMenuOpen(false);
                          restoreMissionFocusIdRef.current = act.id;
                          setActiveMissionId(act.id);
                        }}
                        className={`btn btn-sm ${done ? "btn-secondary" : "btn-primary"}`}
                      >
                        {done
                          ? "미션 복습하기"
                          : hasCheckpoint
                            ? "이 공간에서 이어서 진행 →"
                            : "이 공간에서 미션 시작 →"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      )}

      {/* EMP-007: In-Office Interactive Mission Popup (Preserves Live Office Background, Zoom & Avatar) */}
      {activeMission && (
        <SpaceMissionModal
          activityId={activeMission.id}
          contentKind={activeMission.kind}
          roomLabel={activeMissionRoomLabel}
          onClose={() => setActiveMissionId(null)}
          onRestoreFocus={restoreSpaceFocusAfterModal}
        />
      )}

      {/* Explicit Guide Accompaniment Consent Modal */}
      {consentModalOpen && (
        <div
          className="pb-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Studio Guide 동행 동의"
          onClick={() => setConsentModalOpen(false)}
        >
          <div
            className="pb-modal pb-modal-compact"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pb-modal-head">
              <div className="pb-modal-person">
                <GuideCharacter mood="guiding" size={52} />
                <div>
                  <span className="pb-eyebrow">GUIDE ACCOMPANIMENT</span>
                  <h3>Studio Guide가 함께 이동할까요?</h3>
                </div>
              </div>
            </div>
            <p className="pb-modal-desc">
              다음 추천 공간인 <strong>{recommendedRoom.label}</strong>
              {nextAct ? ` (${nextAct.title})` : ""}까지 열린 복도 경로를 따라
              함께 안내해 드립니다. 동행은 언제든 중단할 수 있으며, 미션 시작은
              직접 선택하실 수 있어요.
            </p>
            <div className="pb-modal-foot">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConsentModalOpen(false)}
              >
                직접 둘러볼게요
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleConfirmGuide}
              >
                동의하고 동행 시작
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
