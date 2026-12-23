import assert from 'node:assert';
import { diffContract, editableFields, closedContract } from './contract-edit.js';

const original = { customerName: 'أحمد', device: 'تلفزيون', cashPrice: 10000, downPayment: 2000, count: 12, frequency: 'monthly',
  startDate: '2027-01-23', interestType: 'percent', interestValue: 35, terms: { graceDays: 3, fineType: 'percent', fineValue: 5, finePeriod: 'monthly' } };
const fresh = [{ paidAmount: 0, status: 'upcoming' }, { paidAmount: 0, status: 'upcoming' }];
const paidSome = [{ paidAmount: 9000, status: 'paid' }, { paidAmount: 0, status: 'upcoming' }];

// قبل أي دفعة: أي حقل ممكن يتعدل
assert.deepStrictEqual(diffContract(original, { customerName: 'محمد' }, fresh), ['customerName']);
assert.deepStrictEqual(diffContract(original, { cashPrice: 12000 }, fresh), ['cashPrice']);

// بعد أول دفعة: الاسم والجهاز والغرامة والسماح بس
assert.deepStrictEqual(diffContract(original, { device: 'موبايل', graceDays: 5 }, paidSome).sort(), ['device', 'graceDays'].sort());
assert.throws(() => diffContract(original, { cashPrice: 12000 }, paidSome), /مقفول/);
assert.throws(() => diffContract(original, { interestValue: 40 }, paidSome), /مقفول/);
assert.throws(() => diffContract(original, { count: 24 }, paidSome), /مقفول/);

// قيمة زي ما هي = مش تغيير
assert.deepStrictEqual(diffContract(original, { cashPrice: 10000, interestValue: 35 }, paidSome), []);

// لستة الحقول المتاحة
assert.ok(!editableFields(paidSome).includes('cashPrice'));
assert.ok(editableFields(fresh).includes('cashPrice'));

// العقد المقفول
assert.strictEqual(closedContract(fresh), false);
assert.strictEqual(closedContract([{ status: 'paid' }, { status: 'paid' }]), true);

console.log('✓ تعديل العقد: الحقول المقفولة بعد الدفعات، والتغييرات الفعلية، والعقد المقفول');
