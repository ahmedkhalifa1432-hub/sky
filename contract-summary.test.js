import assert from 'node:assert';
import { contractSummary } from './contract-summary.js';

const contract = { id: 'c1', terms: { graceDays: 0, fineType: 'fixed', fineValue: 1, finePeriod: 'daily' } };
const installments = [
  { contractId: 'c1', number: 1, amount: 10000, dueDate: '2027-01-10', paidAmount: 10000, status: 'paid' },
  { contractId: 'c1', number: 2, amount: 10000, dueDate: '2027-02-10', paidAmount: 4000, status: 'partial' },
  { contractId: 'c1', number: 3, amount: 10000, dueDate: '2027-03-10', paidAmount: 0, status: 'upcoming' },
  { contractId: 'c2', number: 1, amount: 99999, dueDate: '2027-01-10', paidAmount: 0, status: 'upcoming' },
];

// اليوم 2027-03-13: القسط 2 متأخر 31 يوم، القسط 3 متأخر 3 أيام
const s = contractSummary(contract, installments, '2027-03-13');
assert.strictEqual(s.count, 3, 'أقساط العقد بس، مش عقد تاني');
assert.strictEqual(s.paid, 14000);
assert.strictEqual(s.outstanding, 16000);
assert.strictEqual(s.overdueCount, 2);
assert.strictEqual(s.fines, (31 + 3) * 100, 'غرامة يومية ثابتة جنيه واحد = 100 قرش');
assert.strictEqual(s.totalDue, 16000 + 3400);
assert.strictEqual(s.nextDue, '2027-02-10', 'أقرب قسط مش مدفوع بالكامل');
assert.strictEqual(s.closed, false);

// كل الأقساط مسددة
const done = installments.filter(i => i.contractId === 'c1').map(i => ({ ...i, paidAmount: i.amount, status: 'paid' }));
const d = contractSummary(contract, done, '2027-06-01');
assert.strictEqual(d.closed, true);
assert.strictEqual(d.outstanding, 0);
assert.strictEqual(d.fines, 0);
assert.strictEqual(d.nextDue, null);

console.log('✓ ملخص العقد: إجماليات من أقساطه، والغرامات، وأقرب قسط مستحق، وإغلاق العقد');
