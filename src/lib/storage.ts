import fs from 'fs';
import path from 'path';
import { getDb } from './mongodb';

export interface MessageRecord {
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

export interface VisitRecord {
  id: string;
  timestamp: string;
  ip: string;
  country: string;
  countryCode: string;
  city?: string;
  device: 'Desktop' | 'Mobile' | 'Tablet';
  browser: string;
  os: string;
  path: string;
  referrer?: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const VISITS_FILE = path.join(DATA_DIR, 'visits.json');
const CLICKS_FILE = path.join(DATA_DIR, 'clicks.json');
const EXCLUDED_IPS_FILE = path.join(DATA_DIR, 'excluded_ips.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function initLocalSeedData() {
  ensureDataDir();

  if (!fs.existsSync(MESSAGES_FILE)) {
    const initialMessages: MessageRecord[] = [
      {
        id: 'msg-seed-1',
        name: 'Dawit Bekele',
        email: 'dawit.bekele@innovateethio.com',
        message: 'Hello Andualem, saw your Bishoftu Hub and CaféOS platforms. We are launching a hospitality venture and would love to consult with you on architectural setup.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
        ip: '196.188.241.12',
        country: 'Ethiopia',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0',
        status: 'unread',
      },
      {
        id: 'msg-seed-2',
        name: 'Sarah Jenkins',
        email: 'sjenkins@techrecruiter.co.uk',
        message: 'Impressive fullstack portfolio and exit exam distinction! Are you open to remote distributed systems engineering opportunities?',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
        ip: '86.14.120.44',
        country: 'United Kingdom',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15',
        status: 'read',
      },
    ];
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(initialMessages, null, 2), 'utf-8');
  }

  if (!fs.existsSync(VISITS_FILE)) {
    const initialVisits: VisitRecord[] = [
      {
        id: 'vis-1',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        ip: '196.188.12.84',
        country: 'Ethiopia',
        countryCode: 'ET',
        city: 'Addis Ababa',
        device: 'Desktop',
        browser: 'Chrome',
        os: 'Windows 11',
        path: '/',
        referrer: 'Direct',
      },
      {
        id: 'vis-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        ip: '196.189.201.55',
        country: 'Ethiopia',
        countryCode: 'ET',
        city: 'Bishoftu',
        device: 'Mobile',
        browser: 'Safari',
        os: 'iOS',
        path: '/#projects',
        referrer: 'https://linkedin.com',
      },
      {
        id: 'vis-3',
        timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        ip: '52.90.142.11',
        country: 'United States',
        countryCode: 'US',
        city: 'Ashburn',
        device: 'Desktop',
        browser: 'Firefox',
        os: 'Linux',
        path: '/',
        referrer: 'https://github.com/andi-gech',
      },
      {
        id: 'vis-4',
        timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
        ip: '82.165.197.1',
        country: 'Germany',
        countryCode: 'DE',
        city: 'Frankfurt',
        device: 'Desktop',
        browser: 'Chrome',
        os: 'macOS',
        path: '/#projects',
        referrer: 'https://t.me',
      },
      {
        id: 'vis-5',
        timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
        ip: '105.163.2.14',
        country: 'Kenya',
        countryCode: 'KE',
        city: 'Nairobi',
        device: 'Mobile',
        browser: 'Chrome Mobile',
        os: 'Android',
        path: '/',
        referrer: 'Direct',
      },
      {
        id: 'vis-6',
        timestamp: new Date(Date.now() - 1000 * 60 * 520).toISOString(),
        ip: '196.188.44.102',
        country: 'Ethiopia',
        countryCode: 'ET',
        city: 'Addis Ababa',
        device: 'Desktop',
        browser: 'Edge',
        os: 'Windows 10',
        path: '/#contact',
        referrer: 'Direct',
      },
    ];
    fs.writeFileSync(VISITS_FILE, JSON.stringify(initialVisits, null, 2), 'utf-8');
  }

  if (!fs.existsSync(CLICKS_FILE)) {
    const initialClicks: Record<string, number> = {
      'cafeos.pro.et': 34,
      'bishoftuhub.pro.et': 52,
      'cvmaker.pro.et': 28,
      'github_profile': 61,
      'email_direct': 19,
      'phone_direct': 14,
    };
    fs.writeFileSync(CLICKS_FILE, JSON.stringify(initialClicks, null, 2), 'utf-8');
  }
}

// -----------------------------------------------------------------------
// MESSAGES API (MongoDB with local fallback)
// -----------------------------------------------------------------------

export async function getMessages(): Promise<MessageRecord[]> {
  try {
    const db = await getDb();
    if (db) {
      const docs = await db
        .collection('messages')
        .find({})
        .sort({ createdAt: -1 })
        .toArray();
      return docs.map((doc: any) => ({
        id: doc._id ? doc._id.toString() : doc.id,
        name: doc.name,
        email: doc.email,
        message: doc.message,
        subject: doc.subject,
        createdAt: doc.createdAt,
        ip: doc.ip || '127.0.0.1',
        country: doc.country || 'Unknown',
        userAgent: doc.userAgent || '',
        status: doc.status || 'unread',
      }));
    }
  } catch (err) {
    console.warn('[MongoDB getMessages error, falling back to local file]:', err);
  }

  // Local fallback
  initLocalSeedData();
  try {
    const raw = fs.readFileSync(MESSAGES_FILE, 'utf-8');
    const parsed: MessageRecord[] = JSON.parse(raw);
    return parsed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    return [];
  }
}

export async function addMessage(entry: {
  name: string;
  email: string;
  message: string;
  subject?: string;
  ip?: string;
  country?: string;
  userAgent?: string;
}): Promise<MessageRecord> {
  const newMsg: MessageRecord = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: entry.name,
    email: entry.email,
    message: entry.message,
    subject: entry.subject || 'Portfolio Inquiry',
    createdAt: new Date().toISOString(),
    ip: entry.ip || '127.0.0.1',
    country: entry.country || 'Unknown',
    userAgent: entry.userAgent || '',
    status: 'unread',
  };

  try {
    const db = await getDb();
    if (db) {
      await db.collection('messages').insertOne({
        ...newMsg,
        _id: newMsg.id as any,
      });
      return newMsg;
    }
  } catch (err) {
    console.warn('[MongoDB addMessage error, falling back to local file]:', err);
  }

  // Local file sync
  initLocalSeedData();
  const messages = await getMessages();
  messages.unshift(newMsg);
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf-8');
  return newMsg;
}

export async function updateMessageStatus(id: string, status: MessageRecord['status']): Promise<boolean> {
  try {
    const db = await getDb();
    if (db) {
      const res = await db.collection('messages').updateOne(
        { $or: [{ _id: id as any }, { id }] },
        { $set: { status } }
      );
      if (res.matchedCount > 0) return true;
    }
  } catch (err) {
    console.warn('[MongoDB updateMessageStatus error, falling back to local file]:', err);
  }

  // Local fallback
  initLocalSeedData();
  const messages = await getMessages();
  const target = messages.find((m) => m.id === id);
  if (!target) return false;
  target.status = status;
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf-8');
  return true;
}

export async function deleteMessage(id: string): Promise<boolean> {
  try {
    const db = await getDb();
    if (db) {
      const res = await db.collection('messages').deleteOne({
        $or: [{ _id: id as any }, { id }],
      });
      if (res.deletedCount > 0) return true;
    }
  } catch (err) {
    console.warn('[MongoDB deleteMessage error, falling back to local file]:', err);
  }

  // Local fallback
  initLocalSeedData();
  const messages = await getMessages();
  const filtered = messages.filter((m) => m.id !== id);
  if (filtered.length === messages.length) return false;
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(filtered, null, 2), 'utf-8');
  return true;
}

export async function restoreMessage(msg: MessageRecord): Promise<boolean> {
  try {
    const db = await getDb();
    if (db) {
      await db.collection('messages').updateOne(
        { $or: [{ _id: msg.id as any }, { id: msg.id }] },
        { $set: { ...msg, _id: msg.id as any } },
        { upsert: true }
      );
      return true;
    }
  } catch (err) {
    console.warn('[MongoDB restoreMessage error, falling back to local file]:', err);
  }

  initLocalSeedData();
  const messages = await getMessages();
  const exists = messages.some((m) => m.id === msg.id);
  if (!exists) {
    messages.unshift(msg);
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf-8');
  }
  return true;
}

// -----------------------------------------------------------------------
// VISITS & TELEMETRY API (MongoDB with local fallback)
// -----------------------------------------------------------------------

export async function getVisits(): Promise<VisitRecord[]> {
  try {
    const db = await getDb();
    if (db) {
      const docs = await db
        .collection('visits')
        .find({})
        .sort({ timestamp: -1 })
        .limit(1000)
        .toArray();
      return docs.map((doc: any) => ({
        id: doc._id ? doc._id.toString() : doc.id,
        timestamp: doc.timestamp,
        ip: doc.ip,
        country: doc.country || 'Ethiopia',
        countryCode: doc.countryCode || 'ET',
        city: doc.city || 'Addis Ababa',
        device: doc.device || 'Desktop',
        browser: doc.browser || 'Chrome',
        os: doc.os || 'Windows',
        path: doc.path || '/',
        referrer: doc.referrer || 'Direct',
      }));
    }
  } catch (err) {
    console.warn('[MongoDB getVisits error, falling back to local file]:', err);
  }

  // Local fallback
  initLocalSeedData();
  try {
    const raw = fs.readFileSync(VISITS_FILE, 'utf-8');
    const parsed: VisitRecord[] = JSON.parse(raw);
    return parsed.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch {
    return [];
  }
}

export async function getExcludedIps(): Promise<string[]> {
  try {
    const db = await getDb();
    if (db) {
      const docs = await db.collection('excluded_ips').find({}).toArray();
      return docs.map((d: any) => d.ip);
    }
  } catch (err) {
    console.warn('[MongoDB getExcludedIps error, falling back to local file]:', err);
  }

  ensureDataDir();
  try {
    if (fs.existsSync(EXCLUDED_IPS_FILE)) {
      return JSON.parse(fs.readFileSync(EXCLUDED_IPS_FILE, 'utf-8'));
    }
  } catch {}
  return [];
}

export async function addExcludedIp(rawIp: string): Promise<string[]> {
  const ip = rawIp.trim();
  if (!ip) return await getExcludedIps();

  try {
    const db = await getDb();
    if (db) {
      await db.collection('excluded_ips').updateOne(
        { ip },
        { $set: { ip, addedAt: new Date().toISOString() } },
        { upsert: true }
      );
      return await getExcludedIps();
    }
  } catch (err) {
    console.warn('[MongoDB addExcludedIp error]:', err);
  }

  ensureDataDir();
  const current = await getExcludedIps();
  if (!current.includes(ip)) {
    current.push(ip);
    fs.writeFileSync(EXCLUDED_IPS_FILE, JSON.stringify(current, null, 2), 'utf-8');
  }
  return current;
}

export async function removeExcludedIp(rawIp: string): Promise<string[]> {
  const ip = rawIp.trim();
  try {
    const db = await getDb();
    if (db) {
      await db.collection('excluded_ips').deleteOne({ ip });
      return await getExcludedIps();
    }
  } catch (err) {
    console.warn('[MongoDB removeExcludedIp error]:', err);
  }

  ensureDataDir();
  const current = await getExcludedIps();
  const filtered = current.filter((x) => x !== ip);
  fs.writeFileSync(EXCLUDED_IPS_FILE, JSON.stringify(filtered, null, 2), 'utf-8');
  return filtered;
}

export async function deleteVisit(id: string): Promise<boolean> {
  try {
    const db = await getDb();
    if (db) {
      const res = await db.collection('visits').deleteOne({
        $or: [{ _id: id as any }, { id }],
      });
      if (res.deletedCount > 0) return true;
    }
  } catch (err) {
    console.warn('[MongoDB deleteVisit error]:', err);
  }

  initLocalSeedData();
  const visits = await getVisits();
  const filtered = visits.filter((v) => v.id !== id);
  if (filtered.length === visits.length) return false;
  fs.writeFileSync(VISITS_FILE, JSON.stringify(filtered, null, 2), 'utf-8');
  return true;
}

export async function deleteVisitsByIp(rawIp: string): Promise<number> {
  const ip = rawIp.trim();
  let count = 0;
  try {
    const db = await getDb();
    if (db) {
      const res = await db.collection('visits').deleteMany({
        $or: [{ ip }, { ip: { $regex: `^${ip.replace('.', '\\.')}` } }],
      });
      count = res.deletedCount || 0;
      return count;
    }
  } catch (err) {
    console.warn('[MongoDB deleteVisitsByIp error]:', err);
  }

  initLocalSeedData();
  const visits = await getVisits();
  const filtered = visits.filter((v) => v.ip !== ip && !v.ip.startsWith(ip));
  count = visits.length - filtered.length;
  fs.writeFileSync(VISITS_FILE, JSON.stringify(filtered, null, 2), 'utf-8');
  return count;
}

export async function recordVisit(entry: {
  ip: string;
  country?: string;
  countryCode?: string;
  city?: string;
  device?: 'Desktop' | 'Mobile' | 'Tablet';
  browser?: string;
  os?: string;
  path?: string;
  referrer?: string;
}): Promise<VisitRecord> {
  // Check if IP is in excluded list
  const excludedIps = await getExcludedIps();
  if (excludedIps.some((ex) => entry.ip === ex || entry.ip.startsWith(ex))) {
    return {
      id: 'ignored',
      timestamp: new Date().toISOString(),
      ip: entry.ip,
      country: entry.country || 'Excluded',
      countryCode: 'EX',
      device: entry.device || 'Desktop',
      browser: entry.browser || 'Excluded',
      os: entry.os || 'Excluded',
      path: entry.path || '/',
    };
  }

  const newVisit: VisitRecord = {
    id: `vis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    ip: entry.ip,
    country: entry.country || 'Ethiopia',
    countryCode: entry.countryCode || 'ET',
    city: entry.city || 'Addis Ababa',
    device: entry.device || 'Desktop',
    browser: entry.browser || 'Chrome',
    os: entry.os || 'Windows',
    path: entry.path || '/',
    referrer: entry.referrer || 'Direct',
  };

  try {
    const db = await getDb();
    if (db) {
      await db.collection('visits').insertOne({
        ...newVisit,
        _id: newVisit.id as any,
      });
      return newVisit;
    }
  } catch (err) {
    console.warn('[MongoDB recordVisit error, falling back to local file]:', err);
  }

  // Local fallback
  initLocalSeedData();
  const visits = await getVisits();
  visits.unshift(newVisit);
  if (visits.length > 1000) visits.length = 1000;
  fs.writeFileSync(VISITS_FILE, JSON.stringify(visits, null, 2), 'utf-8');
  return newVisit;
}

// -----------------------------------------------------------------------
// CLICKS API (MongoDB with local fallback)
// -----------------------------------------------------------------------

export async function recordClick(target: string): Promise<Record<string, number>> {
  try {
    const db = await getDb();
    if (db) {
      await db.collection('clicks').updateOne(
        { target },
        { $inc: { count: 1 }, $set: { lastClickedAt: new Date().toISOString() } },
        { upsert: true }
      );
      return await getClicks();
    }
  } catch (err) {
    console.warn('[MongoDB recordClick error, falling back to local file]:', err);
  }

  initLocalSeedData();
  let clicks: Record<string, number> = {};
  try {
    clicks = JSON.parse(fs.readFileSync(CLICKS_FILE, 'utf-8'));
  } catch {
    clicks = {};
  }
  clicks[target] = (clicks[target] || 0) + 1;
  fs.writeFileSync(CLICKS_FILE, JSON.stringify(clicks, null, 2), 'utf-8');
  return clicks;
}

export async function getClicks(): Promise<Record<string, number>> {
  try {
    const db = await getDb();
    if (db) {
      const docs = await db.collection('clicks').find({}).toArray();
      const result: Record<string, number> = {};
      for (const d of docs) {
        result[d.target] = d.count || 0;
      }
      return result;
    }
  } catch (err) {
    console.warn('[MongoDB getClicks error, falling back to local file]:', err);
  }

  initLocalSeedData();
  try {
    return JSON.parse(fs.readFileSync(CLICKS_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

// -----------------------------------------------------------------------
// AGGREGATED DEMOGRAPHICS & TELEMETRY SUMMARY
// -----------------------------------------------------------------------

export async function getDemographicsSummary() {
  const rawVisits = await getVisits();
  const messages = await getMessages();
  const clicks = await getClicks();
  const excludedIps = await getExcludedIps();

  // Filter out any visits from excluded IPs or subnets
  const visits = rawVisits.filter(
    (v) => !excludedIps.some((ex) => v.ip === ex || v.ip.startsWith(ex))
  );

  const totalViews = visits.length;
  const uniqueIps = new Set(visits.map((v) => v.ip)).size;

  // Today's views
  const todayStr = new Date().toISOString().split('T')[0];
  const todayViews = visits.filter((v) => v.timestamp.startsWith(todayStr)).length;

  // Countries aggregation
  const countryCounts: Record<string, { count: number; code: string }> = {};
  for (const v of visits) {
    const name = v.country || 'Unknown';
    if (!countryCounts[name]) {
      countryCounts[name] = { count: 0, code: v.countryCode || 'UN' };
    }
    countryCounts[name].count += 1;
  }

  const countries = Object.entries(countryCounts)
    .map(([country, data]) => ({
      country,
      code: data.code,
      count: data.count,
      percentage: Math.round((data.count / (totalViews || 1)) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  // Devices aggregation
  const deviceCounts: Record<string, number> = { Desktop: 0, Mobile: 0, Tablet: 0 };
  for (const v of visits) {
    if (deviceCounts[v.device] !== undefined) {
      deviceCounts[v.device] += 1;
    } else {
      deviceCounts.Desktop += 1;
    }
  }

  // Browsers aggregation
  const browserCounts: Record<string, number> = {};
  for (const v of visits) {
    const b = v.browser || 'Other';
    browserCounts[b] = (browserCounts[b] || 0) + 1;
  }

  const unreadMessagesCount = messages.filter((m) => m.status === 'unread').length;

  return {
    totalViews,
    uniqueVisitors: uniqueIps,
    todayViews,
    totalMessages: messages.length,
    unreadMessages: unreadMessagesCount,
    countries,
    devices: deviceCounts,
    browsers: browserCounts,
    recentVisits: visits.slice(0, 100),
    clicks,
    excludedIps,
    storageType: (await getDb()) ? 'MongoDB' : 'Local File Store (MongoDB ready upon MONGODB_URI entry)',
  };
}
