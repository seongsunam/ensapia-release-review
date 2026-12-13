import { useState } from "react";
import { ENSAPIA_HR_TEAM_PROFILE } from "../demo/ensapia-content";
import type { PreboardingConfig, SyntheticHire } from "../demo/contracts";
import {
  CONTACT_ROLE_LABEL,
  contactsForHire,
  messageRecipients,
  teamById,
  teamRosterForHire,
  viewProfile,
  type ProfileView,
} from "../demo/preboarding-social";
import { ProfileDialog, SocialAvatar } from "./PreboardingSocial";
import { useSocial } from "./useSocial";
import "./studio-people.css";
import "./studio-team-welcome.css";
import "./studio-social.css";

/**
 * STEP 03 · 나의 팀 (PRE-13, PRE-14): the hire's assigned team, role, goals, duties,
 * designated contacts and colleague profiles. A hire without a team sees an explicit
 * "not assigned yet" state; nothing is guessed from the department name.
 */
export function StudioCollegePeople({
  config,
  hire,
  onMessage,
}: {
  config: PreboardingConfig;
  hire: SyntheticHire;
  /** Opens the private message composer for this employee. */
  onMessage: (employeeId: string) => void;
}) {
  const { social } = useSocial();
  const assignment = social.assignments[hire.id];
  const team = teamById(social, assignment?.teamId);
  const contacts = contactsForHire(social, hire.id);
  const roster = teamRosterForHire(social, hire.id);
  const reachable = new Set(messageRecipients(social, hire.id).map((r) => r.employee.id));
  const [open, setOpen] = useState<ProfileView | null>(null);

  if (!team) {
    return (
      <section className="studio-people" aria-labelledby="studio-people-title">
        <header className="studio-people-heading">
          <h2 id="studio-people-title">나의 팀</h2>
          <p>{hire.name}님의 직무는 <strong>{hire.roleTitle}</strong>이에요.</p>
        </header>
        <div className="soc-empty-card soc-unassigned" role="status">
          <span className="soc-pill">소속팀 배정 전</span>
          <strong>소속팀은 아직 확정되지 않았어요.</strong>
          <p>HR이 소속팀과 담당자를 정하면 이곳에 팀 소개와 함께할 동료가 표시되고 알림으로 알려 드려요. 그 전까지 궁금한 점은 HR 담당자에게 물어볼 수 있어요.</p>
          {contacts.filter((c) => c.role === "hr" && c.reachable).map((c) => (
            <button key={c.employee.id} type="button" className="apb-btn apb-btn-secondary apb-btn-sm" onClick={() => onMessage(c.employee.id)}>
              HR 담당자 {c.employee.name}님에게 메시지
            </button>
          ))}
        </div>
      </section>
    );
  }

  const useConfig = Boolean(team.useConfigIntro);
  const isHrTeam = team.id === "team-hr";
  const summary = team.summary || (useConfig ? config.teamIntroSummary : "") || (isHrTeam ? ENSAPIA_HR_TEAM_PROFILE.summary : "");
  const duties = team.duties.length ? team.duties : useConfig ? config.teamDuties : [];
  const firstMeetById = new Map(
    config.teamMembers
      .filter((m) => m.firstDayTime)
      .map((m) => [m.id, { time: m.firstDayTime, place: m.firstDayPlace }]),
  );

  function openProfile(id: string) {
    const v = viewProfile(social, { kind: "hire", id: hire.id }, id);
    if (v) setOpen(v);
  }

  return (
    <section className="studio-people" aria-labelledby="studio-people-title">
      <header className="studio-people-heading">
        <span className="apb-eyebrow">MY TEAM</span>
        <h2 id="studio-people-title">{useConfig && config.teamIntroTitle ? config.teamIntroTitle : `함께 일하게 될 ${team.name}을 소개합니다.`}</h2>
        {summary && <p>{summary}</p>}
      </header>

      <div className="soc-team-facts">
        <article>
          <span>소속팀</span>
          <strong>{team.name}</strong>
        </article>
        <article>
          <span>나의 직무</span>
          <strong>{hire.roleTitle}</strong>
        </article>
        {team.goals.length > 0 && (
          <article className="is-wide">
            <span>팀의 주요 목표</span>
            <ul>{team.goals.map((g) => <li key={g}>{g}</li>)}</ul>
          </article>
        )}
      </div>

      {isHrTeam && (
        <ul className="apb-tag-list" aria-label="인사팀 주요 업무 영역">
          {ENSAPIA_HR_TEAM_PROFILE.workAreas.map((area) => <li key={area}>{area}</li>)}
        </ul>
      )}

      {duties.length > 0 && (
        <section className="studio-team-work" aria-labelledby="studio-team-work-title">
          <h3 id="studio-team-work-title">우리 팀의 주요 업무</h3>
          <ul>
            {duties.map((duty) => (
              <li key={duty.title}><strong>{duty.title}</strong><p>{duty.detail}</p></li>
            ))}
          </ul>
        </section>
      )}

      <h3 className="studio-people-grid-title">팀 구성원과 담당자</h3>
      {roster.length === 0 ? (
        <p className="soc-muted">공개된 동료 프로필이 아직 없어요.</p>
      ) : (
        <div className="studio-people-grid soc-people-grid">
          {roster.map((p) => {
            const meet = firstMeetById.get(p.id);
            return (
              <article key={p.id} className="studio-person-card soc-person-card">
                <div className="soc-person-top">
                  <button
                    type="button"
                    className="soc-person-open"
                    onClick={() => openProfile(p.id)}
                    aria-label={`${p.name} 프로필 보기`}
                  >
                    <SocialAvatar name={p.name} photo={p.photo} size={48} />
                  </button>
                  <div className="soc-person-top-text">
                    <h4>{p.name}</h4>
                    <p className="studio-person-title">{p.jobTitle}</p>
                  </div>
                </div>
                {p.roles.length > 0 && (
                  <ul className="soc-role-tags" aria-label="담당 역할">
                    {p.roles.map((r) => (
                      <li key={r}>{CONTACT_ROLE_LABEL[r]}</li>
                    ))}
                  </ul>
                )}
                {p.limited ? (
                  <p className="soc-muted" style={{ padding: "0 1rem" }}>프로필 비공개</p>
                ) : (
                  <dl>
                    {p.workSummary && <div><dt>담당 업무</dt><dd>{p.workSummary}</dd></div>}
                    {p.expertise && <div><dt>전문 분야</dt><dd>{p.expertise}</dd></div>}
                  </dl>
                )}
                {meet && (
                  <p className="soc-person-meet">
                    <strong>{meet.time}</strong>
                    <span>{meet.place}</span>
                  </p>
                )}
                <footer>
                  <button type="button" className="soc-link-btn" onClick={() => openProfile(p.id)}>프로필 보기</button>
                  {reachable.has(p.id) && (
                    <button type="button" className="apb-btn apb-btn-secondary apb-btn-sm" onClick={() => onMessage(p.id)}>메시지</button>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {team.collaborators.length > 0 && (
        <details className="apb-card apb-collab-matrix apb-collab-details" aria-labelledby="apb-collab-title">
          <summary className="apb-collab-summary">
            <div>
              <strong id="apb-collab-title">주요 협업 부서 ({team.collaborators.length}개)</strong>
              <span>입사 후 업무 상황에 따라 함께 일하게 되는 부서예요.</span>
            </div>
            <span className="apb-collab-toggle" aria-hidden="true">목록 </span>
          </summary>
          <dl className="apb-collab-list">
            {team.collaborators.map((item) => (
              <div key={item.name}><dt>{item.name}</dt><dd><strong>{item.reason}</strong></dd></div>
            ))}
          </dl>
        </details>
      )}

      {open && (
        <ProfileDialog
          profile={open}
          onClose={() => setOpen(null)}
          onMessage={reachable.has(open.id) ? () => { setOpen(null); onMessage(open.id); } : undefined}
        />
      )}
    </section>
  );
}
