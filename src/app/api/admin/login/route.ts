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
    return res;
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Login failed' },
      { status: 500 }
    );
  }
}
