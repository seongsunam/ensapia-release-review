import { HireFaceChip } from "../components/HireFace";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toHireRef, useSocial, formatSocialTime } from "../components/useSocial";
import { useDemo } from "../demo/store";
import {
  ADMIN_ACTOR,
  adminUpdateEmployee,
  approvedEmployees,
  assignHire,
  boardFor,
  CONTACT_ROLE_LABEL,
  CONTACT_ROLES,
  dismissReport,
  employeeById,
  FAQ_CATEGORY_LABEL,
  hrInquiries,
  moderate,
  moveItem,
  PROFILE_FIELD_LABEL,
  PROFILE_FIELDS,
  PROFILE_VISIBILITY_LABEL,
  removeBenefit,
  removeFaq,
  socialId,
  teamById,
  updateTeam,
  upsertBenefit,
  upsertFaq,
  type ContactRole,
  type EmployeeBenefit,
  type FaqCategory,
  type FaqItem,
  type ProfileVisibility,
  type SocialTeam,
} from "../demo/preboarding-social";
import "../components/studio-social.css";

type Tab = "assign" | "teams" | "people" | "benefits" | "faq" | "boards" | "inquiries";
const TABS: [Tab, string][] = [
  ["assign", "입사자 배정"],
  ["teams", "팀 소개"],
  ["people", "직원 프로필·참여 권한"],
  ["benefits", "복리후생"],
  ["faq", "FAQ"],
  ["boards", "환영 공간·신고"],
  ["inquiries", "HR 문의"],
];

/**
 * 입사 전 소통 관리 (PRE-21). Private messages between hires and leaders, seniors or
 * mentors are never shown here; only inquiries addressed to an HR contact appear.
 */
export function AdminConnectView() {
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find(([t]) => t === params.get("tab"))?.[0] ?? "assign") as Tab;
  const { social } = useSocial();
  const openReports = social.reports.filter((r) => r.status === "open" && r.companyId === social.companyId).length;
  return (
    <div className="biz-stack admin-secondary-flat soc-admin">
      <header className="v4-pagehead">
        <div>
          <h1>입사 전 소통</h1>
          <p className="v4-pagehead-sub">소속팀·담당자 배정, 동료 프로필 공개 범위, 복리후생·FAQ, 팀 환영 공간을 관리합니다. 개인 메시지 내용은 이 화면에 표시되지 않습니다.</p>
        </div>
      </header>
      <nav className="admin-preboarding-sections" aria-label="입사 전 소통 관리 항목">
        {TABS.map(([t, label]) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => setParams({ tab: t }, { replace: true })}>
            {label}{t === "boards" && openReports > 0 && <span className="soc-badge">{openReports}</span>}
          </button>
        ))}
      </nav>
      {tab === "assign" && <AssignTab />}
      {tab === "teams" && <TeamsTab />}
      {tab === "people" && <PeopleTab />}
      {tab === "benefits" && <BenefitsTab />}
      {tab === "faq" && <FaqTab />}
      {tab === "boards" && <BoardsTab />}
      {tab === "inquiries" && <InquiriesTab />}
      <p className="soc-privacy">합성 데이터 시연입니다. 권한 규칙은 이 데모의 클라이언트에서 적용되며, 실제 운영 환경에서는 서버 측 접근 제어가 별도로 필요합니다.</p>
    </div>
  );
}

function Status({ msg }: { msg: string | null }) {
  return msg ? <p className="v4-hint-box" role="status">{msg}</p> : null;
}

/* ───────── 입사자 배정 ───────── */
function AssignTab() {
  const { state } = useDemo();
  const { social, commit } = useSocial();
  const [msg, setMsg] = useState<string | null>(null);
  const teams = social.teams.filter((t) => t.companyId === social.companyId);
  const people = social.employees.filter((e) => e.companyId === social.companyId);
  return (
    <section className="biz-card">
      <h2>입사 예정자별 소속팀 · 담당자</h2>
      <p className="soc-muted">소속팀이 정해지지 않은 입사자는 “미배정”으로 둡니다. 배정하면 입사자와 승인된 팀원에게 제품 내 알림이 표시됩니다(외부 발송 없음).</p>
      <Status msg={msg} />
      <div className="table-scroll" tabIndex={0}>
        <table className="v4-table admin-readable-table soc-assign-table">
          <thead><tr><th>입사자</th><th>소속팀</th>{CONTACT_ROLES.map((r) => <th key={r}>{CONTACT_ROLE_LABEL[r]}</th>)}<th>접근 승인</th></tr></thead>
          <tbody>
            {state.hires.map((h) => {
              const a = social.assignments[h.id];
              const val = { teamId: a?.teamId ?? null, leaderId: a?.leaderId ?? null, seniorId: a?.seniorId ?? null, mentorId: a?.mentorId ?? null, hrId: a?.hrId ?? null };
              const roleKey: Record<ContactRole, keyof typeof val> = { leader: "leaderId", senior: "seniorId", mentor: "mentorId", hr: "hrId" };
              const save = (patch: Partial<typeof val>) => {
                const res = commit((s, now) => assignHire(s, ADMIN_ACTOR, toHireRef(h), { ...val, ...patch }, now), `${h.name}님 배정을 저장했어요.`);
                setMsg(res.message);
              };
              return (
                <tr key={h.id}>
                  <th scope="row"><HireFaceChip hireId={h.id} />{h.name}<small className="soc-cell-sub">{h.department} · {h.startDate}</small></th>
                  <td>
                    <select aria-label={`${h.name} 소속팀`} value={val.teamId ?? ""} onChange={(e) => save({ teamId: e.target.value || null })}>
                      <option value="">미배정</option>
                      {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </td>
                  {CONTACT_ROLES.map((r) => (
                    <td key={r}>
                      <select aria-label={`${h.name} ${CONTACT_ROLE_LABEL[r]}`} value={val[roleKey[r]] ?? ""} onChange={(e) => save({ [roleKey[r]]: e.target.value || null })}>
                        <option value="">지정 안 함</option>
                        {people.filter((p) => (r === "hr" ? p.isHr : true)).map((p) => (
                          <option key={p.id} value={p.id}>{p.name} · {teamById(social, p.teamId)?.name ?? "소속 없음"}</option>
                        ))}
                      </select>
                    </td>
                  ))}
                  <td>{approvedEmployees(social, h.id).length}명</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="soc-muted">접근 승인 = 참여 권한이 있고, 같은 소속팀이거나 지정 담당자인 구성원. 이 구성원만 입사자의 공개 자기소개와 환영 공간을 볼 수 있어요.</p>
    </section>
  );
}

/* ───────── 팀 소개 ───────── */
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
function TeamsTab() {
  const { social, commit } = useSocial();
  const teams = social.teams.filter((t) => t.companyId === social.companyId);
  const [id, setId] = useState(teams[0]?.id ?? "");
  const team = teams.find((t) => t.id === id);
  return (
    <section className="biz-card">
      <h2>팀 소개</h2>
      <label className="field-label" htmlFor="soc-team-pick">팀 선택</label>
      <select id="soc-team-pick" value={id} onChange={(e) => setId(e.target.value)}>
        {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      {team && <TeamForm key={team.id} team={team} onSave={(patch) => commit((s) => updateTeam(s, ADMIN_ACTOR, team.id, patch), "팀 소개를 저장했어요.")} />}
    </section>
  );
}
function TeamForm({ team, onSave }: { team: SocialTeam; onSave: (p: Partial<SocialTeam>) => { message: string } }) {
  const [name, setName] = useState(team.name);
  const [summary, setSummary] = useState(team.summary);
  const [goals, setGoals] = useState(team.goals.join("\n"));
  const [duties, setDuties] = useState(team.duties.map((d) => `${d.title} | ${d.detail}`).join("\n"));
  const [collab, setCollab] = useState(team.collaborators.map((c) => `${c.name} | ${c.reason}`).join("\n"));
  const [msg, setMsg] = useState<string | null>(null);
  const pairs = (s: string) => lines(s).map((l) => { const [a, ...b] = l.split("|"); return [a!.trim(), b.join("|").trim()] as const; });
  return (
    <form className="form-stack soc-admin-form" onSubmit={(e) => {
      e.preventDefault();
      setMsg(onSave({ name, summary, goals: lines(goals), duties: pairs(duties).map(([title, detail]) => ({ title, detail })), collaborators: pairs(collab).map(([n, reason]) => ({ name: n, reason })) }).message);
    }}>
      <label className="field-label">팀 이름<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field-label">팀 소개<textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder={team.useConfigIntro ? "비워 두면 프리보딩 설정의 팀 소개 문구를 사용합니다." : ""} /></label>
      <label className="field-label">주요 목표 (한 줄에 하나)<textarea rows={3} value={goals} onChange={(e) => setGoals(e.target.value)} /></label>
      <label className="field-label">주요 업무 (업무명 | 설명)<textarea rows={3} value={duties} onChange={(e) => setDuties(e.target.value)} placeholder={team.useConfigIntro ? "비워 두면 프리보딩 설정의 주요 업무를 사용합니다." : ""} /></label>
      <label className="field-label">주요 협업 부서 (부서 | 협업 내용)<textarea rows={3} value={collab} onChange={(e) => setCollab(e.target.value)} /></label>
      <div className="hero-actions"><button type="submit" className="btn btn-primary">저장</button></div>
      <Status msg={msg} />
    </form>
  );
}

/* ───────── 직원 프로필 · 참여 권한 ───────── */
function PeopleTab() {
  const { social, commit } = useSocial();
  const [msg, setMsg] = useState<string | null>(null);
  const teams = social.teams.filter((t) => t.companyId === social.companyId);
  const people = social.employees.filter((e) => e.companyId === social.companyId);
  return (
    <section className="biz-card">
      <h2>직원 프로필 · 공개 범위 · 참여 권한</h2>
      <p className="soc-muted">참여 권한은 “신규 입사자 맞이하기” 화면만 열어 줍니다. 관리자 권한과는 별개입니다. 직원 본인도 자신의 공개 범위를 바꿀 수 있어요.</p>
      <Status msg={msg} />
      <div className="table-scroll" tabIndex={0}>
        <table className="v4-table admin-readable-table">
          <thead><tr><th>직원</th><th>소속팀</th><th>참여 권한</th><th>공개 범위</th><th>숨긴 항목</th><th>HR 담당</th></tr></thead>
          <tbody>
            {people.map((p) => {
              const save = (patch: Parameters<typeof adminUpdateEmployee>[3]) => setMsg(commit((s) => adminUpdateEmployee(s, ADMIN_ACTOR, p.id, patch), `${p.name}님 정보를 저장했어요.`).message);
              return (
                <tr key={p.id}>
                  <th scope="row">{p.name}<small className="soc-cell-sub">{p.jobTitle}</small></th>
                  <td><select aria-label={`${p.name} 소속팀`} value={p.teamId ?? ""} onChange={(e) => save({ teamId: e.target.value || null })}>
                    <option value="">소속 없음</option>{teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select></td>
                  <td><label className="soc-inline-check"><input type="checkbox" checked={p.participation} onChange={(e) => save({ participation: e.target.checked })} />{p.participation ? "허용" : "없음"}</label></td>
                  <td><select aria-label={`${p.name} 공개 범위`} value={p.visibility} onChange={(e) => save({ visibility: e.target.value as ProfileVisibility })}>
                    {(Object.keys(PROFILE_VISIBILITY_LABEL) as ProfileVisibility[]).map((v) => <option key={v} value={v}>{PROFILE_VISIBILITY_LABEL[v]}</option>)}
                  </select></td>
                  <td className="soc-field-checks">{PROFILE_FIELDS.map((f) => (
                    <label key={f} className="soc-inline-check"><input type="checkbox" checked={p.hiddenFields.includes(f)} onChange={(e) => save({ hiddenFields: e.target.checked ? [...p.hiddenFields, f] : p.hiddenFields.filter((x) => x !== f) })} />{PROFILE_FIELD_LABEL[f]}</label>
                  ))}</td>
                  <td><label className="soc-inline-check"><input type="checkbox" checked={p.isHr} onChange={(e) => save({ isHr: e.target.checked })} />HR</label></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ───────── 복리후생 ───────── */
const EMPTY_BENEFIT = (): Omit<EmployeeBenefit, "companyId"> => ({ id: socialId("benefit", new Date().toISOString()), title: "", description: "", eligibility: "", conditions: "", howToApply: "", ownerDept: "", link: "", published: true, source: "admin" });
function BenefitsTab() {
  const { social, commit } = useSocial();
  const items = social.benefits.filter((b) => b.companyId === social.companyId);
  const [edit, setEdit] = useState<Omit<EmployeeBenefit, "companyId"> | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const fields: [Exclude<keyof EmployeeBenefit, "companyId" | "id" | "published" | "source">, string][] = [["title", "제목"], ["description", "설명"], ["eligibility", "적용 대상"], ["conditions", "이용 조건"], ["howToApply", "신청 방법"], ["ownerDept", "담당 부서"], ["link", "관련 링크 (https://)"]];
  return (
    <section className="biz-card">
      <h2>복리후생 콘텐츠 (STEP 03 복리후생·업무 도구에 표시)</h2>
      <p className="soc-muted">확인된 내용만 입력해 주세요. 비워 둔 항목은 입사자 화면에 “아직 등록되지 않았어요”로 표시됩니다. 지급액·세부 조건을 추정해 채우지 않습니다.</p>
      <Status msg={msg} />
      <ol className="soc-admin-list">
        {items.map((b, i) => (
          <li key={b.id}>
            <span><strong>{b.title}</strong><small>{b.published ? "공개" : "비공개"} · 상세 {[b.eligibility, b.conditions, b.howToApply, b.ownerDept].filter(Boolean).length}/4{b.source === "public_job_post" ? " · 공개 채용 공고 제목" : ""}</small></span>
            <span className="hero-actions">
              <button type="button" className="btn btn-secondary btn-sm" disabled={i === 0} onClick={() => commit((s) => ({ state: { ...s, benefits: moveItem(s.benefits, b.id, -1) }, error: null }))} aria-label={`${b.title} 위로`}>↑</button>
              <button type="button" className="btn btn-secondary btn-sm" disabled={i === items.length - 1} onClick={() => commit((s) => ({ state: { ...s, benefits: moveItem(s.benefits, b.id, 1) }, error: null }))} aria-label={`${b.title} 아래로`}>↓</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEdit({ ...b })}>편집</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.confirm(`${b.title} 항목을 삭제할까요?`) && setMsg(commit((s) => removeBenefit(s, ADMIN_ACTOR, b.id), "삭제했어요.").message)}>삭제</button>
            </span>
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn-primary" onClick={() => setEdit(EMPTY_BENEFIT())}>항목 추가</button>
      {edit && (
        <form className="form-stack soc-admin-form" onSubmit={(e) => {
          e.preventDefault();
          if (edit.link && !/^https:\/\//.test(edit.link)) { setMsg("관련 링크는 https:// 로 시작해야 해요."); return; }
          const res = commit((s) => upsertBenefit(s, ADMIN_ACTOR, edit), "복리후생 항목을 저장했어요.");
          setMsg(res.ok ? res.message : "제목을 입력해 주세요.");
          if (res.ok) setEdit(null);
        }}>
          <h3>{items.some((b) => b.id === edit.id) ? "항목 편집" : "새 항목"}</h3>
          {fields.map(([k, label]) => (
            <label key={k} className="field-label">{label}
              {k === "conditions" || k === "howToApply" || k === "description"
                ? <textarea rows={2} value={String(edit[k] ?? "")} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} />
                : <input value={String(edit[k] ?? "")} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} />}
            </label>
          ))}
          <label className="soc-inline-check"><input type="checkbox" checked={edit.published} onChange={(e) => setEdit({ ...edit, published: e.target.checked })} />입사자 화면에 공개</label>
          <div className="hero-actions"><button type="button" className="btn btn-secondary" onClick={() => setEdit(null)}>취소</button><button type="submit" className="btn btn-primary">저장</button></div>
        </form>
      )}
    </section>
  );
}

/* ───────── FAQ ───────── */
function FaqTab() {
  const { social, commit } = useSocial();
  const items = social.faqs.filter((f) => f.companyId === social.companyId);
  const [edit, setEdit] = useState<Omit<FaqItem, "companyId"> | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <section className="biz-card">
      <h2>입사 전 FAQ (STEP 05 첫 출근 안내에 표시)</h2>
      <p className="soc-muted">답변은 등록된 문구만 그대로 보여 줍니다(자동 생성 없음). {"{firstDayTime}"} · {"{firstDayLocation}"} · {"{hrName}"} · {"{teamName}"} 은 입사자별 설정 값으로 바뀝니다.</p>
      <Status msg={msg} />
      <ol className="soc-admin-list">
        {items.map((f) => (
          <li key={f.id}>
            <span><strong>{f.question}</strong><small>{FAQ_CATEGORY_LABEL[f.category]} · {f.published ? "공개" : "비공개"}{f.contactRole ? ` · 문의 ${CONTACT_ROLE_LABEL[f.contactRole]}` : ""}</small></span>
            <span className="hero-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEdit({ ...f })}>편집</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.confirm("이 질문을 삭제할까요?") && setMsg(commit((s) => removeFaq(s, ADMIN_ACTOR, f.id), "삭제했어요.").message)}>삭제</button>
            </span>
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn-primary" onClick={() => setEdit({ id: socialId("faq", new Date().toISOString()), category: "other", question: "", answer: "", contactRole: "hr", published: true })}>질문 추가</button>
      {edit && (
        <form className="form-stack soc-admin-form" onSubmit={(e) => {
          e.preventDefault();
          const res = commit((s) => upsertFaq(s, ADMIN_ACTOR, edit), "FAQ를 저장했어요.");
          setMsg(res.ok ? res.message : "질문과 답변을 모두 입력해 주세요.");
          if (res.ok) setEdit(null);
        }}>
          <label className="field-label">분류<select value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as FaqCategory })}>
            {(Object.keys(FAQ_CATEGORY_LABEL) as FaqCategory[]).map((c) => <option key={c} value={c}>{FAQ_CATEGORY_LABEL[c]}</option>)}
          </select></label>
          <label className="field-label">질문<input value={edit.question} onChange={(e) => setEdit({ ...edit, question: e.target.value })} /></label>
          <label className="field-label">답변<textarea rows={3} value={edit.answer} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} /></label>
          <label className="field-label">더 물어볼 담당자<select value={edit.contactRole ?? ""} onChange={(e) => setEdit({ ...edit, contactRole: (e.target.value || null) as ContactRole | null })}>
            <option value="">없음</option>{CONTACT_ROLES.map((r) => <option key={r} value={r}>{CONTACT_ROLE_LABEL[r]}</option>)}
          </select></label>
          <label className="soc-inline-check"><input type="checkbox" checked={edit.published} onChange={(e) => setEdit({ ...edit, published: e.target.checked })} />입사자 화면에 공개</label>
          <div className="hero-actions"><button type="button" className="btn btn-secondary" onClick={() => setEdit(null)}>취소</button><button type="submit" className="btn btn-primary">저장</button></div>
        </form>
      )}
    </section>
  );
}

/* ───────── 환영 공간 · 신고 ───────── */
function BoardsTab() {
  const { state } = useDemo();
  const { social, commit } = useSocial();
  const [msg, setMsg] = useState<string | null>(null);
  const reports = social.reports.filter((r) => r.companyId === social.companyId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const hires = state.hires.filter((h) => social.assignments[h.id]?.teamId);
  const [hireId, setHireId] = useState(hires[0]?.id ?? "");
  const hire = state.hires.find((h) => h.id === hireId);
  const board = hire ? boardFor(social, ADMIN_ACTOR, hire.id) : null;
  const who = (kind: string, id: string) => (kind === "hire" ? `${state.hires.find((h) => h.id === id)?.name ?? "입사자"} (입사 예정자)` : employeeById(social, id)?.name ?? "팀원");
  const textOf = (type: "post" | "reply", id: string) => (type === "post" ? social.posts.find((p) => p.id === id)?.body : social.replies.find((r) => r.id === id)?.body) ?? "(삭제됨)";
  const [pending, setPending] = useState<{ type: "post" | "reply"; id: string; where: "report" | "board" } | null>(null);
  const [reason, setReason] = useState("운영 정책에 따라 숨김");
  const apply = (type: "post" | "reply", id: string, on: boolean, why: string) => {
    setMsg(commit((s, now) => moderate(s, ADMIN_ACTOR, type, id, on, why, now), on ? "숨김 처리했어요." : "다시 표시했어요.").message);
    setPending(null);
  };
  // Hiding asks for a reason inline (shown to the author); showing again applies at once.
  const hide = (type: "post" | "reply", id: string, on: boolean, where: "report" | "board" = "board") => {
    if (on) { setReason("운영 정책에 따라 숨김"); setPending({ type, id, where }); } else apply(type, id, false, "");
  };
  const reasonRow = (type: "post" | "reply", id: string, where: "report" | "board" = "board") =>
    pending && pending.type === type && pending.id === id && pending.where === where ? (
      <form className="soc-admin-reason" onSubmit={(e) => { e.preventDefault(); apply(type, id, true, reason); }}>
        <label className="soc-sr" htmlFor={`hide-${id}`}>숨김 사유 (작성자에게 표시됩니다)</label>
        <input id={`hide-${id}`} maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} autoFocus />
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPending(null)}>취소</button>
        <button type="submit" className="btn btn-primary btn-sm">숨김 확정</button>
      </form>
    ) : null;
  return (
    <>
      <section className="biz-card">
        <h2>신고 처리</h2>
        <Status msg={msg} />
        {reports.length === 0 ? <p className="soc-muted">접수된 신고가 없어요.</p> : (
          <ul className="soc-admin-list">
            {reports.map((r) => (
              <li key={r.id}>
                <span>
                  <strong>{r.status === "open" ? "처리 대기" : r.status === "hidden" ? "숨김 처리됨" : "기각"} · {r.targetType === "post" ? "게시물" : "답글"}</strong>
                  <small>“{textOf(r.targetType, r.targetId).slice(0, 80)}” · 신고 사유: {r.reason} · {formatSocialTime(r.createdAt)}</small>
                </span>
                {r.status === "open" && (
                  <span className="hero-actions">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => hide(r.targetType, r.targetId, true, "report")}>숨김</button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMsg(commit((s, now) => dismissReport(s, ADMIN_ACTOR, r.id, now), "신고를 기각했어요.").message)}>기각</button>
                  </span>
                )}
                {r.status === "open" && reasonRow(r.targetType, r.targetId, "report")}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="biz-card">
        <h2>팀 환영 공간</h2>
        <label className="field-label" htmlFor="soc-board-hire">입사 예정자</label>
        <select id="soc-board-hire" value={hireId} onChange={(e) => setHireId(e.target.value)}>
          {hires.map((h) => <option key={h.id} value={h.id}>{h.name} · {teamById(social, social.assignments[h.id]?.teamId)?.name}</option>)}
        </select>
        {!board || board.length === 0 ? <p className="soc-muted">게시물이 없어요.</p> : (
          <ul className="soc-admin-list">
            {board.flatMap((p) => [
              <li key={p.id}>
                <span><strong>{who(p.authorKind, p.authorId)}{p.hidden ? " · 숨김" : ""}</strong><small>{p.body}</small></span>
                <span className="hero-actions"><button type="button" className="btn btn-secondary btn-sm" onClick={() => hide("post", p.id, !p.hidden)}>{p.hidden ? "다시 표시" : "숨김"}</button></span>
                {reasonRow("post", p.id)}
              </li>,
              ...p.replies.map((r) => (
                <li key={r.id} className="is-reply">
                  <span><strong>↳ {who(r.authorKind, r.authorId)}{r.hidden ? " · 숨김" : ""}</strong><small>{r.body}</small></span>
                  <span className="hero-actions"><button type="button" className="btn btn-secondary btn-sm" onClick={() => hide("reply", r.id, !r.hidden)}>{r.hidden ? "다시 표시" : "숨김"}</button></span>
                  {reasonRow("reply", r.id)}
                </li>
              )),
            ])}
          </ul>
        )}
      </section>
    </>
  );
}

/* ───────── HR 문의 ───────── */
function InquiriesTab() {
  const { state } = useDemo();
  const { social } = useSocial();
  const list = hrInquiries(social);
  return (
    <section className="biz-card">
      <h2>HR 담당자에게 온 문의</h2>
      <p className="soc-muted">입사자가 HR 담당자에게 보낸 문의만 표시합니다. 팀 리더·담당 선임·온보딩 멘토와의 개인 메시지는 관리자 화면에 노출되지 않습니다. 답장은 HR 담당자가 “신규 입사자 맞이하기” 화면에서 보냅니다.</p>
      {list.length === 0 ? <p className="soc-muted">아직 들어온 문의가 없어요.</p> : (
        <ul className="soc-admin-list">
          {list.map((t) => (
            <li key={t.id}>
              <span>
                <strong>{state.hires.find((h) => h.id === t.hireId)?.name ?? "입사자"} → {employeeById(social, t.employeeId)?.name} · {t.awaitingMe ? "답변 대기" : "답변함"}</strong>
                <small>{t.messages.length}개 메시지 · 최근 {formatSocialTime(t.lastAt)}{t.unread ? ` · 읽지 않음 ${t.unread}` : ""}</small>
              </span>
              <a className="btn btn-secondary btn-sm" href={`/team?as=${t.employeeId}&tab=messages&thread=${t.id}`}>HR 담당자로 열기</a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
