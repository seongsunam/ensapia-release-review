import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { StudioWorkToolsGuide } from "../components/StudioWorkToolsGuide";
import {
  buildEmployeeResources,
  readResourceBookmarks,
  RESOURCE_CATEGORY_LABEL,
  resourceBookmarkKey,
  toggleResourceBookmark,
  type ResourceCategory,
} from "../demo/employee-resources";
import { useDemo } from "../demo/store";
import "../studio-preboarding-v2.css";

type ResourceTab = "all" | ResourceCategory | "tools";

export function EmployeeResourcesView() {
  const { state, activeHire } = useDemo();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab") as ResourceTab | null;
  const [tab, setTab] = useState<ResourceTab>(
    tabParam && ["all", "workbook", "handbook", "company", "official", "tools"].includes(tabParam)
      ? tabParam
      : "all",
  );
  const [query, setQuery] = useState("");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyMyDept, setOnlyMyDept] = useState(false);

  const bmKey = resourceBookmarkKey(state.resetEpoch, activeHire.id);
  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    readResourceBookmarks(bmKey),
  );

  useEffect(() => {
    setBookmarks(readResourceBookmarks(bmKey));
  }, [bmKey]);

  useEffect(() => {
    if (
      tabParam &&
      ["all", "workbook", "handbook", "company", "official", "tools"].includes(tabParam) &&
      tabParam !== tab
    ) {
      setTab(tabParam);
    }
  }, [tabParam, tab]);

  const allResources = useMemo(
    () => buildEmployeeResources(state, activeHire),
    [state, activeHire],
  );

  const visibleResources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allResources.filter((res) => {
      if (tab !== "all" && tab !== "tools" && res.category !== tab) return false;
      if (onlyBookmarked && !bookmarks.includes(res.id) && !res.savedDraft) {
        return false;
      }
      if (
        onlyMyDept &&
        res.departmentTag !== "전사 공통" &&
        !res.departmentTag.includes(activeHire.department)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        res.title.toLowerCase().includes(q) ||
        res.summary.toLowerCase().includes(q) ||
        res.departmentTag.toLowerCase().includes(q) ||
        res.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [allResources, tab, query, onlyBookmarked, bookmarks, onlyMyDept, activeHire.department]);

  function selectTab(next: ResourceTab) {
    setTab(next);
    const p = new URLSearchParams(params);
    p.set("tab", next);
    setParams(p, { replace: true });
  }

  return (
    <div className="biz-stack" style={{ maxWidth: 1120, margin: "0 auto", padding: "20px 24px 56px" }}>
      <section className="biz-page-header" style={{ alignItems: "center" }}>
        <div>
          <span className="apb-eyebrow">NEW HIRE RESOURCE HUB</span>
          <h1>입사자 자료실</h1>
          <p className="muted">
            온보딩 워크북, 사내 가이드·핸드북, 교육 핵심 요약, 업무 도구별 이용 안내를 한곳에서 검색하고 언제든 다시 볼 수 있어요.
          </p>
        </div>
        <div className="hero-actions">
          <Link className="btn btn-secondary btn-sm" to="/employee/connect">
            담당자 1:1 문의 →
          </Link>
          <Link className="btn btn-primary btn-sm" to="/employee/journey">
            온보딩 여정 지도 →
          </Link>
        </div>
      </section>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {(
          [
            ["all", `전체 자료 (${allResources.length})`],
            ["workbook", "실습 워크북"],
            ["handbook", "사내 가이드 · 교육 자료"],
            ["company", "회사 · 제도 안내"],
            ["official", "공식 참고 자료"],
            ["tools", "업무 도구 · 담당자 연결 (10)"],
          ] as [ResourceTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`btn btn-sm ${tab === id ? "btn-primary" : "btn-secondary"}`}
            aria-pressed={tab === id}
            onClick={() => selectTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "tools" ? (
        <StudioWorkToolsGuide
          hireId={activeHire.id}
          headingId="resources-tools-title"
          onAsk={(employeeId, topic, prefill) => {
            const q = new URLSearchParams({ tab: "messages", topic, prefill });
            if (employeeId) q.set("to", employeeId);
            navigate(`/employee/connect?${q.toString()}`);
          }}
        />
      ) : (
        <>
          <section className="biz-card" style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <input
                type="search"
                className="input"
                style={{ flex: "1 1 260px" }}
                aria-label="자료실 검색"
                placeholder="키워드 검색 (예: 근로계약서, 보안, 워크북, Work Code, 인사팀)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.86rem", fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={onlyMyDept}
                  onChange={(e) => setOnlyMyDept(e.target.checked)}
                />
                전사 공통 + {activeHire.department}만 보기
              </label>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.86rem", fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={onlyBookmarked}
                  onChange={(e) => setOnlyBookmarked(e.target.checked)}
                />
                북마크 · 작성 중인 워크북만
              </label>
            </div>
          </section>

          {visibleResources.length === 0 ? (
            <section className="biz-card" role="status">
              <p className="muted" style={{ margin: 0 }}>
                조건에 맞는 자료가 없습니다. 검색어나 필터를 조정해 보세요.
              </p>
            </section>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
                gap: 14,
              }}
            >
              {visibleResources.map((res) => {
                const isBookmarked = bookmarks.includes(res.id);
                return (
                  <article
                    key={res.id}
                    className="biz-card"
                    style={{
                      display: "grid",
                      alignContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "grid", gap: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          <span className="pill pill-info">
                            {RESOURCE_CATEGORY_LABEL[res.category]}
                          </span>
                          <span className="pill pill-neutral">{res.departmentTag}</span>
                          {res.savedDraft && (
                            <span className="pill pill-success">작성 중인 메모</span>
                          )}
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          aria-pressed={isBookmarked}
                          aria-label={isBookmarked ? `${res.title} 북마크 해제` : `${res.title} 북마크`}
                          onClick={() =>
                            setBookmarks(toggleResourceBookmark(bmKey, res.id))
                          }
                        >
                          {isBookmarked ? "★ 저장됨" : "☆ 저장"}
                        </button>
                      </div>

                      <h2 style={{ fontSize: "1.02rem", margin: 0 }}>{res.title}</h2>
                      <p className="muted" style={{ margin: 0, fontSize: "0.86rem", lineHeight: 1.5 }}>
                        {res.summary}
                      </p>

                      {res.previewLines && res.previewLines.length > 0 && (
                        <details style={{ fontSize: "0.83rem", color: "#334155" }}>
                          <summary style={{ cursor: "pointer", fontWeight: 700, color: "#1d4ed8" }}>
                            핵심 내용 미리보기 ({res.previewLines.length}건)
                          </summary>
                          <ul style={{ margin: "6px 0 0", paddingLeft: 18, display: "grid", gap: 4 }}>
                            {res.previewLines.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, paddingTop: 8, borderTop: "1px solid #f1f5f9" }}>
                      <span className="muted" style={{ fontSize: "0.78rem" }}>{res.stageLabel}</span>
                      {res.internalTo ? (
                        <Link className="btn btn-secondary btn-sm" to={res.internalTo}>
                          열어보기 →
                        </Link>
                      ) : res.externalUrl ? (
                        <a
                          className="btn btn-secondary btn-sm"
                          href={res.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          공식 안내 보기 ↗
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
