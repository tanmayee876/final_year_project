import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getHistory } from '../services/api'

const card = {
  background: '#1e1b16',
  border: '1px solid #2a2620',
  borderRadius: 16,
  padding: '20px',
  cursor: 'pointer',
  textAlign: 'left',
  transition: 'transform 0.2s'
}

export default function Home() {
  const navigate = useNavigate()
  const [recent, setRecent] = useState([])

  useEffect(() => {
    getHistory().then(setRecent).catch(() => {})
  }, [])

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '48px 20px 80px' }}>

      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <span style={{
          display: 'inline-block',
          fontSize: 11, fontWeight: 700, letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: '#fb923c',
          background: 'rgba(234,88,12,0.12)',
          border: '1px solid rgba(234,88,12,0.25)',
          padding: '4px 14px', borderRadius: 999,
          marginBottom: 16
        }}>
          Final Year Project — AI Menu Analyzer
        </span>

        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 48, fontWeight: 900, lineHeight: 1.1, marginBottom: 14 }}>
          <span style={{ color: '#f2ede4' }}>Menu</span>
          <span style={{ color: '#fb923c' }}>2Image</span>
        </h1>

        <p style={{ fontSize: 15, color: '#8a7e6e', lineHeight: 1.7, maxWidth: 480, margin: '0 auto 32px' }}>
          Upload any restaurant menu photo — AI reads it and shows dish photos,
          descriptions, veg/non-veg labels, calories, ingredients and full recipes
          in your language.
        </p>

        {/* Mode Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, maxWidth: 520, margin: '0 auto 32px' }}>

          <button
            onClick={() => navigate('/scan')}
            style={{ ...card, border: '2px solid #ea580c' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(234,88,12,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 12 }}>
              📸
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#f2ede4', marginBottom: 6 }}>Scan Menu</div>
            <div style={{ fontSize: 12, color: '#8a7e6e', lineHeight: 1.5 }}>
              Upload any menu photo — printed, handwritten, any language. AI reads it instantly.
            </div>
            <div style={{ marginTop: 12, fontSize: 12, color: '#fb923c', fontWeight: 600 }}>
              Start scanning →
            </div>
          </button>

          <button
            onClick={() => navigate('/find')}
            style={{ ...card }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ width: 44, height: 44, borderRadius: 12, background: '#252018', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 12 }}>
              🗺️
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#f2ede4', marginBottom: 6 }}>Find Restaurant</div>
            <div style={{ fontSize: 12, color: '#8a7e6e', lineHeight: 1.5 }}>
              Search any restaurant by name. See their location and menu before visiting.
            </div>
            <div style={{ marginTop: 12, fontSize: 12, color: '#8a7e6e', fontWeight: 600 }}>
              Search now →
            </div>
          </button>
        </div>

        {/* Feature pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {[
            '🤖 Groq AI Vision',
            '📖 Tesseract OCR',
            '🌐 15+ Languages',
            '🥗 Veg / Non-Veg',
            '🔥 Calories',
            '📋 Ingredients',
            '👨‍🍳 Recipe Steps',
            '🖼️ Real Food Photos'
          ].map((f, i) => (
            <span key={i} style={{ fontSize: 12, padding: '4px 12px', borderRadius: 999, background: '#1e1b16', border: '1px solid #2a2620', color: '#8a7e6e' }}>
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* Recent Scans */}
      {recent.length > 0 && (
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#5a5040', marginBottom: 10 }}>
            Recent Scans
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recent.slice(0, 4).map((scan, i) => (
              <button
                key={i}
                onClick={() => navigate('/history')}
                style={{
                  width: '100%', background: '#1e1b16', border: '1px solid #2a2620',
                  borderRadius: 12, padding: '10px 14px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  cursor: 'pointer', textAlign: 'left'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ea580c', flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#f2ede4' }}>{scan.restaurant_name}</p>
                    <p style={{ fontSize: 11, color: '#5a5040' }}>{new Date(scan.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <span style={{ fontSize: 11, color: '#8a7e6e', background: '#252018', padding: '2px 10px', borderRadius: 8 }}>
                  {scan.total_dishes} dishes
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
