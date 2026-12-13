import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { commonTrainingCases, commonTrainingSources } from "../demo/studio-common-training";
import "./studio-common-training.css";

export function StudioCommonTrainingView() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, string>>({});
  const [draftReady, setDraftReady] = useState(false);
  const [draftError, setDraftError] = useState("");
  const [brief, setBrief] = useState("");
  const id = useId();
  const correctCount = commonTrainingCases.filter(({ step }) =>
    step.choices.some((choice) => choice.id === checked[step.id] && choice.correct),
  ).length;

  function previewHandoff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setDraftReady(false);
    if (fields.get("entry") !== "30" || fields.get("time") !== "pending" || fields.get("owner") !== "entry-team") {
      setDraftError("이벤트 운영정보판을 다시 확인해 보세요. 확정된 입장 구역, 시작 시각의 확인 상태, 다음 안내 담당이 모두 들어가야 합니다.");
      return;
    }
    setDraftError("");
    setDraftReady(true);
  }

  return (
    <main className="studio-training">
      <header className="studio-training-hero">
        <Link to="/employee/space/auditorium?lesson=onboarding">← 대강의실 교육 영상</Link>
        <h1>서비스 운영 신입 공통교육</h1>
        <p>이벤트 운영·고객 문의를 확인하고, 확정 정보를 안내한 뒤 다음 담당자에게 정확히 인계하는 전사 공통 실습입니다.</p>
        <p className="studio-training-note">가상의 이벤트와 스테이징 기록으로 운영 기준을 연습하는 화면입니다.</p>
      </header>

      <section className="studio-training-section" aria-labelledby={`${id}-cases`}>
        <div className="studio-training-heading">
          <h2 id={`${id}-cases`}>상황별 판단 실습</h2>
          <strong aria-live="polite">정답 {correctCount}/{commonTrainingCases.length}</strong>
        </div>
        <div className="studio-case-grid">
          {commonTrainingCases.map(({ title, context, source, example, related, step }) => {
            const result = step.choices.find((choice) => choice.id === checked[step.id]);
            return (
              <article key={step.id} className="studio-case">
                <h3>{title}</h3>
                <p>{context}</p>
                <form onSubmit={(event) => {
                  event.preventDefault();
                  const value = answers[step.id];
                  if (value) setChecked((current) => ({ ...current, [step.id]: value }));
                }}>
                  <fieldset>
                    <legend>{step.prompt}</legend>
                    {step.choices.map((choice) => (
                      <label key={choice.id}>
                        <input
                          type="radio"
                          name={step.id}
                          checked={answers[step.id] === choice.id}
                          onChange={() => setAnswers((current) => ({ ...current, [step.id]: choice.id }))}
                        />
                        <span>{choice.label}</span>
                      </label>
                    ))}
                  </fieldset>
                  <button type="submit" className="btn btn-secondary btn-sm" disabled={!answers[step.id]}>답변 확인</button>
                </form>
                {result && (
                  <div className={`studio-case-feedback ${result.correct ? "is-correct" : ""}`} role="status">
                    <strong>{result.correct ? "정답" : "다시 확인해 보세요"}</strong>
                    <p>{result.feedback}</p>
                    {result.correct && <p className="studio-case-example">{example}</p>}
                  </div>
                )}
                <footer>
                  <span>{related}</span>
                  <a href={commonTrainingSources[source].url} target="_blank" rel="noreferrer">{commonTrainingSources[source].title}</a>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      <section className="studio-training-section" aria-labelledby={`${id}-handoff`}>
        <h2 id={`${id}-handoff`}>이벤트 운영정보판에서 교대 인계까지</h2>
        <p>가상 이벤트 운영정보판을 읽고, 고객에게 그대로 안내할 수 있는 정보와 후속 확인이 필요한 정보를 나눠 인계하세요.</p>
        <div className="studio-handoff-grid">
          <section className="studio-dispatch" aria-label="가상 이벤트 운영정보판">
            <p>가상 이벤트 운영정보판</p>
            <h3>EVT-24</h3>
            <dl>
              <div><dt>최근 확인</dt><dd>15:20 · 가상 운영 담당 확인</dd></div>
              <div><dt>입장 구역</dt><dd>24번에서 <strong>30번으로 변경</strong></dd></div>
              <div><dt>새 시작 시각</dt><dd>확인 중</dd></div>
              <div><dt>후속 담당</dt><dd>입장 구역 안내 담당</dd></div>
            </dl>
          </section>
          <form className="studio-handoff-form" onSubmit={previewHandoff} onChange={() => { setDraftReady(false); setDraftError(""); }}>
            <h3>교대 인계 메모</h3>
            <label>확정 입장 구역
              <select name="entry" required defaultValue="">
                <option value="" disabled>입장 구역 선택</option>
                <option value="24">24번</option><option value="30">30번</option>
              </select>
            </label>
            <label>새 시작 시각
              <select name="time" required defaultValue="">
                <option value="" disabled>상태 선택</option>
                <option value="pending">확인 중</option><option value="1600">16:00 확정</option>
              </select>
            </label>
            <label>인계 대상
              <select name="owner" required defaultValue="">
                <option value="" disabled>담당자 선택</option>
                <option value="entry-team">입장 구역 안내 담당</option><option value="hr">인사팀</option>
              </select>
            </label>
            <label>고객 안내 한 문장 <span>(선택)</span>
              <textarea rows={3} value={brief} onChange={(event) => setBrief(event.target.value)} maxLength={180} placeholder="가상 이벤트 ID, 확정 입장 구역, 현재 확인 중인 항목을 넣어 써 보세요." />
            </label>
            <button type="submit" className="btn btn-primary">인계 메모 확인</button>
            {draftError && <p className="studio-case-feedback" role="alert">{draftError}</p>}
            {draftReady && (
              <div className="studio-case-feedback is-correct" role="status">
                <strong>인계 메모 미리보기</strong>
                <p>EVT-24 · 15:20 확인 · 30번 입장 구역 확정 · 새 시작 시각 확인 중 · 입장 구역 안내 담당에게 인계</p>
                {brief.trim() && <p>작성한 문장: {brief.trim()}</p>}
                <p>안내 예시: “EVT-24 이벤트 입장 구역이 30번으로 변경됐습니다. 시작 시각은 확인 후 다시 안내드리겠습니다.”</p>
                <p>다음 담당자의 수신 여부를 확인하면 인계를 마칠 수 있어요.</p>
              </div>
            )}
          </form>
        </div>
      </section>
      <footer className="studio-training-links">
        <a href={commonTrainingSources.releaseGuide.url} target="_blank" rel="noreferrer">출시 전 점검 자료</a>
        <Link className="btn btn-secondary" to="/employee/workbook/activities">공통교육 복습 메모 작성</Link>
        <Link className="btn btn-primary" to="/employee/journey?stop=activities">온보딩 여정 경로로 돌아가기 →</Link>
      </footer>
    </main>
  );
}
