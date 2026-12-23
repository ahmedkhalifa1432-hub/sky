import assert from 'node:assert';
import { validateVoucher, validateExpense, cashBalance, cashLedger } from './finance.js';

assert.deepStrictEqual(validateVoucher({ type: 'receipt', amount: 5000, party: ' أحمد ' }), { type: 'receipt', amount: 5000, party: 'أحمد', reason: '' });
assert.throws(() => validateVoucher({ type: 'other', amount: 1, party: 'x' }), /قبض أو صرف/);
assert.throws(() => validateVoucher({ type: 'payment', amount: 0, party: 'x' }), /أكبر من صفر/);
assert.throws(() => validateVoucher({ type: 'payment', amount: 1.5, party: 'x' }), /أكبر من صفر/);
assert.throws(() => validateVoucher({ type: 'payment', amount: 10, party: '  ' }), /الطرف/);

assert.deepStrictEqual(validateExpense({ amount: 300, category: 'كهرباء', note: '' }).category, 'كهرباء');
assert.throws(() => validateExpense({ amount: 300, category: '' }), /بند/);

const src = {
  payments: [{ amount: 100000, date: '2027-03-01' }, { amount: 50000, date: '2027-03-05' }],
  supplierPayments: [{ amount: 30000, date: '2027-03-02' }],
  purchases: [{ paidNow: 20000, date: '2027-03-03' }, { paidNow: 0, date: '2027-03-03' }],
  vouchers: [{ type: 'receipt', amount: 10000, party: 'بنك', date: '2027-03-04' }, { type: 'payment', amount: 4000, party: 'عامل', date: '2027-03-06' }],
  expenses: [{ amount: 7000, category: 'إيجار', date: '2027-03-07' }],
};
// 100000 + 50000 - 30000 - 20000 + 10000 - 4000 - 7000 = 99000
assert.strictEqual(cashBalance(src), 99000);
assert.strictEqual(cashBalance({}), 0);

const ledger = cashLedger(src);
assert.strictEqual(ledger[0].date, '2027-03-01', 'مرتبة بالتاريخ');
assert.strictEqual(ledger.length, 7, 'الشراء الآجل مش بيدخل الخزينة');

console.log('✓ الخزينة: الرصيد من كل الحركات النقدية، والسندات والمصروفات، والشراء الآجل مش نقدي');
