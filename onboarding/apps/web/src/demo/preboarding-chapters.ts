/**
 * Pre-boarding step 03 ("회사 · 소속팀") split into chapters.
 *
 * Reading a chapter is a per-hire reading record only. It never completes the
 * step or any task: the step's existing completion rule is unchanged.
 *
 * v1.17: 복리후생 moved to STEP 02 (입사 제안) and the FAQ to STEP 05 (첫 출근 안내);
 * chapter 6 is now 첫인사 · 메시지 (self-introduction, team welcome board, messages).
 */

export type PreboardingChapterId = "company" | "business" | "values" | "org" | "people" | "hello" | "tools";

export interface PreboardingChapter {
  id: PreboardingChapterId;
  order: number;
  label: string;
  title: string;
}

export const PREBOARDING_CHAPTERS: readonly PreboardingChapter[] = [
  { id: "company", order: 1, label: "회사", title: "ENSAPIA는 어떤 회사인가요" },
  { id: "business", order: 2, label: "사업 모델", title: "아바타 서비스 사업 모델" },
  { id: "values", order: 3, label: "핵심가치", title: "핵심가치와 일하는 방식" },
  { id: "org", order: 4, label: "조직", title: "조직과 주요 기능" },
  { id: "people", order: 5, label: "나의 팀", title: "나의 팀과 함께할 사람들" },
  { id: "hello", order: 6, label: "첫인사·메시지", title: "첫인사와 메시지" },
  { id: "tools", order: 7, label: "복리후생·도구", title: "복리후생과 업무 환경" },
];

const VALID = new Set<string>(PREBOARDING_CHAPTERS.map((c) => c.id));

export function isPreboardingChapterId(value: unknown): value is PreboardingChapterId {
  return typeof value === "string" && VALID.has(value);
}

export interface PreboardingChapterChip extends PreboardingChapter {
  read: boolean;
  current: boolean;
}

export interface PreboardingChapterView {
  chips: PreboardingChapterChip[];
  readCount: number;
  total: number;
  current: PreboardingChapter;
  prev: PreboardingChapter | null;
  next: PreboardingChapter | null;
  /** First chapter not read yet (the current one counts as read once shown). */
  firstUnreadId: PreboardingChapterId | null;
}

export function buildChapterView(
  read: readonly string[],
  currentId: PreboardingChapterId,
): PreboardingChapterView {
  const readSet = new Set(read.filter((id) => VALID.has(id)));
  const index = Math.max(0, PREBOARDING_CHAPTERS.findIndex((c) => c.id === currentId));
  const current = PREBOARDING_CHAPTERS[index]!;
  const chips = PREBOARDING_CHAPTERS.map((c) => ({
    ...c,
    read: readSet.has(c.id),
    current: c.id === current.id,
  }));
  return {
    chips,
    readCount: chips.filter((c) => c.read).length,
    total: chips.length,
    current,
    prev: PREBOARDING_CHAPTERS[index - 1] ?? null,
    next: PREBOARDING_CHAPTERS[index + 1] ?? null,
    firstUnreadId: chips.find((c) => !c.read)?.id ?? null,
  };
}

/* ---------------- Per-hire reading record (localStorage) ---------------- */

export function preboardingChapterKey(resetEpoch: number, hireId: string): string {
  return `ensapia.air.preboardingChapters.v1:${resetEpoch}:${hireId}`;
}

export function readPreboardingChapters(key: string): PreboardingChapterId[] {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isPreboardingChapterId) : [];
  } catch {
    return [];
  }
}

export function markPreboardingChapterRead(key: string, id: PreboardingChapterId): PreboardingChapterId[] {
  const current = readPreboardingChapters(key);
  if (current.includes(id)) return current;
  const next = [...current, id];
  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    /* Storage can be unavailable; reading still works for this visit. */
  }
  return next;
}
