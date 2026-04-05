import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import ScanMenu from './pages/ScanMenu'
import FindRestaurant from './pages/FindRestaurant'
import History from './pages/History'

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', background: '#0f0e0c' }}>
        <Navbar />
        <Routes>
          <Route path="/"        element={<Home />} />
          <Route path="/scan"    element={<ScanMenu />} />
          <Route path="/find"    element={<FindRestaurant />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
