import { NextRequest, NextResponse } from 'next/server';
import { recordVisit, recordClick } from '@/lib/storage';
import { getSessionFromRequest } from '@/lib/auth';

function parseDevice(ua: string): 'Desktop' | 'Mobile' | 'Tablet' {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return 'Tablet';
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

function parseBrowser(ua: string): string {
  if (/edg/i.test(ua)) return 'Edge';
  if (/chrome|crios/i.test(ua) && !/opr|opera/i.test(ua)) return 'Chrome';
  if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) return 'Safari';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/opr|opera/i.test(ua)) return 'Opera';
  return 'Other';
}

function parseOS(ua: string): string {
  if (/windows/i.test(ua)) return 'Windows';
  if (/macintosh|mac os x/i.test(ua)) return 'macOS';
  if (/android/i.test(ua)) return 'Android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
  if (/linux/i.test(ua)) return 'Linux';
  return 'Other';
}

// Map country code to readable country name
const COUNTRY_MAP: Record<string, string> = {
  ET: 'Ethiopia',
  US: 'United States',
  GB: 'United Kingdom',
  KE: 'Kenya',
  DE: 'Germany',
  CA: 'Canada',
  FR: 'France',
  AE: 'United Arab Emirates',
  ZA: 'South Africa',
  NG: 'Nigeria',
  IN: 'India',
  NL: 'Netherlands',
  SE: 'Sweden',
  IT: 'Italy',
  AU: 'Australia',
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    // Exclude Admin or tagged devices (e.g. your phone or PC with dynamic IP)
    const isAdmin = getSessionFromRequest(req);
    const isExcludedDevice = req.cookies.get('andualem_ignore_analytics')?.value === '1';
    if (isAdmin || isExcludedDevice || body.ignoreAnalytics === true) {
      return NextResponse.json({ success: true, ignored: true, reason: 'admin_device_excluded' });
    }

    // If click tracking
    if (body.type === 'click' && body.target) {
      const clicks = await recordClick(body.target);
      return NextResponse.json({ success: true, clicks });
    }

    // Otherwise page visit tracking
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    let ip = (forwardedFor ? forwardedFor.split(',')[0].trim() : realIp) || '127.0.0.1';

    // In local development, show a realistic visitor IP for demonstration
    if (ip === '::1' || ip === '127.0.0.1') {
      ip = '196.188.12.84'; // Addis Ababa sample
    }

    const countryCode =
      req.headers.get('x-vercel-ip-country') ||
      req.headers.get('cf-ipcountry') ||
      body.countryCode ||
      'ET';

    const country =
      COUNTRY_MAP[countryCode] ||
      req.headers.get('x-vercel-ip-country-region') ||
      body.country ||
      'Ethiopia';

    const city =
      req.headers.get('x-vercel-ip-city') ||
      body.city ||
      (countryCode === 'ET' ? 'Addis Ababa' : 'Global Visitor');

    const ua = req.headers.get('user-agent') || '';
    const device = parseDevice(ua);
    const browser = parseBrowser(ua);
    const os = parseOS(ua);

    const visit = await recordVisit({
      ip,
      country,
      countryCode,
      city,
      device,
      browser,
      os,
      path: body.path || '/',
      referrer: body.referrer || req.headers.get('referer') || 'Direct',
    });

    return NextResponse.json({ success: true, visit });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
