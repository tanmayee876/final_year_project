import { useState } from 'react'
import { searchRestaurant } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

const inp = {
  background: '#1e1b16', border: '1px solid #2a2620',
  borderRadius: 10, padding: '10px 14px',
  fontSize: 13, color: '#f2ede4', outline: 'none',
  fontFamily: "'Outfit', sans-serif"
}

export default function FindRestaurant() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  const handleSearch = async () => {
    if (!query.trim()) return
    setLoading(true)
    setError('')
    setResults([])
    setSearched(true)
    try {
      const data = await searchRestaurant(query)
      setResults(data || [])
      if (!data || data.length === 0) {
        setError('No results found. Try a different name or add city name.')
      }
    } catch {
      setError('Search failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 20px 80px' }}>

      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: '#f2ede4', marginBottom: 6 }}>
          Find Restaurant
        </h1>
        <p style={{ fontSize: 13, color: '#8a7e6e' }}>
          Search any restaurant, dhaba or food stall by name — powered by OpenStreetMap (free)
        </p>
      </div>

      {/* Search */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <input
          style={{ ...inp, flex: 1 }}
          placeholder="Search restaurant name, e.g. Sharma Dhaba Pune..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <button
          onClick={handleSearch}
          style={{ padding: '10px 20px', background: '#ea580c', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}
        >
          Search
        </button>
      </div>

      {/* Map placeholder */}
      <div style={{
        background: '#1e1b16', border: '1px solid #2a2620',
        borderRadius: 16, height: 160,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 8, marginBottom: 20
      }}>
        <span style={{ fontSize: 32 }}>🗺️</span>
        <p style={{ fontSize: 13, color: '#5a5040' }}>OpenStreetMap — restaurant locations shown here</p>
        <p style={{ fontSize: 11, color: '#3a3530' }}>Free forever, no API key needed</p>
      </div>

      {/* Error */}
      {error && (
        <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: '#f87171', borderRadius: 12, padding: '10px 14px', fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && <LoadingSpinner message="Searching restaurants..." />}

      {/* Results */}
      {!loading && results.length > 0 && (
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#5a5040', marginBottom: 10 }}>
            {results.length} results found
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {results.map((r, i) => (
              <div key={i} style={{
                background: '#1e1b16', border: '1px solid #2a2620',
                borderRadius: 12, padding: '12px 16px',
                display: 'flex', alignItems: 'flex-start', gap: 14, cursor: 'pointer'
              }}>
                <div style={{ width: 42, height: 42, background: '#252018', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                  🍽️
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#f2ede4', marginBottom: 3 }}>{r.name}</p>
                  <p style={{ fontSize: 11, color: '#5a5040', lineHeight: 1.5, wordBreak: 'break-word' }}>{r.address}</p>
                  <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 10, background: '#252018', color: '#8a7e6e', border: '1px solid #2a2620', padding: '2px 8px', borderRadius: 6 }}>
                      📍 {r.lat?.toFixed(3)}, {r.lon?.toFixed(3)}
                    </span>
                    {r.type && (
                      <span style={{ fontSize: 10, background: '#252018', color: '#8a7e6e', border: '1px solid #2a2620', padding: '2px 8px', borderRadius: 6, textTransform: 'capitalize' }}>
                        {r.type}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !searched && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#3a3530' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
          <p style={{ fontSize: 13 }}>Search any restaurant, dhaba or food stall</p>
          <p style={{ fontSize: 11, marginTop: 6 }}>Try "Hotel name city" for best results</p>
        </div>
      )}
    </div>
  )
}
