import { useCallback, useEffect, useMemo, useState } from "react";
import { ENSAPIA_BENEFITS } from "../demo/ensapia-content";
import type { DemoState } from "../demo/contracts";
import {
  createSocialSeed,
  importLegacyWelcome,
  parseSocialState,
  SOCIAL_ERROR_TEXT,
  socialStorageKey,
  type HireRef,
  type SocialError,
  type SocialResult,
  type SocialState,
} from "../demo/preboarding-social";
import { readTeamWelcome, teamWelcomeKey } from "../demo/team-welcome";
import { useDemo } from "../demo/store";

export const SOCIAL_EVENT = "ensapia:social";

function seedFrom(state: DemoState): SocialState {
  const now = new Date().toISOString();
  let social = createSocialSeed({
    hires: state.hires.map(toHireRef),
    teamMembers: state.preboardingConfig.teamMembers,
    benefits: ENSAPIA_BENEFITS.items,
    now,
  });
  for (const hire of state.hires) {
    social = importLegacyWelcome(social, hire.id, readTeamWelcome(teamWelcomeKey(state.resetEpoch, hire.id)), now);
  }
  return social;
}

export function toHireRef(h: { id: string; name: string; department: string; roleTitle: string; startDate: string }): HireRef {
  return { id: h.id, name: h.name, department: h.department, roleTitle: h.roleTitle, startDate: h.startDate };
}

function readStored(key: string): SocialState | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? parseSocialState(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: SocialState): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(SOCIAL_EVENT, { detail: key }));
    return true;
  } catch {
    return false;
  }
}

/** Reads the stored record, creating (and storing) the synthetic seed the first time. */
function load(key: string, demo: DemoState): SocialState {
  const stored = readStored(key);
  if (stored) {
    // A hire created after seeding gets an (unassigned) record so admins can assign it.
    const missing = demo.hires.filter((h) => !stored.assignments[h.id]);
    if (!missing.length) return stored;
    const next: SocialState = {
      ...stored,
      assignments: {
        ...stored.assignments,
        ...Object.fromEntries(missing.map((h) => [h.id, {
          hireId: h.id, companyId: stored.companyId, teamId: null, leaderId: null, seniorId: null, mentorId: null,
          hrId: stored.employees.find((e) => e.isHr && e.companyId === stored.companyId)?.id ?? null,
          updatedAt: new Date().toISOString(),
        }])),
      },
    };
    write(key, next);
    return next;
  }
  const seeded = seedFrom(demo);
  write(key, seeded);
  return seeded;
}

export interface CommitOutcome {
  ok: boolean;
  error: SocialError | null;
  message: string;
  id?: string;
}

/**
 * The social record for the current demo reset epoch, kept in step across every screen
 * (same tab via a custom event, other tabs via the storage event).
 */
export function useSocial() {
  const { state: demo } = useDemo();
  const key = socialStorageKey(demo.resetEpoch);
  const [social, setSocial] = useState<SocialState>(() => load(key, demo));

  useEffect(() => {
    setSocial(load(key, demo));
    const reread = () => {
      const s = readStored(key);
      if (s) setSocial(s);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) reread();
    };
    const onLocal = (e: Event) => {
      if ((e as CustomEvent<string>).detail === key) reread();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(SOCIAL_EVENT, onLocal);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(SOCIAL_EVENT, onLocal);
    };
    // Only the epoch and the number of hires matter here (new hires get an assignment row).
  }, [key, demo.hires.length]);

  /** Applies a pure mutation to the latest stored record. */
  const commit = useCallback(
    (change: (current: SocialState, now: string) => SocialResult, success = "저장했어요."): CommitOutcome => {
      const current = readStored(key) ?? social;
      const res = change(current, new Date().toISOString());
      if (res.error) return { ok: false, error: res.error, message: SOCIAL_ERROR_TEXT[res.error] };
      if (res.state !== current && !write(key, res.state)) {
        return { ok: false, error: null, message: "이 브라우저에 저장하지 못했어요. 저장 공간 설정을 확인해 주세요." };
      }
      setSocial(res.state);
      return { ok: true, error: null, message: success, ...(res.id ? { id: res.id } : {}) };
    },
    [key, social],
  );

  return { social, commit };
}

/** Hire references from the demo store, keyed by id. */
export function useHireRefs() {
  const { state } = useDemo();
  return useMemo(() => new Map(state.hires.map((h) => [h.id, toHireRef(h)])), [state.hires]);
}

export function formatSocialTime(at: string): string {
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function initialOf(name: string): string {
  return name.trim().slice(0, 1) || "·";
}
