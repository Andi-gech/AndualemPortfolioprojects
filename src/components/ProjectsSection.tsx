'use client';

import React from 'react';
import Image from 'next/image';
import styles from './ProjectsSection.module.css';
import { PORTFOLIO } from '@/data/portfolioData';

export default function ProjectsSection() {
  return (
    <section id="projects" className={styles.section}>
      <div className="container">
        <div className={styles.sectionTop}>
          <div className={styles.titleBlock}>
            <div className={styles.label}>Selected Work</div>
            <h2 className={styles.title}>Projects</h2>
            <p className={styles.subtitle}>Applications and software I&apos;ve shipped.</p>
          </div>
          <a href={PORTFOLIO.profile.github} target="_blank" rel="noopener noreferrer" className={styles.viewAllLink}>
            View All on GitHub →
          </a>
        </div>

        <div className={styles.projectsList}>
          {PORTFOLIO.projects.map((project) => {
            const liveUri = project.downloadUrl || project.websiteUrl || project.link;
            const isDownload = Boolean(
              project.downloadUrl ||
              (liveUri && (liveUri.includes('drive.google.com') || liveUri.endsWith('.apk') || liveUri.includes('download')))
            );
            return (
              <article key={project.id} className={styles.projectItem}>
                {project.image && (
                  <div className={styles.imageCol}>
                    {liveUri ? (
                      <a
                        href={liveUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.imageContainer}
                        title={isDownload ? `Download ${project.title}` : `Visit ${project.title}`}
                      >
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          className={styles.projectImg}
                          sizes="(max-width: 860px) 100vw, 550px"
                        />
                        <div className={styles.imageOverlay} />
                      </a>
                    ) : (
                      <div className={styles.imageContainer}>
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          className={styles.projectImg}
                          sizes="(max-width: 860px) 100vw, 550px"
                        />
                        <div className={styles.imageOverlay} />
                      </div>
                    )}
                  </div>
                )}

                <div className={styles.infoCol}>
                  <div className={styles.headerRow}>
                    {liveUri ? (
                      <h3 className={styles.projectTitle}>
                        <a
                          href={liveUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.titleLink}
                        >
                          {project.title}
                          <span className={styles.externalIcon}> ↗</span>
                        </a>
                      </h3>
                    ) : (
                      <h3 className={styles.projectTitle}>{project.title}</h3>
                    )}
                    <div className={styles.tags}>
                      {project.tags.map((tag) => (
                        <span key={tag} className={styles.tag}>{tag}</span>
                      ))}
                    </div>
                  </div>

                  <p className={styles.summary}>{project.summary}</p>
                  <p className={styles.details}>{project.details}</p>

                  {(liveUri || project.githubUrl) && (
                    <div className={styles.linksRow}>
                      {liveUri && (
                        <a
                          href={liveUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.websiteBtn}
                        >
                          {isDownload ? 'Download App ↗' : 'Visit Website ↗'}
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.textLink}
                        >
                          View on GitHub →
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
