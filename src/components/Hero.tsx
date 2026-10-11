'use client';

import React from 'react';
import Image from 'next/image';
import styles from './Hero.module.css';
import { PORTFOLIO } from '@/data/portfolioData';

export default function Hero() {
  return (
    <section id="hero" className={styles.hero}>
      <div className={`container ${styles.inner}`}>

        {/* Two-column layout */}
        <div className={styles.heroGrid}>

          {/* ── LEFT: Text content ── */}
          <div className={styles.textCol}>
            {/* Main headline */}
            <h1 className={styles.headline}>
              Full-Stack<br />
              <span className={styles.accentWord}>Developer</span>{' '}
              &amp; Engineer
            </h1>

            <p className={styles.bio}>{PORTFOLIO.profile.summary}</p>

            <div className={styles.metaRow}>
              <a href={`mailto:${PORTFOLIO.profile.email}`} className={styles.metaLink}>
                {PORTFOLIO.profile.email}
              </a>
              <span className={styles.dot}>·</span>
              <a href={`tel:${PORTFOLIO.profile.phone}`} className={styles.metaLink}>
                {PORTFOLIO.profile.phone}
              </a>
            </div>

            <div className={styles.actions}>
              <a href="#projects" className="btn-primary">
                View Projects →
              </a>
              <a href="#contact" className="btn-secondary">
                Get in touch
              </a>
              <a
                href="/resume.pdf"
                download="Andualem_Getachew_Resume.pdf"
                className="btn-secondary"
                onClick={() => {
                  fetch('/api/analytics/track', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: 'click', target: 'resume_download' }),
                  }).catch(() => { });
                }}
              >
                Download CV ↓
              </a>
              <a
                href={PORTFOLIO.profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.textLink}
              >
                LinkedIn ↗
              </a>
              <a
                href={PORTFOLIO.profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.textLink}
              >
                GitHub ↗
              </a>
            </div>
          </div>

          {/* ── RIGHT: Hero particle anchor for global particle journey ── */}
          <div id="hero-particle-anchor" className={styles.illustrationCol}>
            <div className={styles.heroAnchorWrapper}>
              <Image
                id="hero-vector-base-img"
                src="/image.svg"
                alt="Andualem Getachew"
                width={440}
                height={640}
                priority
                className={styles.heroSvgImage}
              />
            </div>
          </div>

        </div>

        {/* Stats bar — full width below grid */}
        <div className={styles.statsBar}>
          <div className={styles.statItem}>
            <div className={styles.statNumber}>3<span className={styles.statAccent}>+</span></div>
            <div className={styles.statLabel}>Years Experience</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statNumber}>15<span className={styles.statAccent}>+</span></div>
            <div className={styles.statLabel}>Projects Shipped</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statNumber}>5<span className={styles.statAccent}>+</span></div>
            <div className={styles.statLabel}>Happy Clients</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statNumber}>10<span className={styles.statAccent}>+</span></div>
            <div className={styles.statLabel}>Tech Stack</div>
          </div>
        </div>

      </div>
    </section>
  );
}
