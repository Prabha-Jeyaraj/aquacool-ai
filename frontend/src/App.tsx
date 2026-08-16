import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import WhatIfSimulator from './pages/WhatIfSimulator'
import Analytics from './pages/Analytics'
import About from './pages/About'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <Routes>
          <Route path="/"          element={<Dashboard />} />
          <Route path="/simulator" element={<WhatIfSimulator />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/about"     element={<About />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
