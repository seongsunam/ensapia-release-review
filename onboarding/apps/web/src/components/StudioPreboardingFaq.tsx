import { useState } from "react";
import {
  CONTACT_ROLE_LABEL,
  contactsForHire,
  FAQ_CATEGORY_LABEL,
  fillFaqAnswer,
  teamById,
  type ContactRole,
  type MessageTopic,
} from "../demo/preboarding-social";
import { useSocial } from "./useSocial";
import "./studio-social.css";

/**
 * STEP 05 · 입사 전 FAQ와 담당자 문의. Answers come only from what the admin entered
 * (with the hire's own first-day details filled in). No generated answers.
 */
export function StudioPreboardingFaq({
  hireId,
  firstDayTime,
  firstDayLocation,
  onAsk,
}: {
  hireId: string;
  firstDayTime: string;
  firstDayLocation: string;
  onAsk: (employeeId: string, topic: MessageTopic) => void;
}) {
  const { social } = useSocial();
  const faqs = social.faqs.filter((f) => f.published && f.companyId === social.companyId);
  const contacts = contactsForHire(social, hireId);
  const team = teamById(social, social.assignments[hireId]?.teamId);
  const hr = contacts.find((c) => c.role === "hr");
  const values = { firstDayTime, firstDayLocation, hrName: hr?.employee.name ?? "HR 담당자", teamName: team?.name ?? "소속팀" };
  const [open, setOpen] = useState<string | null>(null);
  const contactFor = (role: ContactRole | null) => (role ? contacts.find((c) => c.role === role && c.reachable) : undefined);

  return (
    <section id="soc-faq" className="apb-card soc-faq" aria-labelledby="soc-faq-title">
      <header className="apb-card-head">
        <div>
          <span className="apb-eyebrow">FAQ</span>
          <h2 id="soc-faq-title">입사 전에 많이 묻는 질문</h2>
        </div>
      </header>
      {faqs.length === 0 ? (
        <p className="soc-muted">등록된 질문이 아직 없어요. 궁금한 점은 아래 담당자에게 물어보세요.</p>
      ) : (
        <ul className="soc-faq-list">
          {faqs.map((f) => {
            const c = contactFor(f.contactRole);
            const isOpen = open === f.id;
            return (
              <li key={f.id} className={isOpen ? "is-open" : ""}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : f.id)}>
                  <span className="soc-faq-cat">{FAQ_CATEGORY_LABEL[f.category]}</span>
                  <strong>{f.question}</strong>
                  <span aria-hidden="true" className="soc-chev">{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen && (
                  <div className="soc-faq-answer">
                    <p>{fillFaqAnswer(f.answer, values)}</p>
                    {c && (
                      <button type="button" className="apb-btn apb-btn-ghost apb-btn-sm" onClick={() => onAsk(c.employee.id, f.category === "first_day" || f.category === "documents" ? "firstday" : "other")}>
                        {c.employee.name} {CONTACT_ROLE_LABEL[c.role]}에게 더 물어보기
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="soc-contact-strip" aria-label="담당자 문의">
        <strong>담당자에게 문의</strong>
        <p>등록된 안내 외에 궁금한 점은 담당자에게 비동기 메시지로 물어보세요.</p>
        <ul>
          {contacts.filter((c) => c.reachable).map((c) => (
            <li key={`${c.role}-${c.employee.id}`}>
              <button type="button" className="apb-btn apb-btn-secondary apb-btn-sm" onClick={() => onAsk(c.employee.id, c.role === "hr" ? "firstday" : "work")}>
                {CONTACT_ROLE_LABEL[c.role]} · {c.employee.name}
              </button>
            </li>
          ))}
        </ul>
        {contacts.filter((c) => c.reachable).length === 0 && <p className="soc-muted">아직 지정된 담당자가 없어요.</p>}
      </div>
    </section>
  );
}
