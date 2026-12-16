import { useState } from 'react';
import { FAQ_ITEMS } from '../data/day3Data';
import { useInView } from '../hooks/useInView';
import './FaqSection.css';

export function FaqSection() {
  const { ref, isVisible } = useInView<HTMLElement>();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      ref={ref}
      className="faq-section"
      aria-labelledby="faq-heading"
    >
      <div className="container faq-layout">
        <div className={`reveal ${isVisible ? 'is-visible' : ''}`}>
          <span className="editorial-kicker">10 · Questions &amp; Clarity</span>
          <h2 id="faq-heading" className="editorial-heading">
            Frequently asked questions.
          </h2>
          <p className="editorial-lead">
            Key details on net-spread math, prototype limitations, and
            illustrative-data boundaries.
          </p>
        </div>

        <div className={`faq-list reveal ${isVisible ? 'is-visible' : ''}`}>
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `${item.id}-panel`;
            return (
              <div key={item.id} className="faq-item">
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                >
                  <span>{item.question}</span>
                  <span className="faq-indicator" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                <div
                  id={panelId}
                  className="faq-panel"
                  data-open={isOpen}
                >
                  <div className="faq-panel-inner">
                    <p className="faq-answer">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
