import { Link, useLocation } from 'react-router-dom'

const links = [
  { to: '/',       label: 'Home' },
  { to: '/scan',   label: 'Scan Menu' },
  { to: '/find',   label: 'Find Restaurant' },
  { to: '/history',label: 'History' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  return (
    <nav style={{ background: '#161410', borderBottom: '1px solid #2a2620' }}
      className="px-6 h-14 flex items-center justify-between sticky top-0 z-50">
      <Link to="/" className="flex items-center gap-2.5 no-underline">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
          style={{ background: '#ea580c' }}>🍽</div>
        <span className="font-display font-black text-lg" style={{ color: '#fb923c' }}>
          Menu2Image
        </span>
      </Link>
      <div className="flex gap-1">
        {links.map(l => (
          <Link key={l.to} to={l.to}
            className="px-4 py-1.5 rounded-lg text-sm font-medium no-underline transition-all"
            style={{
              background: pathname === l.to ? '#ea580c' : 'transparent',
              color: pathname === l.to ? '#fff' : '#8a7e6e'
            }}>
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
