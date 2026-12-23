import assert from 'node:assert';
import { reconcileSerials, assertStockOpen } from './stock-control.js';

const products = [{ id: 'p1', name: 'تلفزيون', trackSerial: true }, { id: 'p2', name: 'كابل', trackSerial: false }];
const warehouses = [{ id: 'w1', name: 'المخزن الرئيسي' }];
const movements = [
  { type: 'opening', productId: 'p1', warehouseId: 'w1', qty: 3, delta: 3 },
  { type: 'out', productId: 'p1', warehouseId: 'w1', qty: 1, delta: -1 },
];
const serialEvents = [
  { serial: 'A', productId: 'p1', warehouseId: 'w1', status: 'in_stock', at: '2027-01-01' },
  { serial: 'B', productId: 'p1', warehouseId: 'w1', status: 'in_stock', at: '2027-01-01' },
  { serial: 'C', productId: 'p1', warehouseId: 'w1', status: 'in_stock', at: '2027-01-01' },
  { serial: 'C', productId: 'p1', warehouseId: 'w1', status: 'sold', at: '2027-02-01' },
];
// الدفاتر: 2 (3 - 1). الفعلي: A و B بس = 2. متطابق
assert.deepStrictEqual(reconcileSerials({ products, movements, serialEvents, warehouses }), []);

// لو السيريالات أكتر من الدفاتر: فرق +1
const extra = [...serialEvents, { serial: 'D', productId: 'p1', warehouseId: 'w1', status: 'in_stock', at: '2027-03-01' }];
const mm = reconcileSerials({ products, movements, serialEvents: extra, warehouses });
assert.strictEqual(mm.length, 1);
assert.strictEqual(mm[0].diff, 1);
assert.strictEqual(mm[0].book, 2);
assert.strictEqual(mm[0].physical, 3);

// الأصناف بدون سيريال مش بتتقارن هنا
assert.ok(!reconcileSerials({ products: [products[1]], movements: [], serialEvents: [], warehouses }).length);

// الإيقاف: بيمنع الحركات بس الجرد يفضل
assert.throws(() => assertStockOpen({ stockFrozen: true }), /متوقفة/);
assert.strictEqual(assertStockOpen({ stockFrozen: true }, 'count'), true, 'الجرد مسموح وقت الإيقاف');
assert.strictEqual(assertStockOpen({ stockFrozen: false }), true);
assert.strictEqual(assertStockOpen({}), true);

console.log('✓ مطابقة المخزون: فرق السيريالات، والأصناف بدون سيريال، وإيقاف الحركات مع السماح بالجرد');
