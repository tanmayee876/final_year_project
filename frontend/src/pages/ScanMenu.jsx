import { useState, useRef } from 'react'
import { analyzeMenu } from '../services/api'
import DishGrid from '../components/DishGrid'
import LoadingSpinner from '../components/LoadingSpinner'

const LANGUAGES = [
  'English', 'हिंदी (Hindi)', 'मराठी (Marathi)',
  'தமிழ் (Tamil)', 'മലയാളം (Malayalam)', 'తెలుగు (Telugu)',
  'ਪੰਜਾਬੀ (Punjabi)', 'বাংলা (Bengali)', 'ગુજરાતી (Gujarati)',
  'Español', 'Français', 'Deutsch', '日本語', '中文', 'العربية'
]

const STATUS_MESSAGES = [
  '📸 Reading your menu image...',
  '🔧 OpenCV cleaning image...',
  '📖 Tesseract extracting text...',
  '🤖 Groq AI analyzing dishes...',
  '🌐 Translating to your language...',
  '🖼️ Fetching dish photos from Pexels...',
  '💾 Saving to database...',
  '✅ Almost done...'
]

const inp = {
  width: '100%',
  background: '#1e1b16',
  border: '1px solid #2a2620',
  borderRadius: 10,
  padding: '10px 14px',
  fontSize: 13,
  color: '#f2ede4',
  outline: 'none',
  fontFamily: "'Outfit', sans-serif"
}

export default function ScanMenu() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [language, setLanguage] = useState('English')
  const [restaurantName, setRestaurantName] = useState('')
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [dishes, setDishes] = useState([])
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef()

  const handleFile = (f) => {
    if (!f) return
    if (!f.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, WEBP)')
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setDishes([])
    setError('')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const handleAnalyze = async () => {
    if (!file) { setError('Please upload a menu photo first.'); return }

    setLoading(true)
    setError('')
    setDishes([])

    let msgIndex = 0
    setStatusMsg(STATUS_MESSAGES[0])
    const interval = setInterval(() => {
      msgIndex = (msgIndex + 1) % STATUS_MESSAGES.length
      setStatusMsg(STATUS_MESSAGES[msgIndex])
    }, 2500)

    try {
      const result = await analyzeMenu(file, language, restaurantName || 'Menu Scan')
      const dishList = result.dishes || []

      if (dishList.length === 0) {
        setError('No dishes detected. Please try a clearer photo with good lighting.')
      } else {
        setDishes(dishList)
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || err?.message || 'Analysis failed. Check your API keys and try again.'
      setError(`❌ ${msg}`)
    } finally {
      clearInterval(interval)
      setLoading(false)
      setStatusMsg('')
    }
  }

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 20px 80px' }}>

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: '#f2ede4', marginBottom: 6 }}>
          Scan Menu
        </h1>
        <p style={{ fontSize: 13, color: '#8a7e6e' }}>
          Upload any menu photo — AI reads it and shows full dish details
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 }}>

        {/* Upload Zone */}
        <div>
          <div
            onClick={() => fileRef.current.click()}
            onDrop={handleDrop}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            style={{
              border: `2px dashed ${dragOver ? '#ea580c' : '#2a2620'}`,
              borderRadius: 16,
              padding: '40px 20px',
              textAlign: 'center',
              cursor: 'pointer',
              background: dragOver ? 'rgba(234,88,12,0.05)' : '#1e1b16',
              transition: 'all 0.2s',
              minHeight: 220,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={e => handleFile(e.target.files[0])}
            />
            {preview ? (
              <img
                src={preview}
                alt="Menu preview"
                style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 12, objectFit: 'contain' }}
              />
            ) : (
              <>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📷</div>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#f2ede4', marginBottom: 6 }}>
                  Drop your menu photo here
                </p>
                <p style={{ fontSize: 12, color: '#5a5040' }}>or click to browse</p>
                <p style={{ fontSize: 11, color: '#3a3530', marginTop: 8, lineHeight: 1.5 }}>
                  Works with Hindi, Marathi, Tamil, English menus<br />
                  Printed menus, handwritten boards, signs
                </p>
              </>
            )}
          </div>
          {preview && (
            <button
              onClick={() => { setFile(null); setPreview(null); setDishes([]) }}
              style={{ marginTop: 8, fontSize: 12, color: '#5a5040', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              ✕ Remove photo
            </button>
          )}
        </div>

        {/* Settings Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          <div>
            <label style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#5a5040', display: 'block', marginBottom: 6 }}>
              Restaurant Name (optional)
            </label>
            <input
              style={inp}
              type="text"
              placeholder="e.g. Sharma Dhaba, Pune"
              value={restaurantName}
              onChange={e => setRestaurantName(e.target.value)}
            />
          </div>

          <div>
            <label style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#5a5040', display: 'block', marginBottom: 6 }}>
              Show Results In
            </label>
            <select
              style={{ ...inp, cursor: 'pointer' }}
              value={language}
              onChange={e => setLanguage(e.target.value)}
            >
              {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          {/* Pipeline info */}
          <div style={{ background: '#1e1b16', border: '1px solid #2a2620', borderRadius: 12, padding: 14 }}>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#5a5040', marginBottom: 10 }}>
              AI Pipeline
            </p>
            {[
              ['1', 'OpenCV', 'Cleans & sharpens image'],
              ['2', 'Tesseract OCR', 'Extracts text from image'],
              ['3', 'Groq Vision LLM', 'Analyzes dishes (veg, calories, recipe)'],
              ['4', 'Pexels API', 'Fetches real food photos'],
              ['5', 'MongoDB', 'Saves scan to history'],
            ].map(([num, name, desc]) => (
              <div key={num} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
                <span style={{
                  flexShrink: 0, width: 20, height: 20, borderRadius: '50%',
                  background: 'rgba(234,88,12,0.15)', color: '#fb923c',
                  fontSize: 10, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>{num}</span>
                <div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#f2ede4' }}>{name}</span>
                  <span style={{ fontSize: 11, color: '#5a5040' }}> — {desc}</span>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            style={{
              width: '100%', padding: '13px',
              background: !file || loading ? '#2a2620' : '#ea580c',
              color: !file || loading ? '#5a5040' : '#fff',
              border: 'none', borderRadius: 12,
              fontSize: 14, fontWeight: 700,
              cursor: !file || loading ? 'not-allowed' : 'pointer',
              fontFamily: "'Outfit', sans-serif",
              transition: 'background 0.2s'
            }}
          >
            {loading ? '⏳ Analyzing...' : '✨ Analyze Menu'}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)',
          color: '#f87171', borderRadius: 12, padding: '12px 16px', fontSize: 13, marginBottom: 24
        }}>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && <LoadingSpinner message={statusMsg} />}

      {/* Results */}
      {!loading && dishes.length > 0 && <DishGrid dishes={dishes} />}
    </div>
  )
}
