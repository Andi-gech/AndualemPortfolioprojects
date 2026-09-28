import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { getSessionFromRequest } from '@/lib/auth';
import { updateMessageStatus } from '@/lib/storage';
import { getDb } from '@/lib/mongodb';

export async function POST(req: NextRequest) {
  if (!getSessionFromRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { messageId, toEmail, toName, subject, replyMessage } = await req.json();

    if (!toEmail || !replyMessage) {
      return NextResponse.json(
        { error: 'Recipient email and reply message are required.' },
        { status: 400 }
      );
    }

    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = Number(process.env.SMTP_PORT) || 465;
    const user = process.env.SMTP_USER || process.env.GMAIL_USER || '';
    const pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '';

    // If SMTP credentials are configured, send the live email
    if (user && pass) {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });

      const mailOptions = {
        from: `"Andualem Getachew" <${user}>`,
        to: toEmail,
        subject: subject || 'Response to your inquiry — Andualem Getachew',
        text: `${replyMessage}\n\n--\nAndualem Getachew\nFullstack Developer\nEmail: andualemgetachewg@gmail.com\nPhone: +251 932 305 538`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px 24px; background: #0c0c0e; color: #f4f4f5; border: 1px solid #27272a; border-radius: 8px;">
            <p style="white-space: pre-wrap; color: #e4e4e7; line-height: 1.6; font-size: 0.95rem; margin-top: 0;">${replyMessage}</p>
            <div style="border-top: 1px solid #27272a; padding-top: 18px; margin-top: 24px; color: #a1a1aa; font-size: 0.85rem; line-height: 1.6;">
              <strong style="color: #ffffff;">Andualem Getachew</strong><br/>
              Fullstack Developer<br/>
              Email: <a href="mailto:andualemgetachewg@gmail.com" style="color: #ffffff; text-decoration: underline;">andualemgetachewg@gmail.com</a><br/>
              Phone: <a href="tel:0932305538" style="color: #ffffff; text-decoration: underline;">0932305538</a><br/>
              GitHub: <a href="https://github.com/andi-gech" style="color: #ffffff; text-decoration: underline;">github.com/andi-gech</a>
            </div>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
    } else {
      console.warn('[Admin Reply] SMTP password not set in .env.local, simulated reply dispatch:', {
        to: toEmail,
        replyMessage,
      });
    }

    // Update message status in MongoDB
    if (messageId) {
      await updateMessageStatus(messageId, 'replied');

      try {
        const db = await getDb();
        if (db) {
          await db.collection('messages').updateOne(
            { $or: [{ _id: messageId as any }, { id: messageId }] },
            {
              $set: {
                status: 'replied',
                repliedAt: new Date().toISOString(),
                lastReplyPreview: replyMessage.slice(0, 100),
              },
            }
          );
        }
      } catch (err) {
        console.warn('Failed to record reply in MongoDB:', err);
      }
    }

    return NextResponse.json({
      success: true,
      message: user && pass ? 'Reply email sent successfully!' : 'Reply recorded (SMTP simulated until password added to .env.local).',
    });
  } catch (err: any) {
    console.error('Error sending reply:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to dispatch email reply.' },
      { status: 500 }
    );
  }
}
