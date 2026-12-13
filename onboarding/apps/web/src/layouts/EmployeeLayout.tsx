import { HireFace } from "../components/HireFace";
import { useEffect, useRef } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { GuideProvider } from "../components/GuideContext";
import {
  IconChecklist,
  IconJourney,
  IconLibrary,
  IconMessage,
  IconOffice,
  IconUser,
} from "../components/Icons";
import { NotificationBell } from "../components/PreboardingSocial";
import { StudioGuide } from "../components/StudioGuide";
import { useSocial } from "../components/useSocial";
import {
  threadsFor,
  type NotificationTarget,
} from "../demo/preboarding-social";
import { useDemo } from "../demo/store";
import { SpaceLocationBar } from "../components/SpaceLocationBar";
import { EnsapiaLogo } from "../components/EnsapiaBrand";

const EMPLOYEE_NAV = [
  {
    path: "/employee/preboarding",
    label: "입사 전 안내",
    exact: false,
    Icon: IconChecklist,
  },
  {
    path: "/employee/journey",
    label: "온보딩 여정",
    exact: false,
    Icon: IconJourney,
  },
  {
    path: "/employee/space",
    label: "가상 근무공간",
    exact: false,
    Icon: IconOffice,
  },
  { path: "/employee/ojt", label: "출시 점검 실습", exact: true, Icon: IconChecklist },
  {
    path: "/employee/resources",
    label: "자료실",
    exact: false,
    Icon: IconLibrary,
  },
  {
    path: "/employee/connect",
    label: "소통·문의",
    exact: false,
    Icon: IconMessage,
  },
  {
    path: "/employee/profile",
    label: "내 정보",
    exact: false,
    Icon: IconUser,
  },
];

function EmployeeShellInner() {
  const {
    state,
    activeHire,
    lastNotice,
    corruptedPendingRecovery,
    recoverCorruptedStorage,
    clearNotice,
  } = useDemo();
  const location = useLocation();
  const navigate = useNavigate();
  const { social } = useSocial();
  const prevPathRef = useRef(location.pathname);

  const unreadMessages = threadsFor(social, {
    kind: "hire",
    id: activeHire.id,
  }).reduce((sum, t) => sum + t.unread, 0);

  function handleHeaderNotification(target: NotificationTarget) {
    if (target.view === "hire_messages") {
      const q = new URLSearchParams({ tab: "messages" });
      if (target.threadId) q.set("thread", target.threadId);
      navigate(`/employee/connect?${q.toString()}`);
      return;
    }
    if (target.view === "hire_board") {
      navigate("/employee/connect?tab=board");
      return;
    }
    navigate("/employee/connect?tab=intro");
  }

  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      clearNotice();
    }
  }, [location.pathname, clearNotice]);

  const pagePath = location.pathname.replace(/\/$/, "");
  const employeeNav = EMPLOYEE_NAV;
  const initials = activeHire.name.slice(0, 1);
  const isPreboardingFocus = activeHire.onboardingPhase === "preboarding" &&
    (pagePath === "/employee/preboarding" || pagePath === "/employee");
  const isWelcomeStep =
    (location.pathname === "/employee/preboarding" ||
      (location.pathname === "/employee" &&
        activeHire.onboardingPhase === "preboarding")) &&
    activeHire.preboardingStep === 0;
  const isFullscreenSpace =
    location.pathname.startsWith("/employee/space") && activeHire.spaceEnabled;
  const isFullscreenJourney = pagePath === "/employee/journey";
  const hideChrome = isPreboardingFocus || isFullscreenSpace;
  const isFullBleedRoute =
    location.pathname === "/employee/preboarding" ||
    location.pathname.startsWith("/employee/space") ||
    isFullscreenJourney ||
    (location.pathname === "/employee" &&
      activeHire.onboardingPhase === "preboarding");

  return (
    <div
      className={`em-shell ${isPreboardingFocus ? "em-shell-immersive" : ""} ${isFullscreenSpace ? "em-shell-space-fullscreen" : ""} ${isFullscreenJourney ? "em-shell-journey-fullscreen" : ""}`}
      data-role="EM"
    >
      {!hideChrome && <header className="em-header">
        <div className="em-header-inner">
          <div className="em-brand-group">
            <Link
              to="/"
              className="em-brand"
              aria-label="ENSAPIA · 이용자 및 관리자 선택"
            >
              <EnsapiaLogo />
            </Link>
          </div>

          <nav className="em-top-nav" aria-label="입사자 주요 메뉴">
            {employeeNav.map(({ path, label, exact, Icon }) => {
              const active = exact
                ? location.pathname === path
                : location.pathname.startsWith(path);
              return (
                <Link
                  key={path}
                  to={path}
                  className={`em-nav-item ${active ? "em-nav-item-active" : ""}`}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                  {path === "/employee/connect" && unreadMessages > 0 && (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minWidth: 18,
                        height: 18,
                        padding: "0 5px",
                        borderRadius: 999,
                        background: "#e34027",
                        color: "#fff",
                        fontSize: "0.7rem",
                        fontWeight: 800,
                      }}
                      aria-label={`읽지 않은 메시지 ${unreadMessages}건`}
                    >
                      {unreadMessages}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <NotificationBell
              actor={{ kind: "hire", id: activeHire.id }}
              onOpen={handleHeaderNotification}
            />
            <Link to="/employee/profile" className="em-user-pill">
              <span className="em-avatar" aria-hidden="true">
                <HireFace hireId={activeHire.id} name={initials} />
              </span>
              <span className="em-user-meta">
                <strong>{activeHire.name}</strong>
                <span>{activeHire.department}</span>
              </span>
            </Link>
          </div>
        </div>
      </header>}

      <main
        className={`em-main ${isFullBleedRoute ? "em-main-wide" : ""} ${
          isWelcomeStep ? "em-main-welcome" : ""
        } ${isFullscreenSpace || isFullscreenJourney ? "em-main-fullscreen" : ""}`}
      >
        {corruptedPendingRecovery && (
          <div className="em-toast-wrap">
            <div className="toast-banner alert-warn" role="alert">
              <span>
                손상된 저장 데이터가 원본 그대로 보관되어 있습니다. 원본을
                백업하고 기본 상태로 복구할까요?
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => void recoverCorruptedStorage()}
              >
                원본 백업 후 기본 상태로 복구
              </button>
            </div>
          </div>
        )}
        {lastNotice && (
          <div className="em-toast-wrap">
            <div
              className={`toast-banner ${lastNotice.ok ? "alert-success" : "alert-warn"}`}
              role="status"
            >
              <span>{lastNotice.message}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={clearNotice}
              >
                닫기
              </button>
            </div>
          </div>
        )}
        {location.pathname.startsWith("/employee/space") ? (
          <>
            <SpaceLocationBar />
            <div className="studio-space-content">
              <Outlet />
            </div>
          </>
        ) : (
          <Outlet />
        )}
      </main>

      {!hideChrome && <nav className="em-bottom-nav" aria-label="모바일 하단 메뉴">
        {employeeNav.map(({ path, label, exact, Icon }) => {
          const active = exact
            ? location.pathname === path
            : location.pathname.startsWith(path);
          return (
            <Link
              key={path}
              to={path}
              className={`em-bottom-item ${active ? "em-bottom-item-active" : ""}`}
            >
              <Icon size={19} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>}

      {/* Preboarding hosts its own inline Guide (next action), so the floating dock is not duplicated there. */}
      {pagePath !== "/employee/preboarding" && !isPreboardingFocus && (
        <StudioGuide />
      )}
    </div>
  );
}

export function EmployeeLayout() {
  return (
    <GuideProvider>
      <EmployeeShellInner />
    </GuideProvider>
  );
}
