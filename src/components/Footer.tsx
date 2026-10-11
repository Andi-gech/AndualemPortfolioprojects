'use client';

import React from 'react';
import styles from './Footer.module.css';
import { PORTFOLIO } from '@/data/portfolioData';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.left}>
          <div className={styles.brandRow}>
            <span className={styles.brandDot}>A</span>
            <span className={styles.brandName}>{PORTFOLIO.profile.name}</span>
          </div>
          <p className={styles.copy}>
            &copy; {new Date().getFullYear()} {PORTFOLIO.profile.name}. All rights reserved.
          </p>
        </div>

        <div className={styles.footerActions}>
          <a href={PORTFOLIO.profile.github} target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
            GitHub ↗
          </a>
          <a href={PORTFOLIO.profile.linkedin} target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
            LinkedIn ↗
          </a>
          <button onClick={scrollToTop} className={styles.topBtn} aria-label="Scroll back to top">
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
