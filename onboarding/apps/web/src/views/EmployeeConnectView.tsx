import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { StudioHelloHub, type HelloTab } from "../components/StudioHelloHub";
import { StudioPreboardingFaq } from "../components/StudioPreboardingFaq";
import { MessageCenter } from "../components/PreboardingSocial";
import { toHireRef, useSocial } from "../components/useSocial";
import {
  CONTACT_ROLE_LABEL,
  contactsForHire,
  type MessageTopic,
} from "../demo/preboarding-social";
import { useDemo } from "../demo/store";
import "../studio-preboarding-v2.css";
import "../components/studio-social.css";

type ConnectTab = HelloTab | "faq";

export function EmployeeConnectView() {
  const { state, activeHire } = useDemo();
  const { social } = useSocial();
  const [params, setParams] = useSearchParams();
  const hireRef = useMemo(() => toHireRef(activeHire), [activeHire]);
  const contacts = useMemo(
    () => contactsForHire(social, activeHire.id),
    [social, activeHire.id],
  );

  const tabParam = params.get("tab");
  const initialTab: ConnectTab =
    tabParam === "board" || tabParam === "messages" || tabParam === "faq" || tabParam === "intro"
      ? tabParam
      : "messages";
  const [activeTab, setActiveTab] = useState<ConnectTab>(initialTab);
  const [openThreadId, setOpenThreadId] = useState<string | null>(
    params.get("thread"),
  );
  const [messagePreset, setMessagePreset] = useState<{
    employeeId?: string;
    topic?: MessageTopic;
    body?: string;
    n: number;
  } | null>(() => {
    const to = params.get("to") ?? undefined;
    const topic = (params.get("topic") as MessageTopic | null) ?? undefined;
    const prefill = params.get("prefill") ?? undefined;
    if (!to && !topic && !prefill) return null;
    return {
      ...(to ? { employeeId: to } : {}),
      ...(topic ? { topic } : {}),
      ...(prefill ? { body: prefill } : {}),
      n: 1,
    };
  });
  const [faqAsk, setFaqAsk] = useState<{
    employeeId: string;
    topic: MessageTopic;
    n: number;
  } | null>(null);

  useEffect(() => {
    const t = params.get("tab");
    if (t === "intro" || t === "board" || t === "messages" || t === "faq") {
      setActiveTab(t);
    }
    const thread = params.get("thread");
    if (thread) setOpenThreadId(thread);
    const to = params.get("to") ?? undefined;
    const topic = (params.get("topic") as MessageTopic | null) ?? undefined;
    const prefill = params.get("prefill") ?? undefined;
    if (to || topic || prefill) {
      setActiveTab("messages");
      setOpenThreadId(null);
      setMessagePreset((prev) => ({
        ...(to ? { employeeId: to } : {}),
        ...(topic ? { topic } : {}),
        ...(prefill ? { body: prefill } : {}),
        n: (prev?.n ?? 0) + 1,
      }));
    }
  }, [params]);

  function selectTab(next: ConnectTab) {
    setActiveTab(next);
    setOpenThreadId(null);
    setMessagePreset(null);
    const p = new URLSearchParams(params);
    p.set("tab", next);
    p.delete("to");
    p.delete("topic");
    p.delete("prefill");
    p.delete("thread");
    setParams(p, { replace: true });
  }

  function startMessage(employeeId?: string, topic: MessageTopic = "work", body?: string) {
    setActiveTab("messages");
    setOpenThreadId(null);
    setMessagePreset((prev) => ({
      ...(employeeId ? { employeeId } : {}),
      topic,
      ...(body ? { body } : {}),
      n: (prev?.n ?? 0) + 1,
    }));
  }

  return (
    <div className="biz-stack" style={{ maxWidth: 1120, margin: "0 auto", padding: "20px 24px 56px" }}>
      <section className="biz-page-header" style={{ alignItems: "center" }}>
        <div>
          <span className="apb-eyebrow">POST-HIRE CONNECT &amp; INQUIRY</span>
          <h1>소통 · 문의</h1>
          <p className="muted">
            입사 후에도 소속팀 환영 보드, 내 자기소개, 담당 선임·온보딩 멘토·인사팀 1:1 메시지를 언제든 이어갈 수 있어요.
          </p>
        </div>
        <div className="hero-actions">
          <Link className="btn btn-secondary btn-sm" to="/employee/resources">
            입사자 자료실 →
          </Link>
          <Link className="btn btn-secondary btn-sm" to="/team?as=mem-mentor">
            기존 직원 · 선임 화면 보기 ↗
          </Link>
        </div>
      </section>

      {contacts.length > 0 && (
        <section className="biz-card" aria-label="내 지정 담당자 빠른 문의">
          <div className="card-header" style={{ marginBottom: 10 }}>
            <div>
              <h2>바로 물어볼 수 있는 담당자</h2>
              <p className="muted" style={{ margin: "2px 0 0", fontSize: "0.85rem" }}>
                업무·도구·일정 문의가 있으면 담당자를 눌러 바로 1:1 메시지를 보낼 수 있어요.
              </p>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
            {contacts.map((c) => (
              <div
                key={`${c.role}-${c.employee.id}`}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  padding: "12px 14px",
                  display: "grid",
                  gap: 6,
                  background: "#f8fafc",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong>{c.employee.name}</strong>
                  <span className="pill pill-info">{CONTACT_ROLE_LABEL[c.role]}</span>
                </div>
                <span className="muted" style={{ fontSize: "0.82rem" }}>
                  {c.employee.jobTitle}
                </span>
                {c.reachable ? (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => startMessage(c.employee.id, c.role === "hr" ? "firstday" : "work")}
                  >
                    1:1 메시지 보내기 →
                  </button>
                ) : (
                  <span className="muted" style={{ fontSize: "0.78rem" }}>메시지 권한 대기 중</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          className={`btn btn-sm ${activeTab !== "faq" ? "btn-primary" : "btn-secondary"}`}
          onClick={() => selectTab(activeTab === "faq" ? "messages" : activeTab)}
        >
          자기소개 · 환영 보드 · 1:1 메시지
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === "faq" ? "btn-primary" : "btn-secondary"}`}
          onClick={() => selectTab("faq")}
        >
          자주 묻는 질문 (FAQ)
        </button>
      </div>

      {activeTab === "faq" ? (
        <>
          <StudioPreboardingFaq
            hireId={activeHire.id}
            firstDayTime={state.preboardingConfig.firstDayTime}
            firstDayLocation={state.preboardingConfig.firstDayLocation}
            onAsk={(employeeId, topic) => {
              setFaqAsk((prev) => ({ employeeId, topic, n: (prev?.n ?? 0) + 1 }));
            }}
          />
          {faqAsk && (
            <section className="apb-card soc-faq-ask" aria-label="담당자 문의">
              <header className="apb-card-head">
                <div>
                  <span className="apb-eyebrow">DIRECT MESSAGE</span>
                  <h2>담당자에게 바로 문의하기</h2>
                </div>
                <button
                  type="button"
                  className="apb-btn apb-btn-ghost apb-btn-sm"
                  onClick={() => setFaqAsk(null)}
                >
                  닫기
                </button>
              </header>
              <MessageCenter
                actor={{ kind: "hire", id: activeHire.id }}
                hire={hireRef}
                preset={faqAsk}
                onPresetConsumed={() => {}}
              />
            </section>
          )}
        </>
      ) : (
        <StudioHelloHub
          hire={hireRef}
          tab={activeTab}
          onTab={(t) => selectTab(t)}
          messagePreset={messagePreset}
          onPresetConsumed={() => setMessagePreset(null)}
          openThreadId={openThreadId}
          eyebrow="TEAM CONNECT"
          heading="동료와 소통하고 궁금한 점을 바로 물어보세요"
        />
      )}
    </div>
  );
}
