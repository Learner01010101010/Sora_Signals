import type { CSSProperties } from 'react';
import { RESEARCH_BLOG_TOPICS } from '../data/day3Data';
import { useInView } from '../hooks/useInView';
import './CommunityBlogSection.css';

export function CommunityBlogSection() {
  const { ref, isVisible } = useInView<HTMLElement>();

  return (
    <section
      id="community"
      ref={ref}
      className="community-section"
      aria-labelledby="community-heading"
    >
      <div className="container community-layout">
        <div className={`reveal ${isVisible ? 'is-visible' : ''}`}>
          <span className="editorial-kicker">09 · Community &amp; Research</span>
          <h2 id="community-heading" className="editorial-heading">
            Community and research, without invented links.
          </h2>
          <p className="editorial-lead">
            Official community links and published articles were not included
            with the source material. The entries here are clearly marked as
            topic ideas rather than existing channels or publications.
          </p>

          <div className="community-channels">
            <div className="channel-row">
              <h3 className="channel-title">Community channels</h3>
              <p className="channel-desc">
                No verified Telegram, Discord, or other community URL is
                available in this prototype.
              </p>
            </div>
            <div className="channel-row">
              <h3 className="channel-title">Product updates</h3>
              <p className="channel-desc">
                This page does not connect to a live announcements or community
                feed.
              </p>
            </div>
          </div>
        </div>

        <div id="blog" aria-label="Proposed SoraSignals research topics">
          <div className="blog-grid">
            {RESEARCH_BLOG_TOPICS.map((article, idx) => (
              <article
                key={article.title}
                className={`blog-card reveal ${isVisible ? 'is-visible' : ''}`}
                style={{ '--reveal-delay': `${idx * 65}ms` } as CSSProperties}
              >
                <span className="blog-cat">{article.category}</span>
                <h3 className="blog-title">{article.title}</h3>
                <p className="blog-summary">{article.summary}</p>
                <span className="blog-source-tag">
                  Proposed research topic · not a published article
                </span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
