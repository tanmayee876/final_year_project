import DishCard from './DishCard'

export default function DishGrid({ dishes }) {
  if (!dishes || dishes.length === 0) return null

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: '#f2ede4' }}>
          Dishes Found
        </h2>
        <span style={{ fontSize: 12, color: '#8a7e6e', background: '#1e1b16', border: '1px solid #2a2620', padding: '2px 12px', borderRadius: 999 }}>
          {dishes.length} {dishes.length === 1 ? 'item' : 'items'}
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {dishes.map((dish, i) => (
          <DishCard key={i} dish={dish} index={i} />
        ))}
      </div>
    </div>
  )
}
