import assert from 'node:assert';
import { validateEntry, entryForSale, entryForCollection, entryForFine, entryForPurchase, entryForSupplierPayment, entryForExpense, trialBalance, incomeStatement } from './accounting.js';

// القيد لازم يتوازن
assert.deepStrictEqual(validateEntry([{ account: '1000', debit: 100 }, { account: '1100', credit: 100 }]), { debit: 100, credit: 100 });
assert.throws(() => validateEntry([{ account: '1000', debit: 100 }, { account: '1100', credit: 90 }]), /مش متوازن/);
assert.throws(() => validateEntry([{ account: '9999', debit: 1 }, { account: '1100', credit: 1 }]), /حساب غير معروف/);
assert.throws(() => validateEntry([{ account: '1000', debit: 1.5 }, { account: '1100', credit: 1.5 }]), /قروش صحيحة/);
assert.throws(() => validateEntry([{ account: '1000', debit: 10, credit: 10 }, { account: '1100', credit: 0 }]), /مدين أو دائن/);
assert.throws(() => validateEntry([{ account: '1000', debit: 10 }]), /سطرين/);

// كل قيد مشتق متوازن بالتعريف
const sale = entryForSale({ cashPrice: 800000, interest: 200000, costOfGoods: 450000 });
assert.doesNotThrow(() => validateEntry(sale));
assert.doesNotThrow(() => validateEntry(entryForSale({ cashPrice: 500, interest: 0, costOfGoods: 0 })));
assert.doesNotThrow(() => validateEntry(entryForCollection(5000)));
assert.doesNotThrow(() => validateEntry(entryForFine(300)));
assert.doesNotThrow(() => validateEntry(entryForPurchase({ total: 45000, paidNow: 20000 })));
assert.doesNotThrow(() => validateEntry(entryForPurchase({ total: 45000, paidNow: 45000 })));
assert.doesNotThrow(() => validateEntry(entryForSupplierPayment(5000)));
assert.doesNotThrow(() => validateEntry(entryForExpense(700)));

// ميزان المراجعة لازم يتوازن على مجموعة قيود
const entries = [
  { lines: sale },                                   // بيع: 1000000 مدين، 800000 + 200000 دائن
  { lines: entryForCollection(100000) },             // تحصيل
  { lines: entryForFine(3000) },                     // غرامة
  { lines: entryForPurchase({ total: 45000, paidNow: 20000 }) },
  { lines: entryForSupplierPayment(5000) },
  { lines: entryForExpense(7000) },
];
const tb = trialBalance(entries);
assert.strictEqual(tb.balanced, true, 'مجموع المدين = مجموع الدائن');

// الخزينة = تحصيل - شراء نقدي - دفعة مورد - مصروف
const cash = tb.rows.find(r => r.code === '1000');
assert.strictEqual(cash.balance, 100000 - 20000 - 5000 - 7000);

// العملاء: 1000000 - تحصيل 100000 + غرامة 3000
assert.strictEqual(tb.rows.find(r => r.code === '1100').balance, 1000000 - 100000 + 3000);

// قائمة الدخل: إيرادات 800000 + 200000 + 3000، مصروفات تكلفة 450000 + مصروف 7000
const is = incomeStatement(tb);
assert.strictEqual(is.revenue, 1003000);
assert.strictEqual(is.expenses, 457000, 'تكلفة البضاعة + المصروفات');

console.log('✓ الحسابات: القيود المتوازنة، والقيود المشتقة من العمليات، وميزان المراجعة، وقائمة الدخل');

import { derivedEntries } from './accounting.js';
const built = derivedEntries({
  contracts: [{ id: 'c1', startDate: '2027-03-01', totals: { cashPrice: 800000, interest: 200000 } }],
  products: [{ id: 'p1', costPrice: 450000 }],
  stockMovements: [{ id: 'm1', type: 'out', contractId: 'c1', productId: 'p1', qty: 1, date: '2027-03-01' }],
  payments: [{ id: 'pay1', amount: 100000, date: '2027-03-05' }],
  purchases: [{ id: 'pu1', total: 45000, paidNow: 20000, date: '2027-03-03' }],
  supplierPayments: [{ id: 'sp1', amount: 5000, date: '2027-03-06' }],
  expenses: [{ id: 'ex1', amount: 7000, date: '2027-03-07' }],
  journalEntries: [{ id: 'j1', date: '2027-03-08', lines: [{ account: '4200', credit: 3000 }, { account: '1000', debit: 3000 }] }],
});
assert.strictEqual(built.length, 7, 'كل الأحداث بتتحول لقيود');
built.forEach(e => assert.doesNotThrow(() => validateEntry(e.lines), 'كل قيد متوازن: ' + e.id));
const tb2 = trialBalance(built);
assert.strictEqual(tb2.balanced, true, 'ميزان المراجعة متوازن على كل القيود المشتقة');
assert.strictEqual(tb2.rows.find(r => r.code === '5000').balance, 450000, 'COGS من صرف المخزون');
console.log('✓ القيود المشتقة: كل حدث بيتحول لقيد متوازن، وميزان المراجعة متوازن');
