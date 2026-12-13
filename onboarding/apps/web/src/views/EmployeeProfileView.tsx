import { HireFace } from "../components/HireFace";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { CheckInMilestone } from "../demo/contracts";
import {
  checkInKey,
  currentStageLabel,
  docStatusBadgeClass,
  docStatusLabel,
  documentSubmissionModeLabel,
  isHireAssigned,
  resolveActivityMeta,
  resolveDocumentSubmissionMode,
  resolveTrackScope,
  stageLabel,
  summarizePreboardingDocs,
  summarizeProgress,
  trackScopeLabel,
} from "../demo/helpers";
import { SPACE_ROOMS } from "../demo/spaceMap";
import { useDemo } from "../demo/store";

const SCORE_OPTIONS: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5];

function followUpLabel(status?: "open" | "in_progress" | "resolved") {
  if (status === "resolved") return "HR 조치 완료";
  if (status === "in_progress") return "HR 확인 중";
  return "접수 완료";
}

export function EmployeeProfileView() {
  const { state, activeHire, submitCheckIn } = useDemo();
  const prog = summarizeProgress(activeHire);
  const assigned = isHireAssigned(activeHire);
  const docSummary = summarizePreboardingDocs(state, activeHire.id);
  const hireDocs = state.documents.filter((d) => d.hireId === activeHire.id);

  const [milestone, setMilestone] = useState<CheckInMilestone>("week1");
  const existingCheckIn =
    state.checkIns?.[checkInKey(activeHire.id, milestone)] ?? null;
  const [mood, setMood] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [clarityScore, setClarityScore] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [supportScore, setSupportScore] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [highlights, setHighlights] = useState("");
  const [blockers, setBlockers] = useState("");
  const [needsFollowUp, setNeedsFollowUp] = useState(false);
  const [checkInStatus, setCheckInStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (existingCheckIn) {
      setMood(existingCheckIn.mood);
      setClarityScore(existingCheckIn.clarityScore);
      setSupportScore(existingCheckIn.supportScore);
      setHighlights(existingCheckIn.highlights);
      setBlockers(existingCheckIn.blockers);
      setNeedsFollowUp(existingCheckIn.needsFollowUp);
    } else {
      setMood(4);
      setClarityScore(4);
      setSupportScore(4);
      setHighlights("");
      setBlockers("");
      setNeedsFollowUp(false);
    }
    setCheckInStatus("");
  }, [activeHire.id, milestone, existingCheckIn?.submittedAt]);

  async function handleCheckInSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const res = await submitCheckIn({
        hireId: activeHire.id,
        milestone,
        mood,
        clarityScore,
        supportScore,
        highlights: highlights.trim() || "온보딩 일정을 순조롭게 따라가고 있습니다.",
        blockers: blockers.trim(),
        needsFollowUp,
      });
      setCheckInStatus(res.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="pb-editorial-section">
      {/* Editorial Profile Header */}
      <div className="pb-section-header em-profile-top">
        <div className="em-profile-head">
          <div className="em-avatar-lg" aria-hidden="true">
            <HireFace hireId={activeHire.id} name={activeHire.name} />
          </div>
          <div>
            <span className="pb-eyebrow">
              {state.companyName} · {activeHire.code} ·{" "}
              {currentStageLabel(activeHire)}
            </span>
            <h1>{activeHire.name}</h1>
            <p>
              {activeHire.department} · {activeHire.roleTitle} · 입사 예정일{" "}
              {activeHire.startDate}
            </p>
          </div>
        </div>
        <div className="em-home-actions">
          <Link to="/employee/preboarding" className="btn btn-secondary btn-sm">
            입사 전 안내
          </Link>
          <Link to="/employee/resources" className="btn btn-secondary btn-sm">
            자료실
          </Link>
          <Link to="/employee/connect" className="btn btn-secondary btn-sm">
            소통·문의
          </Link>
          <Link to="/employee/journey" className="btn btn-primary btn-sm">
            온보딩 여정 지도
          </Link>
        </div>
      </div>

      {/* Hairline Progress Metrics */}
      <div className="pb-status-strip">
        <div>
          <span>필수 온보딩 진도</span>
          <strong>
            {assigned
              ? `${prog.percent}% (${prog.completedRequired}/${prog.requiredCount})`
              : "여정 배정 대기"}
          </strong>
        </div>
        <div>
          <span>탐험한 서울 오피스</span>
          <strong>
            {activeHire.discoveredSpaces.length} / {SPACE_ROOMS.length}곳
          </strong>
        </div>
        <div>
          <span>필수 입사 서류 승인</span>
          <strong>
            {docSummary.coreApproved} / {docSummary.coreTotal}건
          </strong>
        </div>
      </div>

      {/* P1-4: First Week / First Month Onboarding Check-in */}
      <section className="pb-block" id="check-in" aria-labelledby="checkin-heading">
        <div className="pb-block-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 id="checkin-heading">첫 주 · 첫 달 적응 체크인</h2>
            <p>
              적응 상태와 필요한 지원을 남겨주시면 인사팀({activeHire.hrContactName})과 소속 선임이 확인 후 안내해 드립니다.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {(["week1", "month1"] as const).map((m) => {
              const saved = Boolean(state.checkIns?.[checkInKey(activeHire.id, m)]);
              return (
                <button
                  key={m}
                  type="button"
                  className={`btn btn-sm ${milestone === m ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setMilestone(m)}
                >
                  {m === "week1" ? "첫 주 체크인 (W1)" : "첫 달 체크인 (M1)"}
                  {saved ? " ✓" : ""}
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={(e) => void handleCheckInSubmit(e)}
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: 14,
            padding: 20,
            background: "#fff",
            display: "grid",
            gap: 16,
          }}
        >
          {existingCheckIn && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                padding: "10px 14px",
                borderRadius: 10,
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                fontSize: 13,
              }}
            >
              <span>
                마지막 제출: <strong>{existingCheckIn.submittedAt}</strong>
              </span>
              <span
                className={`pill ${
                  existingCheckIn.followUpStatus === "resolved"
                    ? "pill-success"
                    : existingCheckIn.needsFollowUp
                      ? "pill-warn"
                      : "pill-brand"
                }`}
              >
                {followUpLabel(existingCheckIn.followUpStatus)}
              </span>
            </div>
          )}

          {existingCheckIn?.followUpNote && (
            <div
              style={{
                padding: "12px 14px",
                borderRadius: 10,
                background: "#eff6ff",
                border: "1px solid #bfdbfe",
                fontSize: 13.5,
              }}
            >
              <strong style={{ display: "block", marginBottom: 4, color: "#1d4ed8" }}>
                인사팀 후속 안내 ({existingCheckIn.followUpBy ?? activeHire.hrContactName}
                {existingCheckIn.followUpAt ? ` · ${existingCheckIn.followUpAt}` : ""})
              </strong>
              <p style={{ margin: 0, color: "#1e3a8a" }}>{existingCheckIn.followUpNote}</p>
            </div>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 14,
            }}
          >
            {(
              [
                ["전반적 적응 체감", mood, setMood],
                ["업무·역할 명확도", clarityScore, setClarityScore],
                ["선임·팀 지원 만족도", supportScore, setSupportScore],
              ] as const
            ).map(([label, val, setter]) => (
              <div
                key={label}
                style={{
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: "#f8fafc",
                  border: "1px solid #edf2f7",
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                  {label} <span style={{ color: "#1d4ed8" }}>({val}/5)</span>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {SCORE_OPTIONS.map((score) => (
                    <button
                      key={score}
                      type="button"
                      aria-label={`${label} ${score}점`}
                      aria-pressed={val === score}
                      onClick={() => setter(score)}
                      style={{
                        width: 34,
                        height: 32,
                        borderRadius: 8,
                        border: val === score ? "1px solid #1e3a8a" : "1px solid #cbd5e1",
                        background: val === score ? "#1e3a8a" : "#fff",
                        color: val === score ? "#fff" : "#334155",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {score}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 12,
            }}
          >
            <label style={{ display: "grid", gap: 6, fontSize: 13.5, fontWeight: 600 }}>
              좋았던 점 · 적응에 도움이 된 경험
              <textarea
                rows={3}
                value={highlights}
                onChange={(e) => setHighlights(e.target.value)}
                placeholder="예: 첫날 오전 공통 온보딩과 팀 멘토링 덕분에 업무 흐름을 빠르게 파악했습니다."
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid #cbd5e1",
                  font: "inherit",
                  fontWeight: 400,
                }}
              />
            </label>
            <label style={{ display: "grid", gap: 6, fontSize: 13.5, fontWeight: 600 }}>
              어려운 점 · 추가 안내나 지원이 필요한 부분
              <textarea
                rows={3}
                value={blockers}
                onChange={(e) => setBlockers(e.target.value)}
                placeholder="예: 사내 협업 도구 권한 신청이나 부서별 실무 자료 위치가 조금 헷갈립니다."
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid #cbd5e1",
                  font: "inherit",
                  fontWeight: 400,
                }}
              />
            </label>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={needsFollowUp}
                onChange={(e) => setNeedsFollowUp(e.target.checked)}
              />
              인사팀 또는 담당 선임의 후속 면담·안내를 요청합니다
            </label>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={submitting}
            >
              {submitting
                ? "저장 중..."
                : existingCheckIn
                  ? "체크인 수정 저장"
                  : milestone === "week1"
                    ? "첫 주 체크인 제출"
                    : "첫 달 체크인 제출"}
            </button>
          </div>
          {checkInStatus && (
            <p role="status" style={{ margin: 0, fontSize: 13, color: "#15803d", fontWeight: 600 }}>
              {checkInStatus}
            </p>
          )}
        </form>
      </section>

      {/* Assigned Required Onboarding Activities */}
      <section className="pb-block">
        <div className="pb-block-head">
          <h2>배정된 온보딩 교육 현황</h2>
          <p>
            필수 온보딩 교육 이수 현황({prog.completedRequired}/{prog.requiredCount} · {prog.percent}%)을 확인하고 바로 이어서 진행할 수 있습니다.
          </p>
        </div>

        {activeHire.assignedActivities.filter((act) => act.required).length === 0 ? (
          <p className="pb-muted-line">
            아직 배정된 온보딩 교육이 없습니다. 온보딩 프로그램이 배정되면 이곳에 표시됩니다.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>단계</th>
                  <th>교육명</th>
                  <th>대상 트랙</th>
                  <th>상태</th>
                  <th>열기</th>
                </tr>
              </thead>
              <tbody>
                {activeHire.assignedActivities
                  .filter((act) => act.required)
                  .map((act) => {
                  const rec = activeHire.completions[act.id];
                  const meta = resolveActivityMeta(act);
                  const isAud =
                    act.zoneId === "auditorium" || meta.activityType === "auditorium";
                  const dest =
                    isAud && activeHire.spaceEnabled
                      ? `/employee/space/auditorium?activityId=${encodeURIComponent(act.id)}`
                      : `/employee/learn/${encodeURIComponent(act.id)}?channel=journey`;
                  const scope = resolveTrackScope(act);
                  return (
                    <tr key={act.id}>
                      <td>{stageLabel(act.stageId)}</td>
                      <td>
                        <strong>{act.title}</strong>
                      </td>
                      <td>
                        <span
                          className={`pill ${scope === "common" ? "pill-neutral" : "pill-brand"}`}
                        >
                          {trackScopeLabel(act)}
                        </span>
                      </td>
                      <td>
                        {rec ? (
                          <span className="pill pill-success">
                            완료 ({rec.completedAt})
                          </span>
                        ) : (
                          <span className="pill pill-neutral">미완료</span>
                        )}
                      </td>
                      <td>
                        <Link to={dest} className="btn btn-secondary btn-sm">
                          {rec ? "다시 보기" : "교육 열기"}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Documents Summary */}
      <section className="pb-block">
        <div className="pb-block-head">
          <h2>입사 서류 현황</h2>
          <p>담당자: {activeHire.hrContactName}</p>
        </div>
        <div className="pb-hairline-list">
          {hireDocs.map((doc) => {
            const mode = resolveDocumentSubmissionMode(state, doc);
            return (
              <div key={doc.id} className="pb-hairline-row em-act-row">
                <div className="em-act-info">
                  <div className="pb-doc-title-line">
                    <strong>{doc.title}</strong>
                    <span className="pill pill-neutral">
                      {doc.category === "core" ? "필수" : "조건부"}
                    </span>
                    <span className="pill pill-neutral">
                      {documentSubmissionModeLabel(mode)}
                    </span>
                  </div>
                  <p>
                    담당: {doc.ownerLabel} · 기한: {doc.dueLabel}
                  </p>
                </div>
                <span className={`pill ${docStatusBadgeClass(doc.reviewStatus)}`}>
                  {docStatusLabel(doc.reviewStatus)}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
