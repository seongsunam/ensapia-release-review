import { useEffect, useId, useState, type FormEvent } from "react";
import {
  approvedEmployees,
  boardFor,
  EMPTY_INTRO_DRAFT,
  hasIntroContent,
  INTRO_FIELD_LIMIT,
  INTRO_FIELDS,
  introDraftErrors,
  saveHireIntro,
  setIntroPublished,
  teamById,
  threadsFor,
  type Actor,
  type HireRef,
  type IntroDraftValues,
  type IntroFieldKey,
  type MessageTopic,
  type NewHireIntroduction,
} from "../demo/preboarding-social";
import { MessageCenter, SocialAvatar, SocialTabs, useFlash, WelcomeBoard } from "./PreboardingSocial";
import { useSocial } from "./useSocial";

export type HelloTab = "intro" | "board" | "messages";

const CORE_INTRO_FIELDS: readonly IntroFieldKey[] = ["callName", "intro", "firstWeekQuestion"];
const EXTRA_INTRO_FIELDS: readonly IntroFieldKey[] = ["interests", "hobbies", "workStyle", "greeting"];

const FIELD_META: Record<IntroFieldKey, { label: string; placeholder: string; multiline?: boolean }> = {
  callName: { label: "불러 주었으면 하는 이름", placeholder: "예: 지우" },
  intro: { label: "간단한 자기소개", placeholder: "예: 인사 데이터를 깔끔하게 정리하는 일을 좋아합니다.", multiline: true },
  interests: { label: "관심 분야", placeholder: "예: HR 데이터, 구성원 경험" },
  hobbies: { label: "취미", placeholder: "예: 주말 러닝, 여행 사진" },
  workStyle: { label: "업무 · 소통 스타일", placeholder: "예: 메신저로 짧게 자주 공유하는 편이에요.", multiline: true },
  greeting: { label: "동료들에게 전하는 첫인사", placeholder: "예: 빨리 배우고 함께 성장하고 싶어요. 잘 부탁드립니다!", multiline: true },
  firstWeekQuestion: { label: "첫 주에 꼭 물어보고 싶은 것", placeholder: "예: 팀에서 자주 쓰는 약어가 궁금해요.", multiline: true },
};

export function IntroCard({ intro, name, sub }: { intro: NewHireIntroduction; name: string; sub: string }) {
  const rows: [string, string][] = [
    ["관심 분야", intro.interests],
    ["취미", intro.hobbies],
    ["업무 · 소통 스타일", intro.workStyle],
    ["첫 주에 물어보고 싶은 것", intro.firstWeekQuestion],
  ];
  return (
    <article className="soc-intro-card">
      <header>
        <SocialAvatar name={intro.callName || name} size={52} />
        <div>
          <strong>{intro.callName || name}</strong>
          <small>{sub}</small>
        </div>
      </header>
      {intro.intro && <p className="soc-intro-line">{intro.intro}</p>}
      {intro.greeting && <blockquote className="soc-welcome-quote">“{intro.greeting}”</blockquote>}
      <dl className="soc-profile-rows">
        {rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </article>
  );
}

/**
 * STEP 03 · 첫인사 · 메시지 (hire side): self-introduction, the team welcome board and
 * private messages. Nothing here is required to finish pre-boarding.
 */
export function StudioHelloHub({
  hire,
  tab,
  onTab,
  messagePreset,
  onPresetConsumed,
  openThreadId,
  eyebrow = "HELLO BEFORE DAY 1",
  heading = "출근 전에 먼저 인사해 보세요",
}: {
  hire: HireRef;
  tab: HelloTab;
  onTab: (t: HelloTab) => void;
  messagePreset?: { employeeId?: string; topic?: MessageTopic; body?: string; n: number } | null;
  onPresetConsumed?: () => void;
  openThreadId?: string | null;
  eyebrow?: string;
  heading?: string;
}) {
  const { social } = useSocial();
  const actor: Actor = { kind: "hire", id: hire.id };
  const team = teamById(social, social.assignments[hire.id]?.teamId);
  const unread = threadsFor(social, actor).reduce((n, t) => n + t.unread, 0);
  const posts = (boardFor(social, actor, hire.id) ?? []).length;

  return (
    <section className="soc-hub" aria-labelledby="soc-hub-title">
      <header className="soc-hub-head">
        <span className="apb-eyebrow">{eyebrow}</span>
        <h2 id="soc-hub-title">{heading}</h2>
        <p>
          {team ? `${team.name} 동료들과 서로를 미리 알아갈 수 있어요.` : "소속팀이 정해지면 팀원들과 인사를 나눌 수 있어요."} 모두 선택 사항이며, 작성하지 않아도 입사 준비를 마칠 수 있어요.
        </p>
      </header>
      <SocialTabs<HelloTab>
        label="첫인사 · 메시지"
        value={tab}
        onChange={onTab}
        tabs={[
          { id: "intro", label: "내 소개" },
          { id: "board", label: <>팀 환영 메시지{posts > 0 && <i className="soc-count">{posts}</i>}</> },
          { id: "messages", label: <>개인 메시지{unread > 0 && <i className="soc-badge">{unread}</i>}</> },
        ]}
      />
      <div className="soc-hub-body" role="tabpanel">
        {tab === "intro" && <IntroEditor hire={hire} />}
        {tab === "board" && <WelcomeBoard actor={actor} hire={hire} />}
        {tab === "messages" && (
          <MessageCenter
            actor={actor}
            hire={hire}
            preset={messagePreset ?? null}
            onPresetConsumed={onPresetConsumed}
            openThreadId={openThreadId ?? null}
          />
        )}
      </div>
    </section>
  );
}

function IntroEditor({ hire }: { hire: HireRef }) {
  const { social, commit } = useSocial();
  const uid = useId();
  const actor: Actor = { kind: "hire", id: hire.id };
  const intro = social.intros[hire.id] ?? null;
  const assignment = social.assignments[hire.id];
  const team = teamById(social, assignment?.teamId);
  const audience = approvedEmployees(social, hire.id).length;
  const [mode, setMode] = useState<"edit" | "preview" | "view">(intro && hasIntroContent(intro) ? "view" : "edit");
  const [draft, setDraft] = useState<IntroDraftValues>(() => toDraft(intro));
  const [moreOpen, setMoreOpen] = useState<boolean>(() =>
    EXTRA_INTRO_FIELDS.some((f) => Boolean(intro?.[f]?.trim())),
  );
  const [flash, setFlash] = useFlash();
  const errors = introDraftErrors(draft);
  const hasExtraError = EXTRA_INTRO_FIELDS.some((f) => Boolean(errors[f]));

  // A different hire (demo switch) starts from that hire's own saved introduction.
  useEffect(() => {
    const next = social.intros[hire.id] ?? null;
    setDraft(toDraft(next));
    setMoreOpen(EXTRA_INTRO_FIELDS.some((f) => Boolean(next?.[f]?.trim())));
    setMode(next && hasIntroContent(next) ? "view" : "edit");
  }, [hire.id]);

  function renderField(f: IntroFieldKey, wide?: boolean) {
    const meta = FIELD_META[f];
    const id = `${uid}-${f}`;
    const common = {
      id, value: draft[f], placeholder: meta.placeholder, maxLength: INTRO_FIELD_LIMIT[f],
      "aria-invalid": errors[f] ? true : undefined,
      onChange: (ev: { target: { value: string } }) => setDraft((d) => ({ ...d, [f]: ev.target.value })),
    };
    return (
      <label key={f} htmlFor={id} className={`soc-field${wide || meta.multiline ? " is-wide" : ""}`}>
        <span>{meta.label} <small>(선택)</small><em>{draft[f].length}/{INTRO_FIELD_LIMIT[f]}</em></span>
        {meta.multiline ? <textarea rows={2} {...common} /> : <input type="text" {...common} />}
        {errors[f] && <b className="soc-error">{errors[f]}</b>}
      </label>
    );
  }

  function save(e?: FormEvent) {
    e?.preventDefault();
    if (Object.keys(errors).length) return;
    const res = commit((s, now) => saveHireIntro(s, actor, hire.id, draft, now), "저장했어요.");
    setFlash(res.ok ? (intro?.published ? "저장했어요. 공개 중인 소개도 바로 바뀌었어요." : "저장했어요. 아직 나만 볼 수 있어요.") : res.message);
    if (res.ok) setMode("view");
  }
  function saveAndPublish() {
    if (Object.keys(errors).length) return;
    const res = commit((s, now) => {
      const saved = saveHireIntro(s, actor, hire.id, draft, now);
      if (saved.error) return saved;
      return setIntroPublished(saved.state, actor, hire, true, now);
    });
    setFlash(res.ok ? "자기소개를 저장하고 소속팀에 바로 공개했어요." : res.message);
    if (res.ok) setMode("view");
  }
  function publish(on: boolean) {
    const res = commit((s, now) => setIntroPublished(s, actor, hire, on, now));
    setFlash(res.ok ? (on ? "소속팀에 소개를 공개했어요." : "공개를 철회했어요. 이제 나만 볼 수 있어요.") : res.message);
  }

  const previewIntro: NewHireIntroduction = {
    hireId: hire.id, companyId: social.companyId, ...trimDraft(draft), published: false, updatedAt: "", publishedAt: null,
  };

  return (
    <div className="soc-intro">
      <div className="soc-intro-status">
        <span className={`soc-pill${intro?.published ? " is-on" : ""}`}>
          {intro?.published ? "소속팀에 공개 중" : intro && hasIntroContent(intro) ? "나만 보기 (비공개)" : "아직 작성 전"}
        </span>
        <small>
          {intro?.published
            ? `${team?.name ?? "소속팀"} 구성원과 지정 담당자 ${audience}명이 볼 수 있어요.`
            : team
              ? `공개하면 ${team.name} 구성원과 지정 담당자 ${audience}명에게 보여요.`
              : "소속팀이 정해지기 전에는 HR 담당자에게만 보여요."}
        </small>
      </div>

      {mode === "edit" && (
        <form className="soc-intro-form" onSubmit={save} noValidate>
          <p className="soc-muted">모든 항목은 선택이에요. 쓰고 싶은 것만 가볍게 적어 주세요.</p>
          <div className="soc-intro-grid">
            {CORE_INTRO_FIELDS.map((f) => renderField(f, true))}
          </div>
          <details
            className="soc-intro-more"
            open={moreOpen || hasExtraError}
            onToggle={(e) => setMoreOpen(e.currentTarget.open)}
          >
            <summary>
              <span>
                더 적기 <small>관심 분야 · 취미 · 소통 스타일 · 첫인사</small>
              </span>
            </summary>
            <div className="soc-intro-grid">
              {EXTRA_INTRO_FIELDS.map((f) => renderField(f))}
            </div>
          </details>
          <div className="soc-actions">
            {intro && hasIntroContent(intro) && <button type="button" className="apb-btn apb-btn-ghost" onClick={() => { setDraft(toDraft(intro)); setMode("view"); }}>취소</button>}
            <button type="button" className="apb-btn apb-btn-secondary" onClick={() => setMode("preview")} disabled={!hasIntroContent(previewIntro)}>미리보기</button>
            <button type="submit" className="apb-btn apb-btn-secondary">임시 저장</button>
            <button type="button" className="apb-btn apb-btn-primary" onClick={saveAndPublish} disabled={!hasIntroContent(previewIntro)}>저장 후 소속팀 공개</button>
          </div>
        </form>
      )}

      {mode === "preview" && (
        <div className="soc-intro-preview">
          <p className="soc-muted">팀원에게는 이렇게 보여요.</p>
          <IntroCard intro={previewIntro} name={hire.name} sub={`입사 예정 · ${team?.name ?? hire.department} · ${hire.startDate}`} />
          <div className="soc-actions">
            <button type="button" className="apb-btn apb-btn-ghost" onClick={() => setMode("edit")}>계속 수정</button>
            <button type="button" className="apb-btn apb-btn-primary" onClick={() => save()}>이대로 저장</button>
          </div>
        </div>
      )}

      {mode === "view" && intro && (
        <div className="soc-intro-preview">
          <IntroCard intro={intro} name={hire.name} sub={`입사 예정 · ${team?.name ?? hire.department} · ${hire.startDate}`} />
          <div className="soc-actions">
            <button type="button" className="apb-btn apb-btn-ghost" onClick={() => { setDraft(toDraft(intro)); setMode("edit"); }}>수정</button>
            {intro.published ? (
              <button type="button" className="apb-btn apb-btn-secondary" onClick={() => publish(false)}>공개 철회</button>
            ) : (
              <button type="button" className="apb-btn apb-btn-primary" onClick={() => publish(true)} disabled={!hasIntroContent(intro)}>소속팀에 공개</button>
            )}
          </div>
        </div>
      )}
      {flash && <p className="soc-flash" role="status">{flash}</p>}
      <p className="soc-privacy">공개 여부는 언제든 바꿀 수 있어요. 공개를 철회하면 팀원 화면에서 바로 사라져요. 이 소개는 평가나 점수에 쓰이지 않아요.</p>
    </div>
  );
}

function toDraft(intro: NewHireIntroduction | null): IntroDraftValues {
  if (!intro) return { ...EMPTY_INTRO_DRAFT };
  return Object.fromEntries(INTRO_FIELDS.map((f) => [f, intro[f] ?? ""])) as IntroDraftValues;
}
function trimDraft(d: IntroDraftValues): IntroDraftValues {
  return Object.fromEntries(INTRO_FIELDS.map((f) => [f, d[f].trim()])) as IntroDraftValues;
}
