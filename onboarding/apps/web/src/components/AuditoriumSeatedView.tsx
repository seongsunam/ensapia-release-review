import { useEffect, useRef, useState } from "react";
import type { AuditoriumSeat, AuditoriumSession } from "../demo/auditoriumMap";
import type { LearningContent } from "../demo/contracts";
import { IconCheck } from "./Icons";

/** Presentation screen ratio (16:9) and the space reserved around it. */
const SCREEN_ASPECT = 16 / 9;
const HUD_RESERVE = 88; // floating top HUD pills (matches .aud-presentation-column padding-top + gap)
const PLAYER_RESERVE = 116; // player bar + gaps + bottom breathing room
const SCREEN_MAX_WIDTH = 1120;
const GUIDE_SAFE_MARGIN = 340; // keeps centered player bar clear of bottom-right Guide FAB on 1280-1440px

interface AuditoriumSeatedViewProps {
  companyName: string;
  programTitle: string;
  assignedSeat: AuditoriumSeat;
  sessions: AuditoriumSession[];
  sessionIndex: number;
  content: LearningContent | null;
  canComplete: boolean;
  canCompleteReason: string | null;
  showCompletionControl?: boolean | undefined;
  firstMissingRequiredIndex?: number | null | undefined;
  missionSessionIndex?: number | null | undefined;
  practiceDone: boolean;
  isCompleted: boolean;
  completedAt: string | null;
  isReviewMode: boolean;
  onSelectSession: (idx: number) => void;
  onOpenPracticeModal: () => void;
  onCompleteEducation: () => void;
  nextActivityTitle: string | null;
  continueLabel?: string | undefined;
  onContinue: () => void;
}

export function AuditoriumSeatedView({
  companyName,
  programTitle,
  assignedSeat,
  sessions,
  sessionIndex,
  content,
  canComplete,
  canCompleteReason,
  showCompletionControl,
  firstMissingRequiredIndex = null,
  missionSessionIndex = null,
  practiceDone,
  isCompleted,
  completedAt,
  isReviewMode,
  onSelectSession,
  onOpenPracticeModal,
  onCompleteEducation,
  nextActivityTitle,
  continueLabel,
  onContinue,
}: AuditoriumSeatedViewProps) {
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [vpSize, setVpSize] = useState({ width: 1440, height: 836 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [materialsOpen, setMaterialsOpen] = useState(false);

  const currentSession = sessions[sessionIndex] ?? sessions[0]!;

  useEffect(() => {
    const el = stageWrapRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setVpSize({ width: rect.width, height: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setIsPlaying(false);
  }, [sessionIndex]);

  const lastIndex = sessions.length - 1;
  const goPrev = () => onSelectSession(Math.max(0, sessionIndex - 1));
  const goNext = () => onSelectSession(Math.min(lastIndex, sessionIndex + 1));

  // Esc closes materials; ← / → move between sessions like a slide player.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (materialsOpen) setMaterialsOpen(false);
        return;
      }
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        tag === "VIDEO" ||
        target?.isContentEditable ||
        target?.closest('[role="dialog"]')
      ) {
        return;
      }
      if (document.querySelector('[aria-modal="true"]')) return;
      e.preventDefault();
      if (e.key === "ArrowLeft") {
        onSelectSession(Math.max(0, sessionIndex - 1));
      } else {
        onSelectSession(Math.min(lastIndex, sessionIndex + 1));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lastIndex, materialsOpen, onSelectSession, sessionIndex]);

  const isMobile = vpSize.width <= 900;

  // Largest readable 16:9 screen that leaves room for the HUD, player bar, and bottom-right Guide button.
  const screenW = Math.max(
    320,
    Math.min(
      vpSize.width - GUIDE_SAFE_MARGIN,
      vpSize.width * 0.8,
      (vpSize.height - HUD_RESERVE - PLAYER_RESERVE) * SCREEN_ASPECT,
      SCREEN_MAX_WIDTH,
    ),
  );
  const screenH = screenW / SCREEN_ASPECT;

  function toggleVideoPlayback() {
    const activeVideo = videoRef.current;
    if (!activeVideo) return;
    if (activeVideo.paused) {
      activeVideo
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      activeVideo.pause();
      setIsPlaying(false);
    }
  }

  function renderCompletionControl() {
    const resolvedMissionIdx =
      missionSessionIndex ??
      (() => {
        const idx = sessions.findIndex((item) => item.format === "mission");
        return idx >= 0 ? idx : null;
      })();

    return (
      <div className="aud-led-complete-bar" data-aud-complete-bar="true">
        {isCompleted ? (
          <>
            <span className="aud-led-done-pill">
              <IconCheck size={13} />{" "}
              {isReviewMode
                ? `이수 완료됨 (${completedAt ?? "기록 유지"})`
                : "공통교육 이수 완료"}
            </span>
            <div className="aud-led-complete-btns">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onContinue}
              >
                {continueLabel ??
                  (nextActivityTitle
                    ? `다음 · ${nextActivityTitle}`
                    : "여정 지도 보기")}{" "}
                →
              </button>
            </div>
          </>
        ) : !canComplete ? (
          <div className="aud-led-blocked-box">
            <span>{canCompleteReason}</span>
            {firstMissingRequiredIndex !== null ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onSelectSession(firstMissingRequiredIndex)}
              >
                미확인 필수 세션으로 이동 →
              </button>
            ) : !practiceDone && resolvedMissionIdx !== null ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onSelectSession(resolvedMissionIdx)}
              >
                실무 판단 세션으로 이동 →
              </button>
            ) : null}
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-sm aud-led-cta"
            data-aud-complete-btn="true"
            onClick={onCompleteEducation}
          >
            공통교육 완료 기록하기 ✓
          </button>
        )}
      </div>
    );
  }

  function renderLedContent(isLarge: boolean) {
    const s = currentSession;
    const shouldShowCompletion =
      showCompletionControl ??
      (sessionIndex === sessions.length - 1 || s.format === "summary");

    return (
      <div
        className={`aud-led-inner ${isLarge ? "aud-led-large" : "aud-led-in-bezel"}`}
      >
        <div className="aud-led-header">
          <div className="aud-led-brand">
            <span className="aud-led-dot" aria-hidden="true" />
            <span>{companyName}</span>
            <span className="aud-led-sep">·</span>
            <span>{s.code}</span>
          </div>
          <span className="aud-led-step-badge">
            {sessionIndex + 1} / {sessions.length}
          </span>
        </div>

        {s.format === "video" ? (
          <div className="aud-led-video-layout">
            <div className="aud-led-video-frame">
              <video
                ref={videoRef}
                src={s.videoSrc}
                className="aud-led-video"
                playsInline
                controls={isLarge}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
              />
              {!isPlaying && !isLarge && (
                <button
                  type="button"
                  className="aud-led-play-overlay"
                  onClick={toggleVideoPlayback}
                  aria-label="환영 영상 재생"
                >
                  <span className="aud-led-play-circle">▶</span>
                  <span>환영 영상 재생</span>
                </button>
              )}
              {showCaptions && s.transcript && s.transcript[0] && (
                <div className="aud-led-caption" role="status">
                  {s.transcript[0]}
                </div>
              )}
            </div>
            <div className="aud-led-video-meta">
              <h3>{s.headline}</h3>
              {isLarge && <p>{s.leadCopy}</p>}
            </div>
            {shouldShowCompletion && renderCompletionControl()}
          </div>
        ) : s.format === "mission" ? (
          <div className="aud-led-slide-layout">
            <span className="aud-led-kicker">{s.title}</span>
            <h3>{s.headline}</h3>
            <ul className="aud-led-bullets">
              {s.bullets.slice(0, 3).map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
            <div className="aud-led-mission-bar">
              {practiceDone || isCompleted ? (
                <span className="aud-led-done-pill">
                  <IconCheck size={13} /> 상황별 실무 판단 완료
                </span>
              ) : (
                <span className="aud-led-req-pill">
                  실무 판단 미션 참여 필요
                </span>
              )}
              <button
                type="button"
                className="btn btn-primary btn-sm aud-led-cta"
                data-aud-practice-trigger="true"
                onClick={onOpenPracticeModal}
              >
                {practiceDone || isCompleted
                  ? "실무 판단 다시 보기"
                  : "실무 판단 미션 시작 →"}
              </button>
            </div>
            {shouldShowCompletion && renderCompletionControl()}
          </div>
        ) : s.format === "summary" ? (
          <div className="aud-led-slide-layout">
            <span className="aud-led-kicker">{s.title}</span>
            <h3>{s.headline}</h3>
            <ul className="aud-led-bullets">
              {s.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
            {shouldShowCompletion && renderCompletionControl()}
          </div>
        ) : (
          <div className="aud-led-slide-layout">
            <span className="aud-led-kicker">{s.title}</span>
            <h3>{s.headline}</h3>
            {s.cards ? (
              <div className="aud-led-cards">
                {s.cards.map((c, i) => (
                  <div key={i} className="aud-led-card">
                    <strong>{c.title}</strong>
                    <p>{c.detail}</p>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="aud-led-bullets">
                {s.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
            {shouldShowCompletion && renderCompletionControl()}
          </div>
        )}
      </div>
    );
  }

  const progressPct = Math.round(((sessionIndex + 1) / sessions.length) * 100);

  const playerBar = (
    <div
      className="aud-player"
      role="toolbar"
      aria-label="대강의장 교육 진행 조작 (← → 키로 세션 이동)"
      style={isMobile ? undefined : { width: `${screenW}px` }}
    >
      <button
        type="button"
        className="aud-player-nav"
        disabled={sessionIndex === 0}
        onClick={goPrev}
        aria-label="이전 세션"
      >
        ‹<span className="aud-player-nav-label"> 이전</span>
      </button>

      <div className="aud-player-track">
        <div className="aud-player-meta">
          <strong>
            세션 {sessionIndex + 1}/{sessions.length}
          </strong>
          <span className="aud-player-title">{currentSession.title}</span>
          {currentSession.durationLabel && (
            <span className="aud-player-sub">
              · {currentSession.durationLabel}
            </span>
          )}
        </div>
        <div
          className="aud-player-segments"
          role="tablist"
          aria-label={`세션 목차 · 진행 ${progressPct}%`}
        >
          {sessions.map((s) => {
            const active = s.index === sessionIndex;
            const visited = s.index < sessionIndex || isCompleted;
            return (
              <button
                key={s.code}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`${s.code} ${s.title}`}
                title={`${s.code} · ${s.title}`}
                className={`aud-player-seg ${active ? "is-active" : ""} ${visited ? "is-done" : ""}`}
                onClick={() => onSelectSession(s.index)}
              >
                <span className="aud-player-seg-bar" aria-hidden="true" />
                <span className="aud-player-seg-num">{s.index + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        className="aud-player-next"
        disabled={sessionIndex >= lastIndex}
        onClick={goNext}
        aria-label="다음 세션"
      >
        {sessionIndex >= lastIndex ? "마지막 세션" : "다음 세션 ›"}
      </button>

      <div className="aud-player-tools">
        {currentSession.format === "video" && (
          <button
            type="button"
            className="aud-player-tool"
            onClick={toggleVideoPlayback}
            aria-label={isPlaying ? "영상 일시정지" : "영상 재생"}
          >
            {isPlaying ? "❚❚" : "▶"}
          </button>
        )}
        {currentSession.format === "video" && (
          <button
            type="button"
            className={`aud-player-tool ${showCaptions ? "is-on" : ""}`}
            onClick={() => setShowCaptions((v) => !v)}
            aria-pressed={showCaptions}
          >
            자막
          </button>
        )}
        <button
          type="button"
          className={`aud-player-tool ${materialsOpen ? "is-on" : ""}`}
          onClick={() => setMaterialsOpen((v) => !v)}
          aria-pressed={materialsOpen}
          aria-label="교육 자료 및 텍스트 열기"
        >
          자료
        </button>
      </div>
    </div>
  );

  return (
    <div
      ref={stageWrapRef}
      className={`aud-seated-shell ${isMobile ? "is-mobile" : "is-presentation"}`}
    >
      {isMobile ? (
        /* Mobile: atmospheric header + full-width readable screen */
        <div className="aud-mobile-seated">
          <div className="aud-mobile-hero-strip">
            <img
              src="/onboarding/media/studio-spaces/auditorium.png"
              alt={`${companyName} 대강의장 착석 시점`}
            />
            <div className="aud-mobile-seat-tag">
              좌석 <strong>{assignedSeat.id}</strong> 착석 중 · {programTitle}
            </div>
          </div>
          <div className="aud-mobile-screen-card">{renderLedContent(true)}</div>
        </div>
      ) : (
        /* Desktop: the stage screen is brought forward as a large readable 16:9 presentation */
        <>
          <img
            src="/onboarding/media/studio-spaces/auditorium.png"
            alt={`${companyName} 대강의장 ${assignedSeat.id} 좌석 착석 시점`}
            className="aud-presentation-bg"
            draggable={false}
          />
          <div className="aud-presentation-column">
            <div
              className="aud-presentation-screen"
              role="region"
              aria-label={`${programTitle} 대형 스크린 — ${currentSession.code} ${currentSession.title}`}
              style={{ width: `${screenW}px`, height: `${screenH}px` }}
            >
              {renderLedContent(true)}
            </div>
            {playerBar}
          </div>
        </>
      )}

      {isMobile && playerBar}

      {/* On-Demand Educational Materials & Transcript Drawer */}
      {materialsOpen && (
        <aside
          className="vo-floating-drawer aud-materials-drawer"
          aria-label="대강의장 교육 자료 및 자막"
        >
          <div className="vo-floating-drawer-head">
            <div>
              <span className="pb-eyebrow">AUDITORIUM MATERIALS</span>
              <h2>교육 자료 · 텍스트</h2>
            </div>
            <button
              type="button"
              className="guide-icon-btn"
              onClick={() => setMaterialsOpen(false)}
              aria-label="교육 자료 닫기"
            >
              ×
            </button>
          </div>
          <p className="vo-drawer-desc">
            기준 자료:{" "}
            <strong>
              {content?.sourceTitle ?? "ENSAPIA 공통교육 핸드북"}
            </strong>
          </p>

          <div className="vo-discovery-box">
            <span className="vo-box-label">
              {currentSession.code} · {currentSession.title}
            </span>
            <p>{currentSession.leadCopy}</p>
          </div>

          {currentSession.transcript && (
            <div className="aud-mat-block">
              <strong>환영 영상 자막 전문</strong>
              <ul>
                {currentSession.transcript.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="aud-mat-block">
            <strong>핵심 요약 포인트</strong>
            <ul>
              {currentSession.bullets.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        </aside>
      )}
    </div>
  );
}
