import { ENSAPIA_HQ_ARRIVAL } from "../demo/ensapia-content";
import { onboardingPlan } from "../demo/studio-first-day";
import type { FirstDayEvent } from "../demo/contracts";
import { addDaysToIsoDate, formatKoreanDate } from "../demo/helpers";

interface ScheduleItem {
  key: string;
  time: string;
  name: string;
  place: string;
  person: string;
  tasks: string[];
}

interface ScheduleGroup {
  id: string;
  badge: string;
  title: string;
  timeRange: string;
  tone: "morning" | "lunch" | "afternoon";
  items: ScheduleItem[];
}

function cleanEventTitle(raw: string): string {
  return raw.replace(/^\[[^\]]+\]\s*/, "").trim();
}

function groupDayOneEvents(events: ScheduleItem[]): ScheduleGroup[] {
  const morning: ScheduleItem[] = [];
  const lunch: ScheduleItem[] = [];
  const afternoon: ScheduleItem[] = [];

  for (const ev of events) {
    const hour = Number(ev.time.split(":")[0] ?? 9);
    const min = Number(ev.time.split(":")[1] ?? 0);
    const totalMin = hour * 60 + min;
    if (totalMin < 12 * 60 + 30) {
      morning.push(ev);
    } else if (totalMin < 13 * 60 + 40) {
      lunch.push(ev);
    } else {
      afternoon.push(ev);
    }
  }

  const groups: ScheduleGroup[] = [];
  if (morning.length > 0) {
    groups.push({
      id: "morning",
      badge: "오전",
      title: "신규입사자 OT (근로·연봉계약서 안내 · 프로필 촬영 포함)",
      timeRange: "09:20 ~ 12:20",
      tone: "morning",
      items: morning,
    });
  }
  if (lunch.length > 0) {
    groups.push({
      id: "lunch",
      badge: "점심",
      title: "소속 팀과 함께하는 첫 점심",
      timeRange: "12:30 ~ 13:30",
      tone: "lunch",
      items: lunch,
    });
  }
  if (afternoon.length > 0) {
    groups.push({
      id: "afternoon",
      badge: "오후",
      title: "협업 도구 OT · 오피스 투어 후 소속 팀 합류",
      timeRange: "13:40 ~ 15:00 이후",
      tone: "afternoon",
      items: afternoon,
    });
  }
  return groups;
}

function ScheduleRowItem({
  event,
  stripPrefix = false,
}: {
  event: ScheduleItem;
  stripPrefix?: boolean;
}) {
  const displayName = stripPrefix ? cleanEventTitle(event.name) : event.name;
  return (
    <li className="apb-schedule-row">
      <time className="apb-schedule-time">{event.time}</time>
      <div className="apb-schedule-body">
        <div className="apb-schedule-head">
          <strong>{displayName}</strong>
          <span className="apb-schedule-meta">
            <span>{event.place}</span>
            <span>{event.person}</span>
          </span>
        </div>
        {event.tasks.length > 0 && (
          <ul className="apb-schedule-tasks">
            {event.tasks.map((task) => (
              <li key={task}>{task}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

export function StudioOnboardingSchedule({
  startDate,
  firstDaySchedule,
  firstDayLocation,
}: {
  startDate: string;
  firstDaySchedule?: readonly FirstDayEvent[] | undefined;
  firstDayLocation?: string | undefined;
}) {
  const expectations = ENSAPIA_HQ_ARRIVAL.initialExpectations;

  return (
    <>
      <section
        className="gc-onboarding-plan"
        aria-labelledby="gc-onboarding-plan-title"
      >
        <header>
          <div>
            <h2 id="gc-onboarding-plan-title">첫 출근 예정 일정</h2>
            <p>
              신규입사자 OT(근로·연봉계약서 안내 포함)와 오피스 투어를 마친 뒤 오후 현업 부서 배치로 이어지는 첫날 및 초기 적응 흐름입니다. 프로그램 순서와 진행 시간은 사정에 따라 바뀔 수 있습니다.
            </p>
          </div>
          <span className="pill pill-neutral">예정 일정</span>
        </header>
        <ol className="gc-onboarding-milestones">
          {onboardingPlan.map((phase) => {
            const date = addDaysToIsoDate(startDate, phase.dayOffset);
            const events: ScheduleItem[] =
              phase.dayOffset === 0 &&
              firstDaySchedule &&
              firstDaySchedule.length > 0
                ? firstDaySchedule.map((ev) => ({
                    key: ev.id,
                    time: ev.time,
                    name: ev.title,
                    place: ev.place,
                    person: ev.personName,
                    tasks: ev.tasks,
                  }))
                : phase.events.map((ev) => ({
                    key: `${ev.time}-${ev.name}`,
                    time: ev.time,
                    name: ev.name,
                    place: ev.place,
                    person: ev.person,
                    tasks: [] as string[],
                  }));
            const placeLabel =
              phase.dayOffset === 0 && firstDayLocation
                ? firstDayLocation
                : phase.place;
            const dayOneGroups =
              phase.dayOffset === 0 ? groupDayOneEvents(events) : null;
            return (
              <li key={phase.milestone}>
                <details open={phase.dayOffset === 0 ? true : undefined}>
                  <summary>
                    <span className="gc-plan-date">
                      <strong>{phase.milestone}</strong>
                      <time dateTime={date}>{formatKoreanDate(date)}</time>
                    </span>
                    <span className="gc-plan-name">
                      <strong>{phase.title}</strong>
                      <small>{placeLabel}</small>
                    </span>
                    <span className="gc-plan-chevron" aria-hidden="true">
                      ⌄
                    </span>
                  </summary>
                  <div className="gc-plan-details">
                    {dayOneGroups ? (
                      <div className="apb-schedule-groups">
                        {dayOneGroups.map((group) => (
                          <div
                            key={group.id}
                            className={`apb-schedule-group apb-schedule-group-${group.tone}`}
                          >
                            <div className="apb-schedule-group-head">
                              <span className="apb-schedule-group-badge">
                                {group.badge}
                              </span>
                              <strong>{group.title}</strong>
                              <span className="apb-schedule-group-time">
                                {group.timeRange}
                              </span>
                            </div>
                            <ul className="apb-schedule-rows">
                              {group.items.map((event) => (
                                <ScheduleRowItem
                                  key={event.key}
                                  event={event}
                                  stripPrefix
                                />
                              ))}
                            </ul>
                          </div>
                        ))}
                        <div className="apb-office-photos">
                          <figure>
                            <img src="/onboarding/brand/site/ensapia-ot-session.webp" alt="회의실에서 노트북을 앞에 두고 이야기를 듣는 신규 입사자" loading="lazy" />
                            <figcaption>신규입사자 OT</figcaption>
                          </figure>
                          <figure>
                            <img src="/onboarding/brand/site/ensapia-contract-session.webp" alt="회의실 모니터 앞에서 담당자와 마주 앉아 안내를 듣는 모습" loading="lazy" />
                            <figcaption>근로계약·근무 제도 안내</figcaption>
                          </figure>
                          <figure>
                            <img src="/onboarding/brand/site/ensapia-profile-shoot.webp" alt="잔디밭에 엎드려 사진을 찍어 주는 담당자" loading="lazy" />
                            <figcaption>프로필 사진 촬영</figcaption>
                          </figure>
                          <figure>
                            <img src="/onboarding/brand/site/ensapia-tool-session.webp" alt="화이트보드에 메모를 붙이며 설명하는 모습" loading="lazy" />
                            <figcaption>협업 시스템·업무 도구 OT</figcaption>
                          </figure>
                          <figure>
                            <img src="/onboarding/brand/site/ensapia-office-tour.webp" alt="칸막이 책상에서 일하는 동료들이 보이는 업무 공간" loading="lazy" />
                            <figcaption>오피스 투어 · 층마다 다른 업무 공간</figcaption>
                          </figure>
                          <figure>
                            <img src="/onboarding/brand/site/ensapia-office-floor.webp" alt="나무 천장 아래 흰 책상이 줄지어 놓인 업무 공간" loading="lazy" />
                            <figcaption>오피스 투어에서 둘러볼 업무 공간</figcaption>
                          </figure>
                        </div>
                      </div>
                    ) : (
                      <ul className="apb-schedule-rows">
                        {events.map((event) => (
                          <ScheduleRowItem key={event.key} event={event} />
                        ))}
                      </ul>
                    )}
                    <p className="apb-schedule-outcome">
                      <strong>확인 포인트</strong> {phase.outcome}
                    </p>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      </section>

      <details
        className="apb-card apb-expectations-card apb-expectations-details"
        aria-labelledby="apb-expectations-title"
      >
        <summary className="apb-expectations-summary">
          <div>
            <span className="apb-eyebrow">FIRST WEEK DIALOGUE</span>
            <h2 id="apb-expectations-title">{expectations.title}</h2>
            <p>{expectations.intro}</p>
          </div>
          <span className="apb-expectations-toggle">
            {expectations.topics.length}개 주제{" "}
          </span>
        </summary>
        <ul className="apb-expectations-list">
          {expectations.topics.map((topic, index) => (
            <li key={topic}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{topic}</strong>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
