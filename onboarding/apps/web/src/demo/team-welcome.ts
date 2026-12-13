/**
 * 입사 전 인사: the hire's self-introduction and short messages exchanged with the
 * people they will meet first (팀장 · 사수 · 버디 · 인사 담당자).
 *
 * Kept per hire in this browser's storage, next to the other per-hire records. It is
 * never sent by e-mail or text, never changes any completion rule, and the hire can
 * hide the introduction from the team at any time.
 *
 * Pure helpers first (no React, no DOM); storage helpers at the end guard `window`.
 */

export const INTRO_LIMITS = { callName: 20, oneLine: 80, interests: 80, askFirstWeek: 120 } as const;
export const MESSAGE_MAX = 500;
/** Author id used for messages the hire writes. Team members use their profile id. */
export const HIRE_AUTHOR = "hire";

export interface HireIntro {
  callName: string;
  oneLine: string;
  interests: string;
  askFirstWeek: string;
  /** Shown to the team only while true. */
  shared: boolean;
  updatedAt: string;
}

export interface WelcomeMessage {
  id: string;
  /** `HIRE_AUTHOR` or a team member id. */
  author: string;
  /** The team member this conversation is with (for both directions). */
  memberId: string;
  body: string;
  at: string;
}

export interface TeamWelcomeRecord {
  intro: HireIntro | null;
  messages: WelcomeMessage[];
}

export const EMPTY_WELCOME: TeamWelcomeRecord = { intro: null, messages: [] };

const str = (v: unknown): string => (typeof v === "string" ? v : "");

/** Accepts anything read from storage and keeps only well-formed parts. */
export function normalizeWelcome(raw: unknown): TeamWelcomeRecord {
  if (!raw || typeof raw !== "object") return { intro: null, messages: [] };
  const r = raw as { intro?: unknown; messages?: unknown };
  let intro: HireIntro | null = null;
  if (r.intro && typeof r.intro === "object") {
    const i = r.intro as Record<string, unknown>;
    const candidate: HireIntro = {
      callName: str(i.callName).slice(0, INTRO_LIMITS.callName),
      oneLine: str(i.oneLine).slice(0, INTRO_LIMITS.oneLine),
      interests: str(i.interests).slice(0, INTRO_LIMITS.interests),
      askFirstWeek: str(i.askFirstWeek).slice(0, INTRO_LIMITS.askFirstWeek),
      shared: i.shared !== false,
      updatedAt: str(i.updatedAt),
    };
    if (candidate.callName.trim() && candidate.oneLine.trim()) intro = candidate;
  }
  const messages: WelcomeMessage[] = [];
  const seen = new Set<string>();
  if (Array.isArray(r.messages)) {
    for (const m of r.messages) {
      if (!m || typeof m !== "object") continue;
      const x = m as Record<string, unknown>;
      const msg = { id: str(x.id), author: str(x.author), memberId: str(x.memberId), body: str(x.body).trim(), at: str(x.at) };
      if (!msg.id || seen.has(msg.id) || !msg.author || !msg.memberId || !msg.body || !msg.at) continue;
      if (msg.author !== HIRE_AUTHOR && msg.author !== msg.memberId) continue;
      seen.add(msg.id);
      messages.push({ ...msg, body: msg.body.slice(0, MESSAGE_MAX) });
    }
  }
  messages.sort((a, b) => a.at.localeCompare(b.at));
  return { intro, messages };
}

export type IntroField = "callName" | "oneLine" | "interests" | "askFirstWeek";

export interface IntroDraft {
  callName: string;
  oneLine: string;
  interests: string;
  askFirstWeek: string;
  shared: boolean;
}

/** Field errors for an introduction draft. Empty object means it can be saved. */
export function validateIntro(draft: IntroDraft): Partial<Record<IntroField, string>> {
  const errors: Partial<Record<IntroField, string>> = {};
  if (!draft.callName.trim()) errors.callName = "불러 주었으면 하는 이름을 적어 주세요.";
  if (!draft.oneLine.trim()) errors.oneLine = "한 줄 소개를 적어 주세요.";
  for (const f of Object.keys(INTRO_LIMITS) as IntroField[]) {
    if (draft[f].trim().length > INTRO_LIMITS[f]) errors[f] = `${INTRO_LIMITS[f]}자 이내로 적어 주세요.`;
  }
  return errors;
}

export function saveIntro(record: TeamWelcomeRecord, draft: IntroDraft, now: string): TeamWelcomeRecord {
  if (Object.keys(validateIntro(draft)).length) return record;
  return {
    ...record,
    intro: {
      callName: draft.callName.trim(),
      oneLine: draft.oneLine.trim(),
      interests: draft.interests.trim(),
      askFirstWeek: draft.askFirstWeek.trim(),
      shared: draft.shared,
      updatedAt: now,
    },
  };
}

export type MessageError = "empty" | "too_long" | "unknown_member" | "bad_author";

export function messageError(body: string): MessageError | null {
  const t = body.trim();
  if (!t) return "empty";
  if (t.length > MESSAGE_MAX) return "too_long";
  return null;
}

/**
 * Adds a message to the conversation with `memberId`. `author` is the hire or that
 * same member (a member cannot write into someone else's conversation).
 */
export function addMessage(
  record: TeamWelcomeRecord,
  input: { id: string; author: string; memberId: string; body: string; at: string },
  memberIds: readonly string[],
): { record: TeamWelcomeRecord; error: MessageError | null } {
  const err = messageError(input.body);
  if (err) return { record, error: err };
  if (!memberIds.includes(input.memberId)) return { record, error: "unknown_member" };
  if (input.author !== HIRE_AUTHOR && input.author !== input.memberId) return { record, error: "bad_author" };
  const msg: WelcomeMessage = { ...input, body: input.body.trim() };
  return { record: { ...record, messages: [...record.messages, msg] }, error: null };
}

export function conversationWith(record: TeamWelcomeRecord, memberId: string): WelcomeMessage[] {
  return record.messages.filter((m) => m.memberId === memberId);
}

export interface ConversationSummary {
  memberId: string;
  count: number;
  last: WelcomeMessage | null;
  /** The last message came from the hire, so the member has not answered yet. */
  awaitingReply: boolean;
}

export function summarizeConversations(record: TeamWelcomeRecord, memberIds: readonly string[]): ConversationSummary[] {
  return memberIds.map((memberId) => {
    const list = conversationWith(record, memberId);
    const last = list[list.length - 1] ?? null;
    return { memberId, count: list.length, last, awaitingReply: last?.author === HIRE_AUTHOR };
  });
}

/** What the team side sees: the introduction only while it is shared. */
export function teamVisibleIntro(record: TeamWelcomeRecord): HireIntro | null {
  return record.intro && record.intro.shared ? record.intro : null;
}

/** People ordered by when the hire meets them on the first day ("09:00" < "12:00"). */
export function firstDayOrder<T extends { firstDayTime: string }>(people: readonly T[]): T[] {
  const minutes = (t: string) => {
    const m = /^(\d{1,2}):(\d{2})/.exec(t.trim());
    return m ? Number(m[1]) * 60 + Number(m[2]) : Number.POSITIVE_INFINITY;
  };
  return people
    .map((p, i) => ({ p, i }))
    .sort((a, b) => minutes(a.p.firstDayTime) - minutes(b.p.firstDayTime) || a.i - b.i)
    .map((x) => x.p);
}

/** The member a new message goes to by default: the 사수 when there is one. */
export function defaultRecipient<T extends { id: string; relation: string }>(people: readonly T[]): string | null {
  return (people.find((p) => p.relation === "사수") ?? people[0])?.id ?? null;
}

/* ---------------- Storage (per hire, this browser only) ---------------- */

export function teamWelcomeKey(resetEpoch: number, hireId: string): string {
  return `ensapia.air.teamWelcome.v1:${resetEpoch}:${hireId}`;
}

export const TEAM_WELCOME_EVENT = "ensapia:team-welcome";

export function readTeamWelcome(key: string): TeamWelcomeRecord {
  try {
    const raw = window.localStorage.getItem(key);
    return normalizeWelcome(raw ? JSON.parse(raw) : null);
  } catch {
    return { intro: null, messages: [] };
  }
}

export function writeTeamWelcome(key: string, record: TeamWelcomeRecord): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(record));
    window.dispatchEvent(new CustomEvent(TEAM_WELCOME_EVENT, { detail: key }));
    return true;
  } catch {
    return false;
  }
}
