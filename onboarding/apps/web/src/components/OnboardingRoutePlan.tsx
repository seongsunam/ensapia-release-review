import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { OnboardingPlan, PlanItem, PlanItemKind } from "../demo/onboarding-plan";
import "./studio-onboarding.css";

export const KIND_LABEL: Record<PlanItemKind, string> = {
  required: "필수 교육",
  explore: "공간 탐색",
};

export function JourneyNextAction({ plan, pendingPrep }: {
  plan: OnboardingPlan;
  pendingPrep: boolean;
}) {
  const { next, allRequiredDone, requiredDone, requiredTotal } = plan;
  const complete = allRequiredDone && !pendingPrep;
  const title = next?.title ?? (complete
    ? "🎉 온보딩 완주를 축하합니다!"
    : allRequiredDone && pendingPrep
      ? "🎉 필수 온보딩 교육을 모두 완주했어요!"
      : pendingPrep
        ? "입사 준비를 마쳐 주세요"
        : requiredTotal === 0
          ? "배정된 필수 교육이 없어요"
          : "담당자 확인을 기다리고 있어요");
  const detail = next
    ? `${KIND_LABEL[next.kind]} · ${next.place} · ${next.meta}`
    : complete
      ? `ENSAPIA 필수 온보딩(${requiredDone}/${requiredTotal})을 모두 마쳤어요. 새로운 여정을 응원합니다!`
      : allRequiredDone && pendingPrep
        ? `필수 온보딩 교육(${requiredDone}/${requiredTotal}) 완주를 축하합니다! 남은 입사 준비만 확인해 주세요.`
        : pendingPrep
          ? "입사 전 안내에서 남은 준비 항목을 확인할 수 있어요."
          : requiredTotal === 0
            ? "필수 교육이 배정되면 이곳에서 시작할 수 있어요."
            : "지금 직접 완료할 수 있는 활동을 마쳤어요. 확인이 필요한 일정은 지도에서 볼 수 있어요.";
  return (
    <article className="asr-now" aria-live="polite">
      <p className="asr-now-eyebrow">
        <span className="asr-now-dot" aria-hidden="true" />
        {next ? "지금 할 일" : allRequiredDone ? "온보딩 완주 축하" : "현재 상태"}
      </p>
      <h2>{title}</h2>
      <p className="asr-now-meta">{detail}</p>
      {(next || pendingPrep || complete) && (
        <Link className="asr-now-cta" to={next?.to ?? (pendingPrep ? "/employee/preboarding" : "/employee/profile")}>
          {next?.ctaLabel ?? (pendingPrep ? "남은 입사 준비 확인하기" : "내 완주 기록 보기")}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </article>
  );
}

export function StatusMark({ item }: { item: PlanItem }) {
  const symbol =
    item.status === "done"
      ? "✓"
      : item.status === "in_progress"
        ? "◐"
        : item.status === "waiting"
          ? "⏱"
          : "";
  return (
    <span className={`aob-mark aob-mark-${item.status}`} aria-hidden="true">
      {symbol}
    </span>
  );
}

export function PlanRecords({ plan }: { plan: OnboardingPlan }) {
  return (
    <div className="aob-records" aria-label="온보딩 진행 기록">
      <div className="aob-record aob-record-main">
        <span>필수 교육 이수</span>
        <strong>
          {plan.requiredDone}
          <small>/{plan.requiredTotal}</small>
        </strong>
        <div
          className="aob-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={plan.percent}
          aria-label="필수 교육 진행률"
        >
          <i style={{ width: `${plan.percent}%` }} />
        </div>
        <em>{plan.percent}%</em>
      </div>
      <div className="aob-record">
        <span>서울 오피스 방문</span>
        <strong>
          {plan.hqVisited}
          <small>/{plan.hqTotal}곳</small>
        </strong>
        <em>방문 기록 · 필수 교육 이수와 별개</em>
      </div>
      <p className="aob-records-note">
        가상 공간 방문은 탐색 기록으로만 남고, 필수 교육 이수율에는 포함되지 않아요.
      </p>
    </div>
  );
}

export function PlanItemRow({
  item,
  isNext,
  action,
}: {
  item: PlanItem;
  isNext: boolean;
  action?: ReactNode;
}) {
  return (
    <li className={`aob-item aob-item-${item.status} ${isNext ? "aob-item-next" : ""}`}>
      <StatusMark item={item} />
      <div className="aob-item-body">
        <div className="aob-item-tags">
          <span className={`aob-tag aob-tag-${item.kind}`}>{KIND_LABEL[item.kind]}</span>
          {item.trackLabel && item.trackScope && item.trackScope !== "common" && (
            <span className="aob-tag aob-tag-req">{item.trackLabel}</span>
          )}
          {isNext && <span className="aob-tag aob-tag-now">지금 할 일</span>}
        </div>
        <h4>{item.title}</h4>
        <p>
          {item.place} · {item.meta}
        </p>
        <p className="aob-item-record">
          <b>{item.statusLabel}</b> · {item.recordLabel}
        </p>
      </div>
      {action ?? (
        <Link
          className={`aob-btn ${
            item.status === "done" || item.status === "waiting"
              ? "aob-btn-quiet"
              : "aob-btn-outline"
          }`}
          to={item.to}
          aria-label={`${item.title} ${item.ctaLabel}`}
        >
          {item.ctaLabel}
        </Link>
      )}
    </li>
  );
}

export function PlanLegList({ plan }: { plan: OnboardingPlan }) {
  const next = plan.next;
  return (
    <ol className="aob-legs" id="aob-legs" aria-label="온보딩 단계">
      {plan.legs.map((leg) => {
        const countable = leg.items.filter((item) => item.kind !== "explore");
        const done = countable.filter((item) => item.status === "done").length;
        return (
          <li key={leg.id} className="aob-leg">
            <header>
              <span className="aob-leg-code">{leg.code}</span>
              <div>
                <h3>{leg.title}</h3>
                <p>{leg.subtitle}</p>
              </div>
              {countable.length > 0 && (
                <span className="aob-leg-count">
                  {done}/{countable.length} 완료
                </span>
              )}
            </header>
            <ul>
              {leg.items.map((item) => (
                <PlanItemRow key={item.id} item={item} isNext={next?.id === item.id} />
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
