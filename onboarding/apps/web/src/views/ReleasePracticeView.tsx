import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useDemo } from "../demo/store";
import "./release-practice.css";

type Draft = { title: string; fields: Record<string, string> };
type Receipt = { id: string; submittedAt: string };
type Report = {
  id: string;
  title: string;
  status: "review" | "needs_info" | "approved";
  versions: { n: number; submittedAt: string; fields: Record<string, string> }[];
  request: { note: string } | null;
  decision: { priority: string; owner: string; note: string } | null;
};
type AgentState = {
  fields: { key: string; label: string }[];
  reports: Report[];
  samples: { initial: Draft; resubmit: Draft };
};
const empty: Draft = { title: "", fields: {} };
const statusLabels = { review: "운영자 검토 대기", needs_info: "보완 요청", approved: "승인 완료" };

function storedReceipt(key: string): Receipt | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as Receipt : null;
  } catch {
    return null;
  }
}

async function agentApi(route: string, draft?: Draft, signal?: AbortSignal) {
  const response = await fetch(route, {
    signal: signal ?? null,
    cache: "no-store",
    ...(draft ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) } : {}),
  });
  if (!response.headers.get("Content-Type")?.includes("application/json")) {
    throw new Error("출시 점검 에이전트가 실행 중인지 확인해 주세요.");
  }
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "출시 점검 에이전트에 연결하지 못했어요.");
  return { data: body as AgentState, reportId: response.headers.get("X-Report-Id") };
}

export function ReleasePracticeView() {
  const { activeHire, state } = useDemo();
  const scope = "ensapia-release-practice:" + state.resetEpoch + ":" + activeHire.id;
  return <PracticeForm key={scope} scope={scope} />;
}

function PracticeForm({ scope }: { scope: string }) {
  const [receipt, setReceipt] = useState(() => storedReceipt(scope));
  const [agent, setAgent] = useState<AgentState | null>(null);
  const [draft, setDraft] = useState<Draft>(empty);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const report = agent?.reports.find((item) =>
    item.id === receipt?.id && item.versions[0]?.submittedAt === receipt.submittedAt);
  const version = report?.versions.at(-1);
  const canEdit = !report || report.status === "needs_info";

  useEffect(() => {
    const controller = new AbortController();
    agentApi("/api/state", undefined, controller.signal)
      .then(({ data }) => { setAgent(data); setError(""); })
      .catch((err: Error) => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [refresh]);

  useEffect(() => {
    if (version && report?.status === "needs_info") {
      setDraft({ title: report.title, fields: version.fields });
    }
  }, [report?.status, report?.title, version?.n]); // A refresh of the same version keeps in-progress edits.

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!agent || busy || !canEdit) return;
    setBusy(true);
    setError("");
    try {
      const route = report ? "/api/reports/" + report.id + "/resubmit" : "/api/reports";
      const { data, reportId } = await agentApi(route, draft);
      const entry = data.reports.find((item) => item.id === (report?.id ?? reportId));
      if (!entry || !entry.versions[0]) throw new Error("보고서 접수 번호를 확인하지 못했어요.");
      const saved = { id: entry.id, submittedAt: entry.versions[0].submittedAt };
      setAgent(data);
      setReceipt(saved);
      try { localStorage.setItem(scope, JSON.stringify(saved)); } catch { /* The report remains available until reload. */ }
    } catch (err) {
      setError(err instanceof Error ? err.message : "보고서를 제출하지 못했어요.");
    } finally {
      setBusy(false);
    }
  }

  function loadSample() {
    if (!agent) return;
    const sample = report ? agent.samples.resubmit : agent.samples.initial;
    setDraft({ title: report?.title ?? sample.title, fields: { ...sample.fields } });
  }

  return (
    <main className="release-practice">
      <Link to="/employee/journey">← 온보딩 여정</Link>
      <h1>출시 점검 실습</h1>
      <p>서비스 스테이징에서 발견한 이상 현상을 보고하세요. 운영자가 분석 결과를 확인하고 보완을 요청하거나 승인합니다.</p>
      <div className="release-practice-actions">
        <button type="button" className="btn" disabled={busy} onClick={() => setRefresh((n) => n + 1)}>상태 새로고침</button>
        {report && <a className="btn" href={"/?report=" + encodeURIComponent(report.id) + "&from=onboarding#operator"}>운영자 화면에서 보기 →</a>}
      </div>
      {error && <p role="alert" className="release-practice-notice">{error}</p>}
      {receipt && agent && !report && <p role="status">저장된 보고서를 찾을 수 없어요. 새 실습 보고서를 제출할 수 있습니다.</p>}
      {report && <section className="release-practice-notice" aria-live="polite">
        <strong>{report.id} · v{version?.n} · {statusLabels[report.status]}</strong>
        <p>{report.title}</p>
        {report.status === "needs_info" && <p>{report.request?.note}</p>}
        {report.decision && <p>{report.decision.priority} · {report.decision.owner} {report.decision.note}</p>}
      </section>}
      {agent && canEdit && <form onSubmit={submit} aria-label="이상 현상 보고서">
        <label>제목
          <input required maxLength={120} readOnly={Boolean(report)} value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
        </label>
        {agent.fields.map(({ key, label }) => <label key={key}>{label}
          <textarea maxLength={4000} rows={3} value={draft.fields[key] ?? ""}
            onChange={(event) => setDraft({ ...draft, fields: { ...draft.fields, [key]: event.target.value } })} />
        </label>)}
        <div className="release-practice-actions">
          <button type="button" className="btn" disabled={busy} onClick={loadSample}>{report ? "보완 샘플 채우기" : "샘플 채우기"}</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "분석 중…" : report ? "보완해서 다시 제출" : "보고서 제출"}
          </button>
        </div>
      </form>}
    </main>
  );
}
