import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getHistory, deleteScan } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function History() {
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    getHistory()
      .then(setScans)
      .catch(() => setScans([]))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (e, scanId) => {
    e.stopPropagation()
    if (!window.confirm('Delete this scan?')) return
    try {
      await deleteScan(scanId)
      setScans(prev => prev.filter(s => s.scan_id !== scanId))
    } catch {
      alert('Failed to delete scan')
    }
  }

  if (loading) return <LoadingSpinner message="Loading history..." />

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 20px 80px' }}>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: '#f2ede4', marginBottom: 4 }}>
            Scan History
          </h1>
          <p style={{ fontSize: 13, color: '#8a7e6e' }}>All your past menu scans saved here</p>
        </div>
        <span style={{ fontSize: 12, color: '#8a7e6e', background: '#1e1b16', border: '1px solid #2a2620', padding: '4px 14px', borderRadius: 999 }}>
          {scans.length} scans
        </span>
      </div>

      {scans.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>📋</div>
          <p style={{ fontSize: 14, color: '#5a5040', marginBottom: 20 }}>No scans yet</p>
          <button
            onClick={() => navigate('/scan')}
            style={{ padding: '10px 24px', background: '#ea580c', color: '#fff', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}
          >
            Scan your first menu
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {scans.map((scan, i) => (
            <div
              key={i}
              style={{
                background: '#1e1b16', border: '1px solid #2a2620',
                borderRadius: 14, padding: '14px 16px', cursor: 'pointer',
                transition: 'border-color 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#3a3530'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#2a2620'}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 38, height: 38, background: 'rgba(234,88,12,0.15)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                    🍽️
                  </div>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 600, color: '#f2ede4' }}>{scan.restaurant_name}</p>
                    <p style={{ fontSize: 11, color: '#5a5040' }}>
                      {scan.created_at ? new Date(scan.created_at).toLocaleString() : ''}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: '#8a7e6e', background: '#252018', border: '1px solid #2a2620', padding: '2px 10px', borderRadius: 8 }}>
                    {scan.total_dishes} dishes
                  </span>
                  <button
                    onClick={e => handleDelete(e, scan.scan_id)}
                    style={{ fontSize: 12, color: '#5a5040', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 6px' }}
                    title="Delete"
                  >
                    🗑
                  </button>
                </div>
              </div>

              {scan.dishes_preview && scan.dishes_preview.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {scan.dishes_preview.map((dish, j) => (
                    <span key={j} style={{ fontSize: 11, background: '#252018', border: '1px solid #2a2620', color: '#8a7e6e', padding: '2px 9px', borderRadius: 6 }}>
                      {dish}
                    </span>
                  ))}
                  {scan.total_dishes > scan.dishes_preview.length && (
                    <span style={{ fontSize: 11, color: '#3a3530' }}>
                      +{scan.total_dishes - scan.dishes_preview.length} more
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
