import { useState } from 'react'

export default function DishCard({ dish, index }) {
  const [showRecipe, setShowRecipe] = useState(false)
  const [imgError, setImgError] = useState(false)

  const isVeg = dish.is_veg === true || String(dish.is_veg).toLowerCase() === 'true'

  return (
    <div
      className="fade-up rounded-2xl overflow-hidden"
      style={{
        background: '#1e1b16',
        border: '1px solid #2a2620',
        animationDelay: `${index * 60}ms`,
        transition: 'transform 0.2s, box-shadow 0.2s'
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
    >
      {/* Image */}
      <div style={{ height: 180, background: '#161410', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {dish.photo_url && !imgError ? (
          <img
            src={dish.photo_url}
            alt={dish.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={() => setImgError(true)}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, color: '#3a3530' }}>
            <span style={{ fontSize: 48 }}>🍽️</span>
            <span style={{ fontSize: 11 }}>No photo</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '14px 16px 16px' }}>

        {/* Name + Veg Badge */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 700, color: '#f2ede4', lineHeight: 1.3 }}>
            {dish.name || 'Unknown Dish'}
          </h3>
          <span style={{
            flexShrink: 0,
            fontSize: 10,
            fontWeight: 700,
            padding: '3px 9px',
            borderRadius: 999,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            background: isVeg ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)',
            color: isVeg ? '#4ade80' : '#f87171',
            border: `1px solid ${isVeg ? 'rgba(74,222,128,0.3)' : 'rgba(248,113,113,0.3)'}`
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: isVeg ? '#4ade80' : '#f87171' }} />
            {isVeg ? 'Veg' : 'Non-Veg'}
          </span>
        </div>

        {/* Original name */}
        {dish.original_name && dish.original_name !== dish.name && (
          <p style={{ fontSize: 11, color: '#5a5040', fontStyle: 'italic', marginBottom: 6 }}>
            {dish.original_name}
          </p>
        )}

        {/* Description */}
        <p style={{ fontSize: 12.5, color: '#8a7e6e', lineHeight: 1.65, marginBottom: 12 }}>
          {dish.description || 'A delicious dish from the menu.'}
        </p>

        {/* Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
          {dish.calories > 0 && (
            <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 8, fontWeight: 600, background: 'rgba(234,88,12,0.12)', color: '#fb923c', border: '1px solid rgba(234,88,12,0.2)' }}>
              🔥 {dish.calories} kcal
            </span>
          )}
          {dish.price && (
            <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 8, background: '#252018', color: '#8a7e6e', border: '1px solid #2a2620' }}>
              💰 {dish.price}
            </span>
          )}
          {dish.cooking_time > 0 && (
            <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 8, background: '#252018', color: '#8a7e6e', border: '1px solid #2a2620' }}>
              ⏱ {dish.cooking_time} min
            </span>
          )}
          {dish.cuisine_type && (
            <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 8, background: '#252018', color: '#8a7e6e', border: '1px solid #2a2620' }}>
              🍴 {dish.cuisine_type}
            </span>
          )}
        </div>

        {/* Recipe toggle button */}
        <button
          onClick={() => setShowRecipe(!showRecipe)}
          style={{
            width: '100%',
            padding: '8px',
            fontSize: 12,
            fontWeight: 600,
            color: '#fb923c',
            background: 'rgba(234,88,12,0.08)',
            border: '1px solid rgba(234,88,12,0.2)',
            borderRadius: 10,
            cursor: 'pointer',
            fontFamily: "'Outfit', sans-serif"
          }}
        >
          {showRecipe ? '▲ Hide Recipe' : '▼ View Recipe & Ingredients'}
        </button>

        {/* Recipe section */}
        {showRecipe && (
          <div className="fade-up" style={{ marginTop: 12 }}>

            {/* Ingredients */}
            {dish.ingredients && dish.ingredients.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#5a5040', marginBottom: 8 }}>
                  Ingredients
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {dish.ingredients.map((ing, i) => (
                    <span key={i} style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: '#252018', color: '#8a7e6e', border: '1px solid #2a2620' }}>
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Recipe Steps */}
            {dish.recipe_steps && dish.recipe_steps.length > 0 && (
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#5a5040', marginBottom: 8 }}>
                  How to Cook
                </p>
                <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {dish.recipe_steps.map((step, i) => (
                    <li key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#8a7e6e', lineHeight: 1.5 }}>
                      <span style={{
                        flexShrink: 0,
                        width: 20, height: 20,
                        borderRadius: '50%',
                        background: 'rgba(234,88,12,0.15)',
                        color: '#fb923c',
                        fontSize: 10,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
