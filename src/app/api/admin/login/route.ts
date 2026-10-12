import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_CREDENTIALS, createSessionToken, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const targetEmail = ADMIN_CREDENTIALS.email.trim().toLowerCase();

    if (cleanEmail !== targetEmail || password !== ADMIN_CREDENTIALS.password) {
      return NextResponse.json(
        { error: 'Invalid admin credentials' },
        { status: 401 }
      );
    }

    const token = createSessionToken(ADMIN_CREDENTIALS.email);
    const res = NextResponse.json({
      success: true,
      email: ADMIN_CREDENTIALS.email,
    });

    setSessionCookie(res, token);

    // Also set a 10-year permanent device exclusion cookie so this phone/PC is NEVER tracked in analytics, even when dynamic IPs change daily
    res.cookies.set('andualem_ignore_analytics', '1', {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365 * 10, // 10 years
    });

    return res;
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Login failed' },
      { status: 500 }
    );
  }
}
