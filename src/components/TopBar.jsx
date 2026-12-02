export default function TopBar({ activeTab, onTabChange, saleCount }) {
  return (
    <header className="topbar">
      <a className="brand" href="#" aria-label="Likes Market and Fuel home">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 2.5a8 8 0 0 0-8 8c0 5.4 8 11 8 11s8-5.6 8-11a8 8 0 0 0-8-8Z" fill="currentColor" />
            <path d="M12 7v10" stroke="#10b981" strokeLinecap="round" strokeWidth="2" />
            <path d="M12 9.5v.01M12 14v.01" stroke="#052419" strokeLinecap="round" strokeWidth="2.5" />
          </svg>
        </span>
        <span className="brand-copy"><strong>Likes</strong><small>MARKET & FUEL</small></span>
      </a>
      <div className="register-meta"><strong>STORE #3023</strong><span>REGISTER 01</span></div>
      <nav className="primary-nav" aria-label="Point of sale">
        <button className={`nav-tab ${activeTab === 'store' ? 'active' : ''}`} onClick={() => onTabChange('store')}>
          <span className="nav-icon">▦</span> Store
        </button>
        <button className={`nav-tab ${activeTab === 'fuel' ? 'active' : ''}`} onClick={() => onTabChange('fuel')}>
          <span className="nav-icon">⛽</span> Fuel
        </button>
      </nav>
      <div className="topbar-right">
        <span className="status-pill"><i className="live-dot" /> Online</span>
        <span className="status-pill fuel-pill"><i className="live-dot" /> Fuel online</span>
        <span className="topbar-divider" />
        <div className="cashier">
          <span className="avatar">PW</span>
          <span><strong>Phyllis W.</strong><small>Shift 1 · {saleCount} sales</small></span>
        </div>
      </div>
    </header>
  );
}
