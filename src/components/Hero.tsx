'use client';

import React from 'react';
import Image from 'next/image';
import styles from './Hero.module.css';
import { PORTFOLIO } from '@/data/portfolioData';

export default function Hero() {
  return (
    <section id="hero" className={styles.hero}>
      <div className="container">
        <div className={styles.introHeader}>
          <div className={styles.avatarWrap}>
            <Image
              src="/images/avatars.jpg"
              alt={PORTFOLIO.profile.name}
              width={96}
              height={96}
              className={styles.avatarImg}
              priority
            />
          </div>
          <div>
            <h1 className={styles.name}>{PORTFOLIO.profile.name}</h1>
            <p className={styles.role}>{PORTFOLIO.profile.role}</p>
          </div>
        </div>

        <p className={styles.bio}>{PORTFOLIO.profile.summary}</p>

        <div className={styles.metaRow}>
          <a href={`mailto:${PORTFOLIO.profile.email}`} className={styles.metaLink}>
            {PORTFOLIO.profile.email}
          </a>
          <span className={styles.dot}>&bull;</span>
          <a href={`tel:${PORTFOLIO.profile.phone}`} className={styles.metaLink}>
            {PORTFOLIO.profile.phone}
          </a>
        </div>

        <div className={styles.actions}>
          <a href="#projects" className="btn-primary">
            View Projects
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
              }).catch(() => {});
            }}
            title="Download Andualem Getachew verified PDF Resume"
          >
            Download CV &darr;
          </a>
          <a
            href={PORTFOLIO.profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.textLink}
          >
            LinkedIn &rarr;
          </a>
          <a
            href={PORTFOLIO.profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.textLink}
          >
            GitHub &rarr;
          </a>
        </div>
      </div>
    </section>
  );
}
