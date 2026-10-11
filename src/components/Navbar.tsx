'use client';

import React, { useState, useEffect } from 'react';
import styles from './Navbar.module.css';
import { PORTFOLIO } from '@/data/portfolioData';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) closeMenu();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.navInner}`}>
          <a href="#hero" className={styles.logo} onClick={closeMenu}>
            <span className={styles.logoAccent}>A</span>
            {PORTFOLIO.profile.name}
          </a>

          {/* Desktop Links */}
          <nav className={styles.navLinks}>
            <a href="#projects" className={styles.link}>Projects</a>
            <a href="#skills" className={styles.link}>Stack</a>
            <a href="#education" className={styles.link}>Background</a>
            <a href="#contact" className={styles.link}>Contact</a>
          </nav>

          <a href={`mailto:${PORTFOLIO.profile.email}`} className={styles.emailCta}>
            Hire Me
          </a>

          {/* Mobile Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className={styles.mobileToggle}
            aria-label="Open Navigation Menu"
          >
            ☰
          </button>
        </div>
      </header>

      {/* Side Drawer */}
      {mobileMenuOpen && (
        <div className={styles.drawerOverlay} onClick={closeMenu}>
          <aside
            className={styles.sideDrawer}
            onClick={(e) => e.stopPropagation()}
            aria-label="Mobile Navigation"
          >
            <div className={styles.drawerHeader}>
              <span className={styles.drawerTitle}>Navigation</span>
              <button
                type="button"
                onClick={closeMenu}
                className={styles.drawerCloseBtn}
                aria-label="Close Navigation Menu"
              >
                ✕
              </button>
            </div>

            <nav className={styles.drawerNav}>
              <a href="#projects" onClick={closeMenu} className={styles.drawerLink}>
                Projects <span className={styles.drawerArrow}>→</span>
              </a>
              <a href="#skills" onClick={closeMenu} className={styles.drawerLink}>
                Tech Stack <span className={styles.drawerArrow}>→</span>
              </a>
              <a href="#education" onClick={closeMenu} className={styles.drawerLink}>
                Background <span className={styles.drawerArrow}>→</span>
              </a>
              <a href="#contact" onClick={closeMenu} className={styles.drawerLink}>
                Contact <span className={styles.drawerArrow}>→</span>
              </a>
            </nav>

            <div className={styles.drawerFooter}>
              <a
                href="/resume.pdf"
                download="Andualem_Getachew_Resume.pdf"
                onClick={closeMenu}
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Download CV ↓
              </a>
              <a
                href={`mailto:${PORTFOLIO.profile.email}`}
                onClick={closeMenu}
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Get in touch ✉
              </a>

              <div className={styles.drawerMeta}>
                <a href={PORTFOLIO.profile.github} target="_blank" rel="noopener noreferrer" className={styles.drawerMetaLink}>
                  GitHub ↗
                </a>
                <span className={styles.drawerMetaDot}>•</span>
                <a href={PORTFOLIO.profile.linkedin} target="_blank" rel="noopener noreferrer" className={styles.drawerMetaLink}>
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
