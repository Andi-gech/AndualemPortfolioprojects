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
    const summary = await getDemographicsSummary();
    return NextResponse.json({ success: true, summary });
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

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
