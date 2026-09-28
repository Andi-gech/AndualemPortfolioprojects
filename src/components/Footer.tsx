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
        <p className={styles.copy}>
          &copy; {new Date().getFullYear()} {PORTFOLIO.profile.name}. All rights reserved.
        </p>

        <div className={styles.footerActions}>
          <button onClick={scrollToTop} className={styles.topBtn} aria-label="Scroll back to top">
            Back to top &uarr;
          </button>
        </div>
      </div>
    </footer>
  );
}
