'use client';

import React from 'react';
import Image from 'next/image';
import styles from './WorkedWithMarquee.module.css';

interface Partner {
  name: string;
  tag: string;
  logoSrc: string;
}

export default function WorkedWithMarquee() {
  const partners: Partner[] = [
    {
      name: 'EthioNet Agency',
      tag: 'Translation & Digital Services',
      logoSrc: '/images/logo-ethionet.png',
    },
    {
      name: 'Senay Creatives',
      tag: 'Creative & Digital Media',
      logoSrc: '/images/logo-senay.png',
    },
    {
      name: 'Kingdom Salt',
      tag: 'Industrial & Consumer Salt',
      logoSrc: '/images/logo-kingdomsalt.png',
    },
  ];

  const displayList = [...partners, ...partners, ...partners, ...partners];

  return (
    <section id="worked-with-section" className={styles.marqueeSection} aria-label="Organizations worked with">
      <div className="container">
        <div className={styles.labelRow}>
          <div className={styles.labelLine} />
          <span className={styles.label}>Worked With</span>
          <div className={styles.labelLine} />
        </div>
      </div>

      <div className={styles.marqueeContainer}>
        <div className={styles.marqueeTrack}>
          {displayList.map((item, idx) => (
            <div key={`${item.name}-${idx}`} className={styles.brandCard}>
              <div className={styles.logoWrap}>
                <Image
                  src={item.logoSrc}
                  alt={`${item.name} logo`}
                  width={32}
                  height={32}
                  className={styles.logoImg}
                />
              </div>
              <div className={styles.brandMeta}>
                <span className={styles.brandName}>{item.name}</span>
                <span className={styles.brandTag}>{item.tag}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
