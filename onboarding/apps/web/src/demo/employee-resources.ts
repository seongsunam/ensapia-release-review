import { commonTrainingSources } from "./studio-common-training";
import {
  ENSAPIA_COMPANY_FACTS,
  ENSAPIA_CORE_VALUES_AND_WORK_CODE,
  ENSAPIA_HQ_ARRIVAL,
  ENSAPIA_SERVICE_MODEL,
} from "./ensapia-content";
import { studioWorkbooks, type StudioWorkbookId } from "./studio-workbook";
import { readWorkbookDraft, workbookStorageKey } from "./studio-workbook-storage";
import type { DemoState, SyntheticHire } from "./contracts";

export type ResourceCategory =
  | "workbook"
  | "handbook"
  | "company"
  | "official";

export interface EmployeeResource {
  id: string;
  title: string;
  summary: string;
  category: ResourceCategory;
  stageLabel: string;
  departmentTag: string;
  keywords: string[];
  savedDraft?: boolean | undefined;
  previewLines?: string[] | undefined;
  internalTo?: string | undefined;
  externalUrl?: string | undefined;
}

export const RESOURCE_CATEGORY_LABEL: Record<ResourceCategory, string> = {
  workbook: "실습 워크북",
  handbook: "사내 가이드 · 교육 자료",
  company: "회사 · 제도 안내",
  official: "공식 참고 자료",
};

const WORKBOOK_STAGE: Record<StudioWorkbookId, string> = {
  prep: "입사 준비",
  documents: "입사 서류",
  "first-day": "첫 출근",
  activities: "공통 온보딩",
  finish: "첫 달 마무리",
};

export function resourceBookmarkKey(resetEpoch: number, hireId: string): string {
  return `ensapia.air.resourceBookmarks.v1:${resetEpoch}:${hireId}`;
}

export function readResourceBookmarks(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

export function toggleResourceBookmark(key: string, resourceId: string): string[] {
  const current = readResourceBookmarks(key);
  const next = current.includes(resourceId)
    ? current.filter((id) => id !== resourceId)
    : [...current, resourceId];
  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Demo convenience storage only.
  }
  return next;
}

export function buildEmployeeResources(
  state: DemoState,
  hire: SyntheticHire,
): EmployeeResource[] {
  const resources: EmployeeResource[] = [];

  // 1. Interactive station workbooks (with live draft indicator)
  (Object.keys(studioWorkbooks) as StudioWorkbookId[]).forEach((station) => {
    const wb = studioWorkbooks[station];
    const draft =
      typeof window !== "undefined"
        ? readWorkbookDraft(
            workbookStorageKey(state.resetEpoch, hire.id, station),
            station,
          )
        : null;
    const savedDraft = Boolean(draft && draft.length > 0);
    resources.push({
      id: `res-wb-${station}`,
      title: wb.title,
      summary: `${wb.deliverable} · ${wb.request}`,
      category: "workbook",
      stageLabel: WORKBOOK_STAGE[station],
      departmentTag: "전사 공통",
      keywords: [wb.title, wb.deliverable, WORKBOOK_STAGE[station], "워크북", "양식"],
      savedDraft,
      previewLines: wb.reference.rows.map((row) => row.join(" — ")),
      internalTo: `/employee/workbook/${station}`,
    });
  });

  // 2. Approved company sources & published learning content summaries
  for (const src of state.sources) {
    resources.push({
      id: `res-src-${src.id}`,
      title: src.title,
      summary: src.excerpt,
      category: "handbook",
      stageLabel: "상시 열람",
      departmentTag: "전사 공통",
      keywords: [src.title, src.excerpt, "핸드북", "가이드", "보안", "협업"],
      previewLines: [src.excerpt],
    });
  }

  for (const content of state.contents) {
    if (content.status !== "published") continue;
    const deptTag =
      content.targetDepartments && content.targetDepartments.length > 0
        ? content.targetDepartments.join(" · ")
        : "전사 공통";
    const matchingAct = hire.assignedActivities.find(
      (a) => a.contentId === content.id,
    );
    resources.push({
      id: `res-cnt-${content.id}`,
      title: content.title,
      summary: content.summaryCards[0] ?? content.sourceTitle,
      category: "handbook",
      stageLabel: matchingAct ? "내 배정 교육" : "사내 교육 아카이브",
      departmentTag: deptTag,
      keywords: [
        content.title,
        content.sourceTitle,
        deptTag,
        ...content.summaryCards,
      ],
      previewLines: content.summaryCards,
      internalTo: matchingAct
        ? `/employee/learn/${encodeURIComponent(matchingAct.id)}?channel=journey`
        : undefined,
    });
  }

  // 3. Core company & Day 1 onboarding guides
  resources.push(
    {
      id: "res-day1-flow",
      title: "첫 출근 · 근로·연봉계약서 작성 및 오전 공통 온보딩 안내",
      summary: ENSAPIA_HQ_ARRIVAL.firstDayFlowSummary,
      category: "company",
      stageLabel: "첫 출근",
      departmentTag: "전사 공통",
      keywords: ["근로계약서", "연봉계약서", "첫 출근", "공통 온보딩", "현업 배치", "신분증"],
      previewLines: ENSAPIA_HQ_ARRIVAL.prepItems.map(
        (item) => `${item.title}: ${item.description}`,
      ),
      internalTo: "/employee/preboarding",
    },
    {
      id: "res-work-code",
      title: "ENSAPIA 핵심가치 3가지 & Work Code 15",
      summary: "진정성 · 기민한 협업 · 도전과 성장을 바탕으로 일하는 15가지 행동 기준입니다.",
      category: "company",
      stageLabel: "공통 온보딩",
      departmentTag: "전사 공통",
      keywords: ["핵심가치", "Work Code", "일하는 방식", "진정성", "협업", "성장"],
      previewLines: ENSAPIA_CORE_VALUES_AND_WORK_CODE.groups.map(
        (g) => `${g.order} ${g.title}: ${g.workCodes.map((wc) => wc.title).join(" / ")}`,
      ),
    },
    {
      id: "res-service-model-overview",
      title: `${ENSAPIA_SERVICE_MODEL.title} · 기업 개요`,
      summary: ENSAPIA_SERVICE_MODEL.summary,
      category: "company",
      stageLabel: "입사 준비",
      departmentTag: "전사 공통",
      keywords: ["아바타 서비스", "디지털 아이템", "회사 소개", "오피스", "ENSAPIA"],
      previewLines: ENSAPIA_COMPANY_FACTS.facts.map(
        (f) => `${f.label}: ${f.value}`,
      ),
    },
  );

  // 4. Official aviation reference links
  for (const [key, src] of Object.entries(commonTrainingSources)) {
    resources.push({
      id: `res-off-${key}`,
      title: src.title,
      summary: "ENSAPIA 서비스 운영 참고 문서입니다.",
      category: "official",
      stageLabel: "상시 참고",
      departmentTag: "전사 공통",
      keywords: [src.title, "공식 안내", "디지털 서비스", "규정"],
      externalUrl: src.url,
    });
  }

  return resources;
}

