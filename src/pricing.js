const roundPercent = (amount, percent) => Math.round(amount * percent);

export function calculateCart(cart, { taxExempt = false, basketCoupon = false, ignoreStacking = false } = {}) {
  const units = cart.flatMap((item) => Array.from({ length: item.quantity }, (_, index) => ({
    id: item.id,
    name: item.name,
    taxable: item.taxable !== false,
    priceCents: item.priceCents ?? Math.round(item.price * 100),
    netCents: item.priceCents ?? Math.round(item.price * 100),
    quantityIndex: index,
    bundle: false,
    couponDiscountCents: 0,
  })));
  const promos = [];
  let energyUnits = units.filter((unit) => unit.id === 'monster-zero');
  for (let index = 0; index + 1 < energyUnits.length; index += 2) {
    energyUnits[index].netCents = 250;
    energyUnits[index + 1].netCents = 250;
    energyUnits[index].bundle = energyUnits[index + 1].bundle = true;
    promos.push({ label: 'Energy 2 for $5', discountCents: 198 });
  }

  const coffees = units.filter((unit) => unit.id === 'coffee');
  const donuts = units.filter((unit) => unit.id === 'donut');
  const comboCount = Math.min(coffees.length, donuts.length);
  for (let index = 0; index < comboCount; index += 1) {
    coffees[index].netCents = 150;
    donuts[index].netCents = 149;
    coffees[index].bundle = donuts[index].bundle = true;
    promos.push({ label: 'Coffee + donut combo', discountCents: 49 });
  }

  const eligibleUnits = units.filter((unit) => ignoreStacking || !unit.bundle);
  const eligibleNetCents = eligibleUnits.reduce((sum, unit) => sum + unit.netCents, 0);
  const couponDiscountCents = basketCoupon ? roundPercent(eligibleNetCents, 0.1) : 0;
  if (couponDiscountCents) {
    let remaining = couponDiscountCents;
    eligibleUnits.forEach((unit, index) => {
      const share = index === eligibleUnits.length - 1
        ? remaining
        : Math.floor(couponDiscountCents * unit.netCents / eligibleNetCents);
      unit.couponDiscountCents = Math.min(share, unit.netCents);
      remaining -= unit.couponDiscountCents;
    });
    promos.push({ label: `10% basket coupon${ignoreStacking ? ' · stacking enabled' : ''}`, discountCents: couponDiscountCents });
  }

  const itemSubtotalCents = units.reduce((sum, unit) => sum + unit.priceCents, 0);
  const afterPromosCents = units.reduce((sum, unit) => sum + unit.netCents, 0);
  const taxableCents = taxExempt ? 0 : units.reduce((sum, unit) =>
    sum + (unit.taxable ? unit.netCents - unit.couponDiscountCents : 0), 0);
  const taxCents = Math.round(taxableCents * 0.0825);
  const discountCents = itemSubtotalCents - afterPromosCents + couponDiscountCents;
  const lineItems = cart.map((item) => {
    const itemUnits = units.filter((unit) => unit.id === item.id);
    return {
      ...item,
      lineSubtotalCents: itemUnits.reduce((sum, unit) => sum + unit.priceCents, 0),
      lineTotalCents: itemUnits.reduce((sum, unit) => sum + unit.netCents - unit.couponDiscountCents, 0),
    };
  });
  return {
    itemSubtotalCents, afterPromosCents, couponDiscountCents, discountCents,
    taxableCents, taxCents, totalCents: afterPromosCents - couponDiscountCents + taxCents,
    promos, lineItems,
  };
}
