'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import styles from './admin.module.css';

interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  subject?: string;
  createdAt: string;
  ip: string;
  country: string;
  userAgent?: string;
  status: 'unread' | 'read' | 'replied' | 'archived';
}

interface AnalyticsData {
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  todayUniqueVisitors?: number;
  totalMessages: number;
  unreadMessages: number;
  countries: Array<{ country: string; code: string; count: number; percentage: number }>;
  devices: { Desktop: number; Mobile: number; Tablet: number };
  browsers: Record<string, number>;
  recentVisits: Array<{
    id: string;
    timestamp: string;
    ip: string;
    country: string;
    city?: string;
    device: string;
    browser: string;
    os: string;
    path: string;
  }>;
  clicks: Record<string, number>;
  excludedIps?: string[];
  storageType: string;
}

interface ToastNotification {
  id: string;
  text: string;
  actionText?: string;
  onAction?: () => void;
  duration?: number;
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [email, setEmail] = useState('andualemgetachewg@gmail.com');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<'messages' | 'demographics' | 'telemetry'>('messages');
  const [messages, setMessages] = useState<Message[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [msgFilter, setMsgFilter] = useState<'all' | 'unread' | 'replied'>('all');
  const [loadingData, setLoadingData] = useState(false);

  // Ergonomics & Safety States (Undo toast & Keyboard navigation)
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const [selectedMsgIndex, setSelectedMsgIndex] = useState<number>(-1);
  const [showShortcutsModal, setShowShortcutsModal] = useState<boolean>(false);

  // Reply Composer State
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState<{ id: string; text: string } | null>(null);

  // Device Exclusion & Current IP State
  const [isDeviceExcluded, setIsDeviceExcluded] = useState<boolean>(false);
  const [currentDeviceIp, setCurrentDeviceIp] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const excluded =
        localStorage.getItem('andualem_ignore_analytics') === '1' ||
        document.cookie.includes('andualem_ignore_analytics=1');
      setIsDeviceExcluded(excluded);
    }
  }, [authenticated]);

  // Visits Filtering & Exclusion States (Fast 30-day window by default)
  const [visitSearch, setVisitSearch] = useState('');
  const [visitDeviceFilter, setVisitDeviceFilter] = useState<'all' | 'Mobile' | 'Desktop' | 'Tablet'>('all');
  const [visitCountryFilter, setVisitCountryFilter] = useState<string>('all');
  const [visitTimeFilter, setVisitTimeFilter] = useState<'today' | '24h' | '7days' | '30days'>('30days');
  const [newExcludeIpInput, setNewExcludeIpInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const handleExcludeIp = async (ipToExclude: string, purgePast = true) => {
    if (!ipToExclude || !ipToExclude.trim()) return;
    const cleanIp = ipToExclude.trim();
    const confirmMsg = purgePast
      ? `Exclude IP "${cleanIp}" and delete its existing visits from your analytics statistics?`
      : `Exclude IP "${cleanIp}" from future analytics tracking?`;
    if (!window.confirm(confirmMsg)) return;

    setActionLoading(true);
    try {
      const res = await fetch('/api/admin/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'exclude_ip',
          ip: cleanIp,
          deletePastVisits: purgePast,
        }),
      });
      const data = await res.json();
      if (data.success && data.summary) {
        setAnalytics(data.summary);
        setNewExcludeIpInput('');
        setToast({ id: `toast-${Date.now()}`, text: `IP ${cleanIp} added to exclusion list.` });
      } else {
        alert(data.error || 'Failed to exclude IP');
      }
    } catch {
      alert('Error updating IP exclusion list');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveExcludedIp = async (ipToRemove: string) => {
    setActionLoading(true);
    try {
      const res = await fetch('/api/admin/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'remove_excluded_ip',
          ip: ipToRemove,
        }),
      });
      const data = await res.json();
      if (data.success && data.summary) {
        setAnalytics(data.summary);
        setToast({ id: `toast-${Date.now()}`, text: `IP ${ipToRemove} unblocked.` });
      }
    } catch {
      alert('Error removing IP exclusion');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteVisit = async (visitId: string) => {
    if (!window.confirm('Delete this visit record?')) return;
    setActionLoading(true);
    try {
      const res = await fetch('/api/admin/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete_visit',
          id: visitId,
        }),
      });
      const data = await res.json();
      if (data.success && data.summary) {
        setAnalytics(data.summary);
        setToast({ id: `toast-${Date.now()}`, text: 'Visit record deleted.' });
      }
    } catch {
      alert('Error deleting visit');
    } finally {
      setActionLoading(false);
    }
  };

  // Check existing session
  const checkSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/me');
      if (res.ok) {
        const meData = await res.json();
        setAuthenticated(true);
        if (meData.clientIp && meData.clientIp !== '127.0.0.1' && meData.clientIp !== '::1') {
          setCurrentDeviceIp(meData.clientIp);
        }
      } else {
        setAuthenticated(false);
      }
    } catch {
      setAuthenticated(false);
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [msgRes, anaRes] = await Promise.all([
        fetch('/api/admin/messages'),
        fetch('/api/admin/analytics'),
      ]);

      if (msgRes.ok) {
        const msgJson = await msgRes.json();
        setMessages(msgJson.messages || []);
      }
      if (anaRes.ok) {
        const anaJson = await anaRes.json();
        setAnalytics(anaJson.summary || null);
        if (anaJson.clientIp && anaJson.clientIp !== '127.0.0.1' && anaJson.clientIp !== '::1') {
          setCurrentDeviceIp(anaJson.clientIp);
        } else {
          // If on local dev/network, fetch public IP so user sees their actual device IP
          fetch('https://api.ipify.org?format=json')
            .then((r) => r.json())
            .then((data) => {
              if (data?.ip) setCurrentDeviceIp(data.ip);
            })
            .catch(() => {
              setCurrentDeviceIp(anaJson.clientIp || '127.0.0.1');
            });
        }
      }
    } catch (err) {
      console.error('Failed to load cockpit data:', err);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (authenticated) {
      loadDashboardData();
    }
  }, [authenticated, loadDashboardData]);

  // Login Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      setAuthenticated(true);
    } catch (err: any) {
      setLoginError(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  // Logout Handler
  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setPassword('');
  };

  // Message status toggle
  const handleStatusChange = async (id: string, newStatus: Message['status']) => {
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, status: newStatus } : m))
        );
      }
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  // Delete message with instant undo support
  const handleDeleteMessage = (msg: Message) => {
    // 1. Immediately remove from local state
    setMessages((prev) => prev.filter((m) => m.id !== msg.id));

    // 2. Trigger async delete
    fetch(`/api/admin/messages?id=${msg.id}`, {
      method: 'DELETE',
    }).catch((err) => {
      console.error('Delete message failed:', err);
    });

    // 3. Trigger 5-second undo toast
    setToast({
      id: `toast-${Date.now()}`,
      text: `Deleted message from "${msg.name}".`,
      actionText: 'Undo',
      duration: 5000,
      onAction: async () => {
        try {
          const res = await fetch('/api/admin/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'restore', message: msg }),
          });
          if (res.ok) {
            setMessages((prev) => [msg, ...prev]);
            setToast({
              id: `toast-${Date.now()}`,
              text: `Restored message from "${msg.name}".`,
              duration: 2500,
            });
          }
        } catch (err) {
          console.error('Failed to restore message:', err);
        }
      },
    });
  };

  // Reply Composer Handlers
  const handleOpenReply = (msg: Message) => {
    if (replyingToId === msg.id) {
      setReplyingToId(null);
    } else {
      setReplyingToId(msg.id);
      setReplySubject(`Re: ${msg.subject || 'Portfolio Inquiry'}`);
      setReplyText(`Hello ${msg.name},\n\nThank you for reaching out through my portfolio.\n\n`);
      setReplyFeedback(null);
    }
  };

  const handleSendReply = async (msg: Message) => {
    if (!replyText.trim()) return;
    setSendingReply(true);

    try {
      const res = await fetch('/api/admin/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageId: msg.id,
          toEmail: msg.email,
          toName: msg.name,
          subject: replySubject,
          replyMessage: replyText,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to dispatch reply');

      setReplyFeedback({ id: msg.id, text: data.message || '✓ Reply sent successfully via Nodemailer!' });
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, status: 'replied' } : m))
      );
      setTimeout(() => {
        setReplyingToId(null);
        setReplyFeedback(null);
      }, 2500);
    } catch (err: any) {
      alert(err.message || 'Failed to send reply');
    } finally {
      setSendingReply(false);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (messages.length === 0) return;
    const headers = ['Date', 'Name', 'Email', 'Subject', 'Location', 'IP', 'Status', 'Message'];
    const rows = messages.map((m) => [
      `"${new Date(m.createdAt).toLocaleString()}"`,
      `"${m.name.replace(/"/g, '""')}"`,
      `"${m.email}"`,
      `"${(m.subject || '').replace(/"/g, '""')}"`,
      `"${m.country}"`,
      `"${m.ip}"`,
      `"${m.status}"`,
      `"${m.message.replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `andualem_contact_messages_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered messages
  const filteredMessages = messages.filter((m) => {
    if (msgFilter === 'all') return true;
    return m.status === msgFilter;
  });

  // Filtered visits calculation
  const filteredVisits = (analytics?.recentVisits || []).filter((v) => {
    if (visitSearch) {
      const q = visitSearch.toLowerCase().trim();
      const match =
        v.ip.toLowerCase().includes(q) ||
        (v.city || '').toLowerCase().includes(q) ||
        v.country.toLowerCase().includes(q) ||
        v.device.toLowerCase().includes(q) ||
        v.browser.toLowerCase().includes(q) ||
        v.path.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (visitDeviceFilter !== 'all' && v.device !== visitDeviceFilter) {
      return false;
    }

    if (visitCountryFilter !== 'all' && v.country !== visitCountryFilter) {
      return false;
    }

    if (visitTimeFilter === 'today') {
      const todayUtc = new Date().toISOString().split('T')[0];
      const todayLocal = new Date().toLocaleDateString('en-CA');
      const vDateUtc = v.timestamp.split('T')[0];
      const vDateLocal = new Date(v.timestamp).toLocaleDateString('en-CA');
      if (vDateUtc !== todayUtc && vDateLocal !== todayLocal) return false;
    } else if (visitTimeFilter === '24h') {
      const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
      if (new Date(v.timestamp).getTime() < oneDayAgo) return false;
    } else if (visitTimeFilter === '7days') {
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      if (new Date(v.timestamp).getTime() < sevenDaysAgo) return false;
    } else if (visitTimeFilter === '30days') {
      const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
      if (new Date(v.timestamp).getTime() < thirtyDaysAgo) return false;
    }

    return true;
  });

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  // Auto-dismiss toast timer
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, toast.duration || 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Power-User Keyboard Shortcuts Hook
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is inside an input, textarea, or contentEditable
      const targetEl = e.target as HTMLElement;
      const tag = targetEl?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || targetEl?.isContentEditable) {
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setShowShortcutsModal((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        setShowShortcutsModal(false);
        setReplyingToId(null);
        return;
      }

      // Process message navigation if on messages tab
      if (activeTab === 'messages' && filteredMessages.length > 0) {
        if (e.key === 'j' || e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedMsgIndex((prev) => {
            const next = prev < filteredMessages.length - 1 ? prev + 1 : prev;
            const el = document.getElementById(`msg-card-${next}`);
            el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            return next;
          });
        } else if (e.key === 'k' || e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedMsgIndex((prev) => {
            const next = prev > 0 ? prev - 1 : 0;
            const el = document.getElementById(`msg-card-${next}`);
            el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            return next;
          });
        } else if (e.key === 'r') {
          if (selectedMsgIndex >= 0 && selectedMsgIndex < filteredMessages.length) {
            e.preventDefault();
            handleOpenReply(filteredMessages[selectedMsgIndex]);
          }
        } else if (e.key === 'e') {
          if (selectedMsgIndex >= 0 && selectedMsgIndex < filteredMessages.length) {
            e.preventDefault();
            const target = filteredMessages[selectedMsgIndex];
            handleStatusChange(target.id, target.status === 'read' ? 'unread' : 'read');
          }
        } else if (e.key === 'd') {
          if (selectedMsgIndex >= 0 && selectedMsgIndex < filteredMessages.length) {
            e.preventDefault();
            handleDeleteMessage(filteredMessages[selectedMsgIndex]);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, filteredMessages, selectedMsgIndex]);

  if (authenticated === null) {
    return (
      <div className={styles.adminContainer}>
        <div className={styles.authWrapper}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Checking authentication...
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // LOGIN SCREEN
  // -------------------------------------------------------------------------
  if (!authenticated) {
    return (
      <main className={styles.adminContainer}>
        <div className={styles.authWrapper}>
          <div className={styles.loginCard}>
            <div className={styles.loginHeader}>
              <h1 className={styles.loginTitle}>Admin Sign In</h1>
              <p className={styles.loginSubtitle}>
                Access the contact inbox, MongoDB storage, and visitor demographics.
              </p>
            </div>

            {loginError && <div className={styles.errorBanner}>{loginError}</div>}

            <form onSubmit={handleLogin} className={styles.loginForm}>
              <div className={styles.fieldGroup}>
                <label className={styles.label}>Admin Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.input}
                  placeholder="andualemgetachewg@gmail.com"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label}>Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={styles.input}
                  placeholder="••••••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary"
                style={{ width: '100%', marginTop: '6px' }}
              >
                {submitting ? 'Authenticating...' : 'Sign In to Cockpit'}
              </button>
            </form>

            <Link href="/" className={styles.backLink}>
              &larr; Return to Public Portfolio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // -------------------------------------------------------------------------
  // AUTHENTICATED COCKPIT DASHBOARD
  // -------------------------------------------------------------------------
  return (
    <main className={styles.adminContainer}>
      <div className={styles.dashboard}>
        {/* Cockpit Header */}
        <header className={styles.dashboardHeader}>
          <div>
            <div className={styles.cockpitTitleRow}>
              <h1 className={styles.cockpitTitle}>Andualem Telemetry Cockpit</h1>
              <span className={styles.dbBadge}>
                <span className={styles.dbDot}></span>
                MongoDB: andualemportfolio
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Connected Admin: {email}
            </p>
          </div>

          <div className={styles.headerActions}>
            <div
              className={styles.deviceIpBadge}
              title="Your current device public IP"
            >
              <span
                className={styles.deviceIpDot}
                style={{ background: currentDeviceIp ? '#10b981' : '#71717a' }}
              />
              <span>IP:</span>
              <strong style={{ color: '#ffffff' }}>
                {currentDeviceIp || 'Detecting...'}
              </strong>
            </div>

            <button
              onClick={async () => {
                const current = localStorage.getItem('andualem_ignore_analytics') === '1';
                if (current) {
                  localStorage.removeItem('andualem_ignore_analytics');
                  document.cookie = 'andualem_ignore_analytics=; path=/; max-age=0; SameSite=Lax';
                  setIsDeviceExcluded(false);
                  alert('This device will now be tracked in analytics.');
                } else {
                  // Register in MongoDB database + set permanent 10-year cookie and localStorage
                  try {
                    const res = await fetch('/api/admin/analytics', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ action: 'exclude_current_device' }),
                    });
                    const data = await res.json();
                    if (data.excludedIp) {
                      setCurrentDeviceIp(data.excludedIp);
                    }
                    if (data.summary) {
                      setAnalytics(data.summary);
                    }
                  } catch {}
                  localStorage.setItem('andualem_ignore_analytics', '1');
                  document.cookie = 'andualem_ignore_analytics=1; path=/; max-age=315360000; SameSite=Lax';
                  setIsDeviceExcluded(true);
                  alert('🛡️ Success: This device is now registered in MongoDB database as EXCLUDED.');
                }
              }}
              className={styles.navLinkBtn}
              style={{
                borderColor: isDeviceExcluded ? 'rgba(16, 185, 129, 0.4)' : 'var(--border)',
                color: isDeviceExcluded ? '#10b981' : 'var(--text-secondary)',
                background: isDeviceExcluded ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
              }}
              title="Toggle whether this device/phone visits are excluded from analytics"
            >
              {isDeviceExcluded ? '🛡️ This Device Excluded' : '⚠️ Exclude This Device'}
            </button>
            <button onClick={loadDashboardData} className={styles.navLinkBtn} title="Reload live data">
              {loadingData ? 'Syncing...' : 'Refresh ⟳'}
            </button>
            <Link href="/" target="_blank" className={styles.navLinkBtn}>
              View Live Site ↗
            </Link>
            <button onClick={handleLogout} className={styles.signOutBtn}>
              Sign Out
            </button>
          </div>
        </header>

        {/* Top KPIs */}
        <section className={styles.kpiGrid}>
          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Total Pageviews</span>
            <div className={styles.kpiValueRow}>
              <span className={styles.kpiValue}>{analytics?.totalViews ?? 0}</span>
            </div>
            <span className={styles.kpiSub}>
              Today: +{analytics?.todayViews ?? 0} views ({analytics?.todayUniqueVisitors ?? 0} unique)
            </span>
          </div>

          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Daily Unique Visitors</span>
            <div className={styles.kpiValueRow}>
              <span className={styles.kpiValue}>{analytics?.uniqueVisitors ?? 0}</span>
            </div>
            <span className={styles.kpiSub}>Unique visits per day (yesterday + today)</span>
          </div>

          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Contact Inquiries</span>
            <div className={styles.kpiValueRow}>
              <span className={styles.kpiValue}>{messages.length}</span>
              {unreadCount > 0 && <span className={styles.countBadge}>{unreadCount} unread</span>}
            </div>
            <span className={styles.kpiSub}>Stored directly in MongoDB</span>
          </div>

          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Primary Demographics</span>
            <div className={styles.kpiValueRow}>
              <span className={styles.kpiValue} style={{ fontSize: '1.4rem' }}>
                {analytics?.countries?.[0]?.country || 'Ethiopia'}
              </span>
            </div>
            <span className={styles.kpiSub}>
              {analytics?.countries?.[0]?.percentage || 100}% of portfolio traffic
            </span>
          </div>

          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Resume Downloads</span>
            <div className={styles.kpiValueRow}>
              <span className={styles.kpiValue}>
                {analytics?.clicks?.['resume_download'] || 0}
              </span>
            </div>
            <span className={styles.kpiSub}>Verified PDF CV requests</span>
          </div>
        </section>

        {/* Nav Tabs */}
        <nav className={styles.tabsBar}>
          <button
            onClick={() => setActiveTab('messages')}
            className={`${styles.tabBtn} ${activeTab === 'messages' ? styles.activeTabBtn : ''}`}
          >
            Contact Messages
            {unreadCount > 0 && <span className={styles.countBadge}>{unreadCount}</span>}
          </button>
          <button
            onClick={() => setActiveTab('demographics')}
            className={`${styles.tabBtn} ${activeTab === 'demographics' ? styles.activeTabBtn : ''}`}
          >
            Viewer Demographics & IPs
          </button>
          <button
            onClick={() => setActiveTab('telemetry')}
            className={`${styles.tabBtn} ${activeTab === 'telemetry' ? styles.activeTabBtn : ''}`}
          >
            Project Telemetry & Clicks
          </button>
        </nav>

        {/* TAB 1: MESSAGES INBOX */}
        {activeTab === 'messages' && (
          <section className={styles.tabContent}>
            <div className={styles.sectionHeaderRow}>
              <div className={styles.filterGroup}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Filter:</span>
                <button
                  onClick={() => setMsgFilter('all')}
                  className={`${styles.filterBtn} ${msgFilter === 'all' ? styles.activeFilterBtn : ''}`}
                >
                  All ({messages.length})
                </button>
                <button
                  onClick={() => setMsgFilter('unread')}
                  className={`${styles.filterBtn} ${msgFilter === 'unread' ? styles.activeFilterBtn : ''}`}
                >
                  Unread ({unreadCount})
                </button>
                <button
                  onClick={() => setMsgFilter('replied')}
                  className={`${styles.filterBtn} ${msgFilter === 'replied' ? styles.activeFilterBtn : ''}`}
                >
                  Replied ({messages.filter((m) => m.status === 'replied').length})
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowShortcutsModal(true)}
                  className={styles.shortcutsBtn}
                  title="View keyboard shortcuts (?)"
                >
                  ⌨ Shortcuts (?)
                </button>
                <button onClick={handleExportCSV} className={styles.exportBtn}>
                  Export to CSV
                </button>
              </div>
            </div>

            {filteredMessages.length === 0 ? (
              <div className={styles.emptyState}>No messages found under this filter.</div>
            ) : (
              <div className={styles.messagesList}>
                {filteredMessages.map((msg, index) => {
                  const isSelected = selectedMsgIndex === index;
                  return (
                    <article
                      key={msg.id}
                      id={`msg-card-${index}`}
                      onClick={() => setSelectedMsgIndex(index)}
                      className={`${styles.messageCard} ${msg.status === 'unread' ? styles.unreadCard : ''} ${isSelected ? styles.selectedCard : ''}`}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className={styles.msgTopRow}>
                        <div>
                          <span className={styles.msgSender}>{msg.name}</span>
                          <a href={`mailto:${msg.email}`} className={styles.msgEmail}>
                            {msg.email}
                          </a>
                        </div>
                        <div className={styles.msgMeta}>
                          <span className={styles.metaBadge}>{msg.country}</span>
                          <span className={styles.metaBadge}>{msg.ip}</span>
                          <span>{new Date(msg.createdAt).toLocaleDateString()} at {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>

                      <div className={styles.msgSubject}>
                        Subject: {msg.subject || 'Portfolio Inquiry'}
                      </div>

                      <div className={styles.msgBody}>{msg.message}</div>

                      <div className={styles.msgActionsRow}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenReply(msg);
                          }}
                          className={`${styles.actionBtn} ${replyingToId === msg.id ? styles.activeFilterBtn : ''}`}
                        >
                          ✉ {replyingToId === msg.id ? 'Close Reply' : 'Direct Reply (r)'}
                        </button>

                        <a
                          href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || 'Portfolio Inquiry')}&body=Hello ${encodeURIComponent(msg.name)},\n\nThank you for reaching out through my portfolio.\n\nBest regards,\nAndualem Getachew`}
                          className={styles.actionBtn}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusChange(msg.id, 'replied');
                          }}
                          title="Open external mail client"
                        >
                          External Mailto &nearr;
                        </a>

                        {msg.status !== 'read' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusChange(msg.id, 'read');
                            }}
                            className={styles.actionBtn}
                            title="Shortcut: e"
                          >
                            ✓ Mark as Read
                          </button>
                        )}

                        {msg.status === 'read' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusChange(msg.id, 'unread');
                            }}
                            className={styles.actionBtn}
                            title="Shortcut: e"
                          >
                            Mark Unread
                          </button>
                        )}

                        {msg.status !== 'replied' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusChange(msg.id, 'replied');
                            }}
                            className={styles.actionBtn}
                          >
                            Mark Replied
                          </button>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteMessage(msg);
                          }}
                          className={`${styles.actionBtn} ${styles.deleteBtn}`}
                          style={{ marginLeft: 'auto' }}
                          title="Delete message (Shortcut: d — has 5-second undo)"
                        >
                          ✕ Delete
                        </button>
                      </div>

                    {replyingToId === msg.id && (
                      <div className={styles.replyBox}>
                        <div className={styles.replyHeader}>
                          <span>Reply to: <strong>{msg.name}</strong> ({msg.email})</span>
                          {replyFeedback?.id === msg.id && (
                            <span className={styles.replySuccess}>{replyFeedback.text}</span>
                          )}
                        </div>
                        <input
                          type="text"
                          value={replySubject}
                          onChange={(e) => setReplySubject(e.target.value)}
                          className={styles.replyInput}
                          placeholder="Email Subject"
                        />
                        <textarea
                          rows={4}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className={styles.replyTextarea}
                          placeholder="Type your response to this inquiry..."
                        />
                        <div className={styles.replyActions}>
                          <button
                            type="button"
                            disabled={sendingReply}
                            onClick={() => handleSendReply(msg)}
                            className="btn-primary"
                            style={{ fontSize: '0.8rem', padding: '6px 14px' }}
                          >
                            {sendingReply ? 'Sending via Nodemailer...' : 'Send Email via Nodemailer ✉'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplyingToId(null)}
                            className={styles.actionBtn}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
            )}
          </section>
        )}

        {/* TAB 2: DEMOGRAPHICS & VIEWERS */}
        {activeTab === 'demographics' && (
          <section className={styles.tabContent}>
            <div className={styles.telemetryGrid}>
              {/* Countries Table */}
              <div className={styles.tableCard}>
                <h3 className={styles.sectionTitle} style={{ marginBottom: '14px' }}>
                  Audience by Country
                </h3>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th className={styles.th}>Country</th>
                      <th className={styles.th}>Code</th>
                      <th className={styles.th} style={{ textAlign: 'right' }}>Viewers</th>
                      <th className={styles.th} style={{ textAlign: 'right' }}>Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(analytics?.countries || []).map((c) => (
                      <tr key={c.country}>
                        <td className={styles.td}>
                          <strong>{c.country}</strong>
                          <div className={styles.barTrack}>
                            <div className={styles.barFill} style={{ width: `${c.percentage}%` }}></div>
                          </div>
                        </td>
                        <td className={styles.td} style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                          {c.code}
                        </td>
                        <td className={styles.td} style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                          {c.count}
                        </td>
                        <td className={styles.td} style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                          {c.percentage}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Devices & Browsers */}
              <div className={styles.tableCard}>
                <h3 className={styles.sectionTitle} style={{ marginBottom: '14px' }}>
                  Device & Browser Distribution
                </h3>
                <div style={{ marginBottom: '20px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Devices
                  </span>
                  <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
                    {Object.entries(analytics?.devices || {}).map(([dev, count]) => {
                      const total = analytics?.totalViews || 1;
                      const pct = Math.round((count / total) * 100);
                      return (
                        <div key={dev} style={{ flex: 1, background: 'var(--surface)', padding: '12px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{dev}</div>
                          <div style={{ fontSize: '1.3rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{pct}%</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{count} visits</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Browsers
                  </span>
                  <table className={styles.table} style={{ marginTop: '8px' }}>
                    <tbody>
                      {Object.entries(analytics?.browsers || {}).map(([b, count]) => (
                        <tr key={b}>
                          <td className={styles.td}>{b}</td>
                          <td className={styles.td} style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                            {count}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Excluded IPs Management Card */}
            <div className={styles.excludedIpsCard} style={{ marginTop: '16px' }}>
              <div className={styles.excludedIpsHeader}>
                <div>
                  <h4 style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 600, margin: 0 }}>
                    🛡️ Excluded IPs & Subnets Filter
                  </h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '4px 0 0 0' }}>
                    Visits from these IP addresses or subnets are excluded from analytics metrics and visitor counts.
                  </p>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newExcludeIpInput) {
                      handleExcludeIp(newExcludeIpInput, true);
                    }
                  }}
                  style={{ display: 'flex', gap: '8px' }}
                >
                  <input
                    type="text"
                    value={newExcludeIpInput}
                    onChange={(e) => setNewExcludeIpInput(e.target.value)}
                    placeholder="e.g. 196.188.12.84 or 196.188."
                    className={styles.filterInput}
                    style={{ minWidth: '180px', padding: '6px 10px', fontSize: '0.8rem' }}
                  />
                  <button
                    type="submit"
                    disabled={actionLoading || !newExcludeIpInput.trim()}
                    className={styles.rowActionBtn}
                    style={{ padding: '6px 12px', background: 'rgba(230, 51, 41, 0.15)', borderColor: 'rgba(230, 51, 41, 0.4)', color: '#ff6b6b' }}
                  >
                    + Exclude IP
                  </button>
                </form>
              </div>

              <div className={styles.excludedIpsList}>
                {(analytics?.excludedIps || []).length === 0 ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    No manual IPs excluded yet. You can exclude any IP below with 1 click.
                  </span>
                ) : (
                  (analytics?.excludedIps || []).map((exIp) => (
                    <span key={exIp} className={styles.excludedIpTag}>
                      {exIp}
                      <button
                        type="button"
                        onClick={() => handleRemoveExcludedIp(exIp)}
                        className={styles.removeIpBtn}
                        title="Remove IP from exclude list"
                      >
                        &times;
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Live Real-time Visitor Stream with Filter Controls */}
            <div className={styles.tableCard} style={{ marginTop: '16px' }}>
              <div className={styles.sectionHeaderRow} style={{ marginBottom: '14px' }}>
                <div>
                  <h3 className={styles.sectionTitle}>Live Visitor Activity Stream</h3>
                  <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    Showing {filteredVisits.length} of {analytics?.recentVisits?.length || 0} recorded visits
                  </span>
                </div>
              </div>

              {/* Filter Bar */}
              <div className={styles.filterBar}>
                <input
                  type="text"
                  value={visitSearch}
                  onChange={(e) => setVisitSearch(e.target.value)}
                  placeholder="🔍 Filter by IP, City, Country, or Page..."
                  className={styles.filterInput}
                />

                <select
                  value={visitDeviceFilter}
                  onChange={(e) => setVisitDeviceFilter(e.target.value as any)}
                  className={styles.filterSelect}
                >
                  <option value="all">All Devices</option>
                  <option value="Mobile">Mobile Only</option>
                  <option value="Desktop">Desktop Only</option>
                  <option value="Tablet">Tablet Only</option>
                </select>

                <select
                  value={visitCountryFilter}
                  onChange={(e) => setVisitCountryFilter(e.target.value)}
                  className={styles.filterSelect}
                >
                  <option value="all">All Countries</option>
                  {(analytics?.countries || []).map((c) => (
                    <option key={c.country} value={c.country}>
                      {c.country} ({c.count})
                    </option>
                  ))}
                </select>

                <select
                  value={visitTimeFilter}
                  onChange={(e) => setVisitTimeFilter(e.target.value as any)}
                  className={styles.filterSelect}
                >
                  <option value="30days">Last 30 Days (Fast Max)</option>
                  <option value="7days">Last 7 Days</option>
                  <option value="24h">Last 24 Hours</option>
                  <option value="today">Today Only</option>
                </select>

                {(visitSearch || visitDeviceFilter !== 'all' || visitCountryFilter !== 'all' || visitTimeFilter !== '30days') && (
                  <button
                    type="button"
                    onClick={() => {
                      setVisitSearch('');
                      setVisitDeviceFilter('all');
                      setVisitCountryFilter('all');
                      setVisitTimeFilter('30days');
                    }}
                    className={styles.filterResetBtn}
                  >
                    Reset Filters &times;
                  </button>
                )}
              </div>

              {filteredVisits.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No visits match the current filter criteria.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setVisitSearch('');
                      setVisitDeviceFilter('all');
                      setVisitCountryFilter('all');
                      setVisitTimeFilter('30days');
                    }}
                    style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th className={styles.th}>Time</th>
                        <th className={styles.th}>IP Address</th>
                        <th className={styles.th}>Location</th>
                        <th className={styles.th}>Device / OS</th>
                        <th className={styles.th}>Browser</th>
                        <th className={styles.th}>Path</th>
                        <th className={styles.th} style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredVisits.map((v) => (
                        <tr key={v.id}>
                          <td className={`${styles.td} ${styles.timeCell}`}>
                            {new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </td>
                          <td className={`${styles.td} ${styles.ipCell}`}>{v.ip}</td>
                          <td className={styles.td}>{v.city ? `${v.city}, ` : ''}{v.country}</td>
                          <td className={styles.td}>{v.device} &middot; {v.os}</td>
                          <td className={styles.td}>{v.browser}</td>
                          <td className={`${styles.td} ${styles.ipCell}`}>{v.path}</td>
                          <td className={styles.td} style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button
                                type="button"
                                onClick={() => handleExcludeIp(v.ip, true)}
                                className={`${styles.rowActionBtn} ${styles.rowActionDanger}`}
                                title={`Exclude IP ${v.ip} from all stats`}
                                disabled={actionLoading}
                              >
                                🛡️ Exclude IP
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteVisit(v.id)}
                                className={styles.rowActionBtn}
                                title="Delete this visit log entry"
                                disabled={actionLoading}
                              >
                                ✕ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 3: PROJECT TELEMETRY */}
        {activeTab === 'telemetry' && (
          <section className={styles.tabContent}>
            <div className={styles.sectionHeaderRow}>
              <h3 className={styles.sectionTitle}>Project & Direct Engagement Clicks</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Tracked clicks on live websites and external profiles
              </span>
            </div>

            <div className={styles.clicksGrid}>
              <div className={styles.clickCard}>
                <span className={styles.clickTarget}>cafeos.pro.et</span>
                <span className={styles.clickCount}>{analytics?.clicks?.['cafeos.pro.et'] || 0}</span>
                <span className={styles.clickSub}>CaféOS SaaS Website</span>
              </div>

              <div className={styles.clickCard}>
                <span className={styles.clickTarget}>bishoftuhub.pro.et</span>
                <span className={styles.clickCount}>{analytics?.clicks?.['bishoftuhub.pro.et'] || 0}</span>
                <span className={styles.clickSub}>Bishoftu Hub Marketplace</span>
              </div>

              <div className={styles.clickCard}>
                <span className={styles.clickTarget}>cvmaker.pro.et</span>
                <span className={styles.clickCount}>{analytics?.clicks?.['cvmaker.pro.et'] || 0}</span>
                <span className={styles.clickSub}>CV Studio (AndiCV)</span>
              </div>

              <div className={styles.clickCard}>
                <span className={styles.clickTarget}>github_profile</span>
                <span className={styles.clickCount}>{analytics?.clicks?.['github_profile'] || 0}</span>
                <span className={styles.clickSub}>andi-gech Repositories</span>
              </div>

              <div className={styles.clickCard}>
                <span className={styles.clickTarget}>email_direct</span>
                <span className={styles.clickCount}>{analytics?.clicks?.['email_direct'] || 0}</span>
                <span className={styles.clickSub}>mailto: click-throughs</span>
              </div>

              <div className={styles.clickCard}>
                <span className={styles.clickTarget}>phone_direct</span>
                <span className={styles.clickCount}>{analytics?.clicks?.['phone_direct'] || 0}</span>
                <span className={styles.clickSub}>tel: direct calls</span>
              </div>

              <div className={styles.clickCard}>
                <span className={styles.clickTarget}>resume_download</span>
                <span className={styles.clickCount}>{analytics?.clicks?.['resume_download'] || 0}</span>
                <span className={styles.clickSub}>PDF CV downloads</span>
              </div>
            </div>

            <div className={styles.tableCard} style={{ marginTop: '16px' }}>
              <h3 className={styles.sectionTitle} style={{ marginBottom: '10px' }}>
                System Architecture & Database Health
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', fontSize: '0.85rem' }}>
                <div style={{ background: 'var(--surface)', padding: '14px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                  <div style={{ color: 'var(--text-muted)' }}>Database Provider</div>
                  <div style={{ color: '#ffffff', fontWeight: 600, marginTop: '4px' }}>MongoDB Atlas Cluster0</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>Database: andualemportfolio</div>
                </div>
                <div style={{ background: 'var(--surface)', padding: '14px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                  <div style={{ color: 'var(--text-muted)' }}>Collections In Use</div>
                  <div style={{ color: '#ffffff', fontWeight: 600, marginTop: '4px' }}>messages, visits, clicks</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>Auto-synced with indexes</div>
                </div>
                <div style={{ background: 'var(--surface)', padding: '14px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                  <div style={{ color: 'var(--text-muted)' }}>Framework & Node</div>
                  <div style={{ color: '#ffffff', fontWeight: 600, marginTop: '4px' }}>Next.js 16 + React 19</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>Turbopack enabled</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Floating Undo Toast Notification */}
        {toast && (
          <div className={styles.toastContainer}>
            <div className={styles.toastCard}>
              <span className={styles.toastText}>{toast.text}</span>
              {toast.actionText && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    setToast(null);
                  }}
                  className={styles.toastUndoBtn}
                >
                  {toast.actionText}
                </button>
              )}
              <button
                type="button"
                onClick={() => setToast(null)}
                className={styles.toastCloseBtn}
                title="Dismiss"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Keyboard Shortcuts Modal */}
        {showShortcutsModal && (
          <div
            className={styles.shortcutsModalOverlay}
            onClick={() => setShowShortcutsModal(false)}
          >
            <div
              className={styles.shortcutsModal}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.shortcutsModalHeader}>
                <h3 className={styles.shortcutsModalTitle}>⌨ Keyboard Shortcuts</h3>
                <button
                  type="button"
                  onClick={() => setShowShortcutsModal(false)}
                  className={styles.toastCloseBtn}
                  title="Close modal (Esc)"
                >
                  ✕
                </button>
              </div>

              <div className={styles.shortcutsList}>
                <div className={styles.shortcutRow}>
                  <span>Select next message</span>
                  <div><kbd className={styles.kbdKey}>j</kbd> or <kbd className={styles.kbdKey}>↓</kbd></div>
                </div>
                <div className={styles.shortcutRow}>
                  <span>Select previous message</span>
                  <div><kbd className={styles.kbdKey}>k</kbd> or <kbd className={styles.kbdKey}>↑</kbd></div>
                </div>
                <div className={styles.shortcutRow}>
                  <span>Open direct reply composer</span>
                  <kbd className={styles.kbdKey}>r</kbd>
                </div>
                <div className={styles.shortcutRow}>
                  <span>Toggle Read / Unread status</span>
                  <kbd className={styles.kbdKey}>e</kbd>
                </div>
                <div className={styles.shortcutRow}>
                  <span>Delete message (with 5s undo)</span>
                  <kbd className={styles.kbdKey}>d</kbd>
                </div>
                <div className={styles.shortcutRow}>
                  <span>Close reply box / modal</span>
                  <kbd className={styles.kbdKey}>Esc</kbd>
                </div>
                <div className={styles.shortcutRow}>
                  <span>Toggle shortcuts reference</span>
                  <kbd className={styles.kbdKey}>?</kbd>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
