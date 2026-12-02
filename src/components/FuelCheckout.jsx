import { useMemo, useState } from 'react';
import { fuelGrades, money, recentSales } from '../data.js';
import ReceiptModal from './ReceiptModal.jsx';

export default function FuelCheckout({ isActive = true, onComplete, onReceipt, sales = [] }) {
  const [pump, setPump] = useState(4);
  const [gradeId, setGradeId] = useState('regular');
  const [unit, setUnit] = useState('dollars');
  const [amount, setAmount] = useState('40');
  const [completedSale, setCompletedSale] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const grade = fuelGrades.find((item) => item.id === gradeId);
  const enteredAmount = Math.max(0, Number(amount) || 0);
  const saleTotal = unit === 'dollars' ? enteredAmount : enteredAmount * grade.price;
  const gallons = unit === 'dollars' ? enteredAmount / grade.price : enteredAmount;
  const preview = useMemo(() => gallons.toFixed(2), [gallons]);
  const displayedSales = [...sales, ...recentSales].slice(0, 3);

  function completeFuelSale() {
    if (!saleTotal || completedSale) return;
    const completedAt = new Date();
    const totalCents = Math.round(saleTotal * 100);
    const receiptData = {
      type: 'Fuel',
      receiptNumber: `3023-${completedAt.getTime().toString().slice(-6)}`,
      completedAt: completedAt.toLocaleString(),
      lines: [{
        label: `Pump ${String(pump).padStart(2, '0')} · ${grade.name}`,
        detail: `${preview} gal @ ${money(grade.price)}/gal`,
        unitPriceCents: totalCents,
        subtotalCents: totalCents,
      }],
      subtotalCents: totalCents,
      discountCents: 0,
      promos: [],
      loyalty: { status: 'not-connected' },
      totalCents,
      tender: 'Fuel sale · simulated',
      changeCents: 0,
    };
    const sale = {
      type: 'Fuel',
      label: `Pump ${String(pump).padStart(2, '0')} · ${grade.name} · ${preview} gal`,
      total: saleTotal,
      gallons,
      tender: 'Fuel sale · simulated',
      receipt: receiptData,
    };
    setCompletedSale(sale);
    setReceipt(receiptData);
    setAmount('');
    onReceipt(receiptData);
    onComplete(sale);
  }

  function setNextAmount(value) {
    setAmount(value);
    setCompletedSale(null);
  }

  return (
    <div className="workspace fuel-workspace" hidden={!isActive}>
      <main className="fuel-main">
        <div className="page-heading fuel-heading">
          <div>
            <p className="eyebrow">REGISTER 01 <span>·</span> FORECOURT</p>
            <h1>Fuel transaction <span className="heading-icon">⛽</span></h1>
            <p className="heading-subtitle">Ring up a pump sale or prepare a customer prepay.</p>
          </div>
          <div className="fuel-status"><span className="live-dot" /> 8 pumps online</div>
        </div>

        <section className="fuel-card">
          <div className="section-title-row"><div><span className="step-number">01</span><div><h2>Select a pump</h2><p>Choose the customer's pump number</p></div></div><span className="section-aside">PUMPS 01—08</span></div>
          <div className="pump-grid">
            {Array.from({ length: 8 }, (_, index) => index + 1).map((number) => (
              <button className={`pump-button ${pump === number ? 'selected' : ''}`} key={number} onClick={() => setPump(number)}>
                <span className="pump-number">{String(number).padStart(2, '0')}</span>
                <span className="pump-state"><i /> Ready</span>
                {pump === number && <span className="pump-check">✓</span>}
              </button>
            ))}
          </div>
          <div className="section-title-row grade-title"><div><span className="step-number">02</span><div><h2>Choose fuel grade</h2><p>Current price per gallon</p></div></div><span className="section-aside">UPDATED 6 MIN AGO</span></div>
          <div className="grade-grid">
            {fuelGrades.map((item) => (
              <button key={item.id} className={`grade-card ${item.color} ${gradeId === item.id ? 'selected' : ''}`} onClick={() => setGradeId(item.id)}>
                <span className="grade-pump">⛽</span>
                <span className="grade-name">{item.name}</span>
                <span className="grade-octane">{item.octane}</span>
                <strong>{money(item.price)}<small> / gal</small></strong>
                {gradeId === item.id && <span className="grade-check">✓</span>}
              </button>
            ))}
          </div>
        </section>
      </main>

      <aside className="fuel-side">
        <section className="prepay-card">
          <div className="prepay-heading"><span className="prepay-icon">＄</span><div><h2>Prepay amount</h2><p>Set the transaction limit</p></div></div>
          <div className="amount-toggle" role="group" aria-label="Amount unit">
            <button className={unit === 'dollars' ? 'active' : ''} onClick={() => setUnit('dollars')}>Dollars</button>
            <button className={unit === 'gallons' ? 'active' : ''} onClick={() => setUnit('gallons')}>Gallons</button>
          </div>
          <label className="amount-label" htmlFor="fuel-amount">{unit === 'dollars' ? 'Amount in dollars' : 'Amount in gallons'}</label>
          <div className="amount-field"><span>{unit === 'dollars' ? '$' : '⛽'}</span><input id="fuel-amount" type="number" min="0" step={unit === 'dollars' ? '1' : '0.1'} value={amount} onChange={(event) => setNextAmount(event.target.value)} /><small>{unit === 'dollars' ? 'USD' : 'GAL'}</small></div>
          <div className="quick-amounts">
            {(unit === 'dollars' ? [20, 40, 60, 80] : [5, 10, 15, 20]).map((value) => (
              <button className={Number(amount) === value ? 'active' : ''} key={value} onClick={() => setNextAmount(String(value))}>{unit === 'dollars' ? `$${value}` : `${value} gal`}</button>
            ))}
          </div>
          <div className="fuel-estimate">
            <div><span>Fuel grade</span><strong>{grade.name} <small>{money(grade.price)}/gal</small></strong></div>
            <div><span>Estimated volume</span><strong>~{preview} gal</strong></div>
            <div className="estimate-total"><span>Prepay total</span><strong>{money(saleTotal)}</strong></div>
          </div>
          <button className="fuel-complete" disabled={!saleTotal || Boolean(completedSale)} onClick={completeFuelSale}>Complete fuel sale <span>→</span></button>
          <p className="fuel-demo-note">Demo only · No pump or payment system is connected</p>
          {completedSale && (
            <div className="fuel-success" role="status">
              <span>✓</span><div><strong>Fuel sale recorded</strong><small>{completedSale.label} · {money(completedSale.total)}</small></div>
              <button onClick={() => setCompletedSale(null)} aria-label="Dismiss confirmation">×</button>
            </div>
          )}
        </section>

        <section className="recent-card">
          <div className="recent-heading"><h2>Recent sales</h2><span className="recent-period">TODAY</span></div>
          <div className="recent-list">
            {displayedSales.map((sale) => (
              <div className="recent-row" key={sale.id}>
                <span className={`recent-symbol ${sale.kind === 'Fuel' ? 'fuel' : 'store'}`}>{sale.kind === 'Fuel' ? '⛽' : '▦'}</span>
                <div><strong>{sale.label}</strong><small>{sale.time} · #{sale.id}</small></div>
                <b>{money(sale.total)}</b>
              </div>
            ))}
          </div>
        </section>
      </aside>
      <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
