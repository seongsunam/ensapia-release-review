import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  BODY_MAX,
  boardFor,
  CONTACT_ROLE_LABEL,
  createPost,
  createReply,
  deletePost,
  deleteReply,
  editPost,
  editReply,
  employeeById,
  markNotificationsRead,
  markThreadRead,
  MESSAGE_TOPIC_LABEL,
  MESSAGE_TOPICS,
  messageRecipients,
  notificationsFor,
  replyInThread,
  reportContent,
  sendHireMessage,
  threadsFor,
  unreadNotificationCount,
  type Actor,
  type BoardPostView,
  type BoardReplyView,
  type HireRef,
  type MessageTopic,
  type NotificationTarget,
  type ProfileView,
  type SocialState,
  type ThreadView,
} from "../demo/preboarding-social";
import { formatSocialTime, initialOf, useSocial } from "./useSocial";
import "./studio-social.css";

/* ───────────── Avatar ───────────── */

export function SocialAvatar({ name, photo, size = 40 }: { name: string; photo?: string; size?: number }) {
  return photo ? (
    <img className="soc-avatar" src={photo} alt="" width={size} height={size} style={{ width: size, height: size }} />
  ) : (
    <span className="soc-avatar soc-avatar-initial" aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {initialOf(name)}
    </span>
  );
}

/* ───────────── Inline status line ───────────── */

export function useFlash(): [string | null, (msg: string | null) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = window.setTimeout(() => setMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [msg]);
  return [msg, setMsg];
}

/* ───────────── Profile dialog ───────────── */

export function ProfileDialog({ profile, onClose, onMessage }: { profile: ProfileView; onClose: () => void; onMessage?: (() => void) | undefined }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const rows: [string, string][] = [
    ["담당 업무", profile.workSummary],
    ["자기소개", profile.intro],
    ["전문 분야", profile.expertise],
    ["협업 · 소통 스타일", profile.workStyle],
  ];
  return (
    <div className="soc-dialog-backdrop" role="presentation" onClick={onClose}>
      <div
        className="soc-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={`${profile.name} 프로필`}
        tabIndex={-1}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="soc-dialog-close" onClick={onClose} aria-label="닫기">×</button>
        <header className="soc-profile-head">
          <SocialAvatar name={profile.name} photo={profile.photo} size={72} />
          <div>
            <h3>{profile.name}</h3>
            <p>{profile.jobTitle}</p>
            {profile.roles.length > 0 && (
              <ul className="soc-role-tags" aria-label="나와의 관계">
                {profile.roles.map((r) => <li key={r}>{CONTACT_ROLE_LABEL[r]}</li>)}
              </ul>
            )}
          </div>
        </header>
        {profile.limited ? (
          <p className="soc-muted">이 분은 프로필을 공개하지 않았어요. 이름과 직책만 표시됩니다.</p>
        ) : (
          <>
            {profile.welcomeMessage && <blockquote className="soc-welcome-quote">“{profile.welcomeMessage}”</blockquote>}
            <dl className="soc-profile-rows">
              {rows.filter(([, v]) => v).map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            {rows.every(([, v]) => !v) && !profile.welcomeMessage && <p className="soc-muted">아직 작성한 소개가 없어요.</p>}
          </>
        )}
        {onMessage && (
          <div className="soc-actions">
            <button type="button" className="apb-btn apb-btn-primary" onClick={onMessage}>개인 메시지 쓰기</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────── Welcome board ───────────── */

function authorLabel(s: SocialState, item: { authorKind: "hire" | "employee"; authorId: string }, hire: HireRef) {
  if (item.authorKind === "hire") return { name: s.intros[hire.id]?.callName || hire.name, sub: "입사 예정자", photo: "" };
  const e = employeeById(s, item.authorId);
  return { name: e?.name ?? "팀원", sub: e?.jobTitle ?? "", photo: e && !e.hiddenFields.includes("photo") ? e.photo : "" };
}

/**
 * 팀 환영 게시 공간: one board per hire, open only to the hire and the employees approved
 * for that hire. Used on the hire screen and on the employee participation page.
 */
export function WelcomeBoard({ actor, hire, compact = false }: { actor: Actor; hire: HireRef; compact?: boolean }) {
  const { social, commit } = useSocial();
  const uid = useId();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useFlash();
  const posts = boardFor(social, actor, hire.id);
  const assignment = social.assignments[hire.id];

  if (!assignment?.teamId) {
    return (
      <div className="soc-empty-card">
        <strong>소속팀이 정해지면 환영 게시 공간이 열려요.</strong>
        <p>HR이 소속팀을 배정하면 팀원들의 환영 메시지를 여기서 볼 수 있어요.</p>
      </div>
    );
  }
  if (!posts) return <div className="soc-empty-card"><strong>이 게시 공간에 접근할 수 없어요.</strong></div>;

  function submit(e: FormEvent) {
    e.preventDefault();
    const res = commit((s, now) => createPost(s, actor, hire, body, now), "게시했어요.");
    setError(res.ok ? null : res.message);
    if (res.ok) { setBody(""); setFlash("게시했어요. 이 공간에 접근할 수 있는 사람에게만 보여요."); }
  }

  const placeholder = actor.kind === "hire"
    ? "팀에 첫인사를 남겨 보세요. 예: 다음 주부터 함께하게 된 ○○입니다. 잘 부탁드립니다!"
    : `${hire.name}님에게 환영 메시지를 남겨 보세요.`;

  return (
    <section className={`soc-board${compact ? " is-compact" : ""}`} aria-label="팀 환영 게시 공간">
      <form className="soc-compose" onSubmit={submit}>
        <label htmlFor={`${uid}-post`} className="soc-sr">{actor.kind === "hire" ? "팀에 첫인사 쓰기" : "환영 메시지 쓰기"}</label>
        <textarea id={`${uid}-post`} rows={3} maxLength={BODY_MAX} value={body} placeholder={placeholder}
          aria-invalid={error ? true : undefined} onChange={(e) => setBody(e.target.value)} />
        <div className="soc-compose-foot">
          <small>{body.length}/{BODY_MAX}</small>
          {error && <b className="soc-error" role="alert">{error}</b>}
          <button type="submit" className="apb-btn apb-btn-primary apb-btn-sm">{actor.kind === "hire" ? "첫인사 남기기" : "환영 메시지 남기기"}</button>
        </div>
      </form>
      {flash && <p className="soc-flash" role="status">{flash}</p>}
      {posts.length === 0 ? (
        <p className="soc-muted soc-board-empty">아직 게시물이 없어요. 먼저 인사를 남겨 보세요.</p>
      ) : (
        <ol className="soc-posts">
          {[...posts].reverse().map((p) => <PostItem key={p.id} post={p} actor={actor} hire={hire} />)}
        </ol>
      )}
      <p className="soc-privacy">
        이 게시 공간은 {hire.name}님과 HR이 승인한 소속팀 구성원·담당자만 볼 수 있어요. 익명으로 쓸 수 없고, 외부로 발송되지 않아요.
      </p>
    </section>
  );
}

function PostItem({ post, actor, hire }: { post: BoardPostView; actor: Actor; hire: HireRef }) {
  const { social, commit } = useSocial();
  const uid = useId();
  const who = authorLabel(social, post, hire);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.body);
  const [reply, setReply] = useState("");
  const [showReply, setShowReply] = useState(false);
  const [msg, setMsg] = useFlash();

  function saveEdit(e: FormEvent) {
    e.preventDefault();
    const res = commit((s, now) => editPost(s, actor, post.id, draft, now), "수정했어요.");
    setMsg(res.message);
    if (res.ok) setEditing(false);
  }
  function remove() {
    if (!window.confirm("이 게시물을 삭제할까요? 답글도 함께 보이지 않게 됩니다.")) return;
    commit((s) => deletePost(s, actor, post.id), "삭제했어요.");
  }
  function sendReply(e: FormEvent) {
    e.preventDefault();
    const res = commit((s, now) => createReply(s, actor, post.id, reply, hire.name, now), "답글을 남겼어요.");
    setMsg(res.message);
    if (res.ok) { setReply(""); setShowReply(false); }
  }

  return (
    <li className={`soc-post${post.hidden ? " is-hidden" : ""}`}>
      <header>
        <SocialAvatar name={who.name} photo={who.photo} size={36} />
        <div>
          <strong>{who.name}</strong>
          <small>{who.sub} · <time dateTime={post.createdAt}>{formatSocialTime(post.createdAt)}</time>{post.editedAt && " · 수정됨"}</small>
        </div>
        {post.mine && !editing && (
          <span className="soc-item-actions">
            <button type="button" onClick={() => { setDraft(post.body); setEditing(true); }}>수정</button>
            <button type="button" onClick={remove}>삭제</button>
          </span>
        )}
        {!post.mine && !post.masked && actor.kind !== "admin" && <ReportButton actor={actor} type="post" id={post.id} onDone={setMsg} />}
      </header>
      {post.masked ? (
        <p className="soc-masked">운영자가 숨긴 게시물이에요.</p>
      ) : editing ? (
        <form className="soc-compose" onSubmit={saveEdit}>
          <label htmlFor={`${uid}-edit`} className="soc-sr">게시물 수정</label>
          <textarea id={`${uid}-edit`} rows={3} maxLength={BODY_MAX} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="soc-compose-foot">
            <button type="button" className="apb-btn apb-btn-ghost apb-btn-sm" onClick={() => setEditing(false)}>취소</button>
            <button type="submit" className="apb-btn apb-btn-primary apb-btn-sm">수정 저장</button>
          </div>
        </form>
      ) : (
        <p className="soc-post-body">{post.body}</p>
      )}
      {post.hidden && post.mine && <p className="soc-masked">운영자가 이 게시물을 숨겼어요. 다른 사람에게는 보이지 않아요. (사유: {post.hidden.reason})</p>}
      {post.replies.length > 0 && (
        <ol className="soc-replies" aria-label="답글">
          {post.replies.map((r) => <ReplyItem key={r.id} reply={r} actor={actor} hire={hire} />)}
        </ol>
      )}
      {!post.hidden && actor.kind !== "admin" && (
        showReply ? (
          <form className="soc-compose soc-reply-compose" onSubmit={sendReply}>
            <label htmlFor={`${uid}-reply`} className="soc-sr">답글 쓰기</label>
            <textarea id={`${uid}-reply`} rows={2} maxLength={BODY_MAX} value={reply} placeholder="답글을 남겨 보세요" onChange={(e) => setReply(e.target.value)} autoFocus />
            <div className="soc-compose-foot">
              <button type="button" className="apb-btn apb-btn-ghost apb-btn-sm" onClick={() => setShowReply(false)}>취소</button>
              <button type="submit" className="apb-btn apb-btn-primary apb-btn-sm">답글 남기기</button>
            </div>
          </form>
        ) : (
          <button type="button" className="soc-link-btn" onClick={() => setShowReply(true)}>답글 달기</button>
        )
      )}
      {msg && <p className="soc-flash" role="status">{msg}</p>}
    </li>
  );
}

function ReplyItem({ reply, actor, hire }: { reply: BoardReplyView; actor: Actor; hire: HireRef }) {
  const { social, commit } = useSocial();
  const who = authorLabel(social, reply, hire);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(reply.body);
  const [msg, setMsg] = useFlash();
  return (
    <li className={`soc-reply${reply.hidden ? " is-hidden" : ""}`}>
      <header>
        <SocialAvatar name={who.name} photo={who.photo} size={28} />
        <div>
          <strong>{who.name}</strong>
          <small><time dateTime={reply.createdAt}>{formatSocialTime(reply.createdAt)}</time>{reply.editedAt && " · 수정됨"}</small>
        </div>
        {reply.mine && !editing && (
          <span className="soc-item-actions">
            <button type="button" onClick={() => { setDraft(reply.body); setEditing(true); }}>수정</button>
            <button type="button" onClick={() => window.confirm("이 답글을 삭제할까요?") && commit((s) => deleteReply(s, actor, reply.id), "삭제했어요.")}>삭제</button>
          </span>
        )}
        {!reply.mine && !reply.masked && actor.kind !== "admin" && <ReportButton actor={actor} type="reply" id={reply.id} onDone={setMsg} />}
      </header>
      {reply.masked ? (
        <p className="soc-masked">운영자가 숨긴 답글이에요.</p>
      ) : editing ? (
        <form className="soc-compose" onSubmit={(e) => {
          e.preventDefault();
          const res = commit((s, now) => editReply(s, actor, reply.id, draft, now), "수정했어요.");
          setMsg(res.message);
          if (res.ok) setEditing(false);
        }}>
          <label className="soc-sr" htmlFor={`edit-${reply.id}`}>답글 수정</label>
          <textarea id={`edit-${reply.id}`} rows={2} maxLength={BODY_MAX} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="soc-compose-foot">
            <button type="button" className="apb-btn apb-btn-ghost apb-btn-sm" onClick={() => setEditing(false)}>취소</button>
            <button type="submit" className="apb-btn apb-btn-primary apb-btn-sm">수정 저장</button>
          </div>
        </form>
      ) : (
        <p>{reply.body}</p>
      )}
      {msg && <p className="soc-flash" role="status">{msg}</p>}
    </li>
  );
}

function ReportButton({ actor, type, id, onDone }: { actor: Actor; type: "post" | "reply"; id: string; onDone: (m: string) => void }) {
  const { commit } = useSocial();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  if (!open) {
    return (
      <button type="button" className="soc-report-btn" onClick={() => setOpen(true)}>
        신고
      </button>
    );
  }
  return (
    <form
      className="soc-report-form"
      onSubmit={(e) => {
        e.preventDefault();
        const res = commit((s, now) => reportContent(s, actor, type, id, reason, now), "신고를 접수했어요. 운영자가 확인할게요.");
        onDone(res.message);
        setOpen(false);
        setReason("");
      }}
    >
      <label className="soc-sr" htmlFor={`report-${id}`}>신고 사유 (선택)</label>
      <input id={`report-${id}`} maxLength={200} value={reason} placeholder="신고 사유 (선택, 200자 이내)" onChange={(e) => setReason(e.target.value)} autoFocus />
      <button type="button" className="apb-btn apb-btn-ghost apb-btn-sm" onClick={() => setOpen(false)}>취소</button>
      <button type="submit" className="apb-btn apb-btn-secondary apb-btn-sm">신고하기</button>
    </form>
  );
}

/* ───────────── Private messages ───────────── */

function topicLabel(t: MessageTopic) {
  return MESSAGE_TOPIC_LABEL[t];
}

/**
 * 개인 메시지: asynchronous, private between the hire and one designated contact.
 * No real-time delivery and no external messenger.
 */
export function MessageCenter({
  actor,
  hire,
  hireNames,
  preset,
  onPresetConsumed,
  openThreadId,
}: {
  actor: Actor;
  /** Required on the hire side (to start new conversations). */
  hire?: HireRef;
  /** Hire names by id, for the employee side. */
  hireNames?: Map<string, string>;
  preset?: { employeeId?: string; topic?: MessageTopic; body?: string; n: number } | null;
  onPresetConsumed?: (() => void) | undefined;
  openThreadId?: string | null;
}) {
  const { social, commit } = useSocial();
  const uid = useId();
  const threads = threadsFor(social, actor);
  const [activeId, setActiveId] = useState<string | null>(openThreadId ?? null);
  const [composing, setComposing] = useState(false);
  const recipients = hire && actor.kind === "hire" ? messageRecipients(social, hire.id) : [];
  const defaultRecipient =
    recipients.find((r) => r.roles.includes("senior"))?.employee.id ??
    recipients[0]?.employee.id ??
    "";
  const [to, setTo] = useState<string>(preset?.employeeId ?? defaultRecipient);
  const [topic, setTopic] = useState<MessageTopic>(preset?.topic ?? "greeting");
  const [body, setBody] = useState(preset?.body ?? "");
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useFlash();
  const active = threads.find((t) => t.id === activeId) ?? null;

  // Keep recipient valid whenever active hire or assigned contacts change.
  useEffect(() => {
    if (actor.kind !== "hire") return;
    if (!recipients.some((r) => r.employee.id === to)) {
      setTo(defaultRecipient);
    }
  }, [actor.kind, hire?.id, defaultRecipient, recipients, to]);

  useEffect(() => {
    if (!preset) return;
    if (preset.employeeId && recipients.some((r) => r.employee.id === preset.employeeId)) {
      setTo(preset.employeeId);
    } else if (!recipients.some((r) => r.employee.id === to)) {
      setTo(defaultRecipient);
    }
    if (preset.topic) setTopic(preset.topic);
    if (preset.body !== undefined) setBody(preset.body);
    setComposing(true);
    setActiveId(null);
    onPresetConsumed?.();
  }, [preset?.n]);
  useEffect(() => { if (openThreadId) { setActiveId(openThreadId); setComposing(false); } }, [openThreadId]);

  // Opening a thread marks the other side's messages as read.
  useEffect(() => {
    if (active && active.unread > 0) commit((s, now) => markThreadRead(s, actor, active.id, now), "");
    // Re-run only when another thread opens or new unread messages arrive.
  }, [active?.id, active?.unread]);

  function partnerOf(t: ThreadView) {
    if (actor.kind === "hire") {
      const e = employeeById(social, t.employeeId);
      return { name: e?.name ?? "담당자", sub: e?.jobTitle ?? "", photo: e && !e.hiddenFields.includes("photo") ? e.photo : "" };
    }
    const name = social.intros[t.hireId]?.callName || hireNames?.get(t.hireId) || "입사 예정자";
    return { name, sub: "입사 예정자", photo: "" };
  }

  function send(e: FormEvent) {
    e.preventDefault();
    if (!hire) return;
    const res = commit((s, now) => sendHireMessage(s, actor, hire, { employeeId: to, topic, body }, now), "보냈어요.");
    setError(res.ok ? null : res.message);
    if (res.ok) {
      setBody("");
      setComposing(false);
      setActiveId(res.id ?? null);
      setFlash("메시지를 보냈어요. Studio 안에서만 전달되며, 답장이 오면 알림으로 알려 드려요.");
    }
  }

  return (
    <section className="soc-msgs" aria-label="개인 메시지">
      <div className="soc-msgs-list">
        {actor.kind === "hire" && (
          <button type="button" className="apb-btn apb-btn-primary apb-btn-sm soc-new-msg" onClick={() => { setComposing(true); setActiveId(null); }} disabled={!recipients.length}>
            새 메시지
          </button>
        )}
        {threads.length === 0 ? (
          <p className="soc-muted">{actor.kind === "hire" ? "아직 주고받은 메시지가 없어요." : "아직 받은 메시지가 없어요."}</p>
        ) : (
          <ul aria-label="메시지 이력">
            {threads.map((t) => {
              const p = partnerOf(t);
              return (
                <li key={t.id}>
                  <button type="button" className={`soc-thread-btn${t.id === activeId ? " is-active" : ""}`} aria-pressed={t.id === activeId}
                    onClick={() => { setActiveId(t.id); setComposing(false); }}>
                    <SocialAvatar name={p.name} photo={p.photo} size={34} />
                    <span>
                      <strong>{p.name}</strong>
                      <small>{topicLabel(t.topic)} · {t.last ? formatSocialTime(t.last.createdAt) : ""}</small>
                      <em>{t.last?.body}</em>
                    </span>
                    {t.unread > 0 && <i className="soc-badge" aria-label={`읽지 않은 메시지 ${t.unread}개`}>{t.unread}</i>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="soc-msgs-pane">
        {composing && hire ? (
          recipients.length === 0 ? (
            <div className="soc-empty-card"><strong>아직 메시지를 받을 담당자가 지정되지 않았어요.</strong><p>HR이 담당자를 지정하면 메시지를 보낼 수 있어요.</p></div>
          ) : (
            <form className="soc-new-form" onSubmit={send}>
              <h4>새 메시지</h4>
              <label htmlFor={`${uid}-to`}>받는 사람</label>
              <select id={`${uid}-to`} value={to} onChange={(e) => setTo(e.target.value)}>
                {recipients.map((r) => (
                  <option key={r.employee.id} value={r.employee.id}>
                    {r.employee.name} · {r.roles.map((x) => CONTACT_ROLE_LABEL[x]).join(" · ")}
                  </option>
                ))}
              </select>
              <fieldset className="soc-topics">
                <legend>메시지 유형</legend>
                {MESSAGE_TOPICS.map((t) => (
                  <label key={t} className={topic === t ? "is-on" : ""}>
                    <input type="radio" name={`${uid}-topic`} value={t} checked={topic === t} onChange={() => setTopic(t)} />
                    {topicLabel(t)}
                  </label>
                ))}
              </fieldset>
              <label htmlFor={`${uid}-body`}>내용</label>
              <textarea id={`${uid}-body`} rows={4} maxLength={BODY_MAX} value={body} aria-invalid={error ? true : undefined}
                placeholder="편하게 적어 주세요. 받는 분이 확인할 수 있을 때 답장해요." onChange={(e) => setBody(e.target.value)} />
              <div className="soc-compose-foot">
                <small>{body.length}/{BODY_MAX}</small>
                {error && <b className="soc-error" role="alert">{error}</b>}
                <button type="button" className="apb-btn apb-btn-ghost apb-btn-sm" onClick={() => setComposing(false)}>취소</button>
                <button type="submit" className="apb-btn apb-btn-primary apb-btn-sm">보내기</button>
              </div>
            </form>
          )
        ) : active ? (
          <ThreadPane thread={active} actor={actor} partner={partnerOf(active)} hireName={hire?.name ?? hireNames?.get(active.hireId) ?? ""} />
        ) : (
          <div className="soc-empty-card">
            <strong>{actor.kind === "hire" ? "대화를 고르거나 새 메시지를 써 보세요." : "왼쪽에서 대화를 골라 주세요."}</strong>
            <p>메시지는 보낸 사람과 받는 사람만 볼 수 있어요. 바로 답하지 않아도 괜찮아요.</p>
          </div>
        )}
        {flash && <p className="soc-flash" role="status">{flash}</p>}
      </div>
    </section>
  );
}

function ThreadPane({ thread, actor, partner, hireName }: { thread: ThreadView; actor: Actor; partner: { name: string; sub: string; photo: string }; hireName: string }) {
  const { commit } = useSocial();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const uid = useId();
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [thread.messages.length, thread.id]);
  const lastMine = [...thread.messages].reverse().find((m) => m.authorKind === actor.kind && m.authorId === actor.id);

  return (
    <div className="soc-thread">
      <header>
        <SocialAvatar name={partner.name} photo={partner.photo} size={36} />
        <div>
          <strong>{partner.name}</strong>
          <small>{partner.sub} · {MESSAGE_TOPIC_LABEL[thread.topic]}</small>
        </div>
      </header>
      <ol ref={listRef} aria-label={`${partner.name}님과의 메시지`} aria-live="polite">
        {thread.messages.map((m) => {
          const mine = m.authorKind === actor.kind && m.authorId === actor.id;
          return (
            <li key={m.id} className={mine ? "is-mine" : "is-theirs"}>
              <p>{m.body}</p>
              <small>
                {mine ? "나" : partner.name} · <time dateTime={m.createdAt}>{formatSocialTime(m.createdAt)}</time>
                {mine && m.id === lastMine?.id && (m.readAt ? " · 읽음" : " · 아직 읽지 않음")}
              </small>
            </li>
          );
        })}
      </ol>
      <form className="soc-compose" onSubmit={(e) => {
        e.preventDefault();
        const res = commit((s, now) => replyInThread(s, actor, thread.id, body, hireName, now), "보냈어요.");
        setError(res.ok ? null : res.message);
        if (res.ok) setBody("");
      }}>
        <label htmlFor={`${uid}-reply`} className="soc-sr">답장 쓰기</label>
        <textarea id={`${uid}-reply`} rows={2} maxLength={BODY_MAX} value={body} placeholder="답장 쓰기" onChange={(e) => setBody(e.target.value)} />
        <div className="soc-compose-foot">
          <small>{body.length}/{BODY_MAX}</small>
          {error && <b className="soc-error" role="alert">{error}</b>}
          <button type="submit" className="apb-btn apb-btn-primary apb-btn-sm">답장 보내기</button>
        </div>
      </form>
    </div>
  );
}

/* ───────────── Notifications ───────────── */

export function NotificationBell({ actor, onOpen, tone = "light" }: { actor: Actor; onOpen: (target: NotificationTarget) => void; tone?: "light" | "dark" }) {
  const { social, commit } = useSocial();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const items = notificationsFor(social, actor).slice(0, 20);
  const unread = unreadNotificationCount(social, actor);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); window.removeEventListener("keydown", onKey); };
  }, [open]);
  return (
    <div className={`soc-bell soc-bell-${tone}`} ref={boxRef}>
      <button type="button" className="soc-bell-btn" aria-expanded={open} aria-haspopup="true"
        aria-label={unread ? `알림 ${unread}개 읽지 않음` : "알림"} onClick={() => setOpen((v) => !v)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unread > 0 && <i>{unread > 9 ? "9+" : unread}</i>}
      </button>
      {open && (
        <div className="soc-bell-panel" role="region" aria-label="알림">
          <header>
            <strong>알림</strong>
            {unread > 0 && <button type="button" onClick={() => commit((s, now) => markNotificationsRead(s, actor, now), "")}>모두 읽음</button>}
          </header>
          {items.length === 0 ? (
            <p className="soc-muted">새 알림이 없어요.</p>
          ) : (
            <ul>
              {items.map((n) => (
                <li key={n.id}>
                  <button type="button" className={n.readAt ? "" : "is-unread"} onClick={() => {
                    commit((s, now) => markNotificationsRead(s, actor, now, [n.id]), "");
                    setOpen(false);
                    onOpen(n.target);
                  }}>
                    <span>{n.text}</span>
                    <small>{formatSocialTime(n.createdAt)}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="soc-bell-note">Studio 안에서만 표시되는 알림이에요. 이메일·문자로 발송되지 않아요.</p>
        </div>
      )}
    </div>
  );
}

export function SocialTabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: ReactNode }[]; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div className="soc-tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={value === t.id} className={value === t.id ? "is-active" : ""} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
