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
    if (totalMin < 12 * 60) {
      morning.push(ev);
    } else if (totalMin < 13 * 60 + 30) {
      lunch.push(ev);
    } else {
      afternoon.push(ev);
    }
  }

  const groups: ScheduleGroup[] = [];
  if (morning.length > 0) {
    groups.push({
      id: "morning",
      badge: "오전 · 약 3시간",
      title: "공통 온보딩 (근로·연봉계약서 작성 포함)",
      timeRange: "09:00 ~ 12:00",
      tone: "morning",
      items: morning,
    });
  }
  if (lunch.length > 0) {
    groups.push({
      id: "lunch",
      badge: "점심",
      title: "점심 식사 및 동료 교류",
      timeRange: "12:00 ~ 13:30",
      tone: "lunch",
      items: lunch,
    });
  }
  if (afternoon.length > 0) {
    groups.push({
      id: "afternoon",
      badge: "오후",
      title: "현업 부서 배치 및 소속팀 적응",
      timeRange: "13:30 ~ 17:00",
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
              오전 약 3시간 공통 온보딩(근로·연봉계약서 작성 포함) 후 오후 현업 부서 배치로 이어지는 첫날 및 초기 적응 흐름입니다.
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
