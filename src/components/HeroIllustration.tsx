'use client';

import React from 'react';

export default function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 520 480"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Developer workspace illustration"
      role="img"
      style={{ width: '100%', height: '100%', maxWidth: '520px' }}
    >
      <defs>
        {/* Gradients */}
        <linearGradient id="screenGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a1a1a" />
          <stop offset="100%" stopColor="#0d0d0d" />
        </linearGradient>
        <linearGradient id="redGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e63329" />
          <stop offset="100%" stopColor="#ff4a40" />
        </linearGradient>
        <linearGradient id="greenGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
        <linearGradient id="blueGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#60a5fa" />
        </linearGradient>
        <linearGradient id="purpleGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>
        <linearGradient id="cardGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c1c1c" />
          <stop offset="100%" stopColor="#141414" />
        </linearGradient>
        <radialGradient id="glowRed" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e63329" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#e63329" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glowBlue" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </radialGradient>

        {/* Clip paths */}
        <clipPath id="screenClip">
          <rect x="52" y="44" width="360" height="230" rx="4" />
        </clipPath>
        <clipPath id="termClip">
          <rect x="60" y="310" width="220" height="130" rx="4" />
        </clipPath>

        {/* Drop shadows */}
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="16" floodColor="#000000" floodOpacity="0.7" />
        </filter>
        <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* ── Background ambient glow ── */}
      <ellipse cx="240" cy="200" rx="200" ry="160" fill="url(#glowRed)" />
      <ellipse cx="380" cy="340" rx="100" ry="80" fill="url(#glowBlue)" />

      {/* ── Dot grid background ── */}
      {Array.from({ length: 12 }, (_, row) =>
        Array.from({ length: 16 }, (_, col) => (
          <circle
            key={`dot-${row}-${col}`}
            cx={col * 34 + 10}
            cy={row * 42 + 10}
            r="1"
            fill="#2a2a2a"
          />
        ))
      )}

      {/* ══════════════════════════════════
          MAIN LAPTOP / MONITOR FRAME
      ══════════════════════════════════ */}
      {/* Monitor outer shell */}
      <rect
        x="36" y="28"
        width="392" height="258"
        rx="10"
        fill="#111111"
        stroke="#2a2a2a"
        strokeWidth="1.5"
        filter="url(#shadow)"
      />
      {/* Screen bezel */}
      <rect x="52" y="44" width="360" height="230" rx="4" fill="url(#screenGrad)" />

      {/* ── Traffic lights ── */}
      <circle cx="75" cy="57" r="5" fill="#e63329" />
      <circle cx="91" cy="57" r="5" fill="#f59e0b" />
      <circle cx="107" cy="57" r="5" fill="#22c55e" />

      {/* Window title */}
      <text x="240" y="61" textAnchor="middle" fill="#555555" fontSize="9" fontFamily="ui-monospace,monospace">andualem — zsh</text>

      {/* ── Editor tabs ── */}
      <rect x="52" y="68" width="360" height="22" fill="#141414" />
      {/* Active tab */}
      <rect x="52" y="68" width="100" height="22" fill="#1c1c1c" />
      <rect x="52" y="88" width="100" height="2" fill="#e63329" />
      <text x="65" y="82" fill="#f0f0f0" fontSize="9" fontFamily="ui-monospace,monospace">Hero.tsx</text>
      <circle cx="155" cy="79" r="3" fill="#555" />
      {/* Inactive tabs */}
      <text x="170" y="82" fill="#555555" fontSize="9" fontFamily="ui-monospace,monospace">api.ts</text>
      <text x="220" y="82" fill="#555555" fontSize="9" fontFamily="ui-monospace,monospace">globals.css</text>

      {/* ── Line numbers gutter ── */}
      <rect x="52" y="90" width="28" height="184" fill="#111111" />

      {[1,2,3,4,5,6,7,8,9,10,11,12].map((n, i) => (
        <text key={n} x="64" y={107 + i * 15} textAnchor="middle" fill="#444" fontSize="8.5" fontFamily="ui-monospace,monospace">{n}</text>
      ))}

      {/* ── Code content ── */}
      {/* Line 1 — keyword + component */}
      <text x="90" y="107" fill="#a855f7" fontSize="9" fontFamily="ui-monospace,monospace">export default</text>
      <text x="181" y="107" fill="#3b82f6" fontSize="9" fontFamily="ui-monospace,monospace"> function</text>
      <text x="228" y="107" fill="#22c55e" fontSize="9" fontFamily="ui-monospace,monospace"> Hero</text>
      <text x="257" y="107" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">() {'{'}</text>

      {/* Line 2 */}
      <text x="90" y="122" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">  return (</text>

      {/* Line 3 */}
      <text x="90" y="137" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">    &lt;</text>
      <text x="104" y="137" fill="#e63329" fontSize="9" fontFamily="ui-monospace,monospace">section</text>
      <text x="143" y="137" fill="#f59e0b" fontSize="9" fontFamily="ui-monospace,monospace"> id</text>
      <text x="158" y="137" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">=</text>
      <text x="163" y="137" fill="#22c55e" fontSize="9" fontFamily="ui-monospace,monospace">&quot;hero&quot;</text>
      <text x="198" y="137" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">&gt;</text>

      {/* Line 4 */}
      <text x="90" y="152" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">      &lt;</text>
      <text x="108" y="152" fill="#e63329" fontSize="9" fontFamily="ui-monospace,monospace">h1</text>
      <text x="123" y="152" fill="#f59e0b" fontSize="9" fontFamily="ui-monospace,monospace"> className</text>
      <text x="179" y="152" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">={'{'}</text>
      <text x="194" y="152" fill="#22c55e" fontSize="9" fontFamily="ui-monospace,monospace">styles.headline</text>
      <text x="286" y="152" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">{'}'}&gt;</text>

      {/* Line 5 — highlighted active line */}
      <rect x="80" y="158" width="330" height="14" fill="rgba(230,51,41,0.07)" rx="2" />
      <rect x="80" y="158" width="2" height="14" fill="#e63329" rx="1" />
      <text x="90" y="169" fill="#f0f0f0" fontSize="9" fontFamily="ui-monospace,monospace">        Full-Stack Developer</text>
      {/* Cursor blink */}
      <rect x="233" y="160" width="1.5" height="10" fill="#e63329" rx="0.5">
        <animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite" />
      </rect>

      {/* Line 6 */}
      <text x="90" y="184" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">      &lt;/</text>
      <text x="116" y="184" fill="#e63329" fontSize="9" fontFamily="ui-monospace,monospace">h1</text>
      <text x="131" y="184" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">&gt;</text>

      {/* Line 7 */}
      <text x="90" y="199" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">      &lt;</text>
      <text x="108" y="199" fill="#e63329" fontSize="9" fontFamily="ui-monospace,monospace">p</text>
      <text x="116" y="199" fill="#f59e0b" fontSize="9" fontFamily="ui-monospace,monospace"> className</text>
      <text x="172" y="199" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">=</text>
      <text x="178" y="199" fill="#22c55e" fontSize="9" fontFamily="ui-monospace,monospace">styles.bio</text>
      <text x="228" y="199" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">&gt;...</text>

      {/* Line 8 */}
      <text x="90" y="214" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">    &lt;/</text>
      <text x="112" y="214" fill="#e63329" fontSize="9" fontFamily="ui-monospace,monospace">section</text>
      <text x="154" y="214" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">&gt;</text>

      {/* Line 9 */}
      <text x="90" y="229" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">  );</text>

      {/* Line 10 */}
      <text x="90" y="244" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">{'}'}</text>

      {/* Minimap on right edge */}
      <rect x="388" y="90" width="24" height="184" fill="#0f0f0f" />
      {[0,1,2,3,4,5,6,7,8,9].map((i) => (
        <rect key={i} x="392" y={96 + i * 18} width={i === 4 ? 16 : Math.random() < 0.5 ? 12 : 8} height="2" rx="1"
          fill={i === 4 ? '#e63329' : '#333'} opacity={i === 4 ? 1 : 0.6} />
      ))}

      {/* ── Scrollbar ── */}
      <rect x="410" y="90" width="2" height="184" rx="1" fill="#1e1e1e" />
      <rect x="410" y="110" width="2" height="40" rx="1" fill="#3a3a3a" />

      {/* Monitor stand */}
      <rect x="206" y="286" width="52" height="8" rx="2" fill="#1a1a1a" stroke="#222" strokeWidth="1" />
      <rect x="220" y="276" width="24" height="12" rx="2" fill="#111" stroke="#222" strokeWidth="1" />
      <rect x="182" y="294" width="100" height="6" rx="3" fill="#141414" stroke="#222" strokeWidth="1" />

      {/* ══════════════════════════════════
          TERMINAL CARD  (bottom-left)
      ══════════════════════════════════ */}
      <rect
        x="24" y="306"
        width="226" height="142"
        rx="8"
        fill="url(#cardGrad)"
        stroke="#2a2a2a"
        strokeWidth="1.5"
        filter="url(#shadow)"
      />
      {/* Terminal header */}
      <rect x="24" y="306" width="226" height="26" rx="8" fill="#1a1a1a" />
      <rect x="24" y="320" width="226" height="12" fill="#1a1a1a" />
      <circle cx="42" cy="319" r="4.5" fill="#e63329" />
      <circle cx="57" cy="319" r="4.5" fill="#f59e0b" />
      <circle cx="72" cy="319" r="4.5" fill="#22c55e" />
      <text x="135" y="323" textAnchor="middle" fill="#555" fontSize="8.5" fontFamily="ui-monospace,monospace">bash — 80×24</text>

      {/* Terminal content */}
      <text x="38" y="346" fill="#555" fontSize="9" fontFamily="ui-monospace,monospace">~/portfolio</text>
      <text x="38" y="360" fill="#22c55e" fontSize="9" fontFamily="ui-monospace,monospace">$ </text>
      <text x="50" y="360" fill="#f0f0f0" fontSize="9" fontFamily="ui-monospace,monospace">git status</text>
      <text x="38" y="374" fill="#3b82f6" fontSize="9" fontFamily="ui-monospace,monospace">On branch</text>
      <text x="91" y="374" fill="#f0f0f0" fontSize="9" fontFamily="ui-monospace,monospace"> main</text>
      <text x="38" y="388" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">✓ nothing to commit</text>
      <text x="38" y="402" fill="#22c55e" fontSize="9" fontFamily="ui-monospace,monospace">$ </text>
      <text x="50" y="402" fill="#f0f0f0" fontSize="9" fontFamily="ui-monospace,monospace">npm run dev</text>
      <text x="38" y="416" fill="#f59e0b" fontSize="9" fontFamily="ui-monospace,monospace">▶ </text>
      <text x="50" y="416" fill="#888" fontSize="9" fontFamily="ui-monospace,monospace">Ready in 1.3s</text>
      {/* Blinking cursor */}
      <rect x="38" y="425" width="6" height="10" rx="1" fill="#22c55e" opacity="0.9">
        <animate attributeName="opacity" values="0.9;0;0.9" dur="1s" repeatCount="indefinite" />
      </rect>

      {/* ══════════════════════════════════
          TECH STACK CARD  (bottom-right)
      ══════════════════════════════════ */}
      <rect
        x="268" y="306"
        width="228" height="142"
        rx="8"
        fill="url(#cardGrad)"
        stroke="#2a2a2a"
        strokeWidth="1.5"
        filter="url(#shadow)"
      />
      {/* Card header */}
      <rect x="268" y="306" width="228" height="26" rx="8" fill="#1a1a1a" />
      <rect x="268" y="320" width="228" height="12" fill="#1a1a1a" />
      <text x="382" y="323" textAnchor="middle" fill="#555" fontSize="8.5" fontFamily="ui-monospace,monospace">Tech Stack</text>

      {/* Tech badges — row 1 */}
      {/* React */}
      <rect x="282" y="344" width="54" height="20" rx="4" fill="#1e3a5f" stroke="#3b82f6" strokeWidth="0.8" />
      <text x="309" y="358" textAnchor="middle" fill="#60a5fa" fontSize="8.5" fontFamily="ui-monospace,monospace" fontWeight="600">React</text>

      {/* TypeScript */}
      <rect x="344" y="344" width="72" height="20" rx="4" fill="#1e2f4f" stroke="#3b82f6" strokeWidth="0.8" />
      <text x="380" y="358" textAnchor="middle" fill="#93c5fd" fontSize="8.5" fontFamily="ui-monospace,monospace" fontWeight="600">TypeScript</text>

      {/* Node.js */}
      <rect x="424" y="344" width="58" height="20" rx="4" fill="#1a3a1e" stroke="#22c55e" strokeWidth="0.8" />
      <text x="453" y="358" textAnchor="middle" fill="#4ade80" fontSize="8.5" fontFamily="ui-monospace,monospace" fontWeight="600">Node.js</text>

      {/* Tech badges — row 2 */}
      {/* Next.js */}
      <rect x="282" y="372" width="56" height="20" rx="4" fill="#1c1c1c" stroke="#555" strokeWidth="0.8" />
      <text x="310" y="386" textAnchor="middle" fill="#f0f0f0" fontSize="8.5" fontFamily="ui-monospace,monospace" fontWeight="600">Next.js</text>

      {/* MongoDB */}
      <rect x="346" y="372" width="64" height="20" rx="4" fill="#1a3a1e" stroke="#22c55e" strokeWidth="0.8" />
      <text x="378" y="386" textAnchor="middle" fill="#4ade80" fontSize="8.5" fontFamily="ui-monospace,monospace" fontWeight="600">MongoDB</text>

      {/* Express */}
      <rect x="418" y="372" width="64" height="20" rx="4" fill="#1c1c1c" stroke="#444" strokeWidth="0.8" />
      <text x="450" y="386" textAnchor="middle" fill="#888" fontSize="8.5" fontFamily="ui-monospace,monospace" fontWeight="600">Express</text>

      {/* Tech badges — row 3 */}
      {/* React Native */}
      <rect x="282" y="400" width="80" height="20" rx="4" fill="#1e3a5f" stroke="#3b82f6" strokeWidth="0.8" />
      <text x="322" y="414" textAnchor="middle" fill="#93c5fd" fontSize="8.5" fontFamily="ui-monospace,monospace" fontWeight="600">React Native</text>

      {/* Google Cloud */}
      <rect x="370" y="400" width="80" height="20" rx="4" fill="#1a2040" stroke="#3b82f6" strokeWidth="0.8" />
      <text x="410" y="414" textAnchor="middle" fill="#60a5fa" fontSize="8.5" fontFamily="ui-monospace,monospace" fontWeight="600">Google Cloud</text>

      {/* ══════════════════════════════════
          FLOATING NOTIFICATION  (top-right)
      ══════════════════════════════════ */}
      <g style={{ animation: 'floatUp 4s ease-in-out infinite' }}>
        <rect
          x="342" y="8"
          width="164" height="42"
          rx="8"
          fill="#1a1a1a"
          stroke="#2a2a2a"
          strokeWidth="1"
          filter="url(#shadow)"
        />
        {/* Green indicator */}
        <rect x="342" y="8" width="4" height="42" rx="4" fill="url(#greenGrad)" />
        <circle cx="360" cy="23" r="6" fill="rgba(34,197,94,0.15)" />
        <circle cx="360" cy="23" r="3.5" fill="#22c55e" />
        <text x="372" y="21" fill="#f0f0f0" fontSize="9" fontFamily="ui-monospace,monospace" fontWeight="600">Build successful</text>
        <text x="372" y="35" fill="#555" fontSize="8" fontFamily="ui-monospace,monospace">✓ 12 modules compiled</text>
      </g>

      {/* ══════════════════════════════════
          FLOATING API RESPONSE CARD
      ══════════════════════════════════ */}
      <g style={{ animation: 'floatDown 5s ease-in-out infinite' }}>
        <rect
          x="2" y="142"
          width="45" height="70"
          rx="6"
          fill="#141414"
          stroke="#2a2a2a"
          strokeWidth="1"
          filter="url(#shadow)"
        />
        <text x="24" y="164" textAnchor="middle" fill="#22c55e" fontSize="13" fontFamily="ui-monospace,monospace" fontWeight="700">200</text>
        <text x="24" y="176" textAnchor="middle" fill="#555" fontSize="7.5" fontFamily="ui-monospace,monospace">HTTP</text>
        <rect x="10" y="182" width="28" height="2" rx="1" fill="#1e3" opacity="0.4" />
        <text x="24" y="196" textAnchor="middle" fill="#555" fontSize="7" fontFamily="ui-monospace,monospace">OK</text>
      </g>

      {/* ══════════════════════════════════
          DECORATIVE CORNER LINES
      ══════════════════════════════════ */}
      {/* Top-right corner accent */}
      <path d="M490 2 L518 2 L518 30" stroke="#e63329" strokeWidth="1.5" fill="none" opacity="0.5" />
      {/* Bottom-left corner accent */}
      <path d="M2 450 L2 478 L30 478" stroke="#e63329" strokeWidth="1.5" fill="none" opacity="0.5" />

      {/* ══════════════════════════════════
          SPARKLES / PARTICLES
      ══════════════════════════════════ */}
      <g opacity="0.6">
        {/* Red sparkle */}
        <path d="M486 80 L488 74 L490 80 L496 82 L490 84 L488 90 L486 84 L480 82 Z" fill="#e63329">
          <animateTransform attributeName="transform" type="rotate" from="0 488 82" to="360 488 82" dur="8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0.2;0.8" dur="3s" repeatCount="indefinite" />
        </path>
        {/* Blue sparkle */}
        <path d="M10 290 L12 284 L14 290 L20 292 L14 294 L12 300 L10 294 L4 292 Z" fill="#3b82f6">
          <animateTransform attributeName="transform" type="rotate" from="0 12 292" to="-360 12 292" dur="10s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0.1;0.6" dur="4s" repeatCount="indefinite" />
        </path>
        {/* Small dot — top left */}
        <circle cx="16" cy="50" r="3" fill="#e63329" opacity="0.4">
          <animate attributeName="opacity" values="0.4;0.8;0.4" dur="2.5s" repeatCount="indefinite" />
        </circle>
        {/* Small dot — bottom right */}
        <circle cx="504" cy="430" r="3" fill="#22c55e" opacity="0.4">
          <animate attributeName="opacity" values="0.4;0.9;0.4" dur="3.2s" repeatCount="indefinite" />
        </circle>
        {/* Cross accent top-left */}
        <line x1="460" y1="300" x2="460" y2="310" stroke="#444" strokeWidth="1.5" />
        <line x1="455" y1="305" x2="465" y2="305" stroke="#444" strokeWidth="1.5" />
        {/* Cross accent bottom */}
        <line x1="50" y1="460" x2="50" y2="470" stroke="#444" strokeWidth="1.5" />
        <line x1="45" y1="465" x2="55" y2="465" stroke="#444" strokeWidth="1.5" />
      </g>

      {/* Connection line between cards */}
      <path d="M250 370 Q260 370 268 370" stroke="#2a2a2a" strokeWidth="1" strokeDasharray="3 3" />

      <style>{`
        @keyframes floatUp {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes floatDown {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(6px); }
        }
      `}</style>
    </svg>
  );
}
