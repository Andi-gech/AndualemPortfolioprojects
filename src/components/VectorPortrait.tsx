'use client';

import React from 'react';
import Image from 'next/image';
import styles from './VectorPortrait.module.css';

interface VectorPortraitProps {
  className?: string;
}

export default function VectorPortrait({ className }: VectorPortraitProps) {
  return (
    <div className={`${styles.frame} ${className || ''}`}>
      {/* Glow aura behind the frame */}
      <div className={styles.glowAura} aria-hidden="true" />

      {/* Outer card */}
      <div className={styles.card}>
        {/* Terminal/Window Topbar */}
        <div className={styles.topBar}>
          <div className={styles.windowDots}>
            <span className={`${styles.dot} ${styles.dotRed}`} />
            <span className={`${styles.dot} ${styles.dotYellow}`} />
            <span className={`${styles.dot} ${styles.dotGreen}`} />
          </div>
          <div className={styles.fileName}>
            <span className={styles.fileIcon}>⚡</span>
            image.svg
            <span className={styles.badgeVector}>VECTOR</span>
          </div>
          <div className={styles.liveIndicator}>
            <span className={styles.livePulse} />
            ONLINE
          </div>
        </div>

        {/* Vector Image Canvas Container */}
        <div className={styles.imageCanvas}>
          {/* Subtle grid pattern background */}
          <div className={styles.gridOverlay} aria-hidden="true" />
          
          {/* Central radial spotlight */}
          <div className={styles.spotlight} aria-hidden="true" />

          {/* Render image.svg from public folder */}
          <div className={styles.imageWrapper}>
            <Image
              src="/image.svg"
              alt="Andualem Getachew - Vector Portrait"
              width={460}
              height={460}
              priority
              className={styles.svgGraphic}
            />
          </div>

          {/* Floating tech tags */}
          <div className={styles.tagTopRight}>
            <span className={styles.tagLabel}>Stack</span>
            <span className={styles.tagValue}>Next.js · React · Node</span>
          </div>

          <div className={styles.tagBottomLeft}>
            <span className={styles.tagLabel}>Role</span>
            <span className={styles.tagValue}>Full-Stack Engineer</span>
          </div>
        </div>

        {/* Bottom meta row */}
        <div className={styles.bottomBar}>
          <div className={styles.bottomMeta}>
            <span className={styles.accentDash}>//</span>
            <span>Andualem Getachew</span>
            <span className={styles.subtext}>· Addis Ababa, Ethiopia</span>
          </div>
          <span className={styles.coordinates}>9.0108° N, 38.7613° E</span>
        </div>
      </div>
    </div>
  );
}
