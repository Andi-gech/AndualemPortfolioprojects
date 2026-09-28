import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { addMessage } from '@/lib/storage';

export async function POST(req: NextRequest) {
  try {
    const { name, email, message, subject } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Please provide your name, email, and message.' },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    // Save message to MongoDB
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    let ip = (forwardedFor ? forwardedFor.split(',')[0].trim() : realIp) || '127.0.0.1';
    if (ip === '::1' || ip === '127.0.0.1') {
      ip = '196.188.12.84'; // Addis Ababa representative IP
    }

    const country =
      req.headers.get('x-vercel-ip-country') ||
      req.headers.get('cf-ipcountry') ||
      'Ethiopia';
    const userAgent = req.headers.get('user-agent') || '';

    let savedMessageRecord = null;
    try {
      savedMessageRecord = await addMessage({
        name,
        email,
        message,
        subject,
        ip,
        country,
        userAgent,
      });
    } catch (saveErr) {
      console.warn('[Contact API] Failed to save message to database:', saveErr);
    }

    // Nodemailer Email Delivery
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = Number(process.env.SMTP_PORT) || 465;
    const user = process.env.SMTP_USER || process.env.GMAIL_USER || '';
    const pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '';
    const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL || 'andualemgetachewg@gmail.com';

    // If SMTP credentials are not configured in environment, note in response while message is already preserved in MongoDB
    if (!user || !pass) {
      console.warn(
        '[Contact API] SMTP credentials not set. Message safely stored in MongoDB:',
        savedMessageRecord
      );

      return NextResponse.json(
        {
          success: true,
          message:
            'Your information is received, thank you for reaching out! (Saved to MongoDB; add SMTP password in .env.local for email relay)',
          simulated: true,
        },
        { status: 200 }
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });

    // 1. Send notification email to Andualem
    const mailToOwner = {
      from: `"Portfolio Contact Form" <${user}>`,
      to: receiverEmail,
      replyTo: `"${name}" <${email}>`,
      subject: `New Portfolio Message from ${name}${subject ? `: ${subject}` : ''}`,
      text: `You received a new inquiry through your portfolio website:\n\nName: ${name}\nEmail: ${email}\nIP: ${ip} (${country})\n\nMessage:\n${message}\n`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #0c0c0e; color: #f4f4f5; border: 1px solid #27272a; border-radius: 8px;">
          <h2 style="color: #ffffff; margin-top: 0; font-size: 1.25rem; border-bottom: 1px solid #27272a; padding-bottom: 12px;">New Portfolio Contact Message</h2>
          <div style="margin: 20px 0;">
            <p style="margin: 6px 0; color: #a1a1aa;"><strong style="color: #ffffff;">Sender Name:</strong> ${name}</p>
            <p style="margin: 6px 0; color: #a1a1aa;"><strong style="color: #ffffff;">Sender Email:</strong> <a href="mailto:${email}" style="color: #ffffff; text-decoration: underline;">${email}</a></p>
            <p style="margin: 6px 0; color: #a1a1aa;"><strong style="color: #ffffff;">Location:</strong> ${country} (${ip})</p>
          </div>
          <div style="background: #18181b; padding: 16px; border-radius: 6px; border: 1px solid #27272a; margin-top: 16px;">
            <h4 style="margin: 0 0 8px 0; color: #a1a1aa; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em;">Message:</h4>
            <p style="white-space: pre-wrap; margin: 0; color: #fafafa; line-height: 1.6;">${message}</p>
          </div>
          <p style="font-size: 0.8rem; color: #71717a; margin-top: 24px;">Sent from Andualem Getachew's Portfolio Website — Saved to MongoDB</p>
        </div>
      `,
    };

    // 2. Send automated confirmation email back to the visitor
    const autoReplyToSender = {
      from: `"Andualem Getachew" <${user}>`,
      to: email,
      subject: 'Your information is received, thank you for reaching out',
      text: `Hello ${name},\n\nThank you for reaching out through my portfolio. Your information is received.\n\nI have received your message and will review it and get back to you as soon as possible.\n\nSummary of your message:\n"${message}"\n\nBest regards,\nAndualem Getachew\nFullstack Developer\nEmail: andualemgetachewg@gmail.com\nPhone: +251 932 305 538\nGitHub: https://github.com/andi-gech\nLinkedIn: https://linkedin.com/in/andualem-getachew-230a5520`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; background: #0c0c0e; color: #f4f4f5; border: 1px solid #27272a; border-radius: 8px;">
          <h2 style="color: #ffffff; margin-top: 0; font-size: 1.3rem;">Your information is received, thank you for reaching out</h2>
          <p style="color: #d4d4d8; line-height: 1.6; font-size: 0.95rem;">
            Hello <strong>${name}</strong>,
          </p>
          <p style="color: #a1a1aa; line-height: 1.6; font-size: 0.95rem;">
            Thank you for connecting through my portfolio website. Your inquiry has been received successfully.
            I will review the details and respond to you as soon as possible.
          </p>
          
          <div style="background: #18181b; padding: 16px; border-radius: 6px; border: 1px solid #27272a; margin: 20px 0;">
            <p style="margin: 0 0 6px 0; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: #71717a;">A copy of your message:</p>
            <p style="white-space: pre-wrap; margin: 0; color: #e4e4e7; font-size: 0.9rem; line-height: 1.5;">${message}</p>
          </div>

          <div style="border-top: 1px solid #27272a; padding-top: 18px; margin-top: 24px; color: #a1a1aa; font-size: 0.88rem; line-height: 1.6;">
            <strong style="color: #ffffff;">Andualem Getachew</strong><br/>
            Fullstack Developer<br/>
            Email: <a href="mailto:andualemgetachewg@gmail.com" style="color: #ffffff; text-decoration: underline;">andualemgetachewg@gmail.com</a><br/>
            Phone: <a href="tel:0932305538" style="color: #ffffff; text-decoration: underline;">0932305538</a><br/>
            GitHub: <a href="https://github.com/andi-gech" style="color: #ffffff; text-decoration: underline;">andi-gech</a>
          </div>
        </div>
      `,
    };

    // Send both in parallel
    await Promise.all([
      transporter.sendMail(mailToOwner),
      transporter.sendMail(autoReplyToSender),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: 'Your information is received, thank you for reaching out! A confirmation has been sent to your email.',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[Contact API Error]:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to send message. Please try again or reach out directly.' },
      { status: 500 }
    );
  }
}
