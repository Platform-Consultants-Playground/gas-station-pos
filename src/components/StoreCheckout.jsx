import { useEffect, useMemo, useRef, useState } from 'react';
import { categories, money, products } from '../data.js';
import CartPanel from './CartPanel.jsx';

function ProductCard({ product, onAdd }) {
  return (
    <button className="product-card" onClick={() => onAdd(product)} aria-label={`${product.ageRestricted ? 'Verify age to add' : 'Add'} ${product.name}`}>
      <span className={`product-art ${product.color}`}>{product.icon}</span>
      <span className="product-info">
        <span className="product-name">{product.name}</span>
        <span className="product-detail">{product.category} · SKU {product.sku}</span>
        <span className="product-price">{money(product.price)}</span>
      </span>
      {product.ageRestricted && <span className="age-badge">21+</span>}
      <span className="add-product" aria-hidden="true">{product.ageRestricted ? 'ID' : '+'}</span>
    </button>
  );
}

function playTone(frequency = 740, duration = 0.065, delay = 0) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, context.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + delay + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(context.currentTime + delay);
    oscillator.stop(context.currentTime + delay + duration);
    oscillator.onended = () => context.close();
  } catch {
    // Audio feedback is optional; POS actions never depend on it.
  }
}

export default function StoreCheckout({ isActive = true, onComplete, lastReceipt, onReceipt }) {
  const [category, setCategory] = useState('All items');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [ageProduct, setAgeProduct] = useState(null);
  const [ageMessage, setAgeMessage] = useState('');
  const [scannerMessage, setScannerMessage] = useState('Scanner ready · scan or type a UPC');
  const [scannerTone, setScannerTone] = useState('ready');
  const [cashierMessage, setCashierMessage] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [receiptRequest, setReceiptRequest] = useState(0);
  const searchInput = useRef(null);
  const scanBuffer = useRef('');
  const lastScanKeyAt = useRef(0);

  function scanBarcode(sku) {
    const match = products.find((item) => item.sku === sku.trim());
    if (match) {
      setScannerMessage(`Scanned ${match.name} · ${match.sku}`);
      setScannerTone('success');
      playTone();
      addProduct(match);
    } else {
      setScannerMessage(`No product found for barcode ${sku}`);
      setScannerTone('error');
      playTone(220, 0.16);
    }
  }

  function submitBarcode(event) {
    event.preventDefault();
    const sku = barcodeInput.trim();
    if (!sku) return;
    scanBarcode(sku);
    setBarcodeInput('');
  }

  useEffect(() => {
    if (!isActive) return undefined;
    function handleScanner(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      const isTyping = target instanceof HTMLElement && (
        target.isContentEditable
        || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      );
      if (isTyping) return;
      if (event.key === 'Enter' && scanBuffer.current.length) {
        event.preventDefault();
        const sku = scanBuffer.current;
        scanBuffer.current = '';
        scanBarcode(sku);
        return;
      }
      if (!/^\d$/.test(event.key)) return;
      const now = performance.now();
      scanBuffer.current = now - lastScanKeyAt.current < 50 ? `${scanBuffer.current}${event.key}` : event.key;
      lastScanKeyAt.current = now;
      if (scanBuffer.current.length > 32) scanBuffer.current = event.key;
    }
    window.addEventListener('keydown', handleScanner);
    return () => {
      window.removeEventListener('keydown', handleScanner);
      scanBuffer.current = '';
    };
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return undefined;
    function focusSearch(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput.current?.focus();
      }
    }
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, [isActive]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory = Boolean(query) || category === 'All items'
        || (category === 'Popular' ? item.popular : item.category === category);
      return matchesCategory && (!query || `${item.name} ${item.detail} ${item.category} ${item.sku}`.toLowerCase().includes(query));
    });
  }, [category, search]);
  const quickKeys = products.filter((item) => item.quickKey);

  function addProduct(item) {
    if (item.ageRestricted) {
      setAgeProduct(item);
      setAgeMessage('');
      playTone(620, 0.08);
      playTone(620, 0.08, 0.14);
      return;
    }
    setCart((current) => {
      const existing = current.find((line) => line.id === item.id);
      return existing
        ? current.map((line) => line.id === item.id ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { ...item, quantity: 1 }];
    });
    playTone();
  }

  function verifyAge(method) {
    const item = ageProduct;
    if (!item) return;
    setCart((current) => {
      const existing = current.find((line) => line.id === item.id);
      return existing
        ? current.map((line) => line.id === item.id ? { ...line, quantity: line.quantity + 1, idVerified: true } : line)
        : [...current, { ...item, quantity: 1, idVerified: true }];
    });
    setAgeProduct(null);
    setAgeMessage('');
    setScannerMessage(`${method} · ${item.name} approved for this sale`);
    setScannerTone('success');
    playTone(880, 0.08);
    playTone(1175, 0.12, 0.1);
  }

  function changeQuantity(id, amount) {
    setCart((current) => current
      .map((item) => item.id === id ? { ...item, quantity: item.quantity + amount } : item)
      .filter((item) => item.quantity > 0));
  }

  function handleComplete(sale) {
    setCart([]);
    setAgeProduct(null);
    onReceipt(sale.receipt);
    onComplete(sale);
  }

  function cancelSale() {
    setCart([]);
    setAgeProduct(null);
    setAgeMessage('');
    setCashierMessage('Sale canceled.');
  }

  function noSale() {
    setCashierMessage('Drawer open simulated · no hardware connected');
    playTone(620, 0.08);
  }

  return (
    <div className="workspace store-workspace" hidden={!isActive}>
      <aside className="store-rail">
        <div className="rail-heading"><span>SELL</span><strong>Categories</strong></div>
        <nav className="category-list" aria-label="Product categories">
          {categories.map((name) => (
            <button key={name} className={`category-tab ${category === name ? 'selected' : ''}`} onClick={() => setCategory(name)}>
              <span className="category-icon">{name === 'All items' ? '▦' : name === 'Popular' ? '★' : name === 'Drinks' ? '◉' : name === 'Bakery' ? '◌' : name === 'Hot food' ? '♨' : name === 'Snacks' ? '◇' : name === 'Beer' ? '♜' : name === 'Tobacco' ? '▤' : '＋'}</span>
              <span>{name}</span>
              {name === 'Popular' && <small>HOT</small>}
            </button>
          ))}
        </nav>
        <section className="rail-actions" aria-label="Sale actions">
          <div className="rail-heading"><span>REGISTER</span><strong>Sale actions</strong></div>
          <button onClick={() => { setAgeProduct(products.find((item) => item.id === 'ipa-six-pack')); setAgeMessage('Test mode · verify an age-restricted item to exercise the age gate.'); playTone(620, 0.08); playTone(620, 0.08, 0.14); }}>🪪 <span>Age Check Test</span></button>
          <button onClick={noSale}>↗ <span>No Sale / Open Drawer</span></button>
          <button disabled={!lastReceipt} onClick={() => setReceiptRequest((count) => count + 1)}>⎙ <span>Reprint Last Receipt</span></button>
        </section>
        <div className="scanner-box">
          <div className="scanner-title"><span className={`scanner-indicator ${scannerTone}`} /> SCANNER INPUT</div>
          <p role="status">{scannerMessage}</p>
          <form className="manual-scan-form" onSubmit={submitBarcode}>
            <label htmlFor="manual-upc">Manual UPC Entry</label>
            <div className="manual-scan-control">
              <input
                id="manual-upc"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Enter UPC · press Enter"
                value={barcodeInput}
                onChange={(event) => setBarcodeInput(event.target.value)}
              />
              <button type="submit" disabled={!barcodeInput.trim()}>Add</button>
            </div>
          </form>
        </div>
        {cashierMessage && <p className="cashier-feedback" role="status">{cashierMessage}</p>}
      </aside>

      <main className="store-main">
        <div className="page-heading">
          <div>
            <p className="eyebrow">REGISTER 01 <span>·</span> IN-STORE</p>
            <h1>New sale <span className="heading-icon">▦</span></h1>
            <p className="heading-subtitle">Tap a quick key or scan an item to add it to the sale.</p>
          </div>
          <span className="date-chip">STORE #3023</span>
        </div>
        <div className="catalog-toolbar">
          <h2>{search.trim() ? 'Search results' : category === 'All items' ? 'Product catalog' : category}</h2>
          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <input ref={searchInput} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products by name or UPC" aria-label="Search products by name or UPC" />
            <kbd>⌘ K</kbd>
          </label>
        </div>
        <section className="quick-key-section" aria-label="Quick key products">
          <div className="section-caption"><strong>QUICK KEYS</strong><span>PINNED · TAP TO ADD</span></div>
          <div className="quick-key-row">
            {quickKeys.map((item) => (
              <button key={item.id} className="quick-key" onClick={() => addProduct(item)}>
                <span className={`quick-icon ${item.color}`}>{item.icon}</span><span>{item.name}</span><strong>{money(item.price)}</strong>
              </button>
            ))}
          </div>
        </section>
        <div className="catalog-summary">
          <h2>{search.trim() ? `Results for “${search.trim()}”` : category === 'All items' ? 'All products' : `${category} products`}</h2>
          <span>{visibleProducts.length} items</span>
        </div>
        {visibleProducts.length ? (
          <div className="product-grid">
            {visibleProducts.map((item) => <ProductCard key={item.id} product={item} onAdd={addProduct} />)}
          </div>
        ) : (
          <div className="empty-search"><span>⌕</span><strong>No items found</strong><p>Try a different search or category.</p></div>
        )}
        <div className="catalog-footer"><span className="stock-dot" /> Inventory synced · local demo <span className="footer-divider">·</span> prices include tax where applicable</div>
      </main>
      <CartPanel
        cart={cart}
        onChangeQuantity={changeQuantity}
        onComplete={handleComplete}
        onCancelSale={cancelSale}
        lastReceipt={lastReceipt}
        receiptRequest={receiptRequest}
      />

      {ageProduct && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setAgeProduct(null)}>
          <section className="age-modal" role="dialog" aria-modal="true" aria-labelledby="age-title">
            <div className="age-icon">21+</div>
            <span className="modal-kicker">AGE RESTRICTED · MINIMUM AGE {ageProduct.minAge || 21}</span>
            <h2 id="age-title">Verify customer age</h2>
            <p className="modal-description"><strong>{ageProduct.name}</strong> cannot be added until a valid ID is checked. Confirm the customer meets the minimum age requirement.</p>
            {ageMessage && <p className="age-test-note" role="status">{ageMessage}</p>}
            <button className="verify-button" onClick={() => verifyAge('ID checked & verified')}>✓ &nbsp; ID checked &amp; verified</button>
            <button className="verify-button secondary" onClick={() => verifyAge('Simulated license scan successful')}>▤ &nbsp; Simulate scan-license success</button>
            <button className="underage-button" onClick={() => { setAgeProduct(null); setAgeMessage(''); setScannerMessage('Age verification cancelled · restricted item not added'); setScannerTone('error'); }}>Underage / Cancel</button>
            <p className="modal-footnote">Demonstration only · no ID or personal data is collected.</p>
          </section>
        </div>
      )}
    </div>
  );
}
