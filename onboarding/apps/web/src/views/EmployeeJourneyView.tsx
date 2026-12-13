import { useEffect, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useGuide } from "../components/GuideContext";
import { WorkbookLink } from "../components/OnboardingRouteMap";
import { OnboardingWorldRoute } from "../components/OnboardingWorldRoute";
import {
  isHireAssigned,
  summarizePreboardingDocs,
} from "../demo/helpers";
import {
  buildOnboardingRoute,
  type PrepStep,
  type RouteWaypointId,
} from "../demo/onboarding-route";
import { useDemo } from "../demo/store";
import { useOnboardingPlan } from "../demo/useOnboardingPlan";

const WORKBOOK_LEG = new Map<string, RouteWaypointId>([
  ["prep", "pre"],
  ["documents", "pre"],
  ["first-day", "pre"],
  ["activities", "day1"],
  ["finish", "finish"],
]);

export function EmployeeJourneyView() {
  const { state, activeHire, setPreboardingStep } = useDemo();
  const { setJourneyBridge } = useGuide();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const assigned = isHireAssigned(activeHire);
  const plan = useOnboardingPlan(state, activeHire);

  const documents = summarizePreboardingDocs(state, activeHire.id);

  async function openPreboardingStep(step: number) {
    const result = await setPreboardingStep(activeHire.id, step);
    if (result.ok) navigate("/employee/preboarding");
  }

  const prepSteps: (PrepStep & { action: string; onOpen: () => void })[] = [
    {
      id: "prep",
      title: "입사 준비",
      done:
        activeHire.offerAccepted &&
        (activeHire.preboardingFinished ||
          activeHire.preboardingCompletedSteps.includes(2)),
      summary: "합격 안내와 입사 제안을 확인하고 회사와 팀을 살펴보세요.",
      action: "입사 안내 열기",
      onOpen: () =>
        openPreboardingStep(
          activeHire.offerAccepted ? 2 : Math.min(activeHire.preboardingStep, 1),
        ),
    },
    {
      id: "documents",
      title: "서류 제출",
      done: documents.coreSubmitted === documents.coreTotal,
      summary: `필수 서류 ${documents.coreSubmitted}/${documents.coreTotal} 제출 · ${documents.coreApproved}건 승인`,
      action: "입사 서류 열기",
      onOpen: () => openPreboardingStep(3),
    },
    {
      id: "first-day",
      title: "첫 출근",
      done:
        activeHire.preboardingFinished ||
        activeHire.preboardingCompletedSteps.includes(4),
      summary: "첫 출근 시간과 장소, 당일 일정을 확인하세요.",
      action: "첫 출근 안내 열기",
      onOpen: () => openPreboardingStep(4),
    },
  ];

  const route = buildOnboardingRoute(
    plan,
    prepSteps.map(({ id, title, summary, done }) => ({ id, title, summary, done })),
  );
  const legParam = searchParams.get("leg") ?? WORKBOOK_LEG.get(searchParams.get("stop") ?? "");
  const selectedLeg = route.waypoints.some((w) => w.id === legParam)
    ? (legParam as RouteWaypointId)
    : null;
  const pendingPrep = prepSteps.some((step) => !step.done);
  const next = plan.next;
  useEffect(() => {
    setJourneyBridge({
      nextTitle: next?.title ?? null,
      nextLabel: next?.ctaLabel ?? null,
      nextPath: next?.to ?? null,
      pendingPrep,
      allRequiredDone: plan.allRequiredDone,
    });
    return () => setJourneyBridge(null);
  }, [next, pendingPrep, plan.allRequiredDone, setJourneyBridge]);

  const passExtras: Partial<Record<RouteWaypointId, ReactNode>> = {
    pre: (
      <div className="asr-workbooks" aria-label="입사 준비 업무 자료">
        {prepSteps.map((step) => (
          <WorkbookLink key={step.id} station={step.id} />
        ))}
      </div>
    ),
    day1: (
      <div className="asr-workbooks" aria-label="공통교육 복습 자료">
        {activeHire.spaceEnabled && (
          <Link className="aob-btn aob-btn-quiet" to="/employee/space/auditorium?lesson=onboarding">
            브리핑 영상 다시 보기
          </Link>
        )}
        <WorkbookLink station="activities" />
      </div>
    ),
    week1: (
      <div className="asr-workbooks" aria-label="첫 주 적응 체크인 및 자료실">
        <Link className="aob-btn aob-btn-outline" to="/employee/profile#check-in">
          첫 주 체크인 작성하기 →
        </Link>
        <Link className="aob-btn aob-btn-quiet" to="/employee/resources">
          입사자 자료실 열기
        </Link>
      </div>
    ),
    month1: (
      <div className="asr-workbooks" aria-label="첫 달 적응 체크인">
        <Link className="aob-btn aob-btn-outline" to="/employee/profile#check-in">
          첫 달 체크인 작성하기 →
        </Link>
      </div>
    ),
    finish: (
      <div className="asr-workbooks" aria-label="온보딩 마무리 자료">
        <Link className="aob-btn aob-btn-outline" to="/employee/profile#check-in">
          첫 주 · 첫 달 체크인 확인 →
        </Link>
        <WorkbookLink station="finish" />
      </div>
    ),
  };

  return (
    <div className="jm-root jm-root-v31 jm-root-fullscreen">
      {!assigned && (
        <div className="jm-unassigned-center">
          <div className="jm-unassigned-banner">
            <div>
              <strong>온보딩 여정 배정 대기 중</strong>
              <p>
                담당자가 맞춤 온보딩 여정을 배정하면 단계별 활동이 지도에 자동으로
                열립니다.
              </p>
            </div>
            <Link to="/employee/preboarding" className="btn btn-primary btn-sm">
              입사 전 안내 보기 →
            </Link>
          </div>
        </div>
      )}

      {assigned && (
        <OnboardingWorldRoute
          route={route}
          plan={plan}
          selectedId={selectedLeg}
          pendingPrep={pendingPrep}
          spaceEnabled={activeHire.spaceEnabled}
          onSelect={(id) => {
            const next = new URLSearchParams(searchParams);
            next.set("leg", id);
            next.delete("stop");
            setSearchParams(next, { replace: true });
          }}
          onDismiss={() => {
            const next = new URLSearchParams(searchParams);
            next.delete("leg");
            next.delete("stop");
            setSearchParams(next, { replace: true });
          }}
          prepAction={(step) => {
            const source = prepSteps.find((p) => p.id === step.id);
            if (!source) return undefined;
            return (
              <button
                type="button"
                className={`aob-btn ${step.done ? "aob-btn-quiet" : "aob-btn-outline"}`}
                onClick={source.onOpen}
              >
                {source.action}
              </button>
            );
          }}
          passExtras={passExtras}
        />
      )}
    </div>
  );
}
