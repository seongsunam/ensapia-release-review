import { NavLink } from "react-router-dom";
import { useDemo } from "../demo/store";

export function SpaceLocationBar() {
  const { activeHire } = useDemo();

  const audPending = activeHire.assignedActivities.filter(
    (a) =>
      a.required &&
      (a.zoneId === "auditorium" || a.activityType === "auditorium") &&
      !activeHire.completions[a.id],
  ).length;

  const hqPending = activeHire.assignedActivities.filter(
    (a) =>
      a.required &&
      a.zoneId !== "auditorium" &&
      a.activityType !== "auditorium" &&
      !activeHire.completions[a.id],
  ).length;

  return (
    <nav className="studio-location-bar" aria-label="가상 근무공간 선택">
      <div className="studio-location-tabs" role="list">
        <NavLink end to="/employee/space" role="listitem">
          <span>오피스</span>
          {hqPending > 0 && (
            <b
              className="studio-loc-badge"
              aria-label={`미완료 활동 ${hqPending}건`}
            >
              {hqPending}
            </b>
          )}
        </NavLink>
        <NavLink to="/employee/space/auditorium" role="listitem">
          <span>대강의장</span>
          {audPending > 0 && (
            <b
              className="studio-loc-badge"
              aria-label={`미완료 교육 ${audPending}건`}
            >
              {audPending}
            </b>
          )}
        </NavLink>
      </div>
    </nav>
  );
}
