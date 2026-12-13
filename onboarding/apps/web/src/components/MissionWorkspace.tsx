import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type {
  JourneyActivity,
  LearningContent,
  TeamMemberProfile,
} from "../demo/contracts";
import {
  addDaysToIsoDate,
  checkpointKey,
  completionPolicyLabel,
  deliveryModeLabel,
  formatKoreanDate,
  getValidProjectSubmission,
  isAdminConfirmedPolicy,
  resolveActivityMeta,
  stageLabel,
  summarizeProgress,
  zoneLabel,
} from "../demo/helpers";
import { useDemo, type ActionFeedback } from "../demo/store";
import { useOnboardingPlan } from "../demo/useOnboardingPlan";
import { useGuide } from "./GuideContext";
import { IconArrowRight, IconCheck } from "./Icons";

export interface MissionWorkspaceProps {
  activityId: string;
  channel: "space" | "journey";
  mode: "modal" | "page";
  roomLabel?: string | undefined;
  expanded?: boolean | undefined;
  onToggleExpand?: (() => void) | undefined;
  onClose?: (() => void) | undefined;
  /** When used as an in-session practice check inside the Virtual Auditorium, defer final completion until Session 06. */
  deferCompletion?: boolean | undefined;
  onDeferredPass?:
    | ((attempts: number) => Promise<ActionFeedback> | ActionFeedback)
    | undefined;
  returnLabel?: string | undefined;
  onReturnAfterCompletion?: (() => void) | undefined;
}

interface ChatMessage {
  id: string;
  sender: "colleague" | "me" | "system";
  authorName: string;
  text: string;
  time: string;
  tone?: "default" | "positive" | "clarify" | undefined;
}

function getMissionColleague(
  _activity: JourneyActivity,
  content: LearningContent,
  members: TeamMemberProfile[],
): TeamMemberProfile | null {
  if (content.kind === "C") {
    return members.find((m) => m.id === "mem-mentor") ?? null;
  }
  if (content.kind === "B") {
    return members.find((m) => m.id === "mem-lead") ?? null;
  }
  return members.find((m) => m.id === "mem-hr") ?? null;
}

function getOpeningColleagueMessage(
  _activity: JourneyActivity,
  content: LearningContent,
  firstName: string,
): string {
  const firstStep = content.steps[0];
  return (
    firstStep?.contextCard ??
    content.summaryCards[0] ??
    `${firstName}님, 이번 업무 상황을 함께 확인해 볼까요?`
  );
}

function getColleagueIncorrectReply(
  _activity: JourneyActivity,
  _choiceId: string,
  fallbackFeedback: string,
): string {
  return fallbackFeedback;
}

function getColleagueClosingReply(
  _activity: JourneyActivity,
  content: LearningContent,
  fallbackFeedback: string,
): string {
  if (content.kind === "B") {
    return "공유 보드에 변경 사유와 일정을 남겨 주셔서 관련 팀 모두가 바로 확인했어요. 협업 기준을 정확히 지켜 주셨네요!";
  }
  return fallbackFeedback;
}

function getGuideHintText(
  _activity: JourneyActivity,
  content: LearningContent,
  _stepIndex: number,
): string {
  if (content.kind === "A") {
    return "3가지 핵심 원칙은 앞으로의 온보딩 활동에서도 그대로 기준이 돼요.";
  }
  return "개인 메모나 구두 전달 대신, 관련 팀 전체가 최신 기준과 근거를 확인할 수 있는 방법을 떠올려 보세요.";
}

function getCompletionTakeaways(
  _activity: JourneyActivity,
  content: LearningContent,
): string[] {
  if (content.kind === "A") {
    return [
      "팀 공유 보드 기록, HR 보안 경로 준수, 선확인 후착수 3가지 핵심 원칙을 익혔습니다.",
    ];
  }
  return [
    "협업 중 발생하는 일정·기준 변경을 팀 전체가 추적할 수 있는 공유 위치에 기록하는 기준을 익혔습니다.",
  ];
}

function buildInitialChatLog(
  activity: JourneyActivity,
  content: LearningContent,
  colleague: TeamMemberProfile | null,
  hireName: string,
  firstName: string,
  resumeStepIndex: number,
  savedReplyBox: string | null,
): ChatMessage[] {
  const colleagueName = colleague
    ? `${colleague.name} · ${colleague.relation}`
    : "ENSAPIA 동료";

  const messages: ChatMessage[] = [
    {
      id: "msg-open",
      sender: "colleague",
      authorName: colleagueName,
      text: getOpeningColleagueMessage(activity, content, firstName),
      time: "방금 전",
    },
  ];

  // If resuming from saved checkpoint (stepIndex > 0), reconstruct prior turn cleanly
  if (resumeStepIndex > 0) {
    for (let idx = 0; idx < resumeStepIndex; idx += 1) {
      const prevStep = content.steps[idx];
      if (!prevStep) continue;
      const acceptedChoice = prevStep.choices.find((c) => c.correct);
      if (acceptedChoice) {
        messages.push({
          id: `msg-resume-me-${idx}`,
          sender: "me",
          authorName: `${hireName} (나)`,
          text: acceptedChoice.label,
          time: "저장됨",
        });
      }
      const replyText =
        (idx === resumeStepIndex - 1 && savedReplyBox) ||
        prevStep.requesterReply ||
        acceptedChoice?.feedback;
      if (replyText) {
        messages.push({
          id: `msg-resume-col-${idx}`,
          sender: "colleague",
          authorName: colleagueName,
          text: replyText.replace(/^[^:]+:\s*/, ""),
          time: "저장됨",
          tone: "positive",
        });
      }
    }
  }

  return messages;
}

export function MissionWorkspace({
  activityId,
  channel,
  mode,
  roomLabel,
  expanded = false,
  onToggleExpand,
  onClose,
  deferCompletion = false,
  onDeferredPass,
  returnLabel,
  onReturnAfterCompletion,
}: MissionWorkspaceProps) {
  const {
    state,
    activeHire,
    saveLearningCheckpoint,
    completeActivity,
    submitProjectTask,
  } = useDemo();
  const { next } = useOnboardingPlan(state, activeHire);
  const nextUp = next?.id !== activityId && !onReturnAfterCompletion ? next : null;
  const [projectNote, setProjectNote] = useState("");
  const [projectNotice, setProjectNotice] = useState<string | null>(null);
  const { setLearningBridge, triggerCelebration } = useGuide();
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const activity =
    activeHire.assignedActivities.find((a) => a.id === activityId) ?? null;
  const content = activity
    ? (state.contents.find((c) => c.id === activity.contentId) ?? null)
    : null;
  const existingCompletion = activity
    ? activeHire.completions[activity.id]
    : undefined;
  const wasCompletedAtMountRef = useRef<boolean>(Boolean(existingCompletion));

  const cpKey = activity ? checkpointKey(activeHire.id, activity.id) : "";
  const rawCheckpoint = cpKey ? state.learningCheckpoints[cpKey] : undefined;
  const validCheckpoint =
    rawCheckpoint &&
    activity &&
    content &&
    !existingCompletion &&
    rawCheckpoint.hireId === activeHire.id &&
    rawCheckpoint.activityId === activity.id &&
    rawCheckpoint.assignedJourneyVersion ===
      (activeHire.assignedJourneyVersion ?? 0) &&
    rawCheckpoint.contentId === content.id &&
    rawCheckpoint.contentVersion === content.version &&
    rawCheckpoint.stepIndex > 0 &&
    rawCheckpoint.stepIndex < content.steps.length
      ? rawCheckpoint
      : null;

  const firstName =
    activeHire.name.length >= 2 ? activeHire.name.slice(1) : activeHire.name;
  const members = state.preboardingConfig.teamMembers;
  const colleague = useMemo(
    () =>
      activity && content
        ? getMissionColleague(activity, content, members)
        : null,
    [activity, content, members],
  );

  const initialStepIdx = validCheckpoint?.stepIndex ?? 0;
  const [stepIndex, setStepIndex] = useState<number>(initialStepIdx);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string>("");
  const [attempts, setAttempts] = useState<number>(
    validCheckpoint?.attempts ?? 0,
  );
  const [resumedNotice, setResumedNotice] = useState<boolean>(
    Boolean(validCheckpoint),
  );
  const [justCompleted, setJustCompleted] = useState<boolean>(false);
  const [wasReviewRun, setWasReviewRun] = useState<boolean>(
    Boolean(existingCompletion),
  );
  const [showHint, setShowHint] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [deferredSaveError, setDeferredSaveError] = useState<string | null>(
    null,
  );
  const [chatLog, setChatLog] = useState<ChatMessage[]>(() =>
    activity && content
      ? buildInitialChatLog(
          activity,
          content,
          colleague,
          activeHire.name,
          firstName,
          initialStepIdx,
          validCheckpoint?.replyBox ?? null,
        )
      : [],
  );

  const scopeSignature = `${activeHire.id}|${activity?.id ?? ""}|${activeHire.assignedJourneyVersion ?? "none"}|${content?.id ?? ""}|${content?.version ?? 0}|${state.resetEpoch}`;

  useEffect(() => {
    wasCompletedAtMountRef.current = Boolean(existingCompletion);
    setWasReviewRun(Boolean(existingCompletion));
    if (activity && content) {
      const nextStep = validCheckpoint?.stepIndex ?? 0;
      setStepIndex(nextStep);
      setAttempts(validCheckpoint?.attempts ?? 0);
      setSelectedChoiceId("");
      setResumedNotice(Boolean(validCheckpoint));
      setJustCompleted(false);
      setShowHint(false);
      setFeedback(null);
      setChatLog(
        buildInitialChatLog(
          activity,
          content,
          colleague,
          activeHire.name,
          firstName,
          nextStep,
          validCheckpoint?.replyBox ?? null,
        ),
      );
    }
  }, [scopeSignature]);

  useEffect(() => {
    if (!activity || !content) {
      setLearningBridge(null);
      return;
    }
    setLearningBridge({
      activityTitle: content.title,
      contentKind: content.kind,
      stepIndex,
      totalSteps: content.steps.length,
      completed: Boolean(existingCompletion) || justCompleted,
      inModal: mode === "modal",
    });
    return () => setLearningBridge(null);
  }, [
    activity,
    content,
    stepIndex,
    existingCompletion,
    justCompleted,
    mode,
    setLearningBridge,
  ]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      chatEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    });
    return () => window.cancelAnimationFrame(id);
  }, [chatLog.length, stepIndex, justCompleted]);

  if (!activity || !content) {
    return (
      <div className="mw-empty">
        <h2>배정된 미션을 찾을 수 없습니다</h2>
        <p>현재 배정된 온보딩 활동에 포함되지 않은 항목입니다.</p>
        {mode === "modal" && onClose ? (
          <button type="button" className="btn btn-primary" onClick={onClose}>
            가상 오피스로 돌아가기
          </button>
        ) : (
          <Link className="btn btn-primary" to="/employee/journey">
            온보딩 여정 지도로 돌아가기
          </Link>
        )}
      </div>
    );
  }

  const activityMeta = resolveActivityMeta(activity);
  const isAdminConfirmed = isAdminConfirmedPolicy(
    activityMeta.completionPolicy,
  );
  const scheduledIso = addDaysToIsoDate(
    activeHire.startDate,
    activityMeta.dayOffset,
  );
  const scheduledLabel = `${formatKoreanDate(scheduledIso)} ${activityMeta.startTime} (${activityMeta.durationMinutes}분)`;
  const submittedProjectText =
    getValidProjectSubmission(state, activeHire, activity)?.note ?? null;

  // Offline Collective Training / Team-Buddy Meeting / Project Review View:
  // NEVER allows employee self-completion — completion requires Admin confirmation in /admin/schedule!
  if (isAdminConfirmed) {
    const isProject = activityMeta.completionPolicy === "admin_review";
    return (
      <div className={`mw-root mw-mode-${mode}`}>
        <header className="mw-topbar">
          <div className="mw-topbar-left">
            <div className="mw-context-tags">
              <span className="mw-space-pill">
                {activityMeta.locationLabel}
              </span>
              <span className="pill pill-success">
                {deliveryModeLabel(activityMeta.deliveryMode)}
              </span>
              <span
                className={`pill ${activity.required ? "pill-brand" : "pill-neutral"}`}
              >
                {activity.required ? "필수 활동" : "선택 활동"}
              </span>
              <span
                className={`pill ${existingCompletion ? "pill-success" : "pill-warn"}`}
              >
                {existingCompletion
                  ? isProject
                    ? "담당자 검토 완료"
                    : "출석 확인 완료"
                  : isProject
                    ? submittedProjectText
                      ? "제출 완료 · 검토 대기"
                      : "과제 제출 예정"
                    : "담당자 출석 확인 대기"}
              </span>
            </div>
            <h2 id="mission-modal-title" className="mw-title">
              {activity.title}
            </h2>
          </div>

          <div className="mw-topbar-actions">
            {mode === "modal" && onClose ? (
              <button
                type="button"
                className="guide-icon-btn mw-close-btn"
                onClick={onClose}
                aria-label="닫기"
              >
                ×
              </button>
            ) : (
              <Link
                className="btn btn-secondary btn-sm"
                to={
                  channel === "space" ? "/employee/space" : "/employee/journey"
                }
              >
                ← 여정 지도로 돌아가기
              </Link>
            )}
          </div>
        </header>

        <div style={{ padding: "22px 26px", display: "grid", gap: 16 }}>
          <div
            style={{
              background: "#f6f9fd",
              border: "1px solid #d7e3f1",
              borderRadius: 12,
              padding: "16px 18px",
              display: "grid",
              gap: 8,
            }}
          >
            <strong style={{ fontSize: 15 }}>일정 및 운영 안내</strong>
            <div style={{ fontSize: 13.5, color: "#34495f" }}>
              <div>
                <strong>진행 일시:</strong> {scheduledLabel}
              </div>
              <div>
                <strong>장소 · 공간:</strong> {activityMeta.locationLabel}
              </div>
              <div>
                <strong>담당자:</strong> {activityMeta.ownerName}
              </div>
              <div>
                <strong>완료 기준:</strong>{" "}
                {completionPolicyLabel(activityMeta.completionPolicy)}
              </div>
            </div>
            {activity.description && (
              <p
                style={{ margin: "4px 0 0", fontSize: 13.5, color: "#4b6177" }}
              >
                {activity.description}
              </p>
            )}
          </div>

          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              padding: "16px 18px",
            }}
          >
            <strong style={{ display: "block", marginBottom: 8 }}>
              사전 참고 자료 ({content.sourceTitle})
            </strong>
            <ul className="mw-ref-list">
              {content.summaryCards.map((card, i) => (
                <li key={i}>
                  <span className="mw-ref-idx">0{i + 1}</span>
                  <span>{card}</span>
                </li>
              ))}
            </ul>
          </div>

          {existingCompletion ? (
            <div className="mw-status-strip mw-status-done" role="status">
              <IconCheck size={15} />
              <span>
                {isProject ? "담당자 과제 검토" : "담당자 오프라인 출석 확인"}이
                완료되었습니다 ({existingCompletion.completedAt}
                {existingCompletion.confirmedBy
                  ? ` · 확인: ${existingCompletion.confirmedBy}`
                  : ""}
                ).
              </span>
            </div>
          ) : isProject ? (
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #d7e3f1",
                borderRadius: 12,
                padding: "16px 18px",
                display: "grid",
                gap: 10,
              }}
            >
              <strong>과제 제출 (담당자 검토 후 이수 반영)</strong>
              {submittedProjectText && (
                <div className="mw-status-strip mw-status-info" role="status">
                  이미 제출한 요약이 있습니다: “{submittedProjectText}” — 담당자
                  검토 확인을 기다리고 있어요.
                </div>
              )}
              <textarea
                className="v4-textarea"
                aria-label="과제 요약 내용 입력"
                placeholder="첫 달 학습 내용이나 프로젝트 핵심 정리 요약을 입력하고 제출하세요."
                value={projectNote}
                onChange={(e) => setProjectNote(e.target.value)}
              />
              {projectNotice && (
                <div className="mw-status-strip mw-status-info" role="status">
                  {projectNotice}
                </div>
              )}
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={async () => {
                    const res = await submitProjectTask(
                      activeHire.id,
                      activity.id,
                      projectNote,
                    );
                    setProjectNotice(res.message);
                    if (res.ok) setProjectNote("");
                  }}
                >
                  과제 제출하기 (검토 요청)
                </button>
              </div>
            </div>
          ) : (
            <div className="mw-status-strip mw-status-info" role="status">
              안내 화면을 열람하는 것만으로는 이수 처리되지 않습니다. 일정에
              참석하시면 담당자({activityMeta.ownerName})가 ‘교육 일정 및 출석’
              화면에서 참석을 확인해 온보딩 여정에 완료를 반영합니다.
            </div>
          )}
        </div>
      </div>
    );
  }

  const currentStep = content.steps[stepIndex];
  const totalSteps = content.steps.length;
  const isMessengerSimulation = content.kind === "C";
  const isHandbook = content.kind === "A";
  const progress = summarizeProgress(activeHire);
  const displayRoom = roomLabel ?? zoneLabel(activity.zoneId);
  const colleagueName = colleague
    ? `${colleague.name} · ${colleague.relation}`
    : "ENSAPIA 동료";

  async function handleSendResponse() {
    if (submitting || !currentStep || !activity || !content) return;
    const chosen = currentStep.choices.find((c) => c.id === selectedChoiceId);
    if (!chosen) {
      setFeedback({
        ok: false,
        text: isMessengerSimulation
          ? "보낼 업무 답장을 먼저 선택해 주세요."
          : "응답 선택지를 먼저 골라 주세요.",
      });
      return;
    }

    const isRetryAfterSaveError = deferredSaveError !== null;
    const nextAttempts = isRetryAfterSaveError ? attempts : attempts + 1;
    const stamp = `msg-${Date.now()}-${nextAttempts}`;

    if (isMessengerSimulation && !isRetryAfterSaveError) {
      setChatLog((prev) => [
        ...prev,
        {
          id: `${stamp}-me`,
          sender: "me",
          authorName: `${activeHire.name} (나)`,
          text: chosen.label,
          time: "방금 전",
        },
      ]);
    }

    if (!chosen.correct) {
      setDeferredSaveError(null);
      setAttempts(nextAttempts);
      setFeedback({ ok: false, text: chosen.feedback });

      if (isMessengerSimulation) {
        const reaction = getColleagueIncorrectReply(
          activity,
          chosen.id,
          chosen.feedback,
        );
        setChatLog((prev) => [
          ...prev,
          {
            id: `${stamp}-col`,
            sender: "colleague",
            authorName: colleagueName,
            text: reaction,
            time: "방금 전",
            tone: "clarify",
          },
        ]);
      }
      return;
    }

    // Correct choice!
    const cleanReply = currentStep.requesterReply
      ? currentStep.requesterReply.replace(/^[^:]+:\s*/, "")
      : null;

    setSubmitting(true);
    try {
      if (stepIndex + 1 < totalSteps) {
        const nextStepIdx = stepIndex + 1;
        const replyToStore =
          currentStep.requesterReply ?? cleanReply ?? chosen.feedback;

        if (!existingCompletion && activeHire.assignedJourneyVersion !== null) {
          const saved = await saveLearningCheckpoint({
            hireId: activeHire.id,
            activityId: activity.id,
            assignedJourneyVersion: activeHire.assignedJourneyVersion,
            contentId: content.id,
            contentVersion: content.version,
            stepIndex: nextStepIdx,
            attempts: nextAttempts,
            replyBox: replyToStore,
          });
          if (!saved.ok) {
            setFeedback({ ok: false, text: saved.message });
            return;
          }
        }

        if (isMessengerSimulation) {
          setChatLog((prev) => [
            ...prev,
            {
              id: `${stamp}-col-ok`,
              sender: "colleague",
              authorName: colleagueName,
              text: cleanReply ?? chosen.feedback,
              time: "방금 전",
              tone: "positive",
            },
          ]);
        }

        setDeferredSaveError(null);
        setAttempts(nextAttempts);
        setStepIndex(nextStepIdx);
        setSelectedChoiceId("");
        setResumedNotice(false);
        setShowHint(false);
        setFeedback({ ok: true, text: chosen.feedback });
        return;
      }

      // Final step -> either defer completion to Auditorium Session 06 or complete activity immediately
      const wasAlreadyDone = Boolean(existingCompletion);
      if (deferCompletion && !wasAlreadyDone) {
        if (!onDeferredPass) {
          const missingMsg =
            "실습 통과 저장 핸들러가 연결되지 않아 통과 상태를 확정할 수 없습니다.";
          setDeferredSaveError(missingMsg);
          setFeedback({ ok: false, text: missingMsg });
          return;
        }
        const deferredRes = await onDeferredPass(nextAttempts);
        if (!deferredRes.ok) {
          const errMsg =
            deferredRes.message ||
            "실습 통과 기록을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";
          setDeferredSaveError(errMsg);
          setFeedback({ ok: false, text: errMsg });
          return;
        }
        setDeferredSaveError(null);
      } else {
        const res = await completeActivity(
          activeHire.id,
          activity.id,
          channel,
          nextAttempts,
        );
        if (!res.ok) {
          setFeedback({ ok: false, text: res.message });
          return;
        }
        triggerCelebration();
      }

      if (isMessengerSimulation) {
        setChatLog((prev) => [
          ...prev,
          {
            id: `${stamp}-col-final`,
            sender: "colleague",
            authorName: colleagueName,
            text: getColleagueClosingReply(activity, content, chosen.feedback),
            time: "방금 전",
            tone: "positive",
          },
        ]);
      }

      setAttempts(nextAttempts);
      setResumedNotice(false);
      setWasReviewRun(wasAlreadyDone);
      setJustCompleted(true);
      setFeedback({ ok: true, text: chosen.feedback });
    } finally {
      setSubmitting(false);
    }
  }

  function handleRestartReview() {
    setStepIndex(0);
    setSelectedChoiceId("");
    setJustCompleted(false);
    setShowHint(false);
    setFeedback(null);
    setDeferredSaveError(null);
    setChatLog(
      buildInitialChatLog(
        activity!,
        content!,
        colleague,
        activeHire.name,
        firstName,
        0,
        null,
      ),
    );
  }

  return (
    <div
      className={`mw-root mw-mode-${mode} ${isMessengerSimulation ? "mw-kind-messenger" : isHandbook ? "mw-kind-handbook" : "mw-kind-quiz"}`}
    >
      {/* Top Workplace Bar */}
      <header className="mw-topbar">
        <div className="mw-topbar-left">
          <div className="mw-context-tags">
            <span className="mw-space-pill">{displayRoom}</span>
            <span className="pill pill-neutral">
              {stageLabel(activity.stageId)}
            </span>
            <span
              className={`pill ${activity.required ? "pill-brand" : "pill-neutral"}`}
            >
              {activity.required ? "필수 미션" : "선택 미션"}
            </span>
            <span className="mw-step-pill" aria-label="현재 진행 단계">
              {justCompleted
                ? "미션 완료"
                : `${Math.min(stepIndex + 1, totalSteps)} / ${totalSteps}단계`}
            </span>
          </div>
          <h2 id="mission-modal-title" className="mw-title">
            {content.title}
          </h2>
        </div>

        <div className="mw-topbar-actions">
          {mode === "modal" && onToggleExpand && (
            <button
              type="button"
              className="btn btn-secondary btn-sm mw-expand-btn"
              onClick={onToggleExpand}
              aria-label={expanded ? "기본 팝업 크기로 축소" : "전체 화면 확장"}
              title={expanded ? "기본 크기" : "전체 화면 확장"}
            >
              {expanded ? "기본 크기" : "전체 화면"}
            </button>
          )}
          {mode === "modal" && onClose ? (
            <button
              type="button"
              className="guide-icon-btn mw-close-btn"
              onClick={onClose}
              aria-label="미션 팝업 닫기"
              title="닫기 (Esc · 진행 상태 보존)"
            >
              ×
            </button>
          ) : (
            <Link
              className="btn btn-secondary btn-sm"
              to={channel === "space" ? "/employee/space" : "/employee/journey"}
            >
              {channel === "space"
                ? "← 가상 오피스로 돌아가기"
                : "← 여정 지도로 돌아가기"}
            </Link>
          )}
        </div>
      </header>

      {/* Status Notices (Resume or Review) */}
      {resumedNotice && !existingCompletion && !justCompleted && (
        <div className="mw-status-strip mw-status-info" role="status">
          저장된 중간 진행 상태(
          <strong>
            {stepIndex + 1}/{totalSteps}단계
          </strong>
          )에서 이어서 진행하고 있어요.
        </div>
      )}

      {existingCompletion && !justCompleted && (
        <div className="mw-status-strip mw-status-done" role="status">
          <IconCheck size={14} />
          <span>
            이미 이수한 미션({existingCompletion.completedAt})이에요. 편하게
            복습하셔도 완료 기록은 중복 집계되지 않아요.
          </span>
        </div>
      )}

      {/* Full-Width Primary Problem Workspace */}
      <div className="mw-body-grid">
        <section
          className="mw-main-stage"
          aria-label={
            isMessengerSimulation ? "업무 메신저 대화 공간" : "미션 수행 공간"
          }
        >
          {justCompleted ? (
            /* Completion & Real-Work Feedback Screen */
            <div className="mw-complete-panel" role="status" aria-live="polite">
              {!deferCompletion && !wasReviewRun && progress.completedAllRequired ? (
                <div
                  className="mw-complete-celebration"
                  style={{
                    padding: "20px 22px",
                    borderRadius: 16,
                    background:
                      "linear-gradient(135deg, #182749 0%, #243b6b 65%, #304c84 100%)",
                    color: "#ffffff",
                    border: "1px solid rgba(255, 214, 153, 0.45)",
                    boxShadow: "0 14px 30px rgba(24, 39, 73, 0.22)",
                    display: "grid",
                    gap: 8,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      aria-hidden="true"
                      style={{
                        display: "inline-grid",
                        placeItems: "center",
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        background: "rgba(255, 255, 255, 0.16)",
                        fontSize: "1.3rem",
                        flex: "none",
                      }}
                    >
                      🎉
                    </span>
                    <div>
                      <span
                        style={{
                          display: "inline-block",
                          fontSize: "0.74rem",
                          fontWeight: 800,
                          letterSpacing: "0.08em",
                          color: "#ffd699",
                        }}
                      >
                        ONBOARDING COMPLETE · 온보딩 완주 축하
                      </span>
                      <h3 style={{ margin: "2px 0 0", color: "#ffffff", fontSize: "1.22rem" }}>
                        {activeHire.name}님, ENSAPIA 온보딩 완주를 축하합니다!
                      </h3>
                    </div>
                  </div>
                  <p style={{ margin: 0, color: "rgba(255,255,255,0.88)", fontSize: "0.9rem", lineHeight: 1.55 }}>
                    배정된 필수 온보딩 교육({progress.completedRequired}/{progress.requiredCount})을 모두 수료하셨어요. ENSAPIA에서의 새로운 여정과 첫 여정을 진심으로 응원합니다!
                  </p>
                </div>
              ) : (
                <div className="mw-complete-hero">
                  <span className="mw-complete-badge">
                    <IconCheck size={20} />
                  </span>
                  <div>
                    <span className="pb-eyebrow">
                      {wasReviewRun ? "REVIEW COMPLETE" : "MISSION COMPLETED"}
                    </span>
                    <h3>
                      {deferCompletion && !wasReviewRun
                        ? "실무 판단 활동을 마쳤어요!"
                        : wasReviewRun
                          ? "미션 복습을 마쳤어요!"
                          : "실무 미션을 완료했어요!"}
                    </h3>
                    <p>
                      {deferCompletion && !wasReviewRun
                        ? "대강의장 강의 화면으로 돌아가 남은 세션과 최종 수료 기록을 완료해 주세요."
                        : wasReviewRun
                          ? "기존 완료 기록을 그대로 유지하며 업무 흐름을 다시 확인했습니다 (중복 집계 없음)."
                          : "방금 완료한 기록이 온보딩 여정 지도와 담당자 현황에 즉시 반영되었습니다."}
                    </p>
                  </div>
                </div>
              )}

              {isMessengerSimulation && chatLog.length > 0 && (
                <div className="mw-complete-last-reply">
                  <strong>{colleagueName}의 마무리 회신</strong>
                  <p>{chatLog[chatLog.length - 1]?.text}</p>
                </div>
              )}

              <div className="mw-takeaway-box">
                <span className="mw-label">실무 수행 피드백</span>
                <ul>
                  {getCompletionTakeaways(activity, content).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="mw-progress-summary">
                <div>
                  <span className="mw-label">필수 온보딩 진행률</span>
                  <strong>
                    {progress.completedRequired} / {progress.requiredCount} 완료
                    ({progress.percent}%)
                  </strong>
                </div>
                <div className="mw-progress-bar" aria-hidden="true">
                  <div
                    className="mw-progress-fill"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>

              <div className="mw-complete-actions">
                {!deferCompletion && !wasReviewRun && progress.completedAllRequired ? (
                  <>
                    <Link
                      className="btn btn-primary"
                      to="/employee/journey?leg=finish"
                      onClick={onClose}
                    >
                      🎉 온보딩 완주 여정 보기 <IconArrowRight size={15} />
                    </Link>
                    <Link
                      className="btn btn-secondary"
                      to="/employee/profile#check-in"
                      onClick={onClose}
                    >
                      첫 주 체크인 남기기
                    </Link>
                  </>
                ) : (
                  nextUp && (
                    <Link className="btn btn-primary" to={nextUp.to}>
                      다음 · {nextUp.title} <IconArrowRight size={15} />
                    </Link>
                  )
                )}
                {mode === "modal" && onClose ? (
                  <button
                    type="button"
                    className={
                      nextUp || (!deferCompletion && !wasReviewRun && progress.completedAllRequired)
                        ? "btn btn-secondary"
                        : "btn btn-primary"
                    }
                    onClick={onReturnAfterCompletion ?? onClose}
                  >
                    {returnLabel ?? "가상 오피스로 돌아가기"}
                  </button>
                ) : (
                  <Link
                    to={
                      channel === "space"
                        ? "/employee/space"
                        : "/employee/journey"
                    }
                    className={
                      nextUp || (!deferCompletion && !wasReviewRun && progress.completedAllRequired)
                        ? "btn btn-secondary"
                        : "btn btn-primary"
                    }
                  >
                    {channel === "space"
                      ? "가상 오피스로 돌아가기"
                      : "여정 지도로 돌아가기"}
                  </Link>
                )}

                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleRestartReview}
                >
                  대화 다시 살펴보기
                </button>
              </div>
            </div>
          ) : isMessengerSimulation ? (
            /* Workplace Messenger Conversation UI */
            <div className="mw-messenger-shell">
              <div className="mw-messenger-head">
                <div className="mw-channel-title">
                  <span className="ojt-online-dot" aria-hidden="true" />
                  <strong>
                    {colleague
                      ? `${colleague.name} ${colleague.relation}님과의 업무 대화`
                      : "팀 실무 메신저"}
                  </strong>
                </div>
                <span className="mw-channel-sub">
                  단계 {stepIndex + 1} / {totalSteps}
                </span>
              </div>

              <div className="mw-chat-feed" aria-live="polite">
                {chatLog.map((msg) => (
                  <div
                    key={msg.id}
                    className={`mw-chat-row mw-chat-${msg.sender}`}
                  >
                    {msg.sender === "colleague" && colleague && (
                      <img
                        src={colleague.photo}
                        alt={colleague.name}
                        className="mw-chat-avatar"
                      />
                    )}
                    <div
                      className={`mw-chat-bubble mw-bubble-${msg.sender} ${
                        msg.tone === "positive"
                          ? "mw-bubble-positive"
                          : msg.tone === "clarify"
                            ? "mw-bubble-clarify"
                            : ""
                      }`}
                    >
                      <div className="mw-chat-meta">
                        <strong>{msg.authorName}</strong>
                        <span>{msg.time}</span>
                      </div>
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {currentStep && (
                <div className="mw-reply-composer">
                  <div className="mw-composer-prompt">
                    <span className="mw-label">답장 선택</span>
                    <p>{currentStep.prompt}</p>
                  </div>

                  <div
                    className="mw-reply-options"
                    role="radiogroup"
                    aria-label={currentStep.prompt}
                  >
                    {currentStep.choices.map((choice) => {
                      const active = selectedChoiceId === choice.id;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`mw-reply-draft ojt-choice-item ${
                            active ? "mw-reply-draft-selected" : ""
                          }`}
                          onClick={() => setSelectedChoiceId(choice.id)}
                        >
                          <span className="mw-reply-dot" aria-hidden="true" />
                          <span className="mw-reply-text">{choice.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {deferredSaveError ? (
                    <div
                      className="mw-inline-guide-tip ojt-feedback-box ojt-feedback-retry"
                      role="alert"
                      data-deferred-save-error="true"
                    >
                      <strong>실습 통과 저장 실패</strong>
                      <p>{deferredSaveError}</p>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        data-deferred-retry="true"
                        disabled={submitting}
                        onClick={() => void handleSendResponse()}
                      >
                        {submitting ? "저장 재시도 중..." : "다시 저장하기"}
                      </button>
                    </div>
                  ) : feedback && !feedback.ok ? (
                    <div
                      className="mw-inline-guide-tip ojt-feedback-box ojt-feedback-retry"
                      role="status"
                    >
                      <strong>업무 판단 포인트</strong>
                      <p>{feedback.text}</p>
                    </div>
                  ) : null}

                  {feedback && feedback.ok && (
                    <div
                      className="mw-inline-guide-tip ojt-feedback-box ojt-feedback-ok"
                      role="status"
                    >
                      <strong>좋은 대응이에요</strong>
                      <p>{feedback.text}</p>
                    </div>
                  )}

                  <div className="mw-composer-footer ojt-composer-foot">
                    {mode === "page" && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setShowHint((prev) => !prev)}
                      >
                        {showHint ? "힌트 닫기" : "실무 힌트 보기"}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={submitting}
                      onClick={() => void handleSendResponse()}
                    >
                      {submitting
                        ? "저장 확인 중..."
                        : stepIndex + 1 < totalSteps
                          ? "답장 보내고 이어가기 →"
                          : "답장 보내고 미션 완료"}
                    </button>
                  </div>

                  {mode === "page" && showHint && (
                    <p className="mw-page-hint-box">
                      {getGuideHintText(activity, content, stepIndex)}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Culture Handbook (Kind A) & Interactive Judgment Card (Kind B) */
            <div className="mw-standard-panel">
              {content.summaryCards.length > 0 && (
                <details
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: 12,
                    padding: "10px 14px",
                  }}
                >
                  <summary
                    style={{
                      cursor: "pointer",
                      fontSize: "0.84rem",
                      fontWeight: 700,
                      color: "#1e3a8a",
                    }}
                  >
                    핵심 안내 요약 ({content.summaryCards.length}개)
                  </summary>
                  <ul
                    style={{
                      margin: "8px 0 0",
                      paddingLeft: 18,
                      display: "grid",
                      gap: 4,
                      fontSize: "0.84rem",
                      color: "#334155",
                      lineHeight: 1.5,
                    }}
                  >
                    {content.summaryCards.map((card, idx) => (
                      <li key={idx}>{card}</li>
                    ))}
                  </ul>
                </details>
              )}
              {currentStep && (
                <>
                  <div className="mw-standard-head">
                    <span className="pb-eyebrow">
                      {isHandbook ? "COMPANY HANDBOOK" : "WORKPLACE JUDGMENT"}
                    </span>
                    <h3>{currentStep.prompt}</h3>
                    <p>{currentStep.contextCard}</p>
                  </div>

                  <div
                    className="mw-reply-options"
                    role="radiogroup"
                    aria-label={currentStep.prompt}
                  >
                    {currentStep.choices.map((choice) => {
                      const active = selectedChoiceId === choice.id;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`mw-reply-draft ojt-choice-item ${
                            active ? "mw-reply-draft-selected" : ""
                          }`}
                          onClick={() => setSelectedChoiceId(choice.id)}
                        >
                          <span className="mw-reply-dot" aria-hidden="true" />
                          <span className="mw-reply-text">{choice.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {deferredSaveError ? (
                    <div
                      className="mw-inline-guide-tip ojt-feedback-box ojt-feedback-retry"
                      role="alert"
                      data-deferred-save-error="true"
                    >
                      <strong>실습 통과 저장 실패</strong>
                      <p>{deferredSaveError}</p>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        data-deferred-retry="true"
                        disabled={submitting}
                        onClick={() => void handleSendResponse()}
                      >
                        {submitting ? "저장 재시도 중..." : "다시 저장하기"}
                      </button>
                    </div>
                  ) : feedback ? (
                    <div
                      className={`mw-inline-guide-tip ojt-feedback-box ${
                        feedback.ok ? "ojt-feedback-ok" : "ojt-feedback-retry"
                      }`}
                      role="status"
                    >
                      <strong>
                        {feedback.ok
                          ? "정확한 실무 기준이에요"
                          : "한 번 더 확인해 볼까요?"}
                      </strong>
                      <p>{feedback.text}</p>
                    </div>
                  ) : null}

                  <div className="mw-composer-footer ojt-composer-foot">
                    {mode === "page" && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setShowHint((prev) => !prev)}
                      >
                        {showHint ? "힌트 닫기" : "힌트 보기"}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={submitting}
                      onClick={() => void handleSendResponse()}
                    >
                      {submitting
                        ? "저장 확인 중..."
                        : isHandbook
                          ? "내용 확인하고 완료하기"
                          : stepIndex + 1 < totalSteps
                            ? "선택 확정하고 다음 단계 →"
                            : "선택 확정하고 미션 완료"}
                    </button>
                  </div>

                  {mode === "page" && showHint && (
                    <p className="mw-page-hint-box">
                      {getGuideHintText(activity, content, stepIndex)}
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
