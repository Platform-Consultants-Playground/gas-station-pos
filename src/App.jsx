import { useState } from 'react';
import TopBar from './components/TopBar.jsx';
import StoreCheckout from './components/StoreCheckout.jsx';
import FuelCheckout from './components/FuelCheckout.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('store');
  const [sales, setSales] = useState([]);
  const [lastReceipt, setLastReceipt] = useState(null);

  function recordSale(sale) {
    setSales((current) => [sale, ...current]);
  }

  return (
    <div className="app-shell">
      <TopBar activeTab={activeTab} onTabChange={setActiveTab} saleCount={sales.length} />
      <StoreCheckout
        isActive={activeTab === 'store'}
        onComplete={recordSale}
        lastReceipt={lastReceipt}
        onReceipt={setLastReceipt}
      />
      <FuelCheckout isActive={activeTab === 'fuel'} onComplete={recordSale} />
      <footer className="app-footer">
        <span>LIKES MARKET & FUEL <b>·</b> POS DEMO</span>
        <span>Store and fuel transactions are recorded locally for demonstration.</span>
      </footer>
    </div>
  );
}
