import { money } from '../data.js';

const centsToMoney = (cents) => money(cents / 100);

export default function ReceiptModal({ receipt, onClose }) {
  if (!receipt) return null;

  const promos = receipt.promos ?? [];
  const loyalty = receipt.loyalty;

  return (
    <div className="modal-backdrop receipt-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="receipt-modal" role="dialog" aria-modal="true" aria-labelledby="receipt-title">
        <button className="modal-close" onClick={onClose} aria-label="Close receipt">×</button>
        <div className="receipt-content">
          <div className="receipt-brand">LIKES MARKET &amp; FUEL</div>
          <p className="receipt-address">STORE #3023 · REGISTER 01</p>
          <h2 id="receipt-title">{receipt.type === 'Fuel' ? 'Fuel receipt' : 'Digital receipt'}</h2>
          <p className="receipt-meta">Receipt #{receipt.receiptNumber}<br />{receipt.completedAt}</p>
          <div className="receipt-lines">
            {receipt.lines.map((line, index) => (
              <div className="receipt-line" key={`${line.name || line.label}-${index}`}>
                <span>
                  {line.label || `${line.quantity} × ${line.name}`}
                  <small>{line.detail || `${money(line.unitPriceCents / 100)} each`}</small>
                </span>
                <strong>{centsToMoney(line.subtotalCents)}</strong>
              </div>
            ))}
          </div>
          {(promos.length > 0 || loyalty) && (
            <div className="receipt-promos">
              <strong>Promotions &amp; loyalty</strong>
              {promos.map((promo, index) => (
                <div key={`${promo.label}-${index}`}>
                  <span>{promo.label}</span><b>−{centsToMoney(promo.discountCents)}</b>
                </div>
              ))}
              {loyalty?.status === 'not-connected' && <div><span>Loyalty rewards</span><b>Not connected</b></div>}
              {loyalty?.memberLabel && <div><span>Loyalty member</span><b>{loyalty.memberLabel}</b></div>}
              {loyalty?.discountCents > 0 && <div><span>Loyalty discount</span><b>−{centsToMoney(loyalty.discountCents)}</b></div>}
              {loyalty?.pointsEarned != null && <div><span>Points earned</span><b>{loyalty.pointsEarned}</b></div>}
              {loyalty?.pointsRedeemed != null && <div><span>Points redeemed</span><b>{loyalty.pointsRedeemed}</b></div>}
              {promos.length === 0 && !loyalty?.status && !loyalty?.memberLabel && loyalty?.pointsEarned == null && loyalty?.pointsRedeemed == null && loyalty?.discountCents == null && (
                <div><span>No discounts or loyalty rewards applied</span><b>—</b></div>
              )}
            </div>
          )}
          <div className="receipt-totals">
            <div><span>Subtotal</span><strong>{centsToMoney(receipt.subtotalCents)}</strong></div>
            {receipt.discountCents > 0 && <div><span>Total discounts</span><strong>−{centsToMoney(receipt.discountCents)}</strong></div>}
            {receipt.taxCents != null && <div><span>Sales tax{receipt.taxExempt ? ' · exempt' : ''}</span><strong>{centsToMoney(receipt.taxCents)}</strong></div>}
            <div className="receipt-total"><span>Total</span><strong>{centsToMoney(receipt.totalCents)}</strong></div>
            <div><span>Tender · {receipt.tender}</span><strong>{receipt.tender === 'Cash' ? centsToMoney(receipt.cashReceivedCents) : centsToMoney(receipt.totalCents)}</strong></div>
            {receipt.changeCents > 0 && <div><span>Change</span><strong>{centsToMoney(receipt.changeCents)}</strong></div>}
            {receipt.idCleared && <div className="receipt-id"><span>Age verification</span><strong>ID checked</strong></div>}
          </div>
          <p className="receipt-thanks">Thank you · Demo transaction only</p>
        </div>
        <div className="receipt-actions">
          <button onClick={() => window.print()}>⎙ Print receipt</button>
          <button onClick={onClose}>Done</button>
        </div>
      </section>
    </div>
  );
}
