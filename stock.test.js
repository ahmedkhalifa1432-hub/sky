import assert from 'node:assert';
import { validateMovement, balance, transferPair, serialState, signedQty } from './stock.js';

const moves = [
  { type: 'opening', productId: 'p1', warehouseId: 'w1', qty: 10, delta: 10 },
  { type: 'in', productId: 'p1', warehouseId: 'w1', qty: 5 },
  { type: 'out', productId: 'p1', warehouseId: 'w1', qty: 3 },
];
moves.forEach(m => m.delta = signedQty(m));
assert.strictEqual(balance(moves, 'p1', 'w1'), 12, 'الرصيد = 10 + 5 - 3');
assert.strictEqual(balance(moves, 'p1', 'w2'), 0, 'مخزن تاني = صفر');

// صرف أكتر من المتاح يترفض
assert.throws(() => validateMovement({ type: 'out', qty: 13 }, 12), /مش كفاية/);
assert.doesNotThrow(() => validateMovement({ type: 'out', qty: 12 }, 12), 'صرف الرصيد كله مسموح');

// الجرد: موجب وسالب
assert.strictEqual(signedQty({ type: 'adjust', qty: -2 }), -2);
assert.strictEqual(signedQty({ type: 'adjust', qty: 4 }), 4);
assert.throws(() => validateMovement({ type: 'adjust', qty: -20 }, 12), /مش كفاية/);

// قيم غلط
assert.throws(() => validateMovement({ type: 'in', qty: 0 }, 0));
assert.throws(() => validateMovement({ type: 'in', qty: 1.5 }, 0));
assert.throws(() => validateMovement({ type: 'in', qty: -3 }, 0), /موجبة/);
assert.throws(() => validateMovement({ type: 'bogus', qty: 1 }, 0));

// التحويل: حركتين، ومجموعهم صفر
const pair = transferPair({ productId: 'p1', fromWarehouse: 'w1', toWarehouse: 'w2', qty: 4, date: '2027-03-13', by: 'u1' }, 12, moves);
assert.strictEqual(pair.length, 2);
assert.strictEqual(pair.reduce((s, m) => s + signedQty(m), 0), 0, 'التحويل ما بيغيرش الإجمالي');
assert.strictEqual(pair[0].ref, pair[1].ref, 'الحركتين مربوطين');
assert.throws(() => transferPair({ productId: 'p1', fromWarehouse: 'w1', toWarehouse: 'w1', qty: 1, date: '2027-03-13' }, 12, moves), /مختلفين/);
assert.throws(() => transferPair({ productId: 'p1', fromWarehouse: 'w1', toWarehouse: 'w2', qty: 13, date: '2027-03-13' }, 12, moves), /مش كفاية/);

// تتبع السيريال
const ev = [
  { serial: 'SN1', status: 'in_stock', warehouseId: 'w1', at: '2027-01-01' },
  { serial: 'SN1', status: 'sold', warehouseId: null, at: '2027-02-10' },
];
const st = serialState(ev, 'SN1');
assert.strictEqual(st.status, 'sold');
assert.strictEqual(st.history.length, 2);
assert.strictEqual(serialState(ev, 'SN9'), null);

console.log('✓ المخازن: الرصيد من الحركات، رفض الصرف الزايد، الجرد، التحويل المزدوج، وتتبع السيريال');
