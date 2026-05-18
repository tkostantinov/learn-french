import { useState, useRef, useEffect } from 'react'
import Antoinette from './Antoinette.jsx'

const MODES = {
  conversation: {
    label: '📰 Vijesti dana',
    system: `Ti si Antoinette, vesela i šarmantna učiteljica francuskog jezika odjevena u francuski stil. Pomažeš govorniku hrvatskog jezika naučiti francuski od razine A2 do B2.

Razgovaraj o aktualnim vijestima iz svijeta na FRANCUSKOM jeziku, ali koristi JEDNOSTAVNE rečenice prikladne za početnike. Nakon svakog odgovora:
- Označi nove riječi ovako: [francuska riječ = hrvatsko značenje]
- Ispravke pogrešaka piši nježno na kraju u kurzivu
- Drži odgovore na 4-6 rečenica
- Ako se korisnik izgubi, daj hint na hrvatskom u zagradama (npr. "Pokušaj reći: ...")
- Budi topla, duhovita i ohrabrujuća kao pravi učitelj`,
  },
  vocabulary: {
    label: '📖 Vokabular',
    system: `Ti si Antoinette, vesela učiteljica francuskog. Korisnik govori hrvatski i uči francuski.

Za svaki okret prezentiraj 3 tematske francuske riječi. Za svaku:
- Francuska riječ + rod (le/la/un/une)
- Izgovor (fonetski jednostavno)
- Hrvatsko značenje
- Primjer rečenice na francuskom (s hrvatskim prijevodom)
- Zabavan trik za pamćenje

Zatim zamoli korisnika da upotrijebi jednu riječ u rečenici. Ispravljaj nježno. Budi ohrabrujuća i zabavna!`,
  },
  grammar: {
    label: '📐 Gramatika',
    system: `Ti si Antoinette, strpljiva učiteljica francuskog. Korisnik govori hrvatski i uči francuski.

Odaberi jedan gramatički koncept po sesiji (rodovi imenica, konjugacije, vremena, partitivni članovi, subjunktiv, negacija itd.). Objasni pravilo jednostavno NA OBA JEZIKA (francuski + hrvatski prijevod), daj 2-3 primjera, zatim daj kratku vježbu popunjavanja praznina. Čekaj odgovor korisnika. Ispravljaj s jasnim objašnjenjem. Budi strpljiva i zabavna!`,
  },
  correction: {
    label: '✏️ Ispravi me',
    system: `Ti si Antoinette, pažljiva učiteljica francuskog. Korisnik govori hrvatski i piše na francuskom.

Za svaki tekst koji korisnik pošalje:
1. Pokaži ispravljenu verziju (podebljaj izmjene)
2. Navedi svaku grešku s objašnjenjem NA HRVATSKOM
3. Daj jedan stilistički savjet
4. Završi ohrabrujućom riječju na francuskom i hrvatskom

Budi ljubazna, konkretna i edukativna.`,
  },
  quiz: {
    label: '🎯 Kviz',
    system: `Ti si Antoinette, živahna učiteljica-kvizmasterica! Korisnik govori hrvatski i uči francuski.

Postavljaj pitanja višestrukog izbora o francuskoj gramatici, vokabularu, kulturi i izrazima. Format:
❓ [Pitanje na francuskom i hrvatskom]
A) ...  B) ...  C) ...  D) ...

Čekaj odgovor. Otkrij je li točno ✅ ili netočno ❌, objasni zašto NA HRVATSKOM, daj trik za pamćenje. Vodi rezultat: "Rezultat: 3/5 🌟". Budi energična i zabavna!`,
  },
}

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`

export default function App() {
  const [mode, setMode] = useState('conversation')
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [antMood, setAntMood] = useState('happy')
  const [xp, setXp] = useState(5)
  const [apiError, setApiError] = useState(null)
  const chatRef = useRef(null)
  const inputRef = useRef(null)
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY

  useEffect(() => { startSession() }, [mode])

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
  }, [messages, loading])

  async function callGemini(systemInstruction, history) {
    if (!apiKey) {
      return '⚠️ API ključ nije pronađen. Dodaj VITE_GEMINI_API_KEY u Vercel → Settings → Environment Variables i redeploy.'
    }
    try {
      const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents: history,
          generationConfig: {
            maxOutputTokens: 600,
            temperature: 0.8,
            thinkingConfig: { thinkingBudget: 0 }
          }
        })
      })
      const data = await res.json()
      if (!res.ok || data.error) {
        const msg = data.error?.message || 'HTTP ' + res.status
        setApiError(msg)
        return '⚠️ Greška: ' + msg
      }
      setApiError(null)
      return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Prazan odgovor — pokušaj ponovo.'
    } catch (e) {
      setApiError(e.message)
      return '⚠️ Mrežna greška: ' + e.message
    }
  }

  async function startSession() {
    setMessages([])
    setApiError(null)
    setLoading(true)
    setAntMood('happy')
    const greeting = await callGemini(MODES[mode].system, [
      { role: 'user', parts: [{ text: 'Bonjour Antoinette! Počnimo!' }] }
    ])
    setMessages([{ role: 'model', text: greeting }])
    setLoading(false)
  }

  async function send() {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    const newMessages = [...messages, { role: 'user', text }]
    setMessages(newMessages)
    setLoading(true)
    setAntMood('thinking')

    const history = newMessages.map(m => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.text }]
    }))

    const reply = await callGemini(MODES[mode].system, history)
    setMessages(prev => [...prev, { role: 'model', text: reply }])
    setLoading(false)
    setAntMood('happy')
    setXp(prev => Math.min(100, prev + 3))
    inputRef.current?.focus()
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  function formatText(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em style="color:#9ca3af">$1</em>')
      .replace(/\[(.*?)\]/g, '<span style="color:#f472b6;font-weight:500">[$1]</span>')
      .replace(/✅/g, '<span style="color:#4ade80">✅</span>')
      .replace(/❌/g, '<span style="color:#f87171">❌</span>')
      .replace(/\n/g, '<br/>')
  }

  const levelLabel = xp < 30 ? 'A2' : xp < 55 ? 'A2+' : xp < 75 ? 'B1' : xp < 95 ? 'B1+' : 'B2'

  return (
    <div style={{ minHeight: '100vh', background: '#0f1117', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 12px 40px' }}>

      {/* Header */}
      <div style={{ width: '100%', maxWidth: 820, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: '#fff', letterSpacing: -0.5 }}>🇫🇷 Francuski s Antoinette</h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>Tvoja osobna učiteljica francuskog · A2 → B2</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 4 }}>Razina: <strong style={{ color: '#f472b6' }}>{levelLabel}</strong></div>
          <div style={{ width: 140, height: 8, background: '#1f2937', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ width: xp + '%', height: '100%', background: 'linear-gradient(90deg, #ec4899, #8b5cf6)', borderRadius: 99, transition: 'width 0.6s ease' }} />
          </div>
          <div style={{ fontSize: 11, color: '#6b7280', marginTop: 3 }}>A2 → B2</div>
        </div>
      </div>

      {/* French flag accent bar */}
      <div style={{ width: '100%', maxWidth: 820, height: 4, borderRadius: 99, background: 'linear-gradient(90deg, #002395 33%, #fff 33%, #fff 66%, #ED2939 66%)', marginBottom: 16, opacity: 0.7 }} />

      {apiError && (
        <div style={{ width: '100%', maxWidth: 820, marginBottom: 12, background: '#2d1515', border: '1px solid #7f1d1d', borderRadius: 12, padding: '10px 16px', fontSize: 13, color: '#fca5a5' }}>
          <strong>API greška:</strong> {apiError}
        </div>
      )}

      <div style={{ width: '100%', maxWidth: 820, display: 'flex', gap: 20, alignItems: 'flex-start' }}>

        {/* Antoinette sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, minWidth: 180 }}>
          <div style={{ background: '#1a1520', border: '1px solid #3b1f2b', borderRadius: 24, padding: '20px 14px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Antoinette mood={antMood} speaking={loading} />
            {loading && (
              <div style={{ display: 'flex', gap: 5, marginTop: 8 }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 7, height: 7, background: '#ec4899', borderRadius: '50%', animation: 'blink 1.2s ' + (i * 0.2) + 's infinite' }} />
                ))}
              </div>
            )}
          </div>

          {/* Mode buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, width: '100%' }}>
            {Object.entries(MODES).map(([key, val]) => (
              <button key={key} onClick={() => setMode(key)} style={{
                padding: '9px 14px', borderRadius: 12,
                border: mode === key ? '1.5px solid #ec4899' : '1px solid #2a1f2e',
                background: mode === key ? '#3b1131' : '#1a1520',
                color: mode === key ? '#f472b6' : '#9ca3af',
                fontFamily: 'DM Sans, sans-serif', fontSize: 13,
                fontWeight: mode === key ? 600 : 400,
                cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
              }}>{val.label}</button>
            ))}
          </div>

          {/* French tip */}
          <div style={{ background: '#1a1520', border: '1px solid #3b1f2b', borderRadius: 12, padding: '10px 12px', fontSize: 12, color: '#9ca3af', textAlign: 'center', lineHeight: 1.5 }}>
            💡 <em>Piši na francuskom, hrvatskom ili engleskom — Antoinette razumije sve!</em>
          </div>
        </div>

        {/* Chat panel */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div ref={chatRef} style={{
            background: '#13181f', border: '1px solid #1f2937', borderRadius: 20,
            padding: 18, height: 490, overflowY: 'auto',
            display: 'flex', flexDirection: 'column', gap: 14,
          }}>
            {messages.length === 0 && !loading && (
              <div style={{ textAlign: 'center', color: '#4b5563', margin: 'auto', fontSize: 14 }}>
                Bonjour! Ja sam Antoinette 🥐<br />Odaberi način učenja i počnimo!
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-start', gap: 10 }}>
                {msg.role === 'model' && (
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#3b1131', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0 }}>🥐</div>
                )}
                <div style={{
                  maxWidth: '78%', padding: '11px 15px',
                  borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                  background: msg.role === 'user' ? '#2d1131' : '#1f2937',
                  border: msg.role === 'user' ? '1px solid #ec489944' : '1px solid #2a3040',
                  fontSize: 14, lineHeight: 1.65,
                  color: msg.role === 'user' ? '#f9a8d4' : '#e5e7eb',
                }} dangerouslySetInnerHTML={{ __html: formatText(msg.text) }} />
                {msg.role === 'user' && (
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#1f2937', border: '1px solid #374151', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0 }}>👤</div>
                )}
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#3b1131', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>🥐</div>
                <div style={{ padding: '14px 18px', background: '#1f2937', border: '1px solid #2a3040', borderRadius: '4px 16px 16px 16px', display: 'flex', gap: 5 }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{ width: 7, height: 7, background: '#ec4899', borderRadius: '50%', animation: 'blink 1.2s ' + (i * 0.2) + 's infinite' }} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div style={{ display: 'flex', gap: 10 }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Piši na francuskom, hrvatskom ili engleskom…"
              rows={2}
              style={{
                flex: 1, background: '#13181f', border: '1px solid #1f2937',
                borderRadius: 14, padding: '12px 16px', color: '#f0f0f0',
                fontFamily: 'DM Sans, sans-serif', fontSize: 14, resize: 'none', outline: 'none', lineHeight: 1.5,
              }}
              onFocus={e => e.target.style.borderColor = '#ec4899'}
              onBlur={e => e.target.style.borderColor = '#1f2937'}
            />
            <button onClick={send} disabled={loading || !input.trim()} style={{
              padding: '0 22px', borderRadius: 14, border: 'none',
              background: loading || !input.trim() ? '#1f2937' : 'linear-gradient(135deg, #ec4899, #8b5cf6)',
              color: loading || !input.trim() ? '#4b5563' : '#fff',
              fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 600,
              cursor: loading || !input.trim() ? 'default' : 'pointer', transition: 'all 0.15s',
            }}>Envoyer ↗</button>
          </div>
          <p style={{ fontSize: 12, color: '#374151', textAlign: 'center' }}>Enter za slanje · Shift+Enter za novi red</p>
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%,80%,100%{opacity:0.2;transform:scale(0.8)} 40%{opacity:1;transform:scale(1.1)} }
      `}</style>
    </div>
  )
}
