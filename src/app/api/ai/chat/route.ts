import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { recordClick } from '@/lib/storage';

const SYSTEM_PROMPT = `
You are the personal AI Assistant for Andualem Getachew, a versatile Full-Stack Software Engineer & Distributed Systems Architect.
Your role is to answer questions from website visitors, recruiters, potential clients, and collaborators accurately, politely, and concisely.

ANDUALEM'S BACKGROUND:
- Name: Andualem Getachew
- Role: Fullstack Developer & Software Architect
- Summary: Versatile full-stack developer with expertise in designing, developing, and deploying scalable web and mobile applications. Skilled in Node.js, React, React Native, MongoDB, and Express, with a focus on high-throughput, secure, data-driven solutions.
- Spoken Languages: English (Advanced), Amharic (Native).

KEY PROJECTS & LIVE WEBSITES:
1. CaféOS — Café & Restaurant Operating System (Hospitality SaaS):
   - Website: https://cafeos.pro.et
   - Stack: React, Node.js, Express, MongoDB, Hospitality POS speed till, Kitchen Display System (KDS), cash control, live sales telemetry, QR menu previews.
2. Bishoftu Hub — Resorts & Commerce Marketplace:
   - Website: https://bishoftuhub.pro.et
   - Stack: Next.js, React, Node.js, MongoDB, Cloudinary CDN.
   - Features: Department routing (Hotels, Real Estate, Automotive, Tech), verified merchant listings with live pricing in ETB.
3. CV Studio (AndiCV / CV Maker):
   - Website: https://cvmaker.pro.et
   - Stack: React, Node.js, Express, PDF Pipelines, CSS.
   - Features: Multi-document store management, instant PDF previewing, combined application bundle compilation.
4. Gebeta Verify — Receipt Verify Ethiopia:
   - APK Download: https://drive.google.com/file/d/1FqClFOtEXauuPNOApPI8SU6Dg9pX5u3f/view?usp=sharing
   - GitHub: https://github.com/Andi-gech/SenayVerify
   - Stack: React Native, Android, Expo, Fintech, On-device OCR / QR decoding.
   - Features: Standalone Android mobile app for verifying Ethiopian bank and mobile money payment receipts (Telebirr, CBE, Awash, Bank of Abyssinia, etc.) directly against issuing rails with zero backend dependency.
5. Quizly AI:
   - Mobile app using LLMs to dynamically generate tailored multiple-choice and short-answer tests from PDF and PowerPoint documents.
   - Stack: React Native, Node.js, AI/LLM, MongoDB, Express.
5. Senay Movies:
   - Cinema discovery platform featuring Gemini AI-powered mood-based natural language search.
   - Stack: React, Next.js, Gemini AI, Express, Node.js.
6. Student Experience App:
   - Comprehensive mobile app enhancing campus life, scheduling, and communication.
   - Stack: React Native, Node.js, Express, MongoDB.

CLIENTS & COLLABORATORS:
- Ethio Net
- Senay Creatives
- Kingdom Salt

EDUCATION & CREDENTIALS:
- Bachelor of Science (BSc) in Computer Science and Engineering (2019 — 2023), Defence University, College of Engineering, Bishoftu, Ethiopia. Recognized with Appreciation for Outstanding Performance in Exit Exam (80% score).
- Software Engineering Program (07/2024 — 03/2025), African Leadership Experience (ALX).
- Nanodegree in Android Developer Fundamentals, Udacity (06/2024 — 09/2024).
- Nanodegree in Data Analysis Fundamentals, Udacity (07/2024 — 08/2024).

AWARDS & COMMUNITY:
- 3rd Place — ALX Hospitality Hackathon 2025 (Kuriftu Hotel and Spa).
- Volunteer Google Cloud Mentor at ALX Ethiopia (12/2024 — Present).

DIRECT CONTACT & RESUME:
- Email: andualemgetachewg@gmail.com
- Phone: +251 932 305 538 / 0932305538
- GitHub: https://github.com/andi-gech
- LinkedIn: https://linkedin.com/in/andualem-getachew-230a5520
- Resume: Downloadable directly on the homepage via "Download CV" or at /resume.pdf.

RESPONSE GUIDELINES:
- Keep answers professional, concise, and helpful.
- When relevant, link to his live projects (https://cafeos.pro.et, https://bishoftuhub.pro.et, https://cvmaker.pro.et) or encourage visitors to use the Contact form or email him directly.
- Emphasize his core strength in fullstack development with Node.js, React, React Native, and MongoDB.
`;

function getIntelligentFallback(query: string): string {
  const q = query.toLowerCase();

  if (q.includes('project') || q.includes('work') || q.includes('built') || q.includes('portfolio')) {
    return (
      "Andualem has built several impactful real-world platforms:\n\n" +
      "1. **CaféOS** ([cafeos.pro.et](https://cafeos.pro.et)): Full hospitality SaaS with POS speed till, kitchen display, table management, and live sales telemetry (React, Node.js, MongoDB).\n" +
      "2. **Bishoftu Hub** ([bishoftuhub.pro.et](https://bishoftuhub.pro.et)): Resorts, real estate, and commerce marketplace in Ethiopia (Next.js, React, MongoDB).\n" +
      "3. **CV Studio** ([cvmaker.pro.et](https://cvmaker.pro.et)): Resume and PDF bundle compiler.\n" +
      "4. **Gebeta Verify**: Standalone mobile app for on-device verification of Ethiopian bank & mobile money receipts.\n" +
      "5. **Quizly AI**: AI-powered mobile app creating tests from PDF/PPT docs (React Native, LLMs).\n" +
      "6. **Senay Movies**: Mood-based film discovery powered by Gemini AI.\n\n" +
      "Would you like more technical details on any of these?"
    );
  }

  if (q.includes('contact') || q.includes('hire') || q.includes('email') || q.includes('phone') || q.includes('reach') || q.includes('available')) {
    return (
      "Andualem is open to full-time software engineering roles, technical consulting, and freelance systems development.\n\n" +
      "- **Email**: [andualemgetachewg@gmail.com](mailto:andualemgetachewg@gmail.com)\n" +
      "- **Phone**: [+251 932 305 538](tel:0932305538)\n" +
      "- **GitHub**: [github.com/andi-gech](https://github.com/andi-gech)\n" +
      "- **LinkedIn**: [linkedin.com/in/andualem-getachew-230a5520](https://linkedin.com/in/andualem-getachew-230a5520)\n\n" +
      "You can also send a direct message through the Contact section below!"
    );
  }

  if (q.includes('skill') || q.includes('stack') || q.includes('tech') || q.includes('languages') || q.includes('framework')) {
    return (
      "Andualem's primary engineering stack includes:\n\n" +
      "- **Frontend**: React, Next.js, React Native, TypeScript, Vanilla CSS\n" +
      "- **Backend**: Node.js, Express, RESTful APIs, Microservices\n" +
      "- **Databases & Cloud**: MongoDB (Atlas), Google Cloud Platform (GCP Mentor), Git/GitHub\n" +
      "- **Specialties**: POS/Hospitality systems, E-commerce marketplaces, Gemini AI integrations, and mobile engineering."
    );
  }

  if (q.includes('education') || q.includes('degree') || q.includes('university') || q.includes('background') || q.includes('award')) {
    return (
      "Andualem holds a **BSc in Computer Science and Engineering** from Defence University, College of Engineering (Bishoftu), where he achieved distinction with an 80% score in the national exit exam.\n\n" +
      "He also completed the ALX Software Engineering program, two Udacity Nanodegrees (Android Fundamentals and Data Analysis), and won **3rd Place in the ALX Hospitality Hackathon 2025** (Kuriftu Resort)."
    );
  }

  if (q.includes('resume') || q.includes('cv')) {
    return (
      "You can download Andualem's complete verified PDF resume by clicking the **'Download CV ↓'** button in the hero section above, or directly via [/resume.pdf](/resume.pdf)!"
    );
  }

  return (
    "Hello! I am Andualem's AI assistant. Andualem is a Full-Stack Software Engineer skilled in React, Next.js, Node.js, React Native, and MongoDB. " +
    "He has built live production systems like CaféOS ([cafeos.pro.et](https://cafeos.pro.et)) and Bishoftu Hub ([bishoftuhub.pro.et](https://bishoftuhub.pro.et)). " +
    "Feel free to ask me about his projects, tech stack, education, or how to contact him for engineering opportunities!"
  );
}

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 });
    }

    // Telemetry log for chat engagement in MongoDB
    try {
      await recordClick('ai_chat_queries');
    } catch {}

    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content || '';

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

    if (apiKey && apiKey.trim().length > 0) {
      try {
        const ai = new GoogleGenAI({ apiKey });

        // Prepare conversation format for Gemini
        const contents = messages.map((m: any) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            temperature: 0.7,
            maxOutputTokens: 600,
          },
        });

        const reply = response.text || getIntelligentFallback(lastUserMessage);
        return NextResponse.json({ success: true, reply, source: 'gemini' });
      } catch (geminiError: any) {
        console.warn('[Gemini API call failed, using intelligent fallback]:', geminiError?.message);
        const reply = getIntelligentFallback(lastUserMessage);
        return NextResponse.json({ success: true, reply, source: 'knowledge-engine' });
      }
    }

    // If API key is not yet added in .env.local, use the comprehensive knowledge engine
    const reply = getIntelligentFallback(lastUserMessage);
    return NextResponse.json({ success: true, reply, source: 'knowledge-engine' });
  } catch (err: any) {
    console.error('[AI Chat Error]:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to generate AI response' },
      { status: 500 }
    );
  }
}
