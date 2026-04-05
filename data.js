// ============================================
// POOLMARKET — Shared Data Store
// ============================================

const LOTS_DATA = [
  {
    id: 1,
    emoji: '🧴',
    name: 'Shampoo Premium 400ml',
    category: 'belleza',
    categoryLabel: 'Belleza',
    brand: 'Sedal',
    provider: 'Distribuidora ABC',
    description: 'Shampoo premium con keratina para cabello dañado. Presentación profesional 400ml. Ideal para reventa o consumo personal. Retiro en el local de Lunes a Viernes de 9 a 18hs.',
    totalUnits: 100,
    reservedUnits: 60,
    unitPrice: 3000,
    totalPrice: 300000,
    timeLeft: { h: 2, m: 14, s: 33 },
    hoursTotal: 72,
    hoursLeft: 2.24,
    status: 'urgent',
    address: 'Av. San Martín 1234, La Matanza'
  },
  {
    id: 2,
    emoji: '🧹',
    name: 'Detergente Ultra Concentrado 1L',
    category: 'limpieza',
    categoryLabel: 'Limpieza',
    brand: 'Magistral',
    provider: 'Limpieza Total SA',
    description: 'Detergente ultra concentrado, rinde hasta 5 veces más que el detergente común. Pack de 50 botellas de 1 litro. Perfume limón.',
    totalUnits: 50,
    reservedUnits: 35,
    unitPrice: 1500,
    totalPrice: 75000,
    timeLeft: { h: 18, m: 45, s: 10 },
    hoursTotal: 48,
    hoursLeft: 18.75,
    status: 'active',
    address: 'Belgrano 456, CABA'
  },
  {
    id: 3,
    emoji: '🫒',
    name: 'Aceite de Oliva Extra Virgen 500ml',
    category: 'alimentos',
    categoryLabel: 'Alimentos',
    brand: 'Nucete',
    provider: 'Distribuidora Norpatagonia',
    description: 'Aceite de oliva extra virgen de primera presión en frío. Ideal para consumo y reventa. Botellas de vidrio 500ml.',
    totalUnits: 80,
    reservedUnits: 45,
    unitPrice: 7000,
    totalPrice: 560000,
    timeLeft: { h: 6, m: 20, s: 0 },
    hoursTotal: 120,
    hoursLeft: 6.33,
    status: 'urgent',
    address: 'Industrial Norte 890, Rosario'
  },
  {
    id: 4,
    emoji: '☕',
    name: 'Café en Grano Premium 1kg',
    category: 'alimentos',
    categoryLabel: 'Alimentos',
    brand: 'Cabrales',
    provider: 'Café del Sur',
    description: 'Café en grano 100% arábica, tostado artesanal. Bolsas de 1kg con válvula desgasificadora. Origen Colombia/Brasil.',
    totalUnits: 40,
    reservedUnits: 12,
    unitPrice: 12000,
    totalPrice: 480000,
    timeLeft: { h: 48, m: 0, s: 0 },
    hoursTotal: 72,
    hoursLeft: 48,
    status: 'active',
    address: 'Palermo 234, CABA'
  },
  {
    id: 5,
    emoji: '💡',
    name: 'Lamparas LED 9W E27 (pack x10)',
    category: 'electronica',
    categoryLabel: 'Electrónica',
    brand: 'Osram',
    provider: 'Electro Mayorista Norte',
    description: 'Lámparas LED 9W base E27, luz blanca fría 6500K. Vida útil 15.000hs. Packs de 10 unidades. Garantía 1 año.',
    totalUnits: 200,
    reservedUnits: 100,
    unitPrice: 800,
    totalPrice: 160000,
    timeLeft: { h: 31, m: 15, s: 0 },
    hoursTotal: 48,
    hoursLeft: 31.25,
    status: 'active',
    address: 'Av. Callao 567, CABA'
  },
  {
    id: 6,
    emoji: '🧼',
    name: 'Jabón de Tocador Dove x90g',
    category: 'limpieza',
    categoryLabel: 'Limpieza',
    brand: 'Dove',
    provider: 'Distribuidora ABC',
    description: 'Jabón de tocador Dove hidratación profunda. Lote de 200 unidades x 90 gramos. Precio de proveedor.',
    totalUnits: 200,
    reservedUnits: 195,
    unitPrice: 400,
    totalPrice: 80000,
    timeLeft: { h: 0, m: 45, s: 22 },
    hoursTotal: 24,
    hoursLeft: 0.75,
    status: 'urgent',
    address: 'Av. San Martín 1234, La Matanza'
  }
];

// User reservations (simulated)
const MY_RESERVATIONS = [
  {
    lotId: 1,
    units: 10,
    subtotal: 30000,
    reservedAt: '2025-04-03T14:30:00',
    status: 'active'
  },
  {
    lotId: 4,
    units: 5,
    subtotal: 60000,
    reservedAt: '2025-04-04T09:15:00',
    status: 'active'
  }
];

// Util: format currency
function formatPrice(n) {
  return '$' + n.toLocaleString('es-AR');
}

// Util: time remaining
function formatTime(lot) {
  if (lot.timeLeft.h > 48) return Math.floor(lot.hoursLeft) + 'd restante';
  if (lot.timeLeft.h >= 1) return lot.timeLeft.h + 'h ' + lot.timeLeft.m + 'm';
  return lot.timeLeft.m + 'm ' + lot.timeLeft.s + 's';
}

// Util: progress percent
function calcProgress(lot) {
  return Math.round((lot.reservedUnits / lot.totalUnits) * 100);
}
