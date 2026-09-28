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
      name: 'Ethio Net',
      tag: 'Telecommunications & Network',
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

  // Repeat items for a continuous, seamless loop
  const displayList = [...partners, ...partners, ...partners, ...partners];

  return (
    <section className={styles.marqueeSection} aria-label="Organizations worked with">
      <div className="container">
        <p className={styles.label}>Worked With</p>
      </div>

      <div className={styles.marqueeContainer}>
        <div className={styles.marqueeTrack}>
          {displayList.map((item, idx) => (
            <div key={`${item.name}-${idx}`} className={styles.brandCard}>
              <div className={styles.logoWrap}>
                <Image
                  src={item.logoSrc}
                  alt={`${item.name} logo`}
                  width={36}
                  height={36}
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
