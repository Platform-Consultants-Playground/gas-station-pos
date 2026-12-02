const product = (id, name, sku, price, category, detail, icon, color, options = {}) => ({
  id, name, sku, priceCents: price, price: price / 100, category, detail, icon, color,
  taxable: true, quickKey: false, ...options,
});

export const products = [
  product('coffee', 'Fresh Drip Coffee 16oz', '012000000123', 199, 'Drinks', 'Fresh brewed · 16 oz', '☕', 'sand', { quickKey: true, popular: true }),
  product('donut', 'Glazed Donut', '012000000124', 149, 'Bakery', 'Fresh baked · glazed', '🍩', 'peach', { taxable: false, quickKey: true, popular: true }),
  product('monster-zero', 'Monster Energy Zero Ultra 16oz', '070847012345', 349, 'Drinks', 'Zero sugar · 16 oz', '⚡', 'mint', { promoGroup: 'ENERGY_2_FOR_5', popular: true }),
  product('doritos', 'Doritos Nacho Cheese', '028400047812', 229, 'Snacks', 'Nacho cheese · 2.75 oz', '▲', 'yellow', { popular: true }),
  product('ipa-six-pack', 'Craft IPA 6-Pack', '018200004561', 1199, 'Beer', 'Local craft · 6 × 12 oz', '🍺', 'sand', { ageRestricted: true, minAge: 21 }),
  product('hot-dog', 'Roller Grill Hot Dog', '051000012903', 299, 'Hot food', 'All-beef · fresh from the roller', '🌭', 'peach', { quickKey: true, popular: true }),
  product('ice', 'Premium Bagged Ice 7lb', '099900007788', 219, 'Essentials', 'Premium cube · 7 lb bag', '🧊', 'blue', { taxable: false, quickKey: true }),
  product('fountain-soda', 'Fountain Soda 20oz', '012000000125', 199, 'Drinks', 'Choose your flavor · 20 oz', '🥤', 'rose'),
  product('water', 'Spring Water 20oz', '012000000126', 179, 'Drinks', 'Still water · 20 oz', '💧', 'blue', { taxable: false }),
  product('breakfast-sandwich', 'Breakfast Sandwich', '051000012904', 549, 'Hot food', 'Egg, cheddar & sausage', '🥪', 'peach'),
  product('pizza', 'Pizza Slice', '051000012905', 349, 'Hot food', 'Pepperoni · 1 slice', '🍕', 'rose'),
  product('chips', 'Kettle Chips Sea Salt', '028400047813', 229, 'Snacks', 'Sea salt · 2 oz', '🥔', 'yellow'),
  product('trail-mix', 'Trail Mix', '028400047814', 329, 'Snacks', 'House blend · 3 oz', '🥜', 'sand'),
  product('chocolate', 'Chocolate Bar', '028400047815', 219, 'Snacks', 'Dark chocolate · 1.5 oz', '🍫', 'rose'),
  product('gum', 'Mint Gum', '028400047816', 149, 'Essentials', 'Sugar-free · 10 pieces', '🌿', 'mint'),
  product('charger', 'USB-C Cable', '099900007789', 1299, 'Essentials', '3 ft · charging cable', '🔌', 'blue'),
  product('tobacco', 'Cigarettes Pack', '099900007790', 899, 'Tobacco', '20 count', '▤', 'slate', { ageRestricted: true, minAge: 21 }),
];

export const categories = ['All items', 'Popular', 'Drinks', 'Bakery', 'Hot food', 'Snacks', 'Beer', 'Tobacco', 'Essentials'];

export const fuelGrades = [
  { id: 'regular', name: 'Regular', octane: '87 octane', price: 3.479, color: 'green' },
  { id: 'midgrade', name: 'Midgrade', octane: '89 octane', price: 3.779, color: 'blue' },
  { id: 'premium', name: 'Premium', octane: '93 octane', price: 4.079, color: 'purple' },
  { id: 'diesel', name: 'Diesel', octane: 'ULSD', price: 3.899, color: 'orange' },
];

export const recentSales = [
  { id: '1048', time: '10:42 AM', label: 'Pump 02 · Regular', total: 42.18, kind: 'Fuel' },
  { id: '1047', time: '10:38 AM', label: 'Coffee, sandwich', total: 8.63, kind: 'Store' },
  { id: '1046', time: '10:31 AM', label: 'Pump 06 · Premium', total: 55.02, kind: 'Fuel' },
];

export const money = (amount) => `$${Number(amount || 0).toFixed(2)}`;
