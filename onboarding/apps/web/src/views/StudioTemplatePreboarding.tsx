import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useGuide } from "../components/GuideContext";
import { StudioCampusGuide } from "../components/StudioCampusGuide";
import {
  StudioFirstDayBringList,
  StudioPreboardingDocuments,
} from "../components/StudioPreboardingDocuments";
import {
  StudioWelcomePass,
  StudioPreboardingShell,
  StudioStepNav,
} from "../components/StudioPreboardingShell";
import { StudioCollegePeople } from "../components/StudioCollegePeople";
import { StudioBenefitDetails } from "../components/StudioBenefitDetails";
import { StudioWorkToolsGuide } from "../components/StudioWorkToolsGuide";
import { StudioHelloHub, type HelloTab } from "../components/StudioHelloHub";
import { StudioPreboardingFaq } from "../components/StudioPreboardingFaq";
import { MessageCenter, NotificationBell } from "../components/PreboardingSocial";
import { toHireRef } from "../components/useSocial";
import type { MessageTopic, NotificationTarget } from "../demo/preboarding-social";
import { StudioOrganizationChart } from "../components/StudioUniversityOverview";
import "../styles-studio-template-base.css";
import "../styles-studio-template.css";
import "../studio-preboarding-v2.css";
import { StudioOfferLetter } from "../components/StudioOfferLetter";
import { StudioOnboardingSchedule } from "../components/StudioOnboardingSchedule";
import { StudioWelcomeConfetti } from "../components/StudioWelcomeConfetti";
import { StudioWelcomeGift } from "../components/StudioWelcomeGift";
import { StudioBrand } from "../components/StudioBrand";
import {
  ENSAPIA_BRAND,
  ENSAPIA_COMPANY_FACTS,
  ENSAPIA_CORE_VALUES_AND_WORK_CODE,
  ENSAPIA_CULTURE_VIDEO,
  ENSAPIA_GUIDE_COPY,
  ENSAPIA_SERVICE_MODEL,
  ENSAPIA_PRACTICE_AREAS,
  type CoreValueGroup,
} from "../demo/ensapia-content";
import {
  derivePreboardingStatus,
  PREBOARDING_STEP_LABELS,
} from "../demo/preboarding-status";
import {
  buildChapterView,
  isPreboardingChapterId,
  markPreboardingChapterRead,
  PREBOARDING_CHAPTERS,
  preboardingChapterKey,
  readPreboardingChapters,
  type PreboardingChapterId,
} from "../demo/preboarding-chapters";
import { adminSite, hireArrival } from "../demo/adminOperations";
import { useDemo } from "../demo/store";
import "../components/studio-preboarding-chapters.css";

export function EmployeePreboardingView() {
  const {
    state,
    activeHire,
    setPreboardingStep,
    completePreboardingStep,
    acceptOffer,
    startOnboardingPhase,
    clearNotice,
    commitAdminOperations,
  } = useDemo();
  const navigate = useNavigate();
  const { setMinimized, setExpanded } = useGuide();

  const arrival = hireArrival(state, activeHire);
  const config = {
    ...state.preboardingConfig,
    firstDayLocation: arrival.location,
    firstDayTime: arrival.time,
  };
  const branding = adminSite(state);
  const notice = state.adminOperations?.hires?.[activeHire.id]?.notice;
  const availableStep =
    activeHire.offerAccepted || activeHire.onboardingPhase === "onboarding"
      ? 5
      : 1;
  const currentStep = Math.min(availableStep, activeHire.preboardingStep);
  const status = useMemo(
    () => derivePreboardingStatus(state, activeHire),
    [state, activeHire],
  );

  const [videoPlaying, setVideoPlaying] = useState(false);
  const [acceptingOffer, setAcceptingOffer] = useState(false);
  const [signatureError, setSignatureError] = useState<string | null>(null);
  const [entering, setEntering] = useState(false);
  const [enterError, setEnterError] = useState<string | null>(null);
  const [activeValueId, setActiveValueId] =
    useState<CoreValueGroup["id"] | "all">("authenticity");
  const firstRender = useRef(true);
  const chapterKey = preboardingChapterKey(state.resetEpoch, activeHire.id);
  const [chaptersRead, setChaptersRead] = useState<PreboardingChapterId[]>(() =>
    readPreboardingChapters(chapterKey),
  );
  const [chapterId, setChapterId] = useState<PreboardingChapterId>(() => {
    const read = readPreboardingChapters(chapterKey);
    return PREBOARDING_CHAPTERS.find((c) => !read.includes(c.id))?.id ?? "company";
  });
  const chapterBarRef = useRef<HTMLDivElement>(null);
  const [helloTab, setHelloTab] = useState<HelloTab>("intro");
  const [messagePreset, setMessagePreset] = useState<{ employeeId?: string; topic?: MessageTopic; body?: string; n: number } | null>(null);
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [faqAsk, setFaqAsk] = useState<{ employeeId: string; topic: MessageTopic; body?: string; n: number } | null>(null);
  const [preOfferNotice, setPreOfferNotice] = useState<string | null>(null);
  const chapterKeyRef = useRef(chapterKey);
  const hireRef = useMemo(() => toHireRef(activeHire), [activeHire]);

  // Showing a chapter leaves a reading record only (never a completion).
  // A new hire (or a reset) switches to its own record and opens its first
  // unread chapter; that chapter, not the previous hire's, is the one marked.
  useEffect(() => {
    let shown = chapterId;
    if (chapterKeyRef.current !== chapterKey) {
      chapterKeyRef.current = chapterKey;
      const read = readPreboardingChapters(chapterKey);
      shown = PREBOARDING_CHAPTERS.find((c) => !read.includes(c.id))?.id ?? "company";
      setChapterId(shown);
      setChaptersRead(read);
    }
    if (currentStep === 2) setChaptersRead(markPreboardingChapterRead(chapterKey, shown));
  }, [currentStep, chapterKey, chapterId]);

  useEffect(() => setSignatureError(null), [activeHire.id, currentStep]);
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [currentStep]);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timer = window.setTimeout(() => clearNotice(), 2600);
    return () => window.clearTimeout(timer);
  }, [currentStep, clearNotice]);
  useEffect(() => {
    if (
      (currentStep === 2 || currentStep === 4) &&
      activeHire.offerAccepted &&
      !activeHire.preboardingCompletedSteps.includes(currentStep)
    ) {
      void completePreboardingStep(activeHire.id, currentStep, false);
    }
  }, [
    currentStep,
    activeHire.id,
    activeHire.offerAccepted,
    activeHire.preboardingCompletedSteps,
  ]);

  const hireDocs = useMemo(
    () => state.documents.filter((doc) => doc.hireId === activeHire.id),
    [state.documents, activeHire.id],
  );

  /** Opens STEP 03 → 첫인사·메시지 → 개인 메시지 with a recipient/prefill preselected. */
  function openMessageTo(employeeId?: string, topic?: MessageTopic, body?: string) {
    setHelloTab("messages");
    setOpenThreadId(null);
    setMessagePreset((prev) => ({
      ...(employeeId ? { employeeId } : {}),
      ...(topic ? { topic } : {}),
      ...(body !== undefined ? { body } : {}),
      n: (prev?.n ?? 0) + 1,
    }));
    if (currentStep !== 2) goToStep(2);
    openChapter("hello");
  }

  function handleNotification(target: NotificationTarget) {
    if (availableStep < 2) {
      setPreOfferNotice("입사 제안을 먼저 확인(수락)하시면 팀 환영 메시지와 개인 메시지를 바로 확인할 수 있어요.");
      if (currentStep === 0) goToStep(1);
      return;
    }
    setPreOfferNotice(null);
    setMessagePreset(null);
    if (target.view === "hire_team") {
      if (currentStep !== 2) goToStep(2);
      openChapter("people");
      return;
    }
    setHelloTab(target.view === "hire_board" ? "board" : target.view === "hire_messages" ? "messages" : "intro");
    setOpenThreadId(target.view === "hire_messages" ? target.threadId ?? null : null);
    if (currentStep !== 2) goToStep(2);
    openChapter("hello");
  }

  function openChapter(id: string) {
    if (!isPreboardingChapterId(id)) return;
    setChapterId(id);
    window.requestAnimationFrame(() => {
      const bar = chapterBarRef.current;
      if (!bar) return;
      const top = bar.getBoundingClientRect().top + window.scrollY - 84;
      if (window.scrollY > top) window.scrollTo({ top, behavior: "instant" });
    });
  }

  function goToStep(step: number) {
    if (step !== 0) setVideoPlaying(false);
    if (step === currentStep) window.scrollTo({ top: 0, behavior: "instant" });
    void setPreboardingStep(activeHire.id, step);
  }

  function advanceFromStep(step: number) {
    if (step === 0) setVideoPlaying(false);
    void completePreboardingStep(activeHire.id, step, true);
  }

  async function handleConfirmOffer() {
    if (acceptingOffer) return;
    setSignatureError(null);
    setAcceptingOffer(true);
    try {
      const result = await acceptOffer(activeHire.id, activeHire.name);
      if (!result.ok) setSignatureError(result.message);
    } finally {
      setAcceptingOffer(false);
    }
  }

  async function handleEnterOnboarding() {
    if (entering) return;
    setEntering(true);
    setEnterError(null);
    try {
      const res = await startOnboardingPhase(activeHire.id);
      if (res.ok) {
        setMinimized(false);
        setExpanded(false);
        navigate("/employee/journey", { state: { fromGuide: true } });
      } else {
        setEnterError(res.message);
      }
    } finally {
      setEntering(false);
    }
  }

  const giftLabel = config.welcomeKitEnabled
    ? PREBOARDING_STEP_LABELS[5]
    : "준비 완료";
  const stepLabel = (i: number) =>
    i === 5 ? giftLabel : PREBOARDING_STEP_LABELS[i];
  const returning =
    activeHire.offerAccepted || activeHire.preboardingCompletedSteps.length > 0;
  const allEmployeeTasksDone = status.tasksDone === status.tasksTotal;
  const chapters = buildChapterView(chaptersRead, chapterId);
  const visibleValueGroups =
    activeValueId === "all"
      ? ENSAPIA_CORE_VALUES_AND_WORK_CODE.groups
      : ENSAPIA_CORE_VALUES_AND_WORK_CODE.groups.filter(
          (g) => g.id === activeValueId,
        );

  /* ───────────── STEP 0 · Welcome (immersive, no shell) ───────────── */
  if (currentStep === 0) {
    return (
      <div className="apb-welcome" data-step={0}>
        <StudioWelcomeConfetti key={`${activeHire.id}:${state.resetEpoch}`} />
        <img
          className="apb-welcome-bg"
          src="/onboarding/brand/site/ensapia-hero-earth.webp"
          alt=""
          fetchPriority="high"
        />
        <header className="apb-welcome-top">
          <StudioBrand />
          <div className="apb-welcome-actions">
            <span className="apb-welcome-slogan">{ENSAPIA_BRAND.sloganEn}</span>
            <NotificationBell actor={{ kind: "hire", id: activeHire.id }} onOpen={handleNotification} />
            <Link
              to="/"
              className="apb-welcome-role-link"
            >
              역할 전환
            </Link>
          </div>
        </header>
        <div className="apb-welcome-grid">
          <section
            className="apb-welcome-copy"
            aria-labelledby="apb-welcome-title"
          >
            <span className="apb-eyebrow apb-eyebrow-light">
              {ENSAPIA_BRAND.sloganKo}
            </span>
            <h1 id="apb-welcome-title">
              <span>{activeHire.name}님,</span>{" "}
              {config.welcomeHeadline ||
                "새로운 ENSAPIA 동료가 되신 것을 축하합니다."}
            </h1>
            <p>{config.welcomeSubcopy}</p>
            <StudioWelcomePass
              hire={activeHire}
              config={config}
              status={status}
              variant="hero"
            />
            <div className="apb-welcome-cta">
              <button
                type="button"
                className="apb-btn apb-btn-primary apb-btn-lg"
                onClick={() =>
                  returning ? goToStep(status.next.step) : advanceFromStep(0)
                }
              >
                {returning ? "이어서 준비하기" : "입사 준비 시작하기"}{" "}
                <span aria-hidden="true">→</span>
              </button>
              <small>
                {returning
                  ? `다음 할 일 · ${status.next.title}`
                  : ENSAPIA_GUIDE_COPY.welcome(activeHire.name)}
              </small>
            </div>
          </section>
          <section
            className="apb-welcome-video"
            aria-label="ENSAPIA 환영 영상"
          >
            <div className="apb-video-frame">
              {videoPlaying ? (
                <video aria-label={ENSAPIA_CULTURE_VIDEO.title} src={ENSAPIA_CULTURE_VIDEO.embedUrl} controls playsInline autoPlay />
              ) : (
                <button
                  type="button"
                  aria-label={`${ENSAPIA_CULTURE_VIDEO.title} 재생`}
                  onClick={() => setVideoPlaying(true)}
                >
                  <img src="/onboarding/brand/site/ensapia-hero-earth.webp" alt="" />
                  <span aria-hidden="true" className="apb-video-play">
                    ▶
                  </span>
                </button>
              )}
            </div>
            <div className="apb-video-caption">
              <div className="apb-video-caption-head">
                <div>
                  <strong>{ENSAPIA_CULTURE_VIDEO.title}</strong>
                  <small>
                    {ENSAPIA_CULTURE_VIDEO.channel} ·{" "}
                    {ENSAPIA_CULTURE_VIDEO.publishedAt}
                  </small>
                </div>
                <a
                  className="apb-video-ext-link"
                  href={ENSAPIA_CULTURE_VIDEO.watchUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  새 창에서 영상 보기 ↗
                </a>
              </div>
              <small>{ENSAPIA_CULTURE_VIDEO.description}</small>
            </div>
          </section>
        </div>
      </div>
    );
  }

  /* ───────────── STEPS 1–5 · Shell ───────────── */
  return (
    <StudioPreboardingShell
      hire={activeHire}
      config={config}
      status={status}
      current={currentStep}
      available={availableStep}
      onSelect={goToStep}
      embedded={activeHire.onboardingPhase === "onboarding"}
      topbarExtra={<NotificationBell actor={{ kind: "hire", id: activeHire.id }} onOpen={handleNotification} />}
    >
      <div className="apb-stage" key={currentStep} data-step={currentStep}>
        {preOfferNotice && (
          <div className="apb-card" role="status" style={{ borderLeft: "4px solid #e34027", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <span>{preOfferNotice}</span>
            <button type="button" className="apb-btn apb-btn-ghost apb-btn-sm" onClick={() => setPreOfferNotice(null)}>닫기</button>
          </div>
        )}
        {(branding.logoPath || branding.displayName !== state.companyName) && (
          <div className="apb-card gc-admin-brand">
            {branding.logoPath && (
              <img src={branding.logoPath} alt="" width={100} />
            )}
            <strong>{branding.displayName}</strong>
          </div>
        )}
        {notice?.status === "delivered" && (
          <section
            className="apb-card gc-admin-notice"
            aria-label="입사 변경 안내"
          >
            <strong>입사 변경 안내</strong>
            <p>{notice.text}</p>
            {notice.acknowledgedAt ? (
              <span role="status">변경 안내 확인 완료</span>
            ) : (
              <button
                type="button"
                className="apb-btn apb-btn-secondary apb-btn-sm"
                onClick={() =>
                  void commitAdminOperations((current) => {
                    const operation =
                      current.adminOperations?.hires?.[activeHire.id];
                    if (
                      current.activeHireId !== activeHire.id ||
                      operation?.notice?.status !== "delivered" ||
                      operation.notice.recordedAt !== notice.recordedAt
                    ) {
                      return { ok: false, message: "최신 안내를 확인해 주세요." };
                    }
                    return {
                      ok: true,
                      message: "변경 안내를 확인했어요.",
                      next: {
                        ...current,
                        adminOperations: {
                          ...current.adminOperations,
                          hires: {
                            ...current.adminOperations?.hires,
                            [activeHire.id]: {
                              ...operation,
                              notice: {
                                ...operation.notice,
                                acknowledgedAt: new Date().toISOString(),
                              },
                            },
                          },
                        },
                      },
                    };
                  })
                }
              >
                변경 안내 확인
              </button>
            )}
          </section>
        )}
        {currentStep === 1 && (
          <>
            <StudioOfferLetter
              hire={activeHire}
              config={config}
              pending={acceptingOffer}
              error={signatureError}
              onSave={handleConfirmOffer}
            />
            <StudioStepNav
              prevLabel={stepLabel(0)}
              onPrev={() => goToStep(0)}
              nextLabel={stepLabel(2)}
              onNext={() => advanceFromStep(1)}
              nextDisabledReason={
                activeHire.offerAccepted
                  ? undefined
                  : "입사 제안 확인을 완료하면 다음 단계가 열립니다"
              }
            />
          </>
        )}

        {currentStep === 2 && (
          <>
            <div className="apc-bar" ref={chapterBarRef}>
              <div className="apc-bar-head">
                <span className="apb-eyebrow">STEP 03 · 회사 · 소속팀</span>
                <p>
                  읽은 챕터 <strong>{chapters.readCount}/{chapters.total}</strong>
                  <small>읽기 기록은 진행 표시용이며 입사 준비 완료 조건과는 별개예요.</small>
                </p>
              </div>
              <ol className="apc-chips" aria-label="회사 · 소속팀 챕터">
                {chapters.chips.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      className={`apc-chip${c.current ? " is-current" : ""}${c.read ? " is-read" : ""}`}
                      aria-current={c.current ? "step" : undefined}
                      aria-label={`챕터 ${c.order} ${c.label} · ${c.current ? "보는 중" : c.read ? "읽음" : "아직 안 읽음"}`}
                      onClick={() => openChapter(c.id)}
                    >
                      <span aria-hidden="true">{c.read && !c.current ? "✓" : c.order}</span>
                      {c.label}
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            {chapterId === "company" && (
              <>
                {/* 5.1 & 5.2 & 5.4 Company Intro, Mission, Vision */}
                <section className="apb-company" aria-labelledby="apb-company-title">
                  <div className="apb-company-hero">
                    <img
                      src="/onboarding/brand/site/ensapia-building-sign.webp"
                      alt=""
                      loading="lazy"
                    />
                    <div>
                      <span className="apb-eyebrow apb-eyebrow-light">
                        {ENSAPIA_BRAND.sloganEn}
                      </span>
                      <h1 id="apb-company-title">
                        {ENSAPIA_COMPANY_FACTS.headingTitle}
                      </h1>
                      <p>{config.companyIntro}</p>
                    </div>
                  </div>

                  <div className="apb-company-mv">
                    <article>
                      <span>MISSION</span>
                      <p>{config.mission}</p>
                    </article>
                    <article>
                      <span>VISION</span>
                      <p>{config.vision}</p>
                    </article>
                    <article className="apb-company-me">
                      <span>{activeHire.name}님의 역할</span>
                      <p>
                        <strong>{activeHire.department}</strong> ·{" "}
                        {activeHire.roleTitle}
                      </p>
                      {config.teamIntroSummary && (
                        <small>{config.teamIntroSummary}</small>
                      )}
                    </article>
                  </div>
                </section>

                {/* 5.1 Company Basic Info + 5.7 2025 Aviation Performance */}
                <section
                  className="apb-card apb-facts-section"
                  aria-labelledby="apb-facts-title"
                >
                  <header className="apb-card-head">
                    <div>
                      <span className="apb-eyebrow">COMPANY PROFILE</span>
                      <h2 id="apb-facts-title">ENSAPIA 기본 정보</h2>
                    </div>
                    <a
                      className="apb-link"
                      href={ENSAPIA_BRAND.companyHomeUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      온보딩 시작 화면 ↗
                    </a>
                  </header>
                  <dl className="apb-facts-grid">
                    {ENSAPIA_COMPANY_FACTS.facts.map((fact) => (
                      <div key={fact.label}>
                        <dt>{fact.label}</dt>
                        <dd>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="apb-perf-block">
                    <div className="apb-perf-head">
                      <div>
                        <h3>가상 서비스 운영 실습</h3>
                        <p>{ENSAPIA_PRACTICE_AREAS.summary}</p>
                      </div>
                      <span className="apb-pill apb-tone-waiting">
                        {ENSAPIA_PRACTICE_AREAS.basisLabel}
                      </span>
                    </div>
                    <dl className="apb-kpi-strip" aria-label="가상 서비스 운영 점검 항목">
                      {ENSAPIA_PRACTICE_AREAS.metrics.map((metric) => (
                        <div key={metric.label}>
                          <dt>{metric.label}</dt>
                          <dd>{metric.value}</dd>
                          <small>{metric.detail}</small>
                        </div>
                      ))}
                    </dl>
                    <p className="apb-meta-caption">
                      {ENSAPIA_PRACTICE_AREAS.basisLabel} ·{" "}
                      {ENSAPIA_PRACTICE_AREAS.announcedAt}
                    </p>
                  </div>
                </section>
              </>
            )}

            {/* 5.3 디지털 월드 Business Model */}
            {chapterId === "business" && (
              <section
                className="apb-card apb-service-model-section"
                aria-labelledby="apb-service-model-title"
              >
                <header className="apb-card-head">
                  <div>
                    <span className="apb-eyebrow">BUSINESS MODEL</span>
                    <h2 id="apb-service-model-title">{ENSAPIA_SERVICE_MODEL.title}</h2>
                  </div>
                </header>
                <p className="apb-service-model-summary">{ENSAPIA_SERVICE_MODEL.summary}</p>
                <div className="apb-service-model-grid">
                  {ENSAPIA_SERVICE_MODEL.pillars.map((pillar, idx) => (
                    <article key={pillar.title} className="apb-service-model-pillar">
                      <span>{String(idx + 1).padStart(2, "0")}</span>
                      <h3>{pillar.title}</h3>
                      <p>{pillar.description}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* 5.5 Core Values & 5.6 Work Code 15 */}
            {chapterId === "values" && (
              <section
                className="apb-card apb-workcode-section"
                aria-labelledby="apb-workcode-title"
              >
                <header className="apb-card-head">
                  <div>
                    <span className="apb-eyebrow">CORE VALUES &amp; WORK CODE</span>
                    <h2 id="apb-workcode-title">핵심가치와 일하는 방식 (Work Code 15)</h2>
                  </div>
                  <a
                    className="apb-link"
                    href={ENSAPIA_BRAND.careerHomeUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    온보딩 입구 ↗
                  </a>
                </header>

                <div className="apb-values-overview">
                  {ENSAPIA_CORE_VALUES_AND_WORK_CODE.groups.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      className={`apb-value-tab${activeValueId === group.id ? " is-active" : ""}`}
                      aria-pressed={activeValueId === group.id}
                      onClick={() => setActiveValueId(group.id)}
                    >
                      <div className="apb-value-tab-top">
                        <span>{group.order}</span>
                        <small>{group.workCodes.length}가지</small>
                      </div>
                      <strong>{group.title}</strong>
                      <p>{group.description}</p>
                    </button>
                  ))}
                </div>

                <div className="apb-workcode-toolbar">
                  <strong>
                    {activeValueId === "all"
                      ? "Work Code 전체 15가지 (4 · 5 · 6 체계)"
                      : `${visibleValueGroups[0]?.order}. ${visibleValueGroups[0]?.title} (${visibleValueGroups[0]?.workCodes.length}가지)`}
                  </strong>
                  <button
                    type="button"
                    className="apb-btn apb-btn-ghost apb-btn-sm"
                    onClick={() =>
                      setActiveValueId((prev) =>
                        prev === "all" ? "authenticity" : "all",
                      )
                    }
                  >
                    {activeValueId === "all" ? "그룹별로 보기" : "전체 15가지 펼치기"}
                  </button>
                </div>

                <div className="apb-workcode-groups">
                  {visibleValueGroups.map((group) => (
                    <div key={group.id} className="apb-workcode-group">
                      {activeValueId === "all" && (
                        <h3>
                          {group.order}. {group.title}{" "}
                          <span>{group.workCodes.length}가지</span>
                        </h3>
                      )}
                      <ol className="apb-workcode-grid">
                        {group.workCodes.map((code) => (
                          <li key={code.number}>
                            <span>{code.number}</span>
                            <div>
                              <strong>{code.title}</strong>
                              <p>{code.description}</p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
                <p className="apb-meta-caption">
                  {ENSAPIA_CORE_VALUES_AND_WORK_CODE.note}
                </p>
              </section>
            )}

            {/* 5.8 Organization & Key Functions */}
            {chapterId === "org" && (
              <div className="apb-org-wrap">
                <StudioOrganizationChart
                  department={activeHire.department}
                  config={config}
                />
              </div>
            )}

            {/* 5.9 HR Team & Colleagues */}
            {chapterId === "people" && (
              <StudioCollegePeople
                config={config}
                hire={activeHire}
                onMessage={(id) => openMessageTo(id)}
              />
            )}

            {chapterId === "hello" && (
              <StudioHelloHub
                hire={hireRef}
                tab={helloTab}
                onTab={(t) => {
                  setHelloTab(t);
                  setOpenThreadId(null);
                  setMessagePreset(null);
                }}
                messagePreset={messagePreset}
                onPresetConsumed={() => setMessagePreset(null)}
                openThreadId={openThreadId}
              />
            )}

            {/* 5.10 Benefits & Real Work Tools */}
            {chapterId === "tools" && (
              <>
                <StudioBenefitDetails onAsk={() => openMessageTo(undefined, "other")} />
                <StudioWorkToolsGuide
                  hireId={activeHire.id}
                  onAsk={(employeeId, topic, prefill) =>
                    openMessageTo(employeeId, topic, prefill)
                  }
                />
              </>
            )}

            {chapters.next ? (
              <nav className="apc-pager" aria-label="챕터 이동">
                {chapters.prev ? (
                  <button type="button" className="apb-btn apb-btn-ghost" onClick={() => openChapter(chapters.prev!.id)}>
                    <span aria-hidden="true">←</span> {chapters.prev.label}
                  </button>
                ) : (
                  <button type="button" className="apb-btn apb-btn-ghost" onClick={() => goToStep(1)}>
                    <span aria-hidden="true">←</span> {stepLabel(1)}
                  </button>
                )}
                <span className="apc-pager-count" aria-hidden="true">
                  {chapters.current.order} / {chapters.total}
                </span>
                <button type="button" className="apb-btn apb-btn-primary" onClick={() => openChapter(chapters.next!.id)}>
                  다음 챕터 · {chapters.next.label} <span aria-hidden="true">→</span>
                </button>
              </nav>
            ) : (
              <StudioStepNav
                prevLabel={chapters.prev?.label ?? stepLabel(1)}
                onPrev={() => (chapters.prev ? openChapter(chapters.prev.id) : goToStep(1))}
                nextLabel={stepLabel(3)}
                onNext={() => advanceFromStep(2)}
              />
            )}
          </>
        )}

        {currentStep === 3 && (
          <>
            <StudioPreboardingDocuments documents={hireDocs} />
            <StudioStepNav
              prevLabel={stepLabel(2)}
              onPrev={() => goToStep(2)}
              nextLabel={stepLabel(4)}
              onNext={() => advanceFromStep(3)}
            />
          </>
        )}

        {currentStep === 4 && (
          <>
            <StudioCampusGuide
              startDate={activeHire.startDate}
              config={config}
              contact={arrival.contact}
            />
            <StudioFirstDayBringList prepItems={config.firstDayPrepItems} />
            <StudioOnboardingSchedule
              startDate={activeHire.startDate}
              firstDaySchedule={config.firstDaySchedule}
              firstDayLocation={config.firstDayLocation}
            />
            <StudioPreboardingFaq
              hireId={activeHire.id}
              firstDayTime={config.firstDayTime}
              firstDayLocation={config.firstDayLocation}
              onAsk={(employeeId, topic) => {
                setFaqAsk((prev) => ({ employeeId, topic, n: (prev?.n ?? 0) + 1 }));
                window.requestAnimationFrame(() => document.getElementById("soc-faq-ask")?.scrollIntoView({ behavior: "smooth", block: "start" }));
              }}
            />
            {faqAsk && (
              <section id="soc-faq-ask" className="apb-card soc-faq-ask" aria-label="담당자 문의">
                <header className="apb-card-head">
                  <div>
                    <span className="apb-eyebrow">ASK</span>
                    <h2>담당자에게 문의하기</h2>
                  </div>
                  <button type="button" className="apb-btn apb-btn-ghost apb-btn-sm" onClick={() => setFaqAsk(null)}>닫기</button>
                </header>
                <MessageCenter actor={{ kind: "hire", id: activeHire.id }} hire={hireRef} preset={faqAsk} />
              </section>
            )}
            <StudioStepNav
              prevLabel={stepLabel(3)}
              onPrev={() => goToStep(3)}
              nextLabel={stepLabel(5)}
              onNext={() => advanceFromStep(4)}
            />
          </>
        )}

        {currentStep === 5 && (
          <>
            {config.welcomeKitEnabled && (
              <section
                className="apb-section"
                aria-labelledby="apb-gift-heading"
              >
                <header className="apb-section-head">
                  <span className="apb-eyebrow">STEP 06 · 환영 선물</span>
                  <h1 id="apb-gift-heading">
                    {config.welcomeKitTitle || "새로운 여정을 위한 웰컴 키트"}
                  </h1>
                </header>
                <StudioWelcomeGift key={`${state.resetEpoch}:${activeHire.id}`} />
              </section>
            )}

            <section
              className="apb-section apb-ready"
              aria-labelledby="apb-ready-title"
            >
              <header className="apb-section-head">
                {!config.welcomeKitEnabled && (
                  <span className="apb-eyebrow">STEP 06 · 준비 현황</span>
                )}
                <h2 id="apb-ready-title">입사 준비 현황</h2>
                <p>
                  내 할 일 {status.tasksTotal}건 중 {status.tasksDone}건을
                  완료했습니다.
                  {status.docs.pendingReviewCount > 0 &&
                    " 제출 서류는 인사팀이 확인하며, 진행 상태는 이 화면에서 계속 확인할 수 있습니다."}
                </p>
              </header>
              <ul className="apb-ready-list">
                {status.steps
                  .filter((s) => s.index > 0)
                  .map((s) => (
                    <li key={s.key} className={`apb-tone-${s.tone}`}>
                      <span className="apb-ready-icon" aria-hidden="true">
                        {s.tone === "done"
                          ? "✓"
                          : s.tone === "action"
                            ? "!"
                            : s.tone === "waiting"
                              ? "…"
                              : "·"}
                      </span>
                      <div>
                        <strong>{s.label}</strong>
                        <small>{s.state}</small>
                      </div>
                      {s.index !== 5 && (
                        <button
                          type="button"
                          className="apb-link"
                          onClick={() => goToStep(s.index)}
                        >
                          {s.tone === "action" || s.tone === "todo"
                            ? "처리하기"
                            : "다시 보기"}
                        </button>
                      )}
                    </li>
                  ))}
              </ul>
            </section>

            <section
              className="apb-handoff"
              aria-labelledby="apb-handoff-title"
            >
              <div>
                <span className="apb-eyebrow apb-eyebrow-light">
                  NEXT · 온보딩 여정
                </span>
                <h2 id="apb-handoff-title">
                  {allEmployeeTasksDone
                    ? "이제 ENSAPIA 동료로서의 첫 여정을 시작합니다."
                    : "입사 안내 확인 후 온보딩 여정으로 이어집니다."}
                </h2>
                <p>
                  {allEmployeeTasksDone
                    ? "입사 안내를 확인하셨다면, 이제 ENSAPIA의 조직과 업무 환경을 경험하며 함께할 여정을 시작해 보세요. 남은 입사 준비사항은 언제든 다시 확인하실 수 있습니다."
                    : `아직 완료하지 않은 항목(${status.next.title})이 있습니다. 남은 입사 준비사항을 확인한 뒤 온보딩 여정을 시작해 보세요.`}
                </p>
              </div>
              <div className="apb-handoff-action">
                <button
                  type="button"
                  className="apb-btn apb-btn-accent apb-btn-lg"
                  onClick={() => void handleEnterOnboarding()}
                  disabled={!activeHire.offerAccepted || entering}
                >
                  {activeHire.onboardingPhase === "onboarding"
                    ? "온보딩 여정으로 돌아가기"
                    : "온보딩 여정 시작하기"}{" "}
                  <span aria-hidden="true">→</span>
                </button>
                {enterError && <p role="alert">{enterError}</p>}
              </div>
            </section>
            <StudioStepNav prevLabel={stepLabel(4)} onPrev={() => goToStep(4)} />
          </>
        )}
      </div>
    </StudioPreboardingShell>
  );
}

