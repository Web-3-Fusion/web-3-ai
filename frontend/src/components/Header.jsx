import { Cpu, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Header({ activeTab, setActiveTab }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const tabs = ['dashboard', 'market', 'analysis', 'contract'];

  return (
    <header className="header">
      <div className="header-left">
        <Cpu className="logo-icon" size={28} />
        <h1 className="logo-text">AI & Web3 Fusion</h1>
        <span className="badge">Stellar Soroban</span>
      </div>
      <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
        {tabs.map((t) => (
          <button
            key={t}
            className={`nav-btn ${activeTab === t ? 'active' : ''}`}
            onClick={() => { setActiveTab(t); setMenuOpen(false); }}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </nav>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
    </header>
  );
}
