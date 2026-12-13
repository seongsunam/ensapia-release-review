import { useState } from "react";
import { ENSAPIA_BENEFITS } from "../demo/ensapia-content";
import type { EmployeeBenefit } from "../demo/preboarding-social";
import { useSocial } from "./useSocial";
import "./studio-social.css";

const NOT_SET = "입사 후 사내 안내에서 확인하실 수 있어요.";

/**
 * STEP 03 (Ch. 7) · 복리후생 안내: items the admin manages in "입사 전 소통 → 복리후생".
 * Only what the company entered is shown; empty fields show one concise notice instead of guessing.
 */
export function StudioBenefitDetails({ onAsk }: { onAsk?: (() => void) | undefined }) {
  const { social } = useSocial();
  const items = social.benefits.filter((b) => b.published && b.companyId === social.companyId);
  const [open, setOpen] = useState<string | null>(null);
  if (!items.length) return null;
  return (
    <section className="apb-card soc-benefits" aria-labelledby="soc-benefits-title">
      <header className="apb-card-head">
        <div>
          <span className="apb-eyebrow">BENEFITS</span>
          <h2 id="soc-benefits-title">복리후생 안내</h2>
        </div>
      </header>
      <p className="soc-muted">주요 복리후생 항목을 눌러 세부 이용 기준과 담당 부서를 확인하세요.</p>
      <ul className="soc-benefit-list">
        {items.map((b, i) => (
          <BenefitRow
            key={b.id}
            benefit={b}
            index={i}
            open={open === b.id}
            onToggle={() => setOpen((v) => (v === b.id ? null : b.id))}
          />
        ))}
      </ul>
      <p className="apb-meta-caption">
        {items.some((b) => b.source === "public_job_post") &&
          `공개 채용 공고 기준(${ENSAPIA_BENEFITS.meta.verifiedDate} 확인)이며, 세부 기준은 회사가 등록한 내용만 표시합니다. `}
        {onAsk && (
          <button type="button" className="soc-link-btn" onClick={onAsk}>
            궁금한 점은 담당자에게 물어보기 →
          </button>
        )}
      </p>
    </section>
  );
}

function BenefitRow({
  benefit: b,
  index,
  open,
  onToggle,
}: {
  benefit: EmployeeBenefit;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const rows: [string, string][] = [
    ["적용 대상", b.eligibility],
    ["이용 조건", b.conditions],
    ["신청 방법", b.howToApply],
    ["담당 부서", b.ownerDept],
  ];
  const filledRows = rows.filter(([, v]) => Boolean(v));
  const hasDetails = filledRows.length > 0 || Boolean(b.link);

  return (
    <li className={open ? "is-open" : ""}>
      <button type="button" aria-expanded={open} onClick={onToggle}>
        <span className="soc-benefit-num" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="soc-benefit-title">
          <strong>{b.title}</strong>
          <small>{b.description}</small>
        </span>
        <span className={`soc-benefit-meta${hasDetails ? " is-filled" : ""}`}>
          {hasDetails ? `세부 안내 ${filledRows.length}/4` : "사내 안내 예정"}
        </span>
        <span aria-hidden="true" className="soc-chev">
          {open ? "−" : "+"}
        </span>
      </button>
      {open &&
        (hasDetails ? (
          <dl className="soc-benefit-detail">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className={v ? "" : "is-empty"}>{v || NOT_SET}</dd>
              </div>
            ))}
            {b.link && (
              <div>
                <dt>관련 링크</dt>
                <dd>
                  <a href={b.link} target="_blank" rel="noreferrer">
                    {b.link} ↗
                  </a>
                </dd>
              </div>
            )}
          </dl>
        ) : (
          <p className="soc-benefit-empty-note">
            적용 대상·이용 조건·신청 방법 등 세부 기준은 입사 후 사내 안내에서 확인하실 수 있어요.
          </p>
        ))}
    </li>
  );
}
