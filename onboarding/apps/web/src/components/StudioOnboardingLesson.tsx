import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import chapters from "../demo/studio-onboarding-lesson.json";
import "./StudioOnboardingLesson.css";

const media = `${import.meta.env.BASE_URL}media/studio-onboarding-lesson`;

function timestamp(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function StudioOnboardingLesson({ auditoriumPath }: { auditoriumPath: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const chapter = chapters[chapterIndex] ?? chapters[0]!;

  function seekTo(start: number) {
    const player = video.current;
    if (!player || mediaError) return;
    player.currentTime = start;
    void player.play().catch(() => {
      // Native controls remain available if the browser blocks playback.
    });
  }

  return (
    <article className="studio-lesson">
      <header className="studio-lesson-header">
        <Link to={auditoriumPath}>← 대강의장으로 돌아가기</Link>
        <p className="studio-lesson-eyebrow">ENSAPIA 온보딩 · 대강의장</p>
        <h1>신입 온보딩 브리핑</h1>
        <p>첫날 신규입사자 OT와 오피스 투어부터 오후 현업 배치, 첫 달 업무 인계까지 흐름을 살펴보고 실무 상황 대응을 연습해 보세요.</p>
      </header>
      <div className="studio-lesson-screen">
        <section aria-label="온보딩 교육 영상">
          <video
            ref={video}
            controls
            playsInline
            preload="metadata"
            poster={`${media}-poster.webp`}
            aria-label="신입 온보딩 브리핑 영상"
            onTimeUpdate={(event) => {
              const time = event.currentTarget.currentTime;
              setChapterIndex(Math.max(0, chapters.findLastIndex(({ start }) => start <= time)));
            }}
            onEnded={() => setFinished(true)}
            onError={() => setMediaError(true)}
          >
            <source src={`${media}.mp4`} type="video/mp4" onError={() => setMediaError(true)} />
            <track src={`${media}.ko.vtt`} kind="captions" srcLang="ko" label="한국어" default />
          </video>
          {mediaError && <p role="status">영상 재생이 어려우면 아래 교육 대본을 읽고 실습으로 이동할 수 있어요.</p>}
        </section>
        <nav className="studio-lesson-chapters" aria-label="영상 목차">
          <h2>교육 목차</h2>
          <ol>
            {chapters.map(({ label, title, start }, index) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => seekTo(start)}
                  disabled={mediaError}
                  aria-current={chapterIndex === index ? "step" : undefined}
                  aria-label={`${label} · ${title} · ${timestamp(start)}`}
                >
                  <span><small>{label}</small><strong>{title}</strong></span>
                  <time>{timestamp(start)}</time>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <div className="studio-lesson-notes">
        <section>
          <h2>{chapter.title}</h2>
          <ul>{chapter.lines.map((line) => <li key={line}>{line}</li>)}</ul>
        </section>
        <details>
          <summary>교육 대본 읽기</summary>
          {chapters.map(({ label, narration }) => (
            <section key={label}>
              <h3>{label}</h3>
              {narration.map((line) => <p key={line}>{line}</p>)}
            </section>
          ))}
        </details>
      </div>
      <section className="studio-lesson-next" aria-label="교육 후 실습">
        <div>
          <small>{finished ? "영상 시청 완료" : "교육 후 다음 단계"}</small>
          <h2>실무 상황 대응 실습</h2>
          <p>이벤트 운영·일정 변경 상황에서 확정 정보를 찾아 고객 안내를 쓰고, 교대 인계 메모를 확인해 보세요.</p>
        </div>
        <Link className="btn btn-primary" to="/employee/common-training">실습 시작하기 →</Link>
      </section>
    </article>
  );
}
