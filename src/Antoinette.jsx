import React, { useEffect, useState } from 'react'

export default function Antoinette({ mood = 'idle', speaking = false }) {
  const [blink, setBlink] = useState(false)
  const [sway, setSway] = useState(false)

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true)
      setTimeout(() => setBlink(false), 150)
    }, 3000 + Math.random() * 2000)
    return () => clearInterval(blinkInterval)
  }, [])

  useEffect(() => {
    if (speaking) {
      const b = setInterval(() => setSway(v => !v), 400)
      return () => clearInterval(b)
    } else {
      setSway(false)
    }
  }, [speaking])

  const mouthPath = {
    idle:     'M 62 82 Q 75 90 88 82',
    happy:    'M 59 79 Q 75 96 91 79',
    thinking: 'M 66 84 Q 74 82 84 83',
    correct:  'M 57 78 Q 75 98 93 78',
  }[mood] || 'M 62 82 Q 75 90 88 82'

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      transform: sway ? 'rotate(2deg)' : 'rotate(-1deg)',
      transition: 'transform 0.35s ease',
      filter: 'drop-shadow(0 8px 28px rgba(236,72,153,0.18))',
    }}>
      <svg width="160" height="230" viewBox="0 0 160 230" fill="none" xmlns="http://www.w3.org/2000/svg">

        {/* Beret */}
        <ellipse cx="75" cy="34" rx="40" ry="10" fill="#c0392b" />
        <ellipse cx="75" cy="28" rx="35" ry="18" fill="#e74c3c" />
        <ellipse cx="75" cy="22" rx="20" ry="12" fill="#c0392b" />
        {/* Beret pom-pom */}
        <circle cx="75" cy="13" r="6" fill="#f1948a" />
        {/* Beret band */}
        <ellipse cx="75" cy="37" rx="40" ry="6" fill="#a93226" />

        {/* Hair - long wavy brown */}
        <path d="M 38 55 Q 25 90 28 130 Q 32 150 38 160" stroke="#6b3a2a" strokeWidth="14" strokeLinecap="round" fill="none"/>
        <path d="M 38 55 Q 22 95 26 135 Q 30 155 36 165" stroke="#8B4513" strokeWidth="8" strokeLinecap="round" fill="none"/>
        <path d="M 112 55 Q 125 90 122 130 Q 118 150 112 160" stroke="#6b3a2a" strokeWidth="14" strokeLinecap="round" fill="none"/>
        <path d="M 112 55 Q 128 95 124 135 Q 120 155 114 165" stroke="#8B4513" strokeWidth="8" strokeLinecap="round" fill="none"/>

        {/* Head */}
        <ellipse cx="75" cy="68" rx="35" ry="33" fill="#FDDBB4" />

        {/* Rosy cheeks */}
        <ellipse cx="51" cy="74" rx="10" ry="7" fill="#f4a0a0" opacity="0.5" />
        <ellipse cx="99" cy="74" rx="10" ry="7" fill="#f4a0a0" opacity="0.5" />

        {/* Eyes */}
        <ellipse cx="62" cy="62" rx="7" ry={blink ? 1 : 7} fill="#fff" />
        <ellipse cx="88" cy="62" rx="7" ry={blink ? 1 : 7} fill="#fff" />
        {!blink && <>
          <circle cx="63" cy="63" r="4" fill="#2e4a7a" />
          <circle cx="89" cy="63" r="4" fill="#2e4a7a" />
          <circle cx="64.5" cy="61.5" r="1.5" fill="#fff" />
          <circle cx="90.5" cy="61.5" r="1.5" fill="#fff" />
          {/* Eyelashes */}
          <path d="M 56 57 L 54 53" stroke="#333" strokeWidth="1.2" strokeLinecap="round"/>
          <path d="M 60 55 L 59 51" stroke="#333" strokeWidth="1.2" strokeLinecap="round"/>
          <path d="M 64 55 L 64 51" stroke="#333" strokeWidth="1.2" strokeLinecap="round"/>
          <path d="M 82 55 L 82 51" stroke="#333" strokeWidth="1.2" strokeLinecap="round"/>
          <path d="M 86 55 L 87 51" stroke="#333" strokeWidth="1.2" strokeLinecap="round"/>
          <path d="M 90 57 L 92 53" stroke="#333" strokeWidth="1.2" strokeLinecap="round"/>
        </>}

        {/* Eyebrows - elegant arched */}
        <path d="M 54 52 Q 62 47 70 51" stroke="#5c3317" strokeWidth="2" strokeLinecap="round" fill="none"/>
        <path d="M 80 51 Q 88 47 96 52" stroke="#5c3317" strokeWidth="2" strokeLinecap="round" fill="none"/>

        {/* Nose - petite */}
        <path d="M 75 68 Q 72 73 74 76 Q 76 77 78 76 Q 80 73 75 68" fill="#f0c090" />

        {/* Mouth */}
        <path d={mouthPath} stroke="#c0304a" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        {/* Lips */}
        <path d="M 63 81 Q 75 77 87 81" stroke="#c0304a" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
        {speaking && <ellipse cx="75" cy="87" rx="5" ry="3" fill="#c0304a" opacity="0.5" />}

        {/* Neck */}
        <rect x="66" y="98" width="18" height="14" rx="4" fill="#FDDBB4" />

        {/* French dress / top - navy blue with white collar */}
        <path d="M 35 112 Q 75 122 115 112 L 122 185 Q 75 195 28 185 Z" fill="#1a237e" />

        {/* White sailor collar */}
        <path d="M 50 108 Q 75 120 100 108 L 95 130 Q 75 125 55 130 Z" fill="#fff" />
        <path d="M 55 130 Q 75 125 95 130 L 92 140 Q 75 136 58 140 Z" fill="#fff" />
        {/* Collar stripes */}
        <path d="M 56 131 Q 75 127 94 131" stroke="#1a237e" strokeWidth="1.5" fill="none"/>
        {/* Neckerchief / bow */}
        <path d="M 68 118 Q 75 125 82 118 L 80 130 Q 75 127 70 130 Z" fill="#e74c3c" />
        <circle cx="75" cy="128" r="4" fill="#c0392b" />

        {/* Dress stripes */}
        <path d="M 36 130 Q 75 138 114 130" stroke="#fff" strokeWidth="1" opacity="0.3"/>
        <path d="M 34 148 Q 75 156 116 148" stroke="#fff" strokeWidth="1" opacity="0.3"/>
        <path d="M 33 166 Q 75 174 117 166" stroke="#fff" strokeWidth="1" opacity="0.3"/>

        {/* Eiffel tower brooch */}
        <path d="M 88 135 L 86 150 M 88 135 L 90 150 M 86 143 L 90 143 M 87 150 L 89 150" stroke="#ffd700" strokeWidth="1.5" strokeLinecap="round"/>

        {/* Left arm - holding baguette */}
        <path d="M 35 120 Q 15 138 18 162" stroke="#FDDBB4" strokeWidth="15" strokeLinecap="round" fill="none"/>
        <path d="M 35 120 Q 17 138 20 160" stroke="#1a237e" strokeWidth="11" strokeLinecap="round" fill="none"/>
        {/* Left hand */}
        <ellipse cx="19" cy="163" rx="9" ry="8" fill="#FDDBB4" />
        {/* Baguette */}
        <rect x="3" y="152" width="22" height="7" rx="3.5" fill="#d4a843" transform="rotate(-30 3 152)"/>
        <rect x="3" y="152" width="22" height="7" rx="3.5" fill="none" stroke="#b8862e" strokeWidth="1" transform="rotate(-30 3 152)"/>
        {/* Baguette score lines */}
        <path d="M 8 164 L 12 156" stroke="#b8862e" strokeWidth="1" strokeLinecap="round" transform="rotate(-30 3 152)"/>
        <path d="M 14 162 L 18 154" stroke="#b8862e" strokeWidth="1" strokeLinecap="round" transform="rotate(-30 3 152)"/>

        {/* Right arm - waving with wine glass */}
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0 115 120;12 115 120;0 115 120;-6 115 120;0 115 120" dur="2.2s" repeatCount="indefinite"/>
          <path d="M 115 120 Q 135 110 140 88" stroke="#FDDBB4" strokeWidth="15" strokeLinecap="round" fill="none"/>
          <path d="M 115 120 Q 133 112 138 92" stroke="#1a237e" strokeWidth="11" strokeLinecap="round" fill="none"/>
          {/* Right hand */}
          <ellipse cx="140" cy="85" rx="9" ry="8" fill="#FDDBB4" />
          {/* Wine glass */}
          <path d="M 136 70 L 144 70 L 142 80 L 138 80 Z" fill="#c0392b" opacity="0.8"/>
          <rect x="139" y="80" width="2" height="8" fill="#aaa"/>
          <path d="M 135 88 L 145 88" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
          <ellipse cx="140" cy="70" rx="4" ry="2" fill="#e74c3c" opacity="0.6"/>
        </g>

        {/* Skirt flare */}
        <path d="M 28 185 Q 40 210 55 215 Q 75 220 95 215 Q 110 210 122 185 Q 75 195 28 185 Z" fill="#1a237e" />
        {/* Skirt hem */}
        <path d="M 55 215 Q 75 220 95 215" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" fill="none"/>

        {/* Legs */}
        <rect x="58" y="210" width="14" height="16" rx="4" fill="#FDDBB4" />
        <rect x="78" y="210" width="14" height="16" rx="4" fill="#FDDBB4" />

        {/* Shoes - elegant heels */}
        <path d="M 55 224 Q 65 230 75 226 L 74 228 Q 65 233 54 227 Z" fill="#c0392b" />
        <path d="M 75 224 Q 85 230 95 226 L 94 228 Q 85 233 74 227 Z" fill="#c0392b" />
        {/* Heel */}
        <rect x="55" y="225" width="3" height="5" rx="1" fill="#922b21" />
        <rect x="75" y="225" width="3" height="5" rx="1" fill="#922b21" />
      </svg>

      {/* Name tag */}
      <div style={{
        background: 'linear-gradient(135deg, #c0392b, #922b21)',
        color: '#fff',
        fontWeight: 600,
        fontSize: 15,
        padding: '4px 18px',
        borderRadius: 99,
        letterSpacing: 1,
        marginTop: -10,
        boxShadow: '0 2px 12px rgba(192,57,43,0.4)',
      }}>Antoinette</div>
    </div>
  )
}
