import { useState } from "react";
import { Link } from "react-router-dom";
import { IconArrowRight, IconUser, IconUsers } from "../components/Icons";
import { EnsapiaLogo } from "../components/EnsapiaBrand";
import { useDemo } from "../demo/store";
import "./PreviewRoleView.css";

function clearAuxiliaryDemoStorage() {
  try {
    const prefixes = [
      "ensapia:workbook:",
      "ensapia.air.resourceBookmarks",
      "ensapia.social",
      "ensapia.air.welcome",
      "ensapia.team.welcome",
    ];
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && prefixes.some((prefix) => key.startsWith(prefix))) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      window.localStorage.removeItem(key);
    }
    window.sessionStorage.removeItem("ensapia.space.visited.v31");
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
}

export function PreviewRoleView() {
  const { resetDemo } = useDemo();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  async function handleConfirmReset() {
    if (resetting) return;
    setResetting(true);
    setResetMessage(null);
    try {
      clearAuxiliaryDemoStorage();
      const res = await resetDemo();
      setConfirmOpen(false);
      setResetMessage(
        res.ok
          ? "모든 시연 내용이 초기 상태로 초기화되었습니다. 처음부터 다시 시작할 수 있어요."
          : res.message,
      );
    } finally {
      setResetting(false);
    }
  }

  return (
    <main className="preview-role">
      <header className="preview-role-header">
        <EnsapiaLogo />
        <div className="preview-role-header-right">
          {confirmOpen ? (
            <div className="preview-reset-confirm" role="alertdialog" aria-label="내용 초기화 확인">
              <span>처음부터 다시 시작할까요?</span>
              <button
                type="button"
                className="preview-reset-confirm-btn"
                disabled={resetting}
                onClick={() => void handleConfirmReset()}
              >
                {resetting ? "초기화 중…" : "초기화 실행"}
              </button>
              <button
                type="button"
                className="preview-reset-cancel-btn"
                disabled={resetting}
                onClick={() => setConfirmOpen(false)}
              >
                취소
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="preview-reset-btn"
              onClick={() => {
                setResetMessage(null);
                setConfirmOpen(true);
              }}
            >
              ↻ 내용 초기화
            </button>
          )}
          <span className="preview-role-product">Studio</span>
        </div>
      </header>

      {resetMessage && (
        <div className="preview-reset-banner" role="status">
          <span>✓ {resetMessage}</span>
          <button
            type="button"
            className="preview-reset-banner-close"
            onClick={() => setResetMessage(null)}
            aria-label="안내 닫기"
          >
            ×
          </button>
        </div>
      )}

      <div className="preview-role-inner">
        <div className="preview-role-intro">
          <h1>
            ENSAPIA
            <br />
            온보딩
          </h1>
          <p>입사 준비부터 온보딩 완주까지, 내 역할을 선택하세요.</p>
          <div className="preview-role-links">
            <Link
              to="/employee/preboarding"
              className="preview-role-card preview-role-card-primary"
            >
              <IconUser size={22} />
              <span>
                <strong>입사자</strong>
                <small>입사 안내 확인하고 시작하기</small>
              </span>
              <IconArrowRight size={20} />
            </Link>
            <Link to="/admin" className="preview-role-card">
              <IconUsers size={22} />
              <span>
                <strong>HR 관리자</strong>
                <small>기수, 서류, 교육 운영 확인하기</small>
              </span>
              <IconArrowRight size={20} />
            </Link>
            <Link to="/team" className="preview-role-card">
              <IconUsers size={22} />
              <span>
                <strong>기존 직원 · 담당 선임</strong>
                <small>입사자 자기소개 확인 · 환영 메시지 · 1:1 메시지 답장</small>
              </span>
              <IconArrowRight size={20} />
            </Link>
            <Link to="/admin/mentor" className="preview-role-card">
              <IconUsers size={22} />
              <span>
                <strong>현업 선임 (실무 준비)</strong>
                <small>담당 입사자 실무 배치 준비 체크리스트 확인하기</small>
              </span>
              <IconArrowRight size={20} />
            </Link>
          </div>
        </div>
        <img
          className="preview-role-photo"
          width={1440}
          height={960}
          src="/onboarding/brand/site/ensapia-hero-earth.webp"
          alt=""
          fetchPriority="high"
        />
      </div>
    </main>
  );
}
