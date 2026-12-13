import { useId, useState } from "react";
import { ENSAPIA_SYNTHETIC_DOC_PRESETS } from "../demo/ensapia-content";
import type { HireDocument } from "../demo/contracts";
import {
  documentSubmissionModeLabel,
  resolveDocumentSubmissionMode,
} from "../demo/helpers";
import { useDemo } from "../demo/store";
import { usePresenterTools } from "./presenterTools";

function resolvePresets(doc: HireDocument) {
  const mapped = ENSAPIA_SYNTHETIC_DOC_PRESETS[doc.id];
  if (mapped && mapped.length > 0) return mapped;
  const clean = doc.title.replace(/\s+/g, "");
  return [
    {
      id: `${doc.id}-std`,
      label: `${doc.title} (표준 서식)`,
      fileName: `${clean}_표준서식.pdf`,
      detail: "개인정보가 포함되지 않은 표준 확인 서식",
    },
  ];
}

export function StudioDocumentSubmission({
  doc,
  showScanExample = false,
}: {
  doc: HireDocument;
  showScanExample?: boolean;
}) {
  const groupId = useId();
  const presenter = usePresenterTools();
  const { state, submitSyntheticDocument } = useDemo();
  const presets = resolvePresets(doc);
  const [selectedId, setSelectedId] = useState<string>(presets[0]!.id);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);
  const submitted = doc.latestReceivedVersion > 0;
  const chosenPreset =
    presets.find((item) => item.id === selectedId) ?? presets[0]!;

  const submissionMode = resolveDocumentSubmissionMode(state, doc);
  const policy = state.preboardingConfig.documentSubmissionPolicy;

  async function submit(mode: "preset" | "scan-failure", customFileName?: string) {
    if (pending) return;
    setPending(true);
    setError("");
    const title = doc.title.replace(/\s+/g, "");
    const nextVersion = doc.latestReceivedVersion + 1;
    const fileName =
      customFileName ??
      (mode === "scan-failure"
        ? `${title}_열람불가_v${nextVersion}.bin`
        : chosenPreset.fileName.replace(/\.pdf$/i, `_v${nextVersion}.pdf`));

    try {
      const result = await submitSyntheticDocument(
        doc.id,
        fileName,
        mode === "scan-failure",
      );
      if (!result.ok) {
        setError(result.message);
      }
    } finally {
      setPending(false);
    }
  }

  if (submissionMode !== "platform_upload") {
    const emailAddress =
      doc.submissionTarget || policy?.emailAddress || "onboarding@example.invalid";
    const emailSubjectHint =
      policy?.emailSubjectHint || `[입사서류] 성함_${doc.title}`;
    const onsiteInstruction =
      doc.submissionTarget ||
      policy?.onsiteInstruction ||
      "첫 출근 당일 오전 공통 온보딩(09:00~12:00) 시작 전 인사팀 접수처에 지참해 제출해 주세요.";
    const externalUrl =
      doc.submissionTarget ||
      policy?.externalLinkUrl ||
      "/onboarding/employee/resources";
    const externalLabel =
      policy?.externalLinkLabel || "외부 인사·채용 서류 제출 포털";

    return (
      <div className="apb-submit">
        <div
          style={{
            padding: "12px 14px",
            borderRadius: 10,
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            fontSize: 13.5,
            display: "grid",
            gap: 8,
            marginBottom: 10,
          }}
        >
          <strong style={{ color: "#0f172a" }}>
            {documentSubmissionModeLabel(submissionMode)} 안내
          </strong>
          {submissionMode === "email" && (
            <>
              <p style={{ margin: 0, color: "#334155" }}>
                제출 이메일: <strong>{emailAddress}</strong>
                <br />
                제목 예시: <span>{emailSubjectHint}</span>
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="apb-btn apb-btn-secondary apb-btn-sm"
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                      void navigator.clipboard.writeText(emailAddress);
                    }
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                >
                  {copied ? "이메일 주소 복사됨" : "이메일 주소 복사"}
                </button>
              </div>
            </>
          )}
          {submissionMode === "onsite_day1" && (
            <p style={{ margin: 0, color: "#334155" }}>{onsiteInstruction}</p>
          )}
          {submissionMode === "external_link" && (
            <>
              <p style={{ margin: 0, color: "#334155" }}>
                아래 외부 제출 경로에서 서류를 등록한 뒤 제출 완료를 표시해 주세요.
              </p>
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="apb-btn apb-btn-secondary apb-btn-sm"
                style={{ width: "fit-content" }}
              >
                {externalLabel} 열기 ↗
              </a>
            </>
          )}
        </div>
        {error && (
          <p className="apb-submit-error" role="alert">
            {error}
          </p>
        )}
        <button
          type="button"
          className="apb-btn apb-btn-primary apb-btn-sm"
          disabled={pending}
          onClick={() =>
            void submit(
              "preset",
              submissionMode === "email"
                ? `[이메일 제출 확인] ${emailAddress}`
                : submissionMode === "onsite_day1"
                  ? "[첫 출근 현장 지참 준비 완료]"
                  : `[외부 링크 제출 확인] ${externalLabel}`,
            )
          }
        >
          {pending
            ? "기록 중…"
            : submissionMode === "email"
              ? submitted
                ? "이메일 재발송 완료 표시"
                : "이메일 발송 완료 표시"
              : submissionMode === "onsite_day1"
                ? submitted
                  ? "현장 지참 준비 재확인"
                  : "현장 지참 준비 완료 표시"
                : submitted
                  ? "외부 링크 재제출 완료 표시"
                  : "외부 링크 제출 완료 표시"}
        </button>
      </div>
    );
  }

  return (
    <div className="apb-submit">
      <fieldset className="apb-synth-picker" disabled={pending}>
        <legend>
          {submitted ? "다시 제출할 서식 선택" : "제출할 확인 서식 선택"}
        </legend>
        {presets.map((preset) => (
          <label
            key={preset.id}
            className={`apb-synth-option${selectedId === preset.id ? " is-selected" : ""}`}
          >
            <input
              type="radio"
              name={`${groupId}-preset`}
              value={preset.id}
              checked={selectedId === preset.id}
              onChange={() => {
                setSelectedId(preset.id);
                setError("");
              }}
            />
            <span>
              <strong>{preset.label}</strong>
              <small>{preset.detail}</small>
            </span>
          </label>
        ))}
      </fieldset>
      {error && (
        <p className="apb-submit-error" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        className="apb-btn apb-btn-primary apb-btn-sm"
        disabled={pending}
        onClick={() => void submit("preset")}
      >
        {pending ? "제출 중…" : submitted ? "다시 제출하기" : "제출하기"}
      </button>
      {presenter && showScanExample && (
        <div className="apb-presenter" aria-label="발표자 도구">
          <span>발표자 도구</span>
          <button
            type="button"
            className="apb-btn apb-btn-secondary apb-btn-sm"
            disabled={pending}
            onClick={() => void submit("scan-failure")}
          >
            열 수 없는 파일 사례
          </button>
        </div>
      )}
    </div>
  );
}
