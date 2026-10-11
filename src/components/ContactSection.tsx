'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import styles from './ContactSection.module.css';
import { PORTFOLIO } from '@/data/portfolioData';

export default function ContactSection() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const trimmedEmail = formData.email.trim();
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name || !email || !message) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (message.length < 10) {
      setErrorMessage('Please provide a message with at least 10 characters.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send your message.');

      setSubmitted(true);
      setStatusMessage(data.message || 'Your message has been received!');
      setFormData({ name: '', email: '', message: '' });
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className={styles.section}>
      <div className="container">
        <div className={styles.header}>
          <div className={styles.label}>Let&apos;s Talk</div>
          <h2 className={styles.title}>Contact</h2>
          <p className={styles.subtitle}>Get in touch for projects, engineering roles, or consulting.</p>
        </div>

        <div className={styles.grid}>
          {/* Info column */}
          <div className={styles.infoCol}>
            {/* Profile Avatar Card with image.svg */}
            <div className={styles.profileHeader}>
              <div className={styles.avatarBadge} title="Andualem Getachew">
                <Image
                  src="/image.svg"
                  alt="Andualem Getachew"
                  width={46}
                  height={46}
                  className={styles.avatarImg}
                />
              </div>
              <div className={styles.profileMeta}>
                <span className={styles.profileName}>{PORTFOLIO.profile.name}</span>
                <span className={styles.profileRole}>Full-Stack Developer</span>
              </div>
            </div>

            <p className={styles.infoText}>
              I am open to full-time engineering leadership roles, distributed systems consulting, and technical advisory.
            </p>

            <div className={styles.contactDetails}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Email</span>
                <a href={`mailto:${PORTFOLIO.profile.email}`} className={styles.detailValue}>
                  {PORTFOLIO.profile.email}
                </a>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Phone</span>
                <a href={`tel:${PORTFOLIO.profile.phone}`} className={styles.detailValue}>
                  {PORTFOLIO.profile.phone}
                </a>
              </div>
            </div>

            <div className={styles.socialLinks}>
              <a href={PORTFOLIO.profile.github} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                GitHub ↗
              </a>
              <a href={PORTFOLIO.profile.linkedin} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                LinkedIn ↗
              </a>
            </div>
          </div>

          {/* Form column */}
          <div className={styles.formCol}>
            {submitted ? (
              <div className={styles.successMessage}>
                <p className={styles.successTitle}>✓ Message received — thank you for reaching out!</p>
                <p className={styles.successDesc}>
                  {statusMessage || 'I will review your message and get back to you shortly.'}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-secondary"
                  style={{ fontSize: '0.82rem', padding: '8px 16px', alignSelf: 'flex-start' }}
                >
                  Send another →
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className={styles.form}>
                {errorMessage && (
                  <div className={styles.errorMessage}>{errorMessage}</div>
                )}

                <div className={styles.field}>
                  <div className={styles.labelRow}>
                    <label htmlFor="contact-name" className={styles['label-form']}>Name</label>
                  </div>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={100}
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={styles.input}
                  />
                </div>

                <div className={styles.field}>
                  <div className={styles.labelRow}>
                    <label htmlFor="contact-email" className={styles['label-form']}>Email</label>
                    {trimmedEmail && (
                      <span className={styles.fieldHint} style={{ color: isEmailValid ? '#22c55e' : '#888' }}>
                        {isEmailValid ? '✓ Valid' : 'Invalid format'}
                      </span>
                    )}
                  </div>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={styles.input}
                  />
                </div>

                <div className={styles.field}>
                  <div className={styles.labelRow}>
                    <label htmlFor="contact-message" className={styles['label-form']}>Message</label>
                    <span className={styles.charCount}>{formData.message.length} / 1000</span>
                  </div>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    maxLength={1000}
                    placeholder="Your message (at least 10 characters)..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className={styles.textarea}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                  style={{ alignSelf: 'flex-start' }}
                >
                  {submitting ? 'Sending...' : 'Send Message →'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
