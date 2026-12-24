import assert from 'node:assert';
import { validateSupplier, validatePurchase, validateSupplierPayment, supplierDue, splitDiscount } from './purchases.js';

let r = validateSupplier({ name: 'شركة النور', phone: '01012345678' });
assert.strictEqual(r.ok, true);
r = validateSupplier({ name: 'أ', phone: '' });
assert.ok(r.errors.name);
r = validateSupplier({ name: 'شركة', phone: '12' });
assert.ok(r.errors.phone);

// فاتورة: 10 × 4500 = 45000 قرش، دفع 20000 نقد، آجل 25000
let p = validatePurchase({ supplierId: 's1', productId: 'p1', warehouseId: 'w1', qty: 10, unitCost: 4500, paidNow: 20000 });
assert.deepStrictEqual(p, { total: 45000, paidNow: 20000, due: 25000 });

assert.throws(() => validatePurchase({ supplierId: 's1', productId: 'p1', warehouseId: 'w1', qty: 2, unitCost: 100, paidNow: 300 }), /بين صفر والإجمالي/);
assert.throws(() => validatePurchase({ supplierId: '', productId: 'p1', warehouseId: 'w1', qty: 1, unitCost: 1, paidNow: 0 }), /المورد/);
assert.throws(() => validatePurchase({ supplierId: 's1', productId: 'p1', warehouseId: 'w1', qty: 0, unitCost: 1, paidNow: 0 }), /أكبر من صفر/);
assert.throws(() => validatePurchase({ supplierId: 's1', productId: 'p1', warehouseId: 'w1', qty: 1, unitCost: 1.5, paidNow: 0 }), /بالقروش/);

// الأجهزة بالسيريال: لازم السيريالات = الكمية
assert.throws(() => validatePurchase({ supplierId: 's1', productId: 'p1', warehouseId: 'w1', qty: 2, unitCost: 1, paidNow: 0, trackSerial: true, serials: ['A'] }), /لازم تكتب 2/);
assert.doesNotThrow(() => validatePurchase({ supplierId: 's1', productId: 'p1', warehouseId: 'w1', qty: 2, unitCost: 1, paidNow: 0, trackSerial: true, serials: ['A', 'B'] }));
assert.throws(() => validatePurchase({ supplierId: 's1', productId: 'p1', warehouseId: 'w1', qty: 1, unitCost: 1, paidNow: 0, serials: ['A'] }), /مش بيتتبع/);

// الدفعات: مش أكبر من المستحق
assert.strictEqual(validateSupplierPayment(5000, 25000), 5000);
assert.throws(() => validateSupplierPayment(30000, 25000), /أكبر من المستحق/);
assert.throws(() => validateSupplierPayment(0, 25000));

// المستحق للمورد من الفواتير والدفعات
const purchases = [{ supplierId: 's1', due: 25000 }, { supplierId: 's1', due: 0 }, { supplierId: 's2', due: 9000 }];
const payments = [{ supplierId: 's1', amount: 5000 }];
assert.strictEqual(supplierDue(purchases, payments, 's1'), 20000);
assert.strictEqual(supplierDue(purchases, payments, 's2'), 9000);
assert.strictEqual(supplierDue(purchases, payments, 's3'), 0);

assert.strictEqual(supplierDue(purchases, payments, 's1', [{ supplierId: 's1', credit: 4000 }]), 16000, 'مرتجع المشتريات بيقلل المستحق');

console.log('✓ المشتريات: التحقق من المورد والفاتورة والسيريال، والدفعات، والمستحق للمورد');
assert.deepStrictEqual(splitDiscount([100, 200], 100), [33, 67]);
assert.strictEqual(splitDiscount([1, 1, 1], 2).reduce((a, b) => a + b), 2);
assert.throws(() => splitDiscount([10], 11));
console.log('✓ المشتريات: توزيع الخصم');
