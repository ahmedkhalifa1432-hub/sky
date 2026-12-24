import assert from 'node:assert';
import { linkedEntries, trialBalance, incomeStatement } from './accounting.js';
const e = linkedEntries({ vouchers: [{ id: 'a', type: 'receipt', amount: 100 }, { id: 'b', type: 'payment', amount: 30 }], openings: [{ id: 'c', type: 'debit', amount: 50, status: 'posted' }, { id: 'd', type: 'debit', amount: 9, status: 'draft' }] });
assert.strictEqual(e.length, 3);
const tb = trialBalance(e);
assert.ok(tb.balanced);
assert.strictEqual(incomeStatement(tb).netProfit, 70);
console.log('✓ الحسابات: ربط السندات والأرصدة الافتتاحية');

import { assetEntries } from './accounting.js';
import { cashBalance } from './finance.js';
const a = [{ id: 'x', cost: 1300, salvage: 0, usefulYears: 1, purchaseDate: '2026-01-15', paidNow: 1300 }];
const t = trialBalance(assetEntries({ assets: a, purchaseReturns: [{ id: 'r', credit: 40, date: '2026-01-01' }] }, '2027-06-01'));
assert.ok(t.balanced);
assert.strictEqual(t.rows.find(r => r.code === '1550').credit, 1300);
assert.strictEqual(cashBalance({ assets: a }), -1300);
console.log('✓ الحسابات: المرتجعات والأصول والإهلاك');

const cr = assetEntries({ assets: [{ id: 'c', cost: 1000, salvage: 0, usefulYears: 5, purchaseDate: '2026-12-01', supplierId: 's', paidNow: 300 }] }, '2026-12-24');
assert.strictEqual(trialBalance(cr).rows.find(r => r.code === '2000').credit, 700);
assert.ok(trialBalance(cr).balanced);
console.log('✓ الحسابات: شراء أصل بالآجل');
