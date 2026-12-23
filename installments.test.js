import assert from 'node:assert';
import { installmentStatus, applyPayment } from './installments.js';

const terms = { graceDays: 3, fineType: 'percent', fineValue: 5, finePeriod: 'monthly' };
const inst = { amount: 94167, dueDate: '2027-02-01', paidAmount: 0 };

let s = installmentStatus(inst, terms, '2027-01-30');
assert.strictEqual(s.status, 'upcoming');
s = installmentStatus(inst, terms, '2027-02-01');
assert.strictEqual(s.status, 'today');
assert.strictEqual(s.fine, 0);

// 40 يوم تأخير، سماح 3، شهري، غرامة 5% = 47.08
s = installmentStatus(inst, terms, '2027-03-13');
assert.strictEqual(s.status, 'overdue');
assert.strictEqual(s.daysLate, 40);
assert.strictEqual(s.fine, 4708);
assert.strictEqual(s.totalDue, 94167 + 4708);

// الدفع الجزئي ما بيخلصش القسط
let p = applyPayment(inst, 40000, '2027-02-01');
assert.strictEqual(p.status, 'partial');
assert.strictEqual(p.paidAmount, 40000);
assert.strictEqual(p.paidOn, null);
assert.strictEqual(installmentStatus(p, terms, '2027-02-01').totalDue, 54167);

// الدفع الكامل
p = applyPayment(p, 54167, '2027-02-02');
assert.strictEqual(p.status, 'paid');
assert.strictEqual(p.paidOn, '2027-02-02');
assert.strictEqual(installmentStatus(p, terms, '2027-05-01').status, 'paid');

// رفض المبالغ الغلط
assert.throws(() => applyPayment(inst, 0, '2027-02-01'));
assert.throws(() => applyPayment(inst, 12.5, '2027-02-01'), 'لازم أعداد صحيحة بالقروش');
assert.throws(() => applyPayment(inst, 100000, '2027-02-01'), 'أكبر من المستحق');

console.log('✓ الأقساط: الحالات، الغرامة، الدفع الجزئي والكامل، ورفض المبالغ الغلط');
