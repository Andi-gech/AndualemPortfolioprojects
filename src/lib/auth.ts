import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

export const ADMIN_CREDENTIALS = {
  email: process.env.ADMIN_EMAIL || 'andualemgetachewg@gmail.com',
  password: process.env.ADMIN_PASSWORD || '1q2w3e4r5t@Ndi',
};

const SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'andualem-portfolio-cockpit-secret-key-2026';
const COOKIE_NAME = 'andualem_admin_session';
const SESSION_DURATION_HOURS = 24 * 7; // 7 days

export function createSessionToken(email: string): string {
  const expiresAt = Date.now() + 1000 * 60 * 60 * SESSION_DURATION_HOURS;
  const payload = Buffer.from(JSON.stringify({ email, expiresAt })).toString('base64');
  const signature = crypto.createHmac('sha256', SECRET_KEY).update(payload).digest('hex');
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | null | undefined): boolean {
  if (!token) return false;
  try {
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return false;

    const expectedSignature = crypto.createHmac('sha256', SECRET_KEY).update(payload).digest('hex');
    if (signature !== expectedSignature) return false;

    const decoded = JSON.parse(Buffer.from(payload, 'base64').toString('utf-8'));
    if (!decoded.expiresAt || Date.now() > decoded.expiresAt) {
      return false;
    }
    return decoded.email === ADMIN_CREDENTIALS.email;
  } catch {
    return false;
  }
}

export function getSessionFromRequest(req: NextRequest): boolean {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function setSessionCookie(res: NextResponse, token: string) {
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * SESSION_DURATION_HOURS,
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}
