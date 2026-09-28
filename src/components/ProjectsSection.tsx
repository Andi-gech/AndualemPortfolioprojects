'use client';

import React from 'react';
import Image from 'next/image';
import styles from './ProjectsSection.module.css';
import { PORTFOLIO } from '@/data/portfolioData';

export default function ProjectsSection() {
  return (
    <section id="projects" className={styles.section}>
      <div className="container">
        <div className={styles.header}>
          <h2 className={styles.title}>Projects</h2>
          <p className={styles.subtitle}>Selected applications and software projects.</p>
        </div>

        <div className={styles.projectsList}>
          {PORTFOLIO.projects.map((project) => {
            const liveUri = project.websiteUrl || project.link;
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
                        title={`Visit ${project.title}`}
                      >
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          className={styles.projectImg}
                          sizes="(max-width: 768px) 100vw, 360px"
                        />
                      </a>
                    ) : (
                      <div className={styles.imageContainer}>
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          className={styles.projectImg}
                          sizes="(max-width: 768px) 100vw, 360px"
                        />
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
                          <span className={styles.externalIcon}> &nearr;</span>
                        </a>
                      </h3>
                    ) : (
                      <h3 className={styles.projectTitle}>{project.title}</h3>
                    )}
                    <div className={styles.tags}>
                      {project.tags.map((tag) => (
                        <span key={tag} className={styles.tag}>
                          {tag}
                        </span>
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
                          Visit Website &nearr;
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.textLink}
                        >
                          View on GitHub &rarr;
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
