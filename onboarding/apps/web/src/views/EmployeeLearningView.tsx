import { useParams, useSearchParams } from "react-router-dom";
import { MissionWorkspace } from "../components/MissionWorkspace";

export function EmployeeLearningView() {
  const { activityId } = useParams();
  const [searchParams] = useSearchParams();

  const channel = searchParams.get("channel") === "space" ? "space" : "journey";

  return (
    <div className="ojt-page">
      <MissionWorkspace
        key={activityId}
        activityId={activityId ?? ""}
        channel={channel}
        mode="page"
      />
    </div>
  );
}
