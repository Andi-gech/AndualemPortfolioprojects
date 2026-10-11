'use client';

import React from 'react';
import styles from './SkillsSection.module.css';
import { PORTFOLIO } from '@/data/portfolioData';

export default function SkillsSection() {
  return (
    <section id="skills" className={styles.section}>
      <div className="container">
        <div className={styles.header}>
          <div className={styles.label}>What I Work With</div>
          <h2 className={styles.title}>Technical Stack</h2>
          <p className={styles.subtitle}>Languages, frameworks, and infrastructure tools I use daily.</p>
        </div>

        <div className={styles.grid}>
          {PORTFOLIO.skills.map((group) => (
            <div key={group.title} className={styles.group}>
              <h3 className={styles.groupTitle}>{group.title}</h3>
              <ul className={styles.list}>
                {group.items.map((item) => (
                  <li key={item} className={styles.item}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
