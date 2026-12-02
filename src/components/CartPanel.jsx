import { useEffect, useMemo, useState } from 'react';
import { money } from '../data.js';
import { calculateCart } from '../pricing.js';
import ReceiptModal from './ReceiptModal.jsx';

const centsToMoney = (cents) => money(cents / 100);

export default function CartPanel({ cart, onChangeQuantity, onComplete, onCancelSale, lastReceipt, receiptRequest }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [tender, setTender] = useState('card');
  const [cashReceived, setCashReceived] = useState('');
  const [basketCoupon, setBasketCoupon] = useState(false);
  const [taxExempt, setTaxExempt] = useState(false);
  const [ignoreStacking, setIgnoreStacking] = useState(false);
  const [processing, setProcessing] = useState(false);
  const pricing = useMemo(() => calculateCart(cart, { basketCoupon, taxExempt, ignoreStacking }), [cart, basketCoupon, taxExempt, ignoreStacking]);
  const itemCount = cart.reduce((count, item) => count + item.quantity, 0);
  const cashCents = Math.round((Number(cashReceived) || 0) * 100);
  const canComplete = tender !== 'cash' || cashCents >= pricing.totalCents;
  const canPay = cart.length > 0 && cart.every((item) => !item.ageRestricted || item.idVerified);

  useEffect(() => {
    if (receiptRequest > 0 && lastReceipt) {
      setReceipt(lastReceipt);
      setReceiptOpen(true);
    }
  }, [receiptRequest, lastReceipt]);

  function finishSale() {
    if (!canPay || !canComplete || processing) return;
    const changeCents = tender === 'cash' ? cashCents - pricing.totalCents : 0;
    const completedAt = new Date();
    const newReceipt = {
      receiptNumber: `3023-${completedAt.getTime().toString().slice(-6)}`,
      completedAt: completedAt.toLocaleString(),
      lines: pricing.lineItems.map((item) => ({
        name: item.name, quantity: item.quantity, unitPriceCents: item.priceCents,
        subtotalCents: item.lineSubtotalCents, totalCents: item.lineTotalCents,
        taxable: item.taxable !== false,
      })),
      subtotalCents: pricing.itemSubtotalCents,
      discountCents: pricing.discountCents,
      promos: pricing.promos.map((promo) => ({ ...promo })),
      taxCents: pricing.taxCents,
      totalCents: pricing.totalCents,
      taxExempt,
      loyalty: { status: 'not-connected' },
      tender: tender === 'cash' ? 'Cash' : 'Card · simulated',
      cashReceivedCents: tender === 'cash' ? cashCents : null,
      changeCents,
      idCleared: cart.some((item) => item.ageRestricted && item.idVerified),
    };
    const sale = {
      type: 'Store',
      label: cart.map((item) => `${item.quantity}× ${item.name}`).join(', '),
      total: pricing.totalCents / 100,
      itemCount,
      tender: newReceipt.tender,
      change: changeCents / 100,
      receipt: newReceipt,
    };
    const complete = () => {
      setProcessing(false);
      setCheckoutOpen(false);
      setTender('card');
      setCashReceived('');
      setBasketCoupon(false);
      setTaxExempt(false);
      setIgnoreStacking(false);
      setReceipt(newReceipt);
      setReceiptOpen(true);
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          const context = new AudioContextClass();
          [784, 988, 1175].forEach((frequency, index) => {
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            const startAt = context.currentTime + index * 0.11;
            oscillator.frequency.value = frequency;
            gain.gain.setValueAtTime(0.025, startAt);
            gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.12);
            oscillator.connect(gain);
            gain.connect(context.destination);
            oscillator.start(startAt);
            oscillator.stop(startAt + 0.12);
            oscillator.onended = () => { if (index === 2) context.close(); };
          });
        }
      } catch {
        // Audio feedback is optional.
      }
      onComplete(sale);
    };
    if (tender === 'card') {
      setProcessing(true);
      window.setTimeout(complete, 2000);
    } else {
      complete();
    }
  }

  function closeCheckout() {
    if (!processing) setCheckoutOpen(false);
  }

  function cancelSale() {
    if (!cart.length || processing) return;
    setCheckoutOpen(false);
    setTender('card');
    setCashReceived('');
    setBasketCoupon(false);
    setTaxExempt(false);
    setIgnoreStacking(false);
    onCancelSale();
  }

  return (
    <>
      <aside className="cart-panel">
        <div className="cart-heading">
          <div><p className="cart-kicker">REGISTER 01 · ORDER #1049</p><h2>Current sale <span className="cart-count">{itemCount}</span></h2></div>
          <div className="cart-heading-actions">
            {cart.length > 0 && <button className="cancel-sale" onClick={cancelSale} disabled={processing}>Cancel sale</button>}
            <span className="sale-live"><i className="live-dot" /> LIVE</span>
          </div>
        </div>
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <span className="empty-bag">⌑</span>
              <strong>Sale is ready</strong>
              <p>Scan a barcode or tap an item to add it.</p>
            </div>
          ) : cart.map((item) => {
            const priced = pricing.lineItems.find((line) => line.id === item.id);
            return (
              <div className="cart-line" key={item.id}>
                <span className={`cart-thumb ${item.color}`}>{item.icon}</span>
                <div className="cart-line-info">
                  <strong>{item.name}</strong>
                  <span>{money(item.price)} each {item.ageRestricted && <em className="verified-tag">{item.idVerified ? 'ID VERIFIED' : 'VERIFY ID'}</em>}</span>
                  <div className="quantity-control">
                    <button onClick={() => onChangeQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => onChangeQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}>+</button>
                  </div>
                </div>
                <strong className="line-total">{centsToMoney(priced?.lineTotalCents ?? 0)}</strong>
              </div>
            );
          })}
        </div>

        <div className="cart-bottom">
          <div className="cart-toggles">
            <button className={`cart-toggle ${taxExempt ? 'active amber' : ''}`} onClick={() => setTaxExempt((value) => !value)} aria-pressed={taxExempt}>Tax Exempt <span>{taxExempt ? 'ON' : 'OFF'}</span></button>
            <button className={`cart-toggle ${ignoreStacking ? 'active' : ''}`} onClick={() => setIgnoreStacking((value) => !value)} aria-pressed={ignoreStacking}>Ignore Stacking Rules <span>{ignoreStacking ? 'ON' : 'OFF'}</span></button>
          </div>
          <button className={`discount-button ${basketCoupon ? 'enabled' : ''}`} onClick={() => setBasketCoupon((active) => !active)}>
            <span>％</span> {basketCoupon ? 'Remove 10% basket coupon' : 'Apply 10% basket coupon'} <span className="discount-plus">{basketCoupon ? '−' : '+'}</span>
          </button>
          <div className="totals">
            <div><span>Items subtotal <small>({itemCount})</small></span><strong>{centsToMoney(pricing.itemSubtotalCents)}</strong></div>
            {pricing.promos.map((promo, index) => <div className="discount-row" key={`${promo.label}-${index}`}><span>{promo.label}</span><strong>−{centsToMoney(promo.discountCents)}</strong></div>)}
            {taxExempt && <div className="tax-exempt-note"><span>Tax exemption applied</span><strong>$0.00</strong></div>}
            <div><span>Sales tax <small>8.25%</small></span><strong>{centsToMoney(pricing.taxCents)}</strong></div>
            <div className="total-row"><span>Total due</span><strong>{centsToMoney(pricing.totalCents)}</strong></div>
          </div>
          <button className="checkout-button" disabled={!canPay} onClick={() => setCheckoutOpen(true)}>
            {canPay ? `Tender ${centsToMoney(pricing.totalCents)}` : 'Verify ID before tender'} <span>→</span>
          </button>
          <div className="secure-note">Local demo · No payment is processed</div>
        </div>
      </aside>

      {checkoutOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closeCheckout()}>
          <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
            {!processing && <button className="modal-close" onClick={closeCheckout} aria-label="Close checkout">×</button>}
            <span className="modal-kicker">STORE #3023 · REGISTER 01</span>
            <h2 id="checkout-title">{processing ? 'Processing card' : 'Complete sale'}</h2>
            <p className="modal-description">{processing ? 'Simulating secure card authorization. No payment is sent.' : 'Select tender and confirm this local-only transaction.'}</p>
            <div className="modal-total"><span>Total due</span><strong>{centsToMoney(pricing.totalCents)}</strong></div>
            {processing ? (
              <div className="processing-state" role="status"><span className="spinner" /> Please wait · processing for 2 seconds</div>
            ) : (
              <>
                <div className="tender-options" role="group" aria-label="Payment type">
                  <button className={tender === 'card' ? 'tender-option selected' : 'tender-option'} onClick={() => setTender('card')}>
                    <span className="tender-icon">▤</span><span><strong>Card</strong><small>Simulated · no charge</small></span>{tender === 'card' && <b>✓</b>}
                  </button>
                  <button className={tender === 'cash' ? 'tender-option selected' : 'tender-option'} onClick={() => setTender('cash')}>
                    <span className="tender-icon">＄</span><span><strong>Cash</strong><small>Cash drawer tender</small></span>{tender === 'cash' && <b>✓</b>}
                  </button>
                </div>
                {tender === 'cash' && (
                  <div className="cash-entry">
                    <label htmlFor="cash-received">Cash received</label>
                    <div className="cash-input-wrap"><span>$</span><input id="cash-received" type="number" min="0" step="0.01" value={cashReceived} onChange={(event) => setCashReceived(event.target.value)} placeholder="0.00" autoFocus /></div>
                    <div className="cash-shortcuts">
                      <button onClick={() => setCashReceived((pricing.totalCents / 100).toFixed(2))}>Exact Cash</button>
                      {[5, 10, 20, 50, 100].map((amount) => <button key={amount} onClick={() => setCashReceived(amount.toFixed(2))}>${amount}</button>)}
                    </div>
                    {cashReceived && <div className={`change-row ${canComplete ? '' : 'short'}`}><span>{canComplete ? 'Change due' : 'Amount remaining'}</span><strong>{centsToMoney(canComplete ? cashCents - pricing.totalCents : pricing.totalCents - cashCents)}</strong></div>}
                  </div>
                )}
                <button className="modal-complete" disabled={!canComplete || !canPay} onClick={finishSale}>
                  Complete sale <span>→</span>
                </button>
              </>
            )}
            <p className="modal-footnote">No external payment service or hardware is connected.</p>
          </section>
        </div>
      )}

      <ReceiptModal receipt={receiptOpen ? receipt : null} onClose={() => setReceiptOpen(false)} />
    </>
  );
}
