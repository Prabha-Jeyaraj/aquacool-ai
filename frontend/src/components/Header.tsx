import { NavLink } from 'react-router-dom'

export default function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <a href="/" className="header-brand" style={{ textDecoration: 'none' }}>
          <div className="header-logo">A</div>
          <div>
            <div className="header-title">AQUACOOL AI</div>
            <div className="header-subtitle">Intelligent Cooling Optimisation</div>
          </div>
        </a>

        <nav className="header-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/simulator"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            What-If Simulator
          </NavLink>
          <NavLink
            to="/analytics"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Analytics
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            About
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
