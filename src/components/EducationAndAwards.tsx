'use client';

import React from 'react';
import styles from './EducationAndAwards.module.css';
import { PORTFOLIO } from '@/data/portfolioData';

export default function EducationAndAwards() {
  return (
    <section id="education" className={styles.section}>
      <div className="container">
        {/* Education */}
        <div className={styles.block}>
          <div className={styles.header}>
            <div className={styles.label}>Academic</div>
            <h2 className={styles.title}>Education &amp; Training</h2>
            <p className={styles.subtitle}>Academic background and professional certifications.</p>
          </div>
          <div className={styles.list}>
            {PORTFOLIO.education.map((edu) => (
              <div key={edu.id} className={styles.item}>
                <div className={styles.periodCol}>
                  <span className={styles.period}>{edu.period}</span>
                </div>
                <div className={styles.contentCol}>
                  <h3 className={styles.itemTitle}>{edu.degree}</h3>
                  <p className={styles.institution}>
                    {edu.institution}{edu.location ? ` — ${edu.location}` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Awards */}
        <div className={styles.block}>
          <div className={styles.header}>
            <div className={styles.label}>Recognition</div>
            <h2 className={styles.title}>Awards &amp; Recognition</h2>
          </div>
          <div className={styles.list}>
            {PORTFOLIO.awards.map((award) => (
              <div key={award.id} className={styles.item}>
                <div className={styles.periodCol}>
                  <span className={styles.period}>{award.period}</span>
                </div>
                <div className={styles.contentCol}>
                  <h3 className={styles.itemTitle}>{award.title}</h3>
                  <p className={styles.institution}>{award.organization}</p>
                  <p className={styles.awardDesc}>{award.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Volunteer */}
        <div className={styles.block}>
          <div className={styles.header}>
            <div className={styles.label}>Community</div>
            <h2 className={styles.title}>Volunteer Experience</h2>
          </div>
          <div className={styles.list}>
            {PORTFOLIO.volunteer.map((vol) => (
              <div key={vol.id} className={styles.item}>
                <div className={styles.periodCol}>
                  <span className={styles.period}>{vol.period}</span>
                </div>
                <div className={styles.contentCol}>
                  <h3 className={styles.itemTitle}>{vol.role}</h3>
                  <p className={styles.institution}>{vol.organization}</p>
                  <p className={styles.awardDesc}>{vol.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
