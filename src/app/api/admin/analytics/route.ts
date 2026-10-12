import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import {
  getDemographicsSummary,
  addExcludedIp,
  removeExcludedIp,
  deleteVisit,
  deleteVisitsByIp,
} from '@/lib/storage';

export async function GET(req: NextRequest) {
  if (!getSessionFromRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const clientIp = (forwardedFor ? forwardedFor.split(',')[0].trim() : realIp) || '127.0.0.1';

    const summary = await getDemographicsSummary();
    return NextResponse.json({ success: true, summary, clientIp });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!getSessionFromRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { action, ip, id, deletePastVisits } = await req.json();

    if (action === 'exclude_ip' && ip) {
      await addExcludedIp(ip);
      if (deletePastVisits) {
        await deleteVisitsByIp(ip);
      }
      const summary = await getDemographicsSummary();
      return NextResponse.json({ success: true, summary });
    }

    if (action === 'remove_excluded_ip' && ip) {
      await removeExcludedIp(ip);
      const summary = await getDemographicsSummary();
      return NextResponse.json({ success: true, summary });
    }

    if (action === 'delete_visit' && id) {
      await deleteVisit(id);
      const summary = await getDemographicsSummary();
      return NextResponse.json({ success: true, summary });
    }

    if (action === 'delete_ip_visits' && ip) {
      await deleteVisitsByIp(ip);
      const summary = await getDemographicsSummary();
      return NextResponse.json({ success: true, summary });
    }

    if (action === 'exclude_current_device') {
      const forwardedFor = req.headers.get('x-forwarded-for');
      const realIp = req.headers.get('x-real-ip');
      const currentIp = (forwardedFor ? forwardedFor.split(',')[0].trim() : realIp) || '';
      if (currentIp && currentIp !== '::1' && currentIp !== '127.0.0.1') {
        await addExcludedIp(currentIp);
      }
      const summary = await getDemographicsSummary();
      const res = NextResponse.json({ success: true, summary, excludedIp: currentIp });
      res.cookies.set('andualem_ignore_analytics', '1', {
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 365 * 10,
      });
      return res;
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
