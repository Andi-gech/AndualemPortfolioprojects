import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, ADMIN_CREDENTIALS } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const isAuthenticated = getSessionFromRequest(req);
  if (!isAuthenticated) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    email: ADMIN_CREDENTIALS.email,
  });
}
