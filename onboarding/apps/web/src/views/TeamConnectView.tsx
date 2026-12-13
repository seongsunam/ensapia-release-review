import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EnsapiaLogo } from "../components/EnsapiaBrand";
import { IntroCard } from "../components/StudioHelloHub";
import { MessageCenter, NotificationBell, SocialAvatar, SocialTabs, useFlash, WelcomeBoard } from "../components/PreboardingSocial";
import { toHireRef, useSocial } from "../components/useSocial";
import { useDemo } from "../demo/store";
import {
  CONTACT_ROLE_LABEL,
  contactsForHire,
  employeeById,
  introFor,
  OWN_PROFILE_LIMIT,
  PROFILE_FIELD_LABEL,
  PROFILE_FIELDS,
  PROFILE_VISIBILITY_LABEL,
  teamById,
  threadsFor,
  updateOwnProfile,
  visibleHiresFor,
  type Actor,
  type NotificationTarget,
  type ProfileField,
  type ProfileVisibility,
} from "../demo/preboarding-social";
import "../studio-preboarding-v2.css";
import "../components/studio-social.css";

type Tab = "hires" | "messages" | "profile";
const ACTOR_KEY = "ensapia.air.teamActor";

function readActor(): string | null {
  try { return window.sessionStorage.getItem(ACTOR_KEY); } catch { return null; }
}
function saveActor(id: string) {
  try { window.sessionStorage.setItem(ACTOR_KEY, id); } catch { /* demo only */ }
}

/**
 * 신규 입사자 맞이하기 (PRE-20): the page an existing employee uses to meet the hires they
 * are approved for. It is not an employee portal and grants no admin rights.
 * In this demo the signed-in employee is chosen from synthetic accounts.
 */
export function TeamConnectView() {
  const { state } = useDemo();
  const { social } = useSocial();
  const [params, setParams] = useSearchParams();
  const employees = social.employees;
  const [actorId, setActorId] = useState<string>(() => params.get("as") ?? readActor() ?? "mem-mentor");
  const me = employeeById(social, actorId) ?? employees[0] ?? null;
  const actor: Actor = { kind: "employee", id: me?.id ?? "" };
  const tab = (params.get("tab") as Tab) || "hires";
  const hires = useMemo(() => (me ? visibleHiresFor(social, state.hires, me.id) : []), [social, state.hires, me]);
  const hireNames = useMemo(() => new Map(state.hires.map((h) => [h.id, h.name])), [state.hires]);
  const selectedHireId = params.get("hire") && hires.some((h) => h.id === params.get("hire")) ? params.get("hire")! : hires[0]?.id ?? null;
  const unread = me ? threadsFor(social, actor).reduce((n, t) => n + t.unread, 0) : 0;

  useEffect(() => {
    const asParam = params.get("as");
    if (asParam && employees.some((e) => e.id === asParam) && asParam !== actorId) {
      setActorId(asParam);
    }
  }, [params, employees, actorId]);

  useEffect(() => { if (me) saveActor(me.id); }, [me]);

  function setTab(next: Tab, extra: Record<string, string> = {}) {
    const p = new URLSearchParams(params);
    p.set("tab", next);
    p.delete("thread");
    for (const [k, v] of Object.entries(extra)) p.set(k, v);
    setParams(p, { replace: true });
  }
  function switchActor(id: string) {
    setActorId(id);
    const p = new URLSearchParams();
    p.set("as", id);
    setParams(p, { replace: true });
  }
  function onNotification(t: NotificationTarget) {
    if (t.view === "team_messages") setTab("messages", t.threadId ? { thread: t.threadId } : {});
    else setTab("hires", t.hireId ? { hire: t.hireId } : {});
  }

  const companies = social.companies;

  return (
    <div className="tcv">
      <header className="tcv-top">
        <Link to="/" className="tcv-brand" aria-label="역할 선택으로 이동"><EnsapiaLogo /><span>신규 입사자 맞이하기</span></Link>
        <div className="tcv-top-right">
          {me && <NotificationBell actor={actor} onOpen={onNotification} />}
          <label className="tcv-actor">
            <span>직원 계정 전환</span>
            <select value={me?.id ?? ""} onChange={(e) => switchActor(e.target.value)}>
              {companies.map((c) => (
                <optgroup key={c.id} label={c.comparisonOnly ? `${c.name} (비교용)` : c.name}>
                  {employees.filter((e) => e.companyId === c.id).map((e) => (
                    <option key={e.id} value={e.id}>{e.name} · {e.jobTitle}{e.participation ? "" : " · 참여 권한 없음"}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
        </div>
      </header>

      <main className="tcv-main">
        {!me ? null : !me.participation ? (
          <section className="soc-empty-card tcv-denied" role="status">
            <strong>{me.name}님은 아직 참여 권한이 없어요.</strong>
            <p>신규 입사자 맞이하기는 HR이 참여 권한을 준 구성원만 이용할 수 있어요. 필요하면 HR 담당자에게 요청해 주세요.</p>
          </section>
        ) : (
          <>
            <section className="tcv-hero">
              <SocialAvatar name={me.name} photo={me.photo} size={52} />
              <div>
                <h1>{me.name}님, 함께할 동료를 맞이해 주세요</h1>
                <p>{teamById(social, me.teamId)?.name ?? "소속 미정"} · 나에게 공개된 입사 예정자 {hires.length}명. 환영 메시지와 답장은 선택이고, 바로 응답하지 않아도 괜찮아요.</p>
              </div>
            </section>
            <SocialTabs<Tab>
              label="맞이하기 메뉴"
              value={tab}
              onChange={(t) => setTab(t)}
              tabs={[
                { id: "hires", label: "입사 예정자" },
                { id: "messages", label: <>받은 메시지{unread > 0 && <i className="soc-badge">{unread}</i>}</> },
                { id: "profile", label: "내 동료 프로필" },
              ]}
            />
            {tab === "hires" && (
              hires.length === 0 ? (
                <div className="soc-empty-card">
                  <strong>지금 나에게 공개된 입사 예정자가 없어요.</strong>
                  <p>HR이 입사 예정자를 내 팀에 배정하거나 나를 담당자로 지정하면 여기에 표시되고 알림으로 알려 드려요.</p>
                </div>
              ) : (
                <div className="tcv-hires">
                  <ul className="tcv-hire-list" aria-label="나에게 공개된 입사 예정자">
                    {hires.map((h) => {
                      const intro = introFor(social, actor, h.id);
                      const myRoles = contactsForHire(social, h.id).filter((c) => c.employee.id === me.id).map((c) => CONTACT_ROLE_LABEL[c.role]);
                      return (
                        <li key={h.id}>
                          <button type="button" className={h.id === selectedHireId ? "is-active" : ""} aria-pressed={h.id === selectedHireId} onClick={() => setTab("hires", { hire: h.id })}>
                            <SocialAvatar name={intro?.callName || h.name} size={40} />
                            <span>
                              <strong>{h.name}</strong>
                              <small>{h.roleTitle} · {h.startDate} 입사</small>
                              {myRoles.length > 0 && <em>내 역할 · {myRoles.join(" · ")}</em>}
                            </span>
                            <i className={`soc-pill${intro ? " is-on" : ""}`}>{intro ? "소개 공개" : "소개 비공개"}</i>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {selectedHireId && (() => {
                    const h = state.hires.find((x) => x.id === selectedHireId)!;
                    const ref = toHireRef(h);
                    const intro = introFor(social, actor, h.id);
                    const team = teamById(social, social.assignments[h.id]?.teamId);
                    return (
                      <section className="tcv-hire-detail" aria-label={`${h.name}님`}>
                        <h2>{h.name}님 <small>{team?.name ?? "소속팀 배정 전"} · {h.roleTitle}</small></h2>
                        {intro ? (
                          <IntroCard intro={intro} name={h.name} sub={`입사 예정 · ${team?.name ?? h.department} · ${h.startDate}`} />
                        ) : (
                          <p className="soc-empty-card soc-muted">아직 공개된 자기소개가 없어요. 자기소개는 입사 예정자가 원할 때만 공개돼요.</p>
                        )}
                        <h3>팀 환영 메시지</h3>
                        <WelcomeBoard actor={actor} hire={ref} compact />
                      </section>
                    );
                  })()}
                </div>
              )
            )}
            {tab === "messages" && (
              <>
                <p className="soc-muted">나를 담당자로 지정한 입사 예정자가 보낸 메시지예요. 보낸 사람과 나만 볼 수 있어요.</p>
                <MessageCenter actor={actor} hireNames={hireNames} openThreadId={params.get("thread")} />
              </>
            )}
            {tab === "profile" && <OwnProfileForm actor={actor} key={me.id} />}
          </>
        )}
        <p className="soc-privacy tcv-foot">합성 데이터 시연입니다. 화면 접근 제어는 이 데모의 클라이언트 규칙이며, 실제 운영에서는 서버에서 같은 규칙을 강제해야 합니다.</p>
      </main>
    </div>
  );
}

function OwnProfileForm({ actor }: { actor: Actor }) {
  const { social, commit } = useSocial();
  const me = employeeById(social, actor.id)!;
  const [draft, setDraft] = useState({ intro: me.intro, expertise: me.expertise, workStyle: me.workStyle, welcomeMessage: me.welcomeMessage });
  const [visibility, setVisibility] = useState<ProfileVisibility>(me.visibility);
  const [hidden, setHidden] = useState<ProfileField[]>(me.hiddenFields);
  const [flash, setFlash] = useFlash();
  const labels: Record<keyof typeof draft, string> = { intro: "간단한 자기소개", expertise: "전문 분야", workStyle: "협업 · 소통 스타일", welcomeMessage: "입사 예정자에게 전하는 환영 메시지" };

  function save(e: FormEvent) {
    e.preventDefault();
    const res = commit((s) => updateOwnProfile(s, actor, { ...draft, visibility, hiddenFields: hidden }), "프로필을 저장했어요.");
    setFlash(res.message);
  }
  return (
    <form className="tcv-profile apb-card" onSubmit={save}>
      <header className="soc-profile-head">
        <SocialAvatar name={me.name} photo={me.photo} size={64} />
        <div><h3>{me.name}</h3><p>{me.jobTitle}</p><small className="soc-muted">이름 · 직책 · 사진은 HR이 관리해요.</small></div>
      </header>
      {(Object.keys(draft) as (keyof typeof draft)[]).map((k) => (
        <label key={k} className="soc-field is-wide">
          <span>{labels[k]} <small>(선택)</small><em>{draft[k].length}/{OWN_PROFILE_LIMIT[k]}</em></span>
          <textarea rows={2} maxLength={OWN_PROFILE_LIMIT[k]} value={draft[k]} onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))} />
        </label>
      ))}
      <fieldset className="soc-topics">
        <legend>프로필 공개 범위</legend>
        {(Object.keys(PROFILE_VISIBILITY_LABEL) as ProfileVisibility[]).map((v) => (
          <label key={v} className={visibility === v ? "is-on" : ""}>
            <input type="radio" name="vis" checked={visibility === v} onChange={() => setVisibility(v)} />{PROFILE_VISIBILITY_LABEL[v]}
          </label>
        ))}
      </fieldset>
      <fieldset className="soc-topics">
        <legend>공개하지 않을 항목</legend>
        {PROFILE_FIELDS.map((f) => (
          <label key={f} className={hidden.includes(f) ? "is-on" : ""}>
            <input type="checkbox" checked={hidden.includes(f)} onChange={(e) => setHidden((h) => (e.target.checked ? [...h, f] : h.filter((x) => x !== f)))} />{PROFILE_FIELD_LABEL[f]}
          </label>
        ))}
      </fieldset>
      <div className="soc-actions"><button type="submit" className="apb-btn apb-btn-primary">프로필 저장</button></div>
      {flash && <p className="soc-flash" role="status">{flash}</p>}
    </form>
  );
}
