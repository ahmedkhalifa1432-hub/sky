import assert from 'node:assert';
import { validateSalesReturn, validatePurchaseReturn } from './returns.js';

const ev = [
  { serial: 'S1', status: 'in_stock', warehouseId: 'w1', at: '2027-01-01' },
  { serial: 'S1', status: 'sold', warehouseId: null, contractId: 'c1', at: '2027-02-01' },
  { serial: 'S2', status: 'sold', warehouseId: null, contractId: 'c2', at: '2027-02-01' },
  { serial: 'S3', status: 'in_stock', warehouseId: 'w1', at: '2027-01-01' },
];

// مرتجع مبيعات: السيريال لازم يكون متباع في نفس العقد
assert.deepStrictEqual(validateSalesReturn({ contractId: 'c1', productId: 'p', warehouseId: 'w1', qty: 1, serials: ['S1'], trackSerial: true, serialEvents: ev, refund: 5000 }), { qty: 1, refund: 5000 });
assert.throws(() => validateSalesReturn({ contractId: 'c1', productId: 'p', warehouseId: 'w1', qty: 1, serials: ['S2'], trackSerial: true, serialEvents: ev }), /مش متباع في العقد/);
assert.throws(() => validateSalesReturn({ contractId: 'c1', productId: 'p', warehouseId: 'w1', qty: 1, serials: ['S3'], trackSerial: true, serialEvents: ev }), /مش متباع عشان/);
assert.throws(() => validateSalesReturn({ contractId: 'c1', productId: 'p', warehouseId: 'w1', qty: 2, serials: ['S1'], trackSerial: true, serialEvents: ev }), /لازم تكتب 2/);
assert.throws(() => validateSalesReturn({ contractId: 'c1', productId: 'p', warehouseId: 'w1', qty: 1, serials: ['S1'], trackSerial: true, serialEvents: ev, refund: -1 }), /صفر أو أكتر/);
assert.throws(() => validateSalesReturn({ contractId: '', productId: 'p', warehouseId: 'w1', qty: 1, serials: [], trackSerial: false, serialEvents: [] }), /العقد/);

// مرتجع مشتريات: من المخزن نفسه، والرصيد يكفي
assert.deepStrictEqual(validatePurchaseReturn({ productId: 'p', warehouseId: 'w1', qty: 1, serials: ['S3'], trackSerial: true, serialEvents: ev, balanceNow: 1, credit: 4000 }), { qty: 1, credit: 4000 });
assert.throws(() => validatePurchaseReturn({ productId: 'p', warehouseId: 'w1', qty: 1, serials: ['S1'], trackSerial: true, serialEvents: ev, balanceNow: 1 }), /مش موجود في المخزن/, 'S1 متباع');
assert.throws(() => validatePurchaseReturn({ productId: 'p', warehouseId: 'w2', qty: 1, serials: ['S3'], trackSerial: true, serialEvents: ev, balanceNow: 1 }), /مخزن تاني/);
assert.throws(() => validatePurchaseReturn({ productId: 'p', warehouseId: 'w1', qty: 5, serials: [], trackSerial: false, serialEvents: [], balanceNow: 2 }), /الرصيد مش كفاية/);

console.log('✓ المرتجعات: مرتجع المبيعات بالسيريال للعقد، ومرتجع المشتريات من المخزن والرصيد');
