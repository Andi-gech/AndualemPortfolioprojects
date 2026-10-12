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
  lastReplyPreview?: string;
  repliedAt?: string;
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

// -----------------------------------------------------------------------
// MESSAGES API (Direct Pure MongoDB)
// -----------------------------------------------------------------------

export async function getMessages(): Promise<MessageRecord[]> {
  try {
    const db = await getDb();
    if (!db) return [];

    const docs = await db
      .collection('messages')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return docs.map((doc: any) => ({
      id: doc._id ? doc._id.toString() : doc.id,
      name: doc.name || 'Anonymous',
      email: doc.email || '',
      message: doc.message || '',
      subject: doc.subject || 'Portfolio Inquiry',
      createdAt: doc.createdAt || new Date().toISOString(),
      ip: doc.ip || '',
      country: doc.country || 'Unknown',
      userAgent: doc.userAgent || '',
      status: doc.status || 'unread',
      lastReplyPreview: doc.lastReplyPreview,
      repliedAt: doc.repliedAt,
    }));
  } catch (err) {
    console.error('[MongoDB getMessages error]:', err);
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
    ip: entry.ip || '',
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
    }
  } catch (err) {
    console.error('[MongoDB addMessage error]:', err);
  }

  return newMsg;
}

export async function updateMessageStatus(id: string, status: MessageRecord['status']): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) return false;

    const res = await db.collection('messages').updateOne(
      { $or: [{ _id: id as any }, { id }] },
      { $set: { status } }
    );
    return res.matchedCount > 0;
  } catch (err) {
    console.error('[MongoDB updateMessageStatus error]:', err);
    return false;
  }
}

export async function deleteMessage(id: string): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) return false;

    const res = await db.collection('messages').deleteOne({
      $or: [{ _id: id as any }, { id }],
    });
    return (res.deletedCount || 0) > 0;
  } catch (err) {
    console.error('[MongoDB deleteMessage error]:', err);
    return false;
  }
}

export async function restoreMessage(msg: MessageRecord): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) return false;

    await db.collection('messages').updateOne(
      { $or: [{ _id: msg.id as any }, { id: msg.id }] },
      { $set: { ...msg, _id: msg.id as any } },
      { upsert: true }
    );
    return true;
  } catch (err) {
    console.error('[MongoDB restoreMessage error]:', err);
    return false;
  }
}

// -----------------------------------------------------------------------
// EXCLUDED IPS API (Direct Pure MongoDB)
// -----------------------------------------------------------------------

export async function getExcludedIps(): Promise<string[]> {
  try {
    const db = await getDb();
    if (!db) return [];

    const docs = await db.collection('excluded_ips').find({}).toArray();
    return docs.map((d: any) => d.ip).filter(Boolean);
  } catch (err) {
    console.error('[MongoDB getExcludedIps error]:', err);
    return [];
  }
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
      // Automatically purge existing visits from this IP to clean analytics immediately
      await db.collection('visits').deleteMany({
        $or: [{ ip }, { ip: { $regex: `^${ip.replace('.', '\\.')}` } }],
      });
      return await getExcludedIps();
    }
  } catch (err) {
    console.error('[MongoDB addExcludedIp error]:', err);
  }

  return await getExcludedIps();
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
    console.error('[MongoDB removeExcludedIp error]:', err);
  }

  return await getExcludedIps();
}

// -----------------------------------------------------------------------
// VISITS & TELEMETRY API (Direct Pure MongoDB, Fast Capped Window)
// -----------------------------------------------------------------------

export async function getVisits(limit = 200, days = 30): Promise<VisitRecord[]> {
  try {
    const db = await getDb();
    if (!db) return [];

    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    const docs = await db
      .collection('visits')
      .find({ timestamp: { $gte: cutoffDate } })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();

    return docs.map((doc: any) => ({
      id: doc._id ? doc._id.toString() : doc.id,
      timestamp: doc.timestamp,
      ip: doc.ip,
      country: doc.country || 'Unknown',
      countryCode: doc.countryCode || '',
      city: doc.city || '',
      device: doc.device || 'Desktop',
      browser: doc.browser || 'Other',
      os: doc.os || 'Other',
      path: doc.path || '/',
      referrer: doc.referrer || 'Direct',
    }));
  } catch (err) {
    console.error('[MongoDB getVisits error]:', err);
    return [];
  }
}

export async function deleteVisit(id: string): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) return false;

    const res = await db.collection('visits').deleteOne({
      $or: [{ _id: id as any }, { id }],
    });
    return (res.deletedCount || 0) > 0;
  } catch (err) {
    console.error('[MongoDB deleteVisit error]:', err);
    return false;
  }
}

export async function deleteVisitsByIp(rawIp: string): Promise<number> {
  const ip = rawIp.trim();
  try {
    const db = await getDb();
    if (!db) return 0;

    const res = await db.collection('visits').deleteMany({
      $or: [{ ip }, { ip: { $regex: `^${ip.replace('.', '\\.')}` } }],
    });
    return res.deletedCount || 0;
  } catch (err) {
    console.error('[MongoDB deleteVisitsByIp error]:', err);
    return 0;
  }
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
}): Promise<VisitRecord | null> {
  if (!entry.ip) return null;

  try {
    const db = await getDb();
    if (!db) return null;

    // Fast check if IP is in excluded list (exact match)
    const cleanIp = entry.ip.trim();
    const excludedDoc = await db.collection('excluded_ips').findOne({ ip: cleanIp });

    if (excludedDoc) {
      return null;
    }

    const newVisit: VisitRecord = {
      id: `vis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ip: cleanIp,
      country: entry.country || 'Unknown',
      countryCode: entry.countryCode || '',
      city: entry.city || '',
      device: entry.device || 'Desktop',
      browser: entry.browser || 'Other',
      os: entry.os || 'Other',
      path: entry.path || '/',
      referrer: entry.referrer || 'Direct',
    };

    await db.collection('visits').insertOne({
      ...newVisit,
      _id: newVisit.id as any,
    });

    return newVisit;
  } catch (err) {
    console.error('[MongoDB recordVisit error]:', err);
    return null;
  }
}

// -----------------------------------------------------------------------
// CLICKS API (Direct Pure MongoDB)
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
    console.error('[MongoDB recordClick error]:', err);
  }
  return {};
}

export async function getClicks(): Promise<Record<string, number>> {
  try {
    const db = await getDb();
    if (!db) return {};

    const docs = await db.collection('clicks').find({}).toArray();
    const result: Record<string, number> = {};
    for (const d of docs) {
      result[d.target] = d.count || 0;
    }
    return result;
  } catch (err) {
    console.error('[MongoDB getClicks error]:', err);
    return {};
  }
}

// -----------------------------------------------------------------------
// AGGREGATED DEMOGRAPHICS & TELEMETRY SUMMARY (Optimized Fast MongoDB Window)
// -----------------------------------------------------------------------

export async function getDemographicsSummary(days = 30) {
  try {
    const db = await getDb();
    if (!db) {
      return {
        totalViews: 0,
        uniqueVisitors: 0,
        todayViews: 0,
        totalMessages: 0,
        unreadMessages: 0,
        countries: [],
        devices: { Desktop: 0, Mobile: 0, Tablet: 0 },
        browsers: {},
        recentVisits: [],
        clicks: {},
        excludedIps: [],
        storageType: 'MongoDB (Disconnected)',
      };
    }

    const cutoffIso = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    const todayStr = new Date().toISOString().split('T')[0];

    // Parallel fetch for optimum query speed
    const [excludedIps, messages, clicks, recentVisits] = await Promise.all([
      getExcludedIps(),
      getMessages(),
      getClicks(),
      getVisits(200, days),
    ]);

    // Filter out any excluded IPs
    const visits = recentVisits.filter(
      (v) => !excludedIps.some((ex) => v.ip === ex || v.ip.startsWith(ex))
    );

    const totalViews = visits.length;

    // Unique per day: if someone visits yesterday and today, both days count as unique!
    // Key is `YYYY-MM-DD_IP`
    const dailyUniqueSet = new Set(
      visits.map((v) => `${v.timestamp.slice(0, 10)}_${v.ip}`)
    );
    const dailyUniqueCount = dailyUniqueSet.size;

    // Today / Last 24 Hours visits & uniques
    const last24hIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const todayVisits = visits.filter(
      (v) => v.timestamp.slice(0, 10) === todayStr || v.timestamp >= last24hIso
    );
    const todayViews = todayVisits.length;
    const todayUniqueVisitors = new Set(todayVisits.map((v) => v.ip)).size;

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
      uniqueVisitors: dailyUniqueCount,
      todayViews,
      todayUniqueVisitors,
      totalMessages: messages.length,
      unreadMessages: unreadMessagesCount,
      countries,
      devices: deviceCounts,
      browsers: browserCounts,
      recentVisits: visits.slice(0, 100),
      clicks,
      excludedIps,
      storageType: 'MongoDB Atlas (andualemportfolio)',
    };
  } catch (err) {
    console.error('[MongoDB getDemographicsSummary error]:', err);
    return {
      totalViews: 0,
      uniqueVisitors: 0,
      todayViews: 0,
      totalMessages: 0,
      unreadMessages: 0,
      countries: [],
      devices: { Desktop: 0, Mobile: 0, Tablet: 0 },
      browsers: {},
      recentVisits: [],
      clicks: {},
      excludedIps: [],
      storageType: 'MongoDB Atlas',
    };
  }
}
