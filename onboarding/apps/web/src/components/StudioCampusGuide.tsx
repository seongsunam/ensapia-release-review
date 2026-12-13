import { lazy, Suspense } from "react";
import { ENSAPIA_HQ_ARRIVAL } from "../demo/ensapia-content";
import type { PreboardingConfig } from "../demo/contracts";
import { formatKoreanDate } from "../demo/helpers";
import "./studio-first-day.css";

const StudioHeadquartersMap = lazy(() => import("./StudioHeadquartersMap"));

export function StudioCampusGuide({
  startDate,
  config,
  contact,
}: {
  startDate: string;
  config: PreboardingConfig;
  contact?: string;
}) {
  const [workplace, ...addressParts] = config.firstDayLocation.split(" · ");
  const isHeadquarters = config.firstDayLocation.includes("1층 웰컴 로비");

  return (
    <section className="studio-arrival" aria-labelledby="gc-commute-title">
      <div className="studio-arrival-info">
        <span className="apb-eyebrow">STEP 05 · 첫 출근 안내</span>
        <h1 id="gc-commute-title">첫 출근 장소 및 이동 안내</h1>
        <dl className="studio-arrival-facts">
          <div>
            <dt>입사 예정일</dt>
            <dd>
              <time dateTime={startDate}>{formatKoreanDate(startDate)}</time>
              <strong>{config.firstDayTime}</strong>
            </dd>
          </div>
          <div>
            <dt>첫 출근 장소</dt>
            <dd>
              <strong>{workplace || ENSAPIA_HQ_ARRIVAL.placeName}</strong>
              <address>
                {addressParts.length > 0
                  ? addressParts.join(" · ")
                  : ENSAPIA_HQ_ARRIVAL.address}
                {isHeadquarters ? ` (${ENSAPIA_HQ_ARRIVAL.buildingName})` : ""}
              </address>
            </dd>
          </div>
          {contact && (
            <div>
              <dt>현장 연락처</dt>
              <dd>{contact}</dd>
            </div>
          )}
          {isHeadquarters && (
            <div>
              <dt>오시는 길</dt>
              <dd>{ENSAPIA_HQ_ARRIVAL.transitGuide}{" "}<a href={ENSAPIA_HQ_ARRIVAL.mapUrl} target="_blank" rel="noreferrer">네이버 지도에서 보기 ↗</a></dd>
            </div>
          )}
        </dl>
        <div className="apb-arrival-links">
          <a
            className="apb-btn apb-btn-primary apb-btn-sm"
            href={ENSAPIA_HQ_ARRIVAL.studioMapUrl}
            target="_blank"
            rel="noreferrer"
          >
            서울 오피스 안내도 보기 <span aria-hidden="true">↗</span>
          </a>
        </div>
        <p className="studio-arrival-note">
          세부 집결 위치와 방문 절차는 인사 담당자의 최신 안내를 확인해 주세요.
        </p>
      </div>
      <div className="studio-arrival-map-card" aria-label="첫 출근 위치 지도">
        <div className="studio-arrival-map-heading">
          <h2>{ENSAPIA_HQ_ARRIVAL.placeName} 위치</h2>
          {isHeadquarters && (
            <span>
              {ENSAPIA_HQ_ARRIVAL.buildingName} · {ENSAPIA_HQ_ARRIVAL.transitGuide}
            </span>
          )}
        </div>
        {isHeadquarters ? (
          <Suspense
            fallback={
              <div className="studio-arrival-map-empty" role="status">
                <p>{ENSAPIA_HQ_ARRIVAL.address} ({ENSAPIA_HQ_ARRIVAL.buildingName})</p>
                <a
                  href={ENSAPIA_HQ_ARRIVAL.studioMapUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  안내도에서 바로 확인 ↗
                </a>
              </div>
            }
          >
            <StudioHeadquartersMap />
          </Suspense>
        ) : (
          <p className="studio-arrival-map-empty">{config.firstDayLocation}</p>
        )}
        <div className="studio-arrival-map-footer">
          <span>
            {isHeadquarters
              ? `${ENSAPIA_HQ_ARRIVAL.address} · 드래그 이동 / +·− 확대·축소`
              : "입사 안내에 적힌 집결지를 확인해 주세요."}
          </span>
        </div>
      </div>
    </section>
  );
}
