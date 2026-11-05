'use client';

import { useEffect } from 'react';

export default function AnalyticsTracker() {
  useEffect(() => {
    // 1. One-tap URL handler: e.g. visit https://andualem.dev/?exclude_me=1 from your phone
    if (typeof window !== 'undefined') {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('exclude_me') === '1' || urlParams.get('admin_ignore') === '1') {
          localStorage.setItem('andualem_ignore_analytics', '1');
          document.cookie = 'andualem_ignore_analytics=1; path=/; max-age=315360000; SameSite=Lax';
          // Clean the query parameter from URL bar
          const cleanUrl = window.location.pathname + window.location.hash;
          window.history.replaceState({}, document.title, cleanUrl);
          alert('🛡️ Success: This device (phone/PC) has been permanently excluded from your portfolio analytics.');
        } else if (urlParams.get('include_me') === '1') {
          localStorage.removeItem('andualem_ignore_analytics');
          document.cookie = 'andualem_ignore_analytics=; path=/; max-age=0; SameSite=Lax';
          const cleanUrl = window.location.pathname + window.location.hash;
          window.history.replaceState({}, document.title, cleanUrl);
          alert('Device restored: analytics tracking re-enabled.');
        }
      } catch {}

      // 2. Check if this device is explicitly marked as Excluded
      const isExcluded =
        localStorage.getItem('andualem_ignore_analytics') === '1' ||
        document.cookie.includes('andualem_ignore_analytics=1');

      if (isExcluded) {
        // Do not record visits or clicks from explicitly excluded devices
        return;
      }
    }

    // Record visit for genuine visitors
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
      else if (href.includes('gebeta') || href.includes('1FqClFOtEXauuPNOApPI8SU6Dg9pX5u3f') || href.includes('SenayVerify')) key = 'gebeta_verify_app';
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
