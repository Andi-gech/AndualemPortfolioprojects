import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, ADMIN_CREDENTIALS } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const isAuthenticated = getSessionFromRequest(req);
  if (!isAuthenticated) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const forwardedFor = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const clientIp = (forwardedFor ? forwardedFor.split(',')[0].trim() : realIp) || '127.0.0.1';

  return NextResponse.json({
    authenticated: true,
    email: ADMIN_CREDENTIALS.email,
    clientIp,
  });
}
