'use client';

import React, { useState } from 'react';
import VectorPortrait from './VectorPortrait';
import HeroIllustration from './HeroIllustration';
import styles from './HeroVisual.module.css';

export default function HeroVisual() {
  const [activeTab, setActiveTab] = useState<'portrait' | 'terminal'>('portrait');

  return (
    <div className={styles.wrapper}>
      {/* Switcher tabs */}
      <div className={styles.tabBar}>
        <button
          type="button"
          onClick={() => setActiveTab('portrait')}
          className={`${styles.tabBtn} ${activeTab === 'portrait' ? styles.tabActive : ''}`}
          aria-label="Show Vector Portrait"
        >
          <span className={styles.tabIcon}>⚡</span>
          Vector Portrait <span className={styles.tabBadge}>image.svg</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('terminal')}
          className={`${styles.tabBtn} ${activeTab === 'terminal' ? styles.tabActive : ''}`}
          aria-label="Show Code Terminal"
        >
          <span className={styles.tabIcon}>💻</span>
          Developer Terminal
        </button>
      </div>

      {/* Visual content */}
      <div className={styles.contentArea}>
        {activeTab === 'portrait' ? (
          <div className={styles.viewPane}>
            <VectorPortrait />
          </div>
        ) : (
          <div className={styles.viewPane}>
            <HeroIllustration />
          </div>
        )}
      </div>
    </div>
  );
}
