import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { HealthResponseSchema } from "@ensapia/shared";
import { DemoErrorBoundary } from "./components/DemoErrorBoundary";
import { DemoProvider, useDemo } from "./demo/store";
import { AdminLayout } from "./layouts/AdminLayout";
import { EmployeeLayout } from "./layouts/EmployeeLayout";
import { AdminDashboardView } from "./views/AdminDashboardView";
import { AdminDocumentsView } from "./views/AdminDocumentsView";
import { AdminHiresView } from "./views/AdminHiresView";
import { AdminJourneyView } from "./views/AdminJourneyView";
import { AdminPreboardingView } from "./views/AdminPreboardingView";
import { AdminScheduleView } from "./views/AdminScheduleView";
import { AdminSettingsView } from "./views/AdminSettingsView";
import { AdminSpacesView } from "./views/AdminSpacesView";
import { AdminStudioView } from "./views/AdminStudioView";
import { AdminConnectView } from "./views/AdminConnectView";
import { TeamConnectView } from "./views/TeamConnectView";
import { AdminMentorInbox } from "./components/AdminWorkflow";
import { StudioCommonTrainingView } from "./views/StudioCommonTrainingView";
import { StudioWorkbookView } from "./views/StudioWorkbookView";
import { EmployeeAuditoriumView } from "./views/EmployeeAuditoriumView";
import { EmployeeConnectView } from "./views/EmployeeConnectView";
import { EmployeeJourneyView } from "./views/EmployeeJourneyView";
import { EmployeeLearningView } from "./views/EmployeeLearningView";
import { EmployeePreboardingView } from "./views/StudioTemplatePreboarding";
import { EmployeeProfileView } from "./views/EmployeeProfileView";
import { EmployeeResourcesView } from "./views/EmployeeResourcesView";
import { EmployeeSpaceView } from "./views/EmployeeSpaceView";
import { ReleasePracticeView } from "./views/ReleasePracticeView";
import { PreviewRoleView } from "./views/PreviewRoleView";

// Validate shared workspace contract binding at boot.
HealthResponseSchema.parse({
  status: "ok",
  service: "ensapia-api",
  env: "local",
  timestamp: "2026-11-29T00:00:00.000Z",
});

function EmployeeStartGate() {
  const { activeHire } = useDemo();
  return activeHire.offerAccepted && activeHire.preboardingFinished && activeHire.onboardingPhase === "onboarding"
    ? <Outlet />
    : <Navigate to="/employee/preboarding" replace />;
}

export function App() {
  return (
    <DemoErrorBoundary>
      <DemoProvider>
        <Routes>
          <Route path="/" element={<PreviewRoleView />} />
          <Route path="/team" element={<TeamConnectView />} />

          <Route path="/employee" element={<EmployeeLayout />}>
            <Route index element={<Navigate to="preboarding" replace />} />
            <Route path="preboarding" element={<EmployeePreboardingView />} />
            <Route element={<EmployeeStartGate />}>
            <Route path="journey" element={<EmployeeJourneyView />} />
            <Route path="resources" element={<EmployeeResourcesView />} />
            <Route path="connect" element={<EmployeeConnectView />} />
            <Route path="common-training" element={<StudioCommonTrainingView />} />
            <Route path="workbook/:station" element={<StudioWorkbookView />} />
            <Route path="space" element={<EmployeeSpaceView />} />
            <Route path="space/studio-tour" element={<Navigate to="/employee/space" replace />} />
            <Route path="practice/:system" element={<Navigate to="/employee/journey" replace />} />
            <Route
              path="space/auditorium"
              element={<EmployeeAuditoriumView />}
            />
            <Route
              path="learn/:activityId"
              element={<EmployeeLearningView />}
            />
            <Route path="profile" element={<EmployeeProfileView />} />
            <Route path="ojt" element={<ReleasePracticeView />} />
            </Route>
          </Route>

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardView />} />
            <Route path="mentor" element={<AdminMentorInbox standalone />} />
            <Route path="preboarding" element={<AdminPreboardingView />} />
            <Route path="hires" element={<AdminHiresView />} />
            <Route path="connect" element={<AdminConnectView />} />
            <Route path="documents" element={<AdminDocumentsView />} />
            <Route path="journey" element={<AdminJourneyView />} />
            <Route path="studio" element={<AdminStudioView />} />
            <Route path="spaces" element={<AdminSpacesView />} />
            <Route path="schedule" element={<AdminScheduleView />} />
            <Route path="ojt" element={<Navigate to="/admin" replace />} />
            <Route path="role-ojt" element={<Navigate to="/admin" replace />} />
            <Route path="settings" element={<AdminSettingsView />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </DemoProvider>
    </DemoErrorBoundary>
  );
}
