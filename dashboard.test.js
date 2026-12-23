import assert from 'node:assert';
import { dashboardStats } from './dashboard.js';

const T = '2027-03-13';
const contracts = [
  { id: 'c1', startDate: '2027-03-01', totals: { cashPrice: 1000000 }, terms: { graceDays: 0, fineType: 'none', finePeriod: 'monthly', fineValue: 0 } },
  { id: 'c2', startDate: '2027-01-10', totals: { cashPrice: 500000 }, terms: { graceDays: 0, fineType: 'none', finePeriod: 'monthly', fineValue: 0 } },
];
const installments = [
  { id: 'i1', contractId: 'c1', amount: 100000, dueDate: '2027-03-13', paidAmount: 0, status: 'upcoming' },   // مستحق اليوم
  { id: 'i2', contractId: 'c2', amount: 50000, dueDate: '2027-03-01', paidAmount: 0, status: 'upcoming' },   // متأخر
  { id: 'i3', contractId: 'c2', amount: 50000, dueDate: '2027-03-20', paidAmount: 0, status: 'upcoming' },   // خلال 7 أيام
  { id: 'i4', contractId: 'c2', amount: 50000, dueDate: '2027-02-01', paidAmount: 50000, status: 'paid' },  // مسدد
];
const payments = [
  { amount: 30000, date: '2027-03-13' },
  { amount: 20000, date: '2027-03-02' },
  { amount: 99999, date: '2027-02-20' }, // شهر تاني
];

const s = dashboardStats({ contracts, installments, payments }, T);
assert.strictEqual(s.collectedToday, 30000);
assert.strictEqual(s.collectedMonth, 50000, 'تحصيل الشهر من الدفعات بس');
assert.strictEqual(s.salesMonthCount, 1, 'عقد c1 بس اتعمل في مارس');
assert.strictEqual(s.salesMonthValue, 1000000);
assert.strictEqual(s.overdueCount, 1);
assert.strictEqual(s.overdueAmount, 50000, 'المتأخر من غير غرامة لأن مفيش غرامة');
assert.strictEqual(s.dueTodayCount, 1);
assert.strictEqual(s.dueToday, 100000);
assert.strictEqual(s.upcoming7, 50000, 'الأقساط خلال 7 أيام بس');
assert.strictEqual(s.openContracts, 2);

console.log('✓ الرئيسية: تحصيل اليوم والشهر، مبيعات الشهر، المتأخرات، مستحق اليوم، الجاي خلال 7 أيام');
import { collectionSeries, portfolio, addDays } from './dashboard.js';
assert.strictEqual(addDays('2027-03-01', -1), '2027-02-28');
const series = collectionSeries([{ date: '2027-03-13', amount: 500 }, { date: '2027-03-11', amount: 200 }, { date: '2027-03-11', amount: 100 }], '2027-03-13', 3);
assert.deepStrictEqual(series.map(x => x.amount), [300, 0, 500], 'ترتيب الأيام وجمع المبالغ');
assert.strictEqual(series[2].date, '2027-03-13');
assert.strictEqual(portfolio([{ amount: 1000, paidAmount: 400 }, { amount: 500, paidAmount: 500 }]), 600);
console.log('✓ الرسم والمحفظة: تحصيل آخر أيام، وأصل الأقساط غير المحصّلة');
