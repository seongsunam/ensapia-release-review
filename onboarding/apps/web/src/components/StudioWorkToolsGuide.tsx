import { useMemo, useState } from "react";
import {
  ENSAPIA_WORK_TOOLS,
  type StudioWorkToolGuide,
} from "../demo/ensapia-content";
import {
  CONTACT_ROLE_LABEL,
  contactsForHire,
  type ContactRole,
  type MessageTopic,
} from "../demo/preboarding-social";
import { useSocial } from "./useSocial";

type AccessFilter = "all" | "전사 공통" | "직무별 권한";

export function StudioWorkToolsGuide({
  hireId,
  onAsk,
  headingId = "apb-tools-title",
  compact = false,
}: {
  hireId: string;
  onAsk?: (employeeId: string | undefined, topic: MessageTopic, prefill: string) => void;
  headingId?: string;
  compact?: boolean;
}) {
  const { social } = useSocial();
  const [filter, setFilter] = useState<AccessFilter>("all");
  const [query, setQuery] = useState("");
  const [openTool, setOpenTool] = useState<string | null>("팀 메시지");

  const contacts = useMemo(() => contactsForHire(social, hireId), [social, hireId]);
  const reachableContacts = useMemo(
    () => contacts.filter((c) => c.reachable),
    [contacts],
  );

  function resolveContact(role: ContactRole) {
    return (
      reachableContacts.find((c) => c.role === role) ??
      reachableContacts.find((c) => c.role === "hr") ??
      reachableContacts[0] ??
      contacts.find((c) => c.role === role) ??
      null
    );
  }

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENSAPIA_WORK_TOOLS.tools.filter((tool) => {
      if (filter !== "all" && tool.accessType !== filter) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.scope.toLowerCase().includes(q) ||
        tool.ownerDept.toLowerCase().includes(q) ||
        tool.usageGuide.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  return (
    <section
      className={`apb-card apb-tools-section${compact ? " is-compact" : ""}`}
      aria-labelledby={headingId}
    >
      <header className="apb-card-head">
        <div>
          <span className="apb-eyebrow">WORK ENVIRONMENT · TOOL GUIDE</span>
          <h2 id={headingId}>{ENSAPIA_WORK_TOOLS.title}</h2>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            alignItems: "center",
          }}
        >
          {(["all", "전사 공통", "직무별 권한"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={`apb-btn apb-btn-sm ${filter === item ? "apb-btn-primary" : "apb-btn-ghost"}`}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item === "all" ? `전체 (${ENSAPIA_WORK_TOOLS.tools.length})` : item}
            </button>
          ))}
        </div>
      </header>

      <p className="apb-service-model-summary">{ENSAPIA_WORK_TOOLS.intro}</p>

      <div style={{ margin: "10px 0 14px" }}>
        <input
          type="search"
          className="input"
          aria-label="업무 도구 검색"
          placeholder="도구명·용도·담당 부서 검색 (예: 팀 메시지, e-HR, SAP, 코퍼레이트 IT)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filteredTools.length === 0 ? (
        <p className="soc-muted" role="status">
          검색 조건에 맞는 업무 도구가 없습니다.
        </p>
      ) : (
        <ul
          className="apb-tools-grid"
          aria-label="주요 업무 도구 이용 안내"
          style={{ gridTemplateColumns: "minmax(0, 1fr)", gap: 10 }}
        >
          {filteredTools.map((tool: StudioWorkToolGuide) => {
            const expanded = openTool === tool.name;
            const contact = resolveContact(tool.contactRole);
            return (
              <li
                key={tool.name}
                style={{
                  border: expanded ? "1px solid #1d4ed8" : "1px solid #e2e8f0",
                  borderRadius: 14,
                  padding: "14px 16px",
                  background: expanded ? "#f8fbff" : "#ffffff",
                }}
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenTool(expanded ? null : tool.name)}
                  style={{
                    width: "100%",
                    background: "none",
                    border: 0,
                    padding: 0,
                    textAlign: "left",
                    cursor: "pointer",
                    color: "inherit",
                  }}
                >
                  <div className="apb-tool-top" style={{ justifyContent: "space-between", gap: 10 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                      <strong style={{ fontSize: "0.98rem" }}>{tool.name}</strong>
                      <span className="apb-pill apb-tone-info">{tool.scope}</span>
                      <span
                        className={`apb-pill ${
                          tool.accessType === "전사 공통" ? "apb-tone-done" : "apb-tone-warn"
                        }`}
                      >
                        {tool.accessType}
                      </span>
                    </div>
                    <span aria-hidden="true" style={{ fontSize: "0.84rem", color: "#64748b", fontWeight: 700 }}>
                      {expanded ? "접기 ▲" : "이용 안내 · 담당자 ▼"}
                    </span>
                  </div>
                  <p style={{ margin: "6px 0 0", color: "#475569", fontSize: "0.88rem" }}>
                    {tool.description}
                  </p>
                </button>

                {expanded && (
                  <div
                    style={{
                      marginTop: 12,
                      paddingTop: 12,
                      borderTop: "1px dashed #cbd5e1",
                      display: "grid",
                      gap: 10,
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: "0.84rem", color: "#0f172a", display: "block", marginBottom: 4 }}>
                        초기 이용 절차
                      </strong>
                      <ol style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4, fontSize: "0.86rem", color: "#334155" }}>
                        {tool.setupSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div
                      style={{
                        background: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: 10,
                        padding: "10px 12px",
                        fontSize: "0.85rem",
                        color: "#334155",
                      }}
                    >
                      <strong style={{ color: "#1e3a8a" }}>활용 · 보안 기준:</strong> {tool.usageGuide}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        background: "#eef4ff",
                        borderRadius: 10,
                        padding: "10px 12px",
                      }}
                    >
                      <div style={{ fontSize: "0.84rem", color: "#1e293b" }}>
                        <strong>담당 부서:</strong> {tool.ownerDept}
                        {contact && (
                          <>
                            {" · "}
                            <strong>연결 담당자:</strong> {contact.employee.name} (
                            {CONTACT_ROLE_LABEL[contact.role]})
                          </>
                        )}
                      </div>
                      {onAsk && (
                        contact?.reachable ? (
                          <button
                            type="button"
                            className="apb-btn apb-btn-primary apb-btn-sm"
                            onClick={() =>
                              onAsk(contact.employee.id, "work", tool.inquiryPrompt)
                            }
                          >
                            {contact.employee.name}님에게 1:1 문의 →
                          </button>
                        ) : (
                          <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
                            담당자 배정 후 1:1 문의 가능
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="apb-meta-caption">{ENSAPIA_WORK_TOOLS.footnote}</p>
    </section>
  );
}
