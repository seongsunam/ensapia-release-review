/**
 * 입사 전 관계 형성 (Preboarding Social & Employee Experience, PRE-13 ~ PRE-22).
 *
 * One synthetic record per demo reset epoch, kept in this browser's storage next to the
 * other per-hire records. Everything here is pure (no React, no DOM) so the access rules
 * can be tested directly. These rules decide what each screen shows and which writes are
 * accepted in this demo; they are NOT a server-side authorization layer. A production
 * deployment must enforce the same rules on the server.
 *
 * Product rules that every function below keeps:
 * - Writing an introduction, posting or messaging is optional and never changes any
 *   pre-boarding step, task or onboarding progress.
 * - Nothing is sent by e-mail, SMS, 팀 메시지 or any external messenger. Notifications are
 *   in-product only.
 * - Activity is never turned into a score.
 * - Content from another company, another team's board or someone else's private
 *   conversation is never returned.
 */

import { normalizeWelcome, type TeamWelcomeRecord } from "./team-welcome";

/* ───────────────────────── Types ───────────────────────── */

export type ContactRole = "leader" | "senior" | "mentor" | "hr";
export const CONTACT_ROLES: readonly ContactRole[] = ["leader", "senior", "mentor", "hr"];
export const CONTACT_ROLE_LABEL: Record<ContactRole, string> = {
  leader: "팀 리더",
  senior: "담당 선임",
  mentor: "온보딩 멘토",
  hr: "HR 담당자",
};

export type ActorKind = "hire" | "employee" | "admin";
export interface Actor {
  kind: ActorKind;
  id: string;
}
export const ADMIN_ACTOR: Actor = { kind: "admin", id: "admin" };

export interface SocialCompany {
  id: string;
  name: string;
  /** Synthetic tenant used only to check that data never crosses companies. */
  comparisonOnly?: boolean;
}

export interface TeamCollaborator {
  name: string;
  reason: string;
}

export interface SocialTeam {
  id: string;
  companyId: string;
  name: string;
  /** Matches `SyntheticHire.department` when the hire's department maps to this team. */
  department: string;
  summary: string;
  goals: string[];
  duties: { title: string; detail: string }[];
  collaborators: TeamCollaborator[];
  /** Take summary and duties from the existing pre-boarding settings when left empty. */
  useConfigIntro?: boolean;
}

/** Who can see an employee profile. */
export type ProfileVisibility = "assigned" | "company" | "private";
export const PROFILE_VISIBILITY_LABEL: Record<ProfileVisibility, string> = {
  assigned: "배정된 입사 예정자와 같은 팀",
  company: "우리 회사 입사 예정자 전체",
  private: "비공개 (이름·직책만)",
};
export type ProfileField = "photo" | "intro" | "expertise" | "workStyle" | "welcomeMessage";
export const PROFILE_FIELDS: readonly ProfileField[] = ["photo", "intro", "expertise", "workStyle", "welcomeMessage"];
export const PROFILE_FIELD_LABEL: Record<ProfileField, string> = {
  photo: "사진",
  intro: "자기소개",
  expertise: "전문 분야",
  workStyle: "협업·소통 스타일",
  welcomeMessage: "환영 메시지",
};

export interface EmployeeProfile {
  id: string;
  companyId: string;
  teamId: string | null;
  name: string;
  photo: string;
  jobTitle: string;
  workSummary: string;
  intro: string;
  expertise: string;
  workStyle: string;
  welcomeMessage: string;
  visibility: ProfileVisibility;
  hiddenFields: ProfileField[];
  /** Admin-granted permission to use the "신규 입사자 맞이하기" page. Not an admin role. */
  participation: boolean;
  isHr: boolean;
}

export interface HireAssignment {
  hireId: string;
  companyId: string;
  teamId: string | null;
  leaderId: string | null;
  seniorId: string | null;
  mentorId: string | null;
  hrId: string | null;
  updatedAt: string;
}

export const INTRO_FIELDS = ["callName", "intro", "interests", "hobbies", "workStyle", "greeting", "firstWeekQuestion"] as const;
export type IntroFieldKey = (typeof INTRO_FIELDS)[number];
export const INTRO_FIELD_LIMIT: Record<IntroFieldKey, number> = {
  callName: 20,
  intro: 200,
  interests: 100,
  hobbies: 100,
  workStyle: 160,
  greeting: 200,
  firstWeekQuestion: 120,
};

export interface NewHireIntroduction {
  hireId: string;
  companyId: string;
  callName: string;
  intro: string;
  interests: string;
  hobbies: string;
  workStyle: string;
  greeting: string;
  firstWeekQuestion: string;
  /** Visible to approved team members only while true. */
  published: boolean;
  updatedAt: string;
  publishedAt: string | null;
}

export type AuthorKind = "hire" | "employee";
export interface Hidden {
  at: string;
  reason: string;
}

export interface WelcomePost {
  id: string;
  companyId: string;
  hireId: string;
  teamId: string;
  authorKind: AuthorKind;
  authorId: string;
  body: string;
  createdAt: string;
  editedAt: string | null;
  hidden: Hidden | null;
  deleted: boolean;
}

export interface WelcomeReply {
  id: string;
  postId: string;
  authorKind: AuthorKind;
  authorId: string;
  body: string;
  createdAt: string;
  editedAt: string | null;
  hidden: Hidden | null;
  deleted: boolean;
}

export type ReportStatus = "open" | "hidden" | "dismissed";
export interface ContentReport {
  id: string;
  companyId: string;
  hireId: string;
  targetType: "post" | "reply";
  targetId: string;
  reporterKind: AuthorKind;
  reporterId: string;
  reason: string;
  createdAt: string;
  status: ReportStatus;
  resolvedAt: string | null;
}

export type MessageTopic = "greeting" | "work" | "firstday" | "other";
export const MESSAGE_TOPICS: readonly MessageTopic[] = ["greeting", "work", "firstday", "other"];
export const MESSAGE_TOPIC_LABEL: Record<MessageTopic, string> = {
  greeting: "첫인사",
  work: "업무 관련 문의",
  firstday: "첫 출근 · 준비사항",
  other: "기타 문의",
};

export interface MessageThread {
  id: string;
  companyId: string;
  hireId: string;
  employeeId: string;
  topic: MessageTopic;
  createdAt: string;
  lastAt: string;
}

export interface PrivateMessage {
  id: string;
  threadId: string;
  authorKind: AuthorKind;
  authorId: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}

export type NotificationType = "assigned" | "intro_published" | "welcome_post" | "board_reply" | "message" | "message_reply" | "report";
export interface NotificationTarget {
  view: "hire_team" | "hire_hello" | "hire_board" | "hire_messages" | "team_hire" | "team_messages" | "admin_reports" | "admin_inquiries";
  hireId?: string;
  threadId?: string;
}
export interface SocialNotification {
  id: string;
  recipientKind: ActorKind;
  recipientId: string;
  type: NotificationType;
  text: string;
  target: NotificationTarget;
  createdAt: string;
  readAt: string | null;
}

export interface EmployeeBenefit {
  id: string;
  companyId: string;
  title: string;
  description: string;
  eligibility: string;
  conditions: string;
  howToApply: string;
  ownerDept: string;
  link: string;
  published: boolean;
  /** Where the item came from. Public job posts carry titles only, never amounts. */
  source: "public_job_post" | "admin";
}

export type FaqCategory = "first_day" | "work_hours" | "documents" | "benefits" | "study" | "contact" | "other";
export const FAQ_CATEGORY_LABEL: Record<FaqCategory, string> = {
  first_day: "첫 출근",
  work_hours: "근무시간",
  documents: "서류",
  benefits: "복리후생",
  study: "입사 전 준비",
  contact: "문의",
  other: "기타",
};

export interface FaqItem {
  id: string;
  companyId: string;
  category: FaqCategory;
  question: string;
  /** May use {firstDayTime}, {firstDayLocation}, {hrName}, {teamName}. */
  answer: string;
  contactRole: ContactRole | null;
  published: boolean;
}

export interface SocialState {
  version: 1;
  /** The company this demo runs as. Hires in DemoState all belong to it. */
  companyId: string;
  companies: SocialCompany[];
  teams: SocialTeam[];
  employees: EmployeeProfile[];
  assignments: Record<string, HireAssignment>;
  intros: Record<string, NewHireIntroduction>;
  posts: WelcomePost[];
  replies: WelcomeReply[];
  reports: ContentReport[];
  threads: MessageThread[];
  messages: PrivateMessage[];
  notifications: SocialNotification[];
  benefits: EmployeeBenefit[];
  faqs: FaqItem[];
}

export interface HireRef {
  id: string;
  name: string;
  department: string;
  roleTitle: string;
  startDate: string;
}

export type SocialError =
  | "forbidden"
  | "not_found"
  | "empty"
  | "too_long"
  | "invalid"
  | "unassigned"
  | "own_content"
  | "duplicate";

export interface SocialResult {
  state: SocialState;
  error: SocialError | null;
  /** id of a created item, when there is one. */
  id?: string;
}

export const BODY_MAX = 500;
export const REPORT_REASON_MAX = 200;

export const SOCIAL_ERROR_TEXT: Record<SocialError, string> = {
  forbidden: "이 작업을 할 수 있는 권한이 없어요.",
  not_found: "대상을 찾을 수 없어요. 화면을 새로 고쳐 주세요.",
  empty: "내용을 적어 주세요.",
  too_long: `${BODY_MAX}자 이내로 적어 주세요.`,
  invalid: "입력 값을 다시 확인해 주세요.",
  unassigned: "소속팀이 배정된 뒤에 이용할 수 있어요.",
  own_content: "내가 쓴 글은 신고할 수 없어요.",
  duplicate: "이미 신고한 글이에요.",
};

/* ───────────────────────── Small helpers ───────────────────────── */

const fail = (state: SocialState, error: SocialError): SocialResult => ({ state, error });
const ok = (state: SocialState, id?: string): SocialResult => (id ? { state, error: null, id } : { state, error: null });

let counter = 0;
/** Unique enough for one browser; `now` keeps ids sortable. */
export function socialId(prefix: string, now: string): string {
  counter = (counter + 1) % 1_000_000;
  const t = Date.parse(now);
  const stamp = Number.isNaN(t) ? "0" : t.toString(36);
  return `${prefix}-${stamp}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function bodyError(body: string): SocialError | null {
  const t = body.trim();
  if (!t) return "empty";
  if (t.length > BODY_MAX) return "too_long";
  return null;
}

export function employeeById(s: SocialState, id: string | null | undefined): EmployeeProfile | null {
  return (id && s.employees.find((e) => e.id === id)) || null;
}

export function teamById(s: SocialState, id: string | null | undefined): SocialTeam | null {
  return (id && s.teams.find((t) => t.id === id)) || null;
}

export function assignmentOf(s: SocialState, hireId: string): HireAssignment | null {
  return s.assignments[hireId] ?? null;
}

function contactIds(a: HireAssignment): string[] {
  return [a.leaderId, a.seniorId, a.mentorId, a.hrId].filter((x): x is string => Boolean(x));
}

/** The company an actor belongs to, or null when unknown. */
export function actorCompany(s: SocialState, actor: Actor): string | null {
  if (actor.kind === "admin") return s.companyId;
  if (actor.kind === "hire") return s.assignments[actor.id]?.companyId ?? null;
  return employeeById(s, actor.id)?.companyId ?? null;
}

function notify(
  s: SocialState,
  recipients: { kind: ActorKind; id: string }[],
  type: NotificationType,
  text: string,
  target: NotificationTarget,
  now: string,
  except?: Actor,
): SocialState {
  const seen = new Set<string>();
  const list: SocialNotification[] = [];
  for (const r of recipients) {
    const key = `${r.kind}:${r.id}`;
    if (seen.has(key) || (except && except.kind === r.kind && except.id === r.id)) continue;
    seen.add(key);
    list.push({ id: socialId("ntf", now), recipientKind: r.kind, recipientId: r.id, type, text, target, createdAt: now, readAt: null });
  }
  return list.length ? { ...s, notifications: [...s.notifications, ...list] } : s;
}

/* ───────────────────────── Access rules ───────────────────────── */

/**
 * An employee may see a hire's shared introduction and welcome board when the admin has
 * enabled participation for them, they work at the hire's company and they are either on
 * the hire's assigned team or one of the hire's designated contacts.
 * Before a team is assigned only the designated HR contact is approved.
 */
export function isApprovedForHire(s: SocialState, employeeId: string, hireId: string): boolean {
  const e = employeeById(s, employeeId);
  const a = assignmentOf(s, hireId);
  if (!e || !a || !e.participation) return false;
  if (e.companyId !== a.companyId) return false;
  if (!a.teamId) return a.hrId === e.id;
  return e.teamId === a.teamId || contactIds(a).includes(e.id);
}

/** Employees approved for a hire (who get notified about the hire's shared content). */
export function approvedEmployees(s: SocialState, hireId: string): EmployeeProfile[] {
  return s.employees.filter((e) => isApprovedForHire(s, e.id, hireId));
}

/** Hires an employee is approved for, in the order given. */
export function visibleHiresFor<T extends { id: string }>(s: SocialState, hires: readonly T[], employeeId: string): T[] {
  return hires.filter((h) => isApprovedForHire(s, employeeId, h.id));
}

export function canAccessBoard(s: SocialState, actor: Actor, hireId: string): boolean {
  const a = assignmentOf(s, hireId);
  if (!a || !a.teamId) return false;
  if (actor.kind === "admin") return a.companyId === s.companyId;
  if (actor.kind === "hire") return actor.id === hireId;
  return isApprovedForHire(s, actor.id, hireId);
}

/** The introduction as this actor may see it, or null. */
export function introFor(s: SocialState, actor: Actor, hireId: string): NewHireIntroduction | null {
  const intro = s.intros[hireId];
  if (!intro) return null;
  if (actor.kind === "hire") return actor.id === hireId ? intro : null;
  if (!intro.published) return null;
  if (actor.kind === "admin") return null; // admins manage the board, not the hire's profile
  return isApprovedForHire(s, actor.id, hireId) ? intro : null;
}

export function hasIntroContent(intro: Pick<NewHireIntroduction, IntroFieldKey> | null): boolean {
  return Boolean(intro && INTRO_FIELDS.some((f) => intro[f].trim()));
}

export interface ContactEntry {
  role: ContactRole;
  employee: EmployeeProfile;
  /** False when the person cannot receive messages right now (participation off). */
  reachable: boolean;
}

/** The hire's designated contacts, one entry per role, the same person may hold several roles. */
export function contactsForHire(s: SocialState, hireId: string): ContactEntry[] {
  const a = assignmentOf(s, hireId);
  if (!a) return [];
  const out: ContactEntry[] = [];
  const ids: Record<ContactRole, string | null> = { leader: a.leaderId, senior: a.seniorId, mentor: a.mentorId, hr: a.hrId };
  for (const role of CONTACT_ROLES) {
    const e = employeeById(s, ids[role]);
    if (e && e.companyId === a.companyId) out.push({ role, employee: e, reachable: e.participation });
  }
  return out;
}

/** Distinct reachable recipients for private messages. */
export function messageRecipients(s: SocialState, hireId: string): { employee: EmployeeProfile; roles: ContactRole[] }[] {
  const map = new Map<string, { employee: EmployeeProfile; roles: ContactRole[] }>();
  for (const c of contactsForHire(s, hireId)) {
    if (!c.reachable) continue;
    const cur = map.get(c.employee.id);
    if (cur) cur.roles.push(c.role);
    else map.set(c.employee.id, { employee: c.employee, roles: [c.role] });
  }
  return [...map.values()];
}

export interface ProfileView {
  id: string;
  name: string;
  jobTitle: string;
  teamName: string;
  /** Private profile: only name and job title are shown. */
  limited: boolean;
  photo: string;
  workSummary: string;
  intro: string;
  expertise: string;
  workStyle: string;
  welcomeMessage: string;
  roles: ContactRole[];
}

/**
 * An employee profile as `viewer` may see it, or null when it must not be shown at all.
 * Fields the employee hid are blanked. A private profile appears as name and job title
 * only, and only to hires it is assigned to (so they know who their contact is).
 */
export function viewProfile(s: SocialState, viewer: Actor, employeeId: string, forHireId?: string): ProfileView | null {
  const e = employeeById(s, employeeId);
  if (!e) return null;
  const team = teamById(s, e.teamId);
  const hireId = viewer.kind === "hire" ? viewer.id : forHireId;
  const a = hireId ? assignmentOf(s, hireId) : null;
  const roles: ContactRole[] = a
    ? CONTACT_ROLES.filter((r) => ({ leader: a.leaderId, senior: a.seniorId, mentor: a.mentorId, hr: a.hrId })[r] === e.id)
    : [];
  const full = (): ProfileView => {
    const hide = new Set(e.hiddenFields);
    return {
      id: e.id,
      name: e.name,
      jobTitle: e.jobTitle,
      teamName: team?.name ?? "",
      limited: false,
      photo: hide.has("photo") ? "" : e.photo,
      workSummary: e.workSummary,
      intro: hide.has("intro") ? "" : e.intro,
      expertise: hide.has("expertise") ? "" : e.expertise,
      workStyle: hide.has("workStyle") ? "" : e.workStyle,
      welcomeMessage: hide.has("welcomeMessage") ? "" : e.welcomeMessage,
      roles,
    };
  };
  const limited = (): ProfileView => ({
    id: e.id, name: e.name, jobTitle: e.jobTitle, teamName: team?.name ?? "", limited: true,
    photo: "", workSummary: "", intro: "", expertise: "", workStyle: "", welcomeMessage: "", roles,
  });

  if (viewer.kind === "admin") return e.companyId === s.companyId ? { ...full(), photo: e.photo } : null;
  if (viewer.kind === "employee") {
    if (viewer.id === e.id) return { ...full(), photo: e.photo };
    const me = employeeById(s, viewer.id);
    if (!me || me.companyId !== e.companyId) return null;
    if (e.visibility === "private") return null;
    return full();
  }
  // Hire viewer.
  if (!a || a.companyId !== e.companyId) return null;
  const sameTeam = Boolean(a.teamId) && e.teamId === a.teamId;
  const isContact = roles.length > 0;
  if (e.visibility === "private") return isContact ? limited() : null;
  if (e.visibility === "company") return full();
  return sameTeam || isContact ? full() : null;
}

/** Team members a hire may see on "나의 팀" (contacts first, then the rest of the team). */
export function teamRosterForHire(s: SocialState, hireId: string): ProfileView[] {
  const a = assignmentOf(s, hireId);
  if (!a) return [];
  const viewer: Actor = { kind: "hire", id: hireId };
  const ids = [...contactIds(a), ...s.employees.filter((e) => a.teamId && e.teamId === a.teamId).map((e) => e.id)];
  const out: ProfileView[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const v = viewProfile(s, viewer, id);
    if (v) out.push(v);
  }
  return out;
}

/* ───────────────────────── Board views ───────────────────────── */

export interface BoardReplyView extends WelcomeReply {
  mine: boolean;
  /** Body is masked for everyone but the author and admins while hidden. */
  masked: boolean;
}
export interface BoardPostView extends WelcomePost {
  mine: boolean;
  masked: boolean;
  replies: BoardReplyView[];
}

const isAuthor = (actor: Actor, item: { authorKind: AuthorKind; authorId: string }) =>
  actor.kind === item.authorKind && actor.id === item.authorId;

/** Posts on a hire's welcome board as this actor may see them. */
export function boardFor(s: SocialState, actor: Actor, hireId: string): BoardPostView[] | null {
  if (!canAccessBoard(s, actor, hireId)) return null;
  const a = assignmentOf(s, hireId)!;
  const admin = actor.kind === "admin";
  return s.posts
    .filter((p) => p.hireId === hireId && p.teamId === a.teamId && p.companyId === a.companyId && !p.deleted)
    .sort((x, y) => x.createdAt.localeCompare(y.createdAt))
    .map((p) => {
      const mine = isAuthor(actor, p);
      return {
        ...p,
        mine,
        masked: Boolean(p.hidden) && !mine && !admin,
        body: p.hidden && !mine && !admin ? "" : p.body,
        replies: s.replies
          .filter((r) => r.postId === p.id && !r.deleted)
          .sort((x, y) => x.createdAt.localeCompare(y.createdAt))
          .map((r) => {
            const rm = isAuthor(actor, r);
            const masked = Boolean(r.hidden) && !rm && !admin;
            return { ...r, mine: rm, masked, body: masked ? "" : r.body };
          }),
      };
    });
}

/* ───────────────────────── Messages views ───────────────────────── */

export function canAccessThread(thread: MessageThread, actor: Actor): boolean {
  if (actor.kind === "hire") return thread.hireId === actor.id;
  if (actor.kind === "employee") return thread.employeeId === actor.id;
  return false; // admins never read private messages through this path
}

export interface ThreadView extends MessageThread {
  messages: PrivateMessage[];
  unread: number;
  last: PrivateMessage | null;
  /** The last message came from the other side and has not been answered. */
  awaitingMe: boolean;
}

export function threadsFor(s: SocialState, actor: Actor): ThreadView[] {
  return s.threads
    .filter((t) => canAccessThread(t, actor) && t.companyId === actorCompany(s, actor))
    .map((t) => {
      const messages = s.messages.filter((m) => m.threadId === t.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const last = messages[messages.length - 1] ?? null;
      const unread = messages.filter((m) => !isAuthor(actor, m) && !m.readAt).length;
      return { ...t, messages, unread, last, awaitingMe: Boolean(last && !isAuthor(actor, last)) };
    })
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

/**
 * Inquiries addressed to an HR contact, for the admin console. Only threads whose
 * employee is an HR contact are returned; messages to leaders, seniors and mentors
 * never reach the admin console.
 */
export function hrInquiries(s: SocialState): ThreadView[] {
  const hrIds = new Set(s.employees.filter((e) => e.isHr && e.companyId === s.companyId).map((e) => e.id));
  return s.threads
    .filter((t) => hrIds.has(t.employeeId) && t.companyId === s.companyId)
    .map((t) => {
      const actor: Actor = { kind: "employee", id: t.employeeId };
      return threadsFor(s, actor).find((x) => x.id === t.id)!;
    })
    .filter(Boolean)
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

export function unreadMessageCount(s: SocialState, actor: Actor): number {
  return threadsFor(s, actor).reduce((n, t) => n + t.unread, 0);
}

export function notificationsFor(s: SocialState, actor: Actor): SocialNotification[] {
  return s.notifications
    .filter((n) => n.recipientKind === actor.kind && n.recipientId === actor.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function unreadNotificationCount(s: SocialState, actor: Actor): number {
  return notificationsFor(s, actor).filter((n) => !n.readAt).length;
}

/* ───────────────────────── Mutations: admin ───────────────────────── */

export interface AssignmentPatch {
  teamId: string | null;
  leaderId: string | null;
  seniorId: string | null;
  mentorId: string | null;
  hrId: string | null;
}

export function assignHire(s: SocialState, actor: Actor, hire: HireRef, patch: AssignmentPatch, now: string): SocialResult {
  if (actor.kind !== "admin") return fail(s, "forbidden");
  const prev = assignmentOf(s, hire.id);
  const companyId = prev?.companyId ?? s.companyId;
  if (patch.teamId) {
    const team = teamById(s, patch.teamId);
    if (!team || team.companyId !== companyId) return fail(s, "invalid");
  }
  for (const id of [patch.leaderId, patch.seniorId, patch.mentorId, patch.hrId]) {
    if (!id) continue;
    const e = employeeById(s, id);
    if (!e || e.companyId !== companyId) return fail(s, "invalid");
  }
  const next: HireAssignment = { hireId: hire.id, companyId, ...patch, updatedAt: now };
  let state: SocialState = { ...s, assignments: { ...s.assignments, [hire.id]: next } };

  const teamChanged = (prev?.teamId ?? null) !== patch.teamId;
  if (patch.teamId && teamChanged) {
    const team = teamById(state, patch.teamId)!;
    state = notify(state, [{ kind: "hire", id: hire.id }], "assigned",
      `소속팀이 ${team.name}(으)로 정해졌어요. 함께할 팀을 확인해 보세요.`, { view: "hire_team", hireId: hire.id }, now);
  }
  // Newly approved employees learn that a new hire is joining.
  const before = new Set(s.employees.filter((e) => isApprovedForHire(s, e.id, hire.id)).map((e) => e.id));
  const added = approvedEmployees(state, hire.id).filter((e) => !before.has(e.id));
  if (added.length) {
    state = notify(state, added.map((e) => ({ kind: "employee" as const, id: e.id })), "assigned",
      `새로운 입사 예정자 ${hire.name}님(${hire.startDate} 입사 예정)을 맞이할 수 있어요.`, { view: "team_hire", hireId: hire.id }, now);
  }
  return ok(state);
}

export type TeamPatch = Partial<Omit<SocialTeam, "id" | "companyId">>;
export function updateTeam(s: SocialState, actor: Actor, teamId: string, patch: TeamPatch): SocialResult {
  if (actor.kind !== "admin") return fail(s, "forbidden");
  const team = teamById(s, teamId);
  if (!team || team.companyId !== s.companyId) return fail(s, "not_found");
  if (patch.name !== undefined && !patch.name.trim()) return fail(s, "invalid");
  return ok({ ...s, teams: s.teams.map((t) => (t.id === teamId ? { ...t, ...patch } : t)) });
}

export type EmployeeAdminPatch = Partial<Omit<EmployeeProfile, "id" | "companyId">>;
export function adminUpdateEmployee(s: SocialState, actor: Actor, employeeId: string, patch: EmployeeAdminPatch): SocialResult {
  if (actor.kind !== "admin") return fail(s, "forbidden");
  const e = employeeById(s, employeeId);
  if (!e || e.companyId !== s.companyId) return fail(s, "not_found");
  if (patch.teamId) {
    const team = teamById(s, patch.teamId);
    if (!team || team.companyId !== e.companyId) return fail(s, "invalid");
  }
  if (patch.name !== undefined && !patch.name.trim()) return fail(s, "invalid");
  return ok({ ...s, employees: s.employees.map((x) => (x.id === employeeId ? { ...x, ...patch, hiddenFields: cleanFields(patch.hiddenFields ?? x.hiddenFields) } : x)) });
}

function cleanFields(list: readonly string[]): ProfileField[] {
  return PROFILE_FIELDS.filter((f) => list.includes(f));
}

export function upsertBenefit(s: SocialState, actor: Actor, benefit: Omit<EmployeeBenefit, "companyId">): SocialResult {
  if (actor.kind !== "admin") return fail(s, "forbidden");
  if (!benefit.title.trim()) return fail(s, "invalid");
  const item: EmployeeBenefit = { ...benefit, companyId: s.companyId, title: benefit.title.trim() };
  const exists = s.benefits.some((b) => b.id === item.id && b.companyId === s.companyId);
  return ok({ ...s, benefits: exists ? s.benefits.map((b) => (b.id === item.id ? item : b)) : [...s.benefits, item] }, item.id);
}

export function removeBenefit(s: SocialState, actor: Actor, id: string): SocialResult {
  if (actor.kind !== "admin") return fail(s, "forbidden");
  return ok({ ...s, benefits: s.benefits.filter((b) => !(b.id === id && b.companyId === s.companyId)) });
}

export function moveItem<T extends { id: string }>(list: readonly T[], id: string, dir: -1 | 1): T[] {
  const i = list.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return [...list];
  const next = [...list];
  [next[i], next[j]] = [next[j]!, next[i]!];
  return next;
}

export function upsertFaq(s: SocialState, actor: Actor, faq: Omit<FaqItem, "companyId">): SocialResult {
  if (actor.kind !== "admin") return fail(s, "forbidden");
  if (!faq.question.trim() || !faq.answer.trim()) return fail(s, "invalid");
  const item: FaqItem = { ...faq, companyId: s.companyId, question: faq.question.trim(), answer: faq.answer.trim() };
  const exists = s.faqs.some((f) => f.id === item.id && f.companyId === s.companyId);
  return ok({ ...s, faqs: exists ? s.faqs.map((f) => (f.id === item.id ? item : f)) : [...s.faqs, item] }, item.id);
}

export function removeFaq(s: SocialState, actor: Actor, id: string): SocialResult {
  if (actor.kind !== "admin") return fail(s, "forbidden");
  return ok({ ...s, faqs: s.faqs.filter((f) => !(f.id === id && f.companyId === s.companyId)) });
}

export function moderate(s: SocialState, actor: Actor, targetType: "post" | "reply", targetId: string, hide: boolean, reason: string, now: string): SocialResult {
  if (actor.kind !== "admin") return fail(s, "forbidden");
  const hidden: Hidden | null = hide ? { at: now, reason: reason.trim() || "운영 정책에 따라 숨김" } : null;
  let found = false;
  let state = s;
  if (targetType === "post") {
    state = { ...s, posts: s.posts.map((p) => (p.id === targetId && p.companyId === s.companyId ? ((found = true), { ...p, hidden }) : p)) };
  } else {
    state = {
      ...s,
      replies: s.replies.map((r) => {
        const post = s.posts.find((p) => p.id === r.postId);
        return r.id === targetId && post?.companyId === s.companyId ? ((found = true), { ...r, hidden }) : r;
      }),
    };
  }
  if (!found) return fail(s, "not_found");
  state = {
    ...state,
    reports: state.reports.map((r) =>
      r.targetType === targetType && r.targetId === targetId && r.status === "open"
        ? { ...r, status: hide ? "hidden" : "dismissed", resolvedAt: now }
        : r,
    ),
  };
  return ok(state);
}

export function dismissReport(s: SocialState, actor: Actor, reportId: string, now: string): SocialResult {
  if (actor.kind !== "admin") return fail(s, "forbidden");
  const r = s.reports.find((x) => x.id === reportId && x.companyId === s.companyId);
  if (!r) return fail(s, "not_found");
  return ok({ ...s, reports: s.reports.map((x) => (x.id === reportId ? { ...x, status: "dismissed", resolvedAt: now } : x)) });
}

/* ───────────────────────── Mutations: hire introduction ───────────────────────── */

export type IntroDraftValues = Record<IntroFieldKey, string>;
export const EMPTY_INTRO_DRAFT: IntroDraftValues = {
  callName: "", intro: "", interests: "", hobbies: "", workStyle: "", greeting: "", firstWeekQuestion: "",
};

export function introDraftErrors(draft: IntroDraftValues): Partial<Record<IntroFieldKey, string>> {
  const errors: Partial<Record<IntroFieldKey, string>> = {};
  for (const f of INTRO_FIELDS) {
    if (draft[f].trim().length > INTRO_FIELD_LIMIT[f]) errors[f] = `${INTRO_FIELD_LIMIT[f]}자 이내로 적어 주세요.`;
  }
  return errors;
}

/** Saves the hire's own introduction. Every field is optional. Keeps the published flag. */
export function saveHireIntro(s: SocialState, actor: Actor, hireId: string, draft: IntroDraftValues, now: string): SocialResult {
  if (actor.kind !== "hire" || actor.id !== hireId) return fail(s, "forbidden");
  if (Object.keys(introDraftErrors(draft)).length) return fail(s, "too_long");
  const prev = s.intros[hireId];
  const values = Object.fromEntries(INTRO_FIELDS.map((f) => [f, draft[f].trim()])) as IntroDraftValues;
  const intro: NewHireIntroduction = {
    hireId,
    companyId: s.assignments[hireId]?.companyId ?? s.companyId,
    ...values,
    published: prev?.published ?? false,
    updatedAt: now,
    publishedAt: prev?.publishedAt ?? null,
  };
  if (!hasIntroContent(intro)) intro.published = false;
  return ok({ ...s, intros: { ...s.intros, [hireId]: intro } });
}

/** Publishes (shares with the approved team) or withdraws the introduction. */
export function setIntroPublished(s: SocialState, actor: Actor, hire: HireRef, published: boolean, now: string): SocialResult {
  if (actor.kind !== "hire" || actor.id !== hire.id) return fail(s, "forbidden");
  const intro = s.intros[hire.id];
  if (!intro) return fail(s, "not_found");
  if (published && !hasIntroContent(intro)) return fail(s, "empty");
  let state: SocialState = {
    ...s,
    intros: { ...s.intros, [hire.id]: { ...intro, published, publishedAt: published ? now : intro.publishedAt } },
  };
  if (published && !intro.published) {
    state = notify(state, approvedEmployees(state, hire.id).map((e) => ({ kind: "employee" as const, id: e.id })), "intro_published",
      `${intro.callName || hire.name}님이 자기소개를 공개했어요.`, { view: "team_hire", hireId: hire.id }, now);
  }
  return ok(state);
}

/* ───────────────────────── Mutations: welcome board ───────────────────────── */

function boardRecipients(s: SocialState, hireId: string): { kind: ActorKind; id: string }[] {
  return [{ kind: "hire", id: hireId }, ...approvedEmployees(s, hireId).map((e) => ({ kind: "employee" as const, id: e.id }))];
}

function authorName(s: SocialState, kind: AuthorKind, id: string, hireName: string): string {
  if (kind === "hire") return s.intros[id]?.callName || hireName;
  return employeeById(s, id)?.name ?? "팀원";
}

export function createPost(s: SocialState, actor: Actor, hire: HireRef, body: string, now: string): SocialResult {
  if (actor.kind === "admin") return fail(s, "forbidden");
  const a = assignmentOf(s, hire.id);
  if (!a?.teamId) return fail(s, "unassigned");
  if (!canAccessBoard(s, actor, hire.id)) return fail(s, "forbidden");
  const err = bodyError(body);
  if (err) return fail(s, err);
  const post: WelcomePost = {
    id: socialId("post", now), companyId: a.companyId, hireId: hire.id, teamId: a.teamId,
    authorKind: actor.kind, authorId: actor.id, body: body.trim(), createdAt: now, editedAt: null, hidden: null, deleted: false,
  };
  let state: SocialState = { ...s, posts: [...s.posts, post] };
  const who = authorName(state, actor.kind, actor.id, hire.name);
  state = actor.kind === "employee"
    ? notify(state, [{ kind: "hire", id: hire.id }], "welcome_post", `${who}님이 환영 메시지를 남겼어요.`, { view: "hire_board", hireId: hire.id }, now)
    : notify(state, boardRecipients(state, hire.id), "welcome_post", `${who}님이 팀에 첫인사를 남겼어요.`, { view: "team_hire", hireId: hire.id }, now, actor);
  return ok(state, post.id);
}

export function editPost(s: SocialState, actor: Actor, postId: string, body: string, now: string): SocialResult {
  const p = s.posts.find((x) => x.id === postId && !x.deleted);
  if (!p) return fail(s, "not_found");
  if (!isAuthor(actor, p) || !canAccessBoard(s, actor, p.hireId)) return fail(s, "forbidden");
  const err = bodyError(body);
  if (err) return fail(s, err);
  return ok({ ...s, posts: s.posts.map((x) => (x.id === postId ? { ...x, body: body.trim(), editedAt: now } : x)) });
}

export function deletePost(s: SocialState, actor: Actor, postId: string): SocialResult {
  const p = s.posts.find((x) => x.id === postId && !x.deleted);
  if (!p) return fail(s, "not_found");
  if (!isAuthor(actor, p)) return fail(s, "forbidden");
  return ok({ ...s, posts: s.posts.map((x) => (x.id === postId ? { ...x, deleted: true, body: "" } : x)) });
}

export function createReply(s: SocialState, actor: Actor, postId: string, body: string, hireName: string, now: string): SocialResult {
  if (actor.kind === "admin") return fail(s, "forbidden");
  const p = s.posts.find((x) => x.id === postId && !x.deleted);
  if (!p) return fail(s, "not_found");
  if (!canAccessBoard(s, actor, p.hireId)) return fail(s, "forbidden");
  if (p.hidden) return fail(s, "forbidden");
  const err = bodyError(body);
  if (err) return fail(s, err);
  const reply: WelcomeReply = {
    id: socialId("rep", now), postId, authorKind: actor.kind, authorId: actor.id, body: body.trim(),
    createdAt: now, editedAt: null, hidden: null, deleted: false,
  };
  let state: SocialState = { ...s, replies: [...s.replies, reply] };
  const who = authorName(state, actor.kind, actor.id, hireName);
  const target: NotificationTarget = p.authorKind === "hire" ? { view: "hire_board", hireId: p.hireId } : { view: "team_hire", hireId: p.hireId };
  state = notify(state, [{ kind: p.authorKind, id: p.authorId }], "board_reply", `${who}님이 내 글에 답글을 남겼어요.`, target, now, actor);
  return ok(state, reply.id);
}

export function editReply(s: SocialState, actor: Actor, replyId: string, body: string, now: string): SocialResult {
  const r = s.replies.find((x) => x.id === replyId && !x.deleted);
  if (!r) return fail(s, "not_found");
  const p = s.posts.find((x) => x.id === r.postId);
  if (!p || !isAuthor(actor, r) || !canAccessBoard(s, actor, p.hireId)) return fail(s, "forbidden");
  const err = bodyError(body);
  if (err) return fail(s, err);
  return ok({ ...s, replies: s.replies.map((x) => (x.id === replyId ? { ...x, body: body.trim(), editedAt: now } : x)) });
}

export function deleteReply(s: SocialState, actor: Actor, replyId: string): SocialResult {
  const r = s.replies.find((x) => x.id === replyId && !x.deleted);
  if (!r) return fail(s, "not_found");
  if (!isAuthor(actor, r)) return fail(s, "forbidden");
  return ok({ ...s, replies: s.replies.map((x) => (x.id === replyId ? { ...x, deleted: true, body: "" } : x)) });
}

export function reportContent(s: SocialState, actor: Actor, targetType: "post" | "reply", targetId: string, reason: string, now: string): SocialResult {
  if (actor.kind === "admin") return fail(s, "forbidden");
  const reply = targetType === "reply" ? s.replies.find((r) => r.id === targetId && !r.deleted) : null;
  const post = targetType === "post" ? s.posts.find((p) => p.id === targetId && !p.deleted) : s.posts.find((p) => p.id === reply?.postId);
  const item = targetType === "post" ? post : reply;
  if (!post || !item) return fail(s, "not_found");
  if (!canAccessBoard(s, actor, post.hireId)) return fail(s, "forbidden");
  if (isAuthor(actor, item)) return fail(s, "own_content");
  if (reason.trim().length > REPORT_REASON_MAX) return fail(s, "too_long");
  if (s.reports.some((r) => r.targetId === targetId && r.reporterKind === actor.kind && r.reporterId === actor.id && r.status === "open")) {
    return fail(s, "duplicate");
  }
  const report: ContentReport = {
    id: socialId("rpt", now), companyId: post.companyId, hireId: post.hireId, targetType, targetId,
    reporterKind: actor.kind, reporterId: actor.id, reason: reason.trim() || "사유 없음", createdAt: now, status: "open", resolvedAt: null,
  };
  let state: SocialState = { ...s, reports: [...s.reports, report] };
  state = notify(state, [{ kind: "admin", id: ADMIN_ACTOR.id }], "report", "환영 게시 공간에 새 신고가 접수됐어요.", { view: "admin_reports", hireId: post.hireId }, now);
  return ok(state, report.id);
}

/* ───────────────────────── Mutations: private messages ───────────────────────── */

/** A hire starts (or continues) a private conversation with a designated contact. */
export function sendHireMessage(
  s: SocialState,
  actor: Actor,
  hire: HireRef,
  input: { employeeId: string; topic: MessageTopic; body: string },
  now: string,
): SocialResult {
  if (actor.kind !== "hire" || actor.id !== hire.id) return fail(s, "forbidden");
  if (!MESSAGE_TOPICS.includes(input.topic)) return fail(s, "invalid");
  if (!messageRecipients(s, hire.id).some((r) => r.employee.id === input.employeeId)) return fail(s, "forbidden");
  const err = bodyError(input.body);
  if (err) return fail(s, err);
  const a = assignmentOf(s, hire.id)!;
  let thread = s.threads.find((t) => t.hireId === hire.id && t.employeeId === input.employeeId && t.topic === input.topic);
  let threads = s.threads;
  if (!thread) {
    thread = { id: socialId("thr", now), companyId: a.companyId, hireId: hire.id, employeeId: input.employeeId, topic: input.topic, createdAt: now, lastAt: now };
    threads = [...threads, thread];
  } else {
    threads = threads.map((t) => (t.id === thread!.id ? { ...t, lastAt: now } : t));
  }
  const msg: PrivateMessage = { id: socialId("msg", now), threadId: thread.id, authorKind: "hire", authorId: hire.id, body: input.body.trim(), createdAt: now, readAt: null };
  let state: SocialState = { ...s, threads, messages: [...s.messages, msg] };
  const who = s.intros[hire.id]?.callName || hire.name;
  state = notify(state, [{ kind: "employee", id: input.employeeId }], "message",
    `${who}님이 ${MESSAGE_TOPIC_LABEL[input.topic]} 메시지를 보냈어요.`, { view: "team_messages", hireId: hire.id, threadId: thread.id }, now);
  if (employeeById(state, input.employeeId)?.isHr) {
    state = notify(state, [{ kind: "admin", id: ADMIN_ACTOR.id }], "message",
      `${who}님의 HR 문의가 도착했어요.`, { view: "admin_inquiries", hireId: hire.id, threadId: thread.id }, now);
  }
  return ok(state, thread.id);
}

/** Either participant answers in an existing thread. */
export function replyInThread(s: SocialState, actor: Actor, threadId: string, body: string, hireName: string, now: string): SocialResult {
  const thread = s.threads.find((t) => t.id === threadId);
  if (!thread) return fail(s, "not_found");
  if (!canAccessThread(thread, actor) || actor.kind === "admin") return fail(s, "forbidden");
  if (actorCompany(s, actor) !== thread.companyId) return fail(s, "forbidden");
  const err = bodyError(body);
  if (err) return fail(s, err);
  const msg: PrivateMessage = { id: socialId("msg", now), threadId, authorKind: actor.kind, authorId: actor.id, body: body.trim(), createdAt: now, readAt: null };
  let state: SocialState = {
    ...s,
    messages: [...s.messages, msg],
    threads: s.threads.map((t) => (t.id === threadId ? { ...t, lastAt: now } : t)),
  };
  if (actor.kind === "employee") {
    const who = employeeById(s, actor.id)?.name ?? "담당자";
    state = notify(state, [{ kind: "hire", id: thread.hireId }], "message_reply", `${who}님이 답장을 보냈어요.`,
      { view: "hire_messages", hireId: thread.hireId, threadId }, now);
  } else {
    const who = s.intros[thread.hireId]?.callName || hireName;
    state = notify(state, [{ kind: "employee", id: thread.employeeId }], "message", `${who}님이 메시지를 이어서 보냈어요.`,
      { view: "team_messages", hireId: thread.hireId, threadId }, now);
  }
  return ok(state, msg.id);
}

/** Marks the other side's messages in a thread as read by this actor. */
export function markThreadRead(s: SocialState, actor: Actor, threadId: string, now: string): SocialResult {
  const thread = s.threads.find((t) => t.id === threadId);
  if (!thread) return fail(s, "not_found");
  if (!canAccessThread(thread, actor)) return fail(s, "forbidden");
  let changed = false;
  const messages = s.messages.map((m) => {
    if (m.threadId !== threadId || m.readAt || isAuthor(actor, m)) return m;
    changed = true;
    return { ...m, readAt: now };
  });
  return ok(changed ? { ...s, messages } : s);
}

export function markNotificationsRead(s: SocialState, actor: Actor, now: string, ids?: readonly string[]): SocialResult {
  let changed = false;
  const notifications = s.notifications.map((n) => {
    if (n.recipientKind !== actor.kind || n.recipientId !== actor.id || n.readAt) return n;
    if (ids && !ids.includes(n.id)) return n;
    changed = true;
    return { ...n, readAt: now };
  });
  return ok(changed ? { ...s, notifications } : s);
}

/* ───────────────────────── Mutations: employee self ───────────────────────── */

export type OwnProfilePatch = Partial<Pick<EmployeeProfile, "intro" | "expertise" | "workStyle" | "welcomeMessage" | "visibility" | "hiddenFields">>;
export const OWN_PROFILE_LIMIT = { intro: 200, expertise: 100, workStyle: 160, welcomeMessage: 200 } as const;

export function updateOwnProfile(s: SocialState, actor: Actor, patch: OwnProfilePatch): SocialResult {
  if (actor.kind !== "employee") return fail(s, "forbidden");
  const e = employeeById(s, actor.id);
  if (!e) return fail(s, "not_found");
  if (!e.participation) return fail(s, "forbidden");
  for (const k of Object.keys(OWN_PROFILE_LIMIT) as (keyof typeof OWN_PROFILE_LIMIT)[]) {
    const v = patch[k];
    if (v !== undefined && v.trim().length > OWN_PROFILE_LIMIT[k]) return fail(s, "too_long");
  }
  if (patch.visibility && !(patch.visibility in PROFILE_VISIBILITY_LABEL)) return fail(s, "invalid");
  const next: EmployeeProfile = {
    ...e,
    ...(patch.intro !== undefined ? { intro: patch.intro.trim() } : {}),
    ...(patch.expertise !== undefined ? { expertise: patch.expertise.trim() } : {}),
    ...(patch.workStyle !== undefined ? { workStyle: patch.workStyle.trim() } : {}),
    ...(patch.welcomeMessage !== undefined ? { welcomeMessage: patch.welcomeMessage.trim() } : {}),
    ...(patch.visibility ? { visibility: patch.visibility } : {}),
    ...(patch.hiddenFields ? { hiddenFields: cleanFields(patch.hiddenFields) } : {}),
  };
  return ok({ ...s, employees: s.employees.map((x) => (x.id === e.id ? next : x)) });
}

/* ───────────────────────── FAQ rendering ───────────────────────── */

export function fillFaqAnswer(answer: string, values: Record<string, string>): string {
  return answer.replace(/\{(\w+)\}/g, (m, key: string) => (values[key] ? values[key] : m.replace(/[{}]/g, "")));
}

/* ───────────────────────── Seed & storage ───────────────────────── */

export const ENSAPIA_COMPANY_ID = "company-ensapia";
export const COMPARISON_COMPANY_ID = "company-demo-b";

interface SeedMember {
  id: string;
  name: string;
  relation: string;
  jobTitle: string;
  department: string;
  photo: string;
  workSummary: string;
  helpWhen: string;
}

export interface SocialSeedInput {
  hires: readonly HireRef[];
  /** Existing pre-boarding team members (PreboardingConfig.teamMembers). */
  teamMembers: readonly SeedMember[];
  /** Published benefit titles (public job post). Never amounts or conditions. */
  benefits: readonly { title: string; description: string }[];
  now: string;
}

const TEAMS: Omit<SocialTeam, "companyId">[] = [
  {
    id: "team-hr", name: "인사팀", department: "인사팀", useConfigIntro: true, summary: "",
    goals: ["입사부터 실무 투입까지 끊김 없는 온보딩 운영", "정확한 인사 데이터와 HR 운영 기반 마련", "구성원 경험 개선 과제 발굴"],
    duties: [],
    collaborators: [
      { name: "노무팀", reason: "급여·사회보험 인계, 복리후생 운영" },
      { name: "코퍼레이트 IT", reason: "신규 입사자 계정과 업무 시스템 준비" },
      { name: "서비스팀 리더", reason: "입사자 배치와 실무 적응 지원" },
    ],
  },
  {
    id: "team-labor", name: "노무팀", department: "노무팀", summary: "급여·사회보험과 복리후생, 사무환경을 지원합니다.",
    goals: [], duties: [], collaborators: [{ name: "인사팀", reason: "입퇴사 인계와 제도 운영" }],
  },
  {
    id: "team-worldops", name: "글로벌 CX팀", department: "글로벌 CX팀", summary: "영어권 고객 문의에 답하고 운영 공지를 준비합니다.",
    goals: ["고객 문의에 대한 일관된 안내", "확정된 정보만 담은 운영 공지"],
    duties: [{ title: "문의 대응", detail: "문의 분류, 영향 범위 확인과 담당 팀 인계" }, { title: "운영 공지", detail: "이벤트 변경·점검 공지 작성과 로컬라이즈 요청" }],
    collaborators: [{ name: "포케코로 트윈 서비스팀", reason: "이벤트 변경 시 고객 안내 조율" }],
  },
  {
    id: "team-platform", name: "포케코로 트윈 서비스팀", department: "포케코로 트윈 서비스팀", summary: "서비스 디자이너(기획)가 이벤트와 기능 출시를 기획하고 일정을 조율합니다.",
    goals: ["일정에 맞춘 안정적인 이벤트·기능 출시"], duties: [{ title: "서비스 기획", detail: "기획서·정책서·화면정의서 작성과 출시 후 지표 분석" }],
    collaborators: [{ name: "글로벌 CX팀", reason: "이벤트 지연·변경 시 고객 안내" }],
  },
  {
    id: "team-review", name: "아이템 디자인팀", department: "아이템 디자인팀", summary: "2D 아바타·아이템을 디자인하고 출시 전 표시 상태를 검수합니다.",
    goals: ["아이템 출시 품질과 일정 준수"], duties: [{ title: "아이템 디자인", detail: "아이템 시리즈 제작과 착용·표시 검수" }],
    collaborators: [{ name: "포케코로 트윈 서비스팀", reason: "가챠·숍 등록 일정 조율" }],
  },
];

const RELATION_ROLE: Record<string, ContactRole> = { 팀장: "leader", 사수: "senior", 버디: "mentor", "인사 담당자": "hr" };

/** Additional synthetic colleagues (not real employees). Photos are original illustrated avatars. */
const EXTRA_EMPLOYEES: Omit<EmployeeProfile, "companyId">[] = [
  { id: "emp-hr-data", teamId: "team-hr", name: "한소율", photo: "/onboarding/media/avatars/emp-hr-data.svg", jobTitle: "인사팀 · HR 데이터 매니저", workSummary: "인사 데이터 정합성 점검과 리포트", intro: "", expertise: "", workStyle: "", welcomeMessage: "", visibility: "private", hiddenFields: [], participation: true, isHr: false },
  { id: "emp-worldops-lead", teamId: "team-worldops", name: "문재원", photo: "/onboarding/media/avatars/emp-cx-lead.svg", jobTitle: "글로벌 CX팀 · 팀장", workSummary: "글로벌 CX팀 운영 총괄", intro: "영어권 고객 문의와 운영 공지를 함께 챙기고 있어요.", expertise: "CX 운영, 문의 분류와 인계", workStyle: "확정된 사실과 확인 중인 내용을 나눠서 공유해요.", welcomeMessage: "첫 주에는 문의함을 같이 읽어 봐요.", visibility: "assigned", hiddenFields: [], participation: true, isHr: false },
  { id: "emp-worldops-senior", teamId: "team-worldops", name: "배수민", photo: "/onboarding/media/avatars/emp-cx-senior.svg", jobTitle: "글로벌 CX팀 · 선임", workSummary: "문의 대응 기준 관리와 신규 입사자 실습 지도", intro: "", expertise: "문의 대응 절차", workStyle: "", welcomeMessage: "", visibility: "assigned", hiddenFields: [], participation: true, isHr: false },
  { id: "emp-platform", teamId: "team-platform", name: "임채윤", photo: "/onboarding/media/avatars/emp-service.svg", jobTitle: "포케코로 트윈 서비스팀 · 서비스 디자이너", workSummary: "이벤트 기획서 작성과 출시 일정 조율", intro: "", expertise: "서비스 기획", workStyle: "", welcomeMessage: "", visibility: "assigned", hiddenFields: [], participation: true, isHr: false },
  { id: "emp-review-lead", teamId: "team-review", name: "권도윤", photo: "/onboarding/media/avatars/emp-design-lead.svg", jobTitle: "아이템 디자인팀 · 디자인 디렉터", workSummary: "아이템 시리즈 콘셉트와 품질 기준 총괄", intro: "", expertise: "아이템 디자인 디렉션", workStyle: "", welcomeMessage: "", visibility: "assigned", hiddenFields: [], participation: true, isHr: false },
  { id: "emp-review-senior", teamId: "team-review", name: "서지안", photo: "/onboarding/media/avatars/emp-design-senior.svg", jobTitle: "아이템 디자인팀 · 2D 아이템 디자이너", workSummary: "아이템 제작과 착용·표시 검수", intro: "", expertise: "", workStyle: "", welcomeMessage: "", visibility: "assigned", hiddenFields: [], participation: false, isHr: false },
];

const COMPARISON_EMPLOYEE: EmployeeProfile = {
  id: "emp-b-tester", companyId: COMPARISON_COMPANY_ID, teamId: "team-b-ops", name: "비교 기업 직원", photo: "",
  jobTitle: "데모 기업 B · 운영팀", workSummary: "다른 기업 데이터 분리 확인용 합성 계정", intro: "", expertise: "", workStyle: "",
  welcomeMessage: "", visibility: "company", hiddenFields: [], participation: true, isHr: false,
};

const DEFAULT_ASSIGNMENT_TEAM: Record<string, string | null> = {
  "hire-jimin": "team-hr",
  "hire-seoyeon": "team-worldops",
  "hire-junho": "team-platform",
  "hire-minsu": null,
  "hire-haeun": null,
};

const SEED_FAQS: Omit<FaqItem, "companyId">[] = [
  { id: "faq-first-place", category: "first_day", question: "첫 출근 시 어디로 가야 하나요?", answer: "{firstDayTime}까지 {firstDayLocation}(으)로 오시면 돼요. 개인별 장소가 바뀌면 입사 변경 안내로 알려 드려요.", contactRole: "hr", published: true },
  { id: "faq-hours", category: "work_hours", question: "근무시간은 어떻게 되나요?", answer: "데모에서 실제 근무시간을 정하지 않아요. 입사 제안서의 근무조건을 확인하고, 더 궁금하면 HR 담당자에게 문의해 주세요.", contactRole: "hr", published: true },
  { id: "faq-docs", category: "documents", question: "어떤 서류를 준비해야 하나요?", answer: "제출할 서류는 STEP 04 입사 서류에서 확인할 수 있고, 첫날 가져올 준비물은 이 화면의 첫 출근 준비사항에 있어요.", contactRole: "hr", published: true },
  { id: "faq-benefits", category: "benefits", question: "복리후생은 어떻게 이용하나요?", answer: "STEP 03 회사·소속팀의 '복리후생·업무 도구'에서 항목별 신청 방법과 담당 부서를 확인할 수 있어요. 아직 등록되지 않은 항목은 입사 후 사내 안내를 따릅니다.", contactRole: "mentor", published: true },
  { id: "faq-study", category: "study", question: "입사 전에 공부하면 좋은 내용이 있나요?", answer: "STEP 03의 회사 · 사업 모델 · 핵심가치 챕터를 먼저 읽어 보세요. 팀 업무와 관련된 준비는 {teamName} 담당 선임에게 물어볼 수 있어요.", contactRole: "senior", published: true },
  { id: "faq-contact", category: "contact", question: "궁금한 점은 누구에게 문의하면 되나요?", answer: "입사일·서류·행정 절차는 HR 담당자 {hrName}님, 팀 업무는 담당 선임, 회사 생활은 온보딩 멘토에게 Studio 메시지로 물어볼 수 있어요. 바로 답하지 않아도 괜찮은 비동기 메시지예요.", contactRole: "hr", published: true },
];

export function createSocialSeed(input: SocialSeedInput): SocialState {
  const { now } = input;
  const companyId = ENSAPIA_COMPANY_ID;
  const teams: SocialTeam[] = [
    ...TEAMS.map((t) => ({ ...t, companyId })),
    { id: "team-b-ops", companyId: COMPARISON_COMPANY_ID, name: "운영팀 (데모 기업 B)", department: "운영팀", summary: "", goals: [], duties: [], collaborators: [] },
  ];
  const teamByDept = (dept: string) => teams.find((t) => t.companyId === companyId && t.department === dept)?.id ?? null;
  const members: EmployeeProfile[] = input.teamMembers.map((m) => ({
    id: m.id, companyId, teamId: teamByDept(m.department), name: m.name, photo: m.photo, jobTitle: m.jobTitle,
    workSummary: m.workSummary, intro: "", expertise: m.helpWhen, workStyle: "", welcomeMessage: "",
    visibility: "assigned", hiddenFields: [], participation: true, isHr: RELATION_ROLE[m.relation] === "hr",
  }));
  const employees: EmployeeProfile[] = [...members, ...EXTRA_EMPLOYEES.map((e) => ({ ...e, companyId })), COMPARISON_EMPLOYEE];
  const byRelation = (rel: string) => input.teamMembers.find((m) => m.relation === rel)?.id ?? null;
  const hrId = byRelation("인사 담당자");

  const assignments: Record<string, HireAssignment> = {};
  for (const hire of input.hires) {
    const teamId = hire.id in DEFAULT_ASSIGNMENT_TEAM ? DEFAULT_ASSIGNMENT_TEAM[hire.id]! : teamByDept(hire.department);
    const inTeam = (role: "lead" | "senior") => employees.find((e) => e.teamId === teamId && (role === "lead" ? /팀장|리더/.test(e.jobTitle) : /선임/.test(e.jobTitle)))?.id ?? null;
    const isHrTeam = teamId === "team-hr";
    assignments[hire.id] = {
      hireId: hire.id, companyId, teamId,
      leaderId: teamId ? (isHrTeam ? byRelation("팀장") : inTeam("lead")) : null,
      seniorId: teamId ? (isHrTeam ? byRelation("사수") : inTeam("senior")) : null,
      mentorId: isHrTeam ? byRelation("버디") : null,
      hrId, updatedAt: now,
    };
  }

  const posts: WelcomePost[] = [];
  const lead = byRelation("팀장");
  if (assignments["hire-jimin"]?.teamId && lead) {
    posts.push({
      id: "post-seed-jimin-lead", companyId, hireId: "hire-jimin", teamId: assignments["hire-jimin"].teamId!,
      authorKind: "employee", authorId: lead, body: "입사를 진심으로 환영해요. 첫 주는 천천히 팀과 업무를 알아가는 시간으로 잡아 두었어요. 궁금한 건 언제든 편하게 물어봐 주세요.",
      createdAt: now, editedAt: null, hidden: null, deleted: false,
    });
  }

  return {
    version: 1,
    companyId,
    companies: [
      { id: companyId, name: "ENSAPIA" },
      { id: COMPARISON_COMPANY_ID, name: "데모 기업 B", comparisonOnly: true },
    ],
    teams,
    employees,
    assignments,
    intros: {},
    posts,
    replies: [],
    reports: [],
    threads: [],
    messages: [],
    notifications: [],
    benefits: input.benefits.map((b, i) => ({
      id: `benefit-${i + 1}`, companyId, title: b.title, description: b.description,
      eligibility: "", conditions: "", howToApply: "", ownerDept: "", link: "", published: true, source: "public_job_post",
    })),
    faqs: SEED_FAQS.map((f) => ({ ...f, companyId })),
  };
}

/** Brings records written by the earlier "입사 전 인사" feature into this store. */
export function importLegacyWelcome(s: SocialState, hireId: string, legacy: TeamWelcomeRecord, now: string): SocialState {
  const rec = normalizeWelcome(legacy);
  let state = s;
  const companyId = s.assignments[hireId]?.companyId ?? s.companyId;
  if (rec.intro && !s.intros[hireId]) {
    state = {
      ...state,
      intros: {
        ...state.intros,
        [hireId]: {
          hireId, companyId, callName: rec.intro.callName, intro: rec.intro.oneLine, interests: rec.intro.interests,
          hobbies: "", workStyle: "", greeting: "", firstWeekQuestion: rec.intro.askFirstWeek,
          published: rec.intro.shared, updatedAt: rec.intro.updatedAt || now, publishedAt: rec.intro.shared ? rec.intro.updatedAt || now : null,
        },
      },
    };
  }
  for (const m of rec.messages) {
    if (!employeeById(state, m.memberId) || state.messages.some((x) => x.id === m.id)) continue;
    let thread = state.threads.find((t) => t.hireId === hireId && t.employeeId === m.memberId && t.topic === "greeting");
    if (!thread) {
      thread = { id: `thr-legacy-${hireId}-${m.memberId}`, companyId, hireId, employeeId: m.memberId, topic: "greeting", createdAt: m.at, lastAt: m.at };
      state = { ...state, threads: [...state.threads, thread] };
    }
    const fromHire = m.author === "hire";
    state = {
      ...state,
      threads: state.threads.map((t) => (t.id === thread!.id && m.at > t.lastAt ? { ...t, lastAt: m.at } : t)),
      messages: [...state.messages, {
        id: m.id, threadId: thread.id, authorKind: fromHire ? "hire" : "employee", authorId: fromHire ? hireId : m.memberId,
        body: m.body, createdAt: m.at, readAt: m.at,
      }],
    };
  }
  return state;
}

export function socialStorageKey(resetEpoch: number): string {
  return `ensapia.air.social.v1:${resetEpoch}`;
}

const isArr = Array.isArray;
const isObj = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !isArr(v);

/** Accepts a stored record only when its shape is intact; otherwise returns null (reseed). */
export function parseSocialState(raw: unknown): SocialState | null {
  if (!isObj(raw) || raw.version !== 1 || typeof raw.companyId !== "string") return null;
  for (const k of ["companies", "teams", "employees", "posts", "replies", "reports", "threads", "messages", "notifications", "benefits", "faqs"]) {
    if (!isArr(raw[k])) return null;
  }
  if (!isObj(raw.assignments) || !isObj(raw.intros)) return null;
  return raw as unknown as SocialState;
}
