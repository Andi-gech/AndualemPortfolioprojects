'use client';

import { useEffect } from 'react';

export default function AnalyticsTracker() {
  useEffect(() => {
    // Record visit
    try {
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: window.location.pathname,
          referrer: document.referrer || 'Direct',
        }),
      }).catch(() => {});
    } catch {}

    // Global click listener for project link engagement
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href) return;

      let key = '';
      if (href.includes('cafeos')) key = 'cafeos.pro.et';
      else if (href.includes('bishoftuhub') || href.includes('bishoftu-hub')) key = 'bishoftuhub.pro.et';
      else if (href.includes('cvmaker') || href.includes('cv-maker')) key = 'cvmaker.pro.et';
      else if (href.includes('github.com')) key = 'github_profile';
      else if (href.startsWith('mailto:')) key = 'email_direct';
      else if (href.startsWith('tel:')) key = 'phone_direct';

      if (key) {
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'click', target: key }),
        }).catch(() => {});
      }
    };

    document.addEventListener('click', handleClick);
    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, []);

  return null;
}
