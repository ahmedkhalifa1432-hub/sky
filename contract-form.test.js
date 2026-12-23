import assert from 'node:assert';
import { parseContractForm } from './contract-form.js';

const base = { clientId: 'cl1', customerName: 'أحمد', device: 'تلفزيون', cashPrice: '10000', downPayment: '2000', count: '12',
  frequency: 'monthly', startDate: '2027-01-23', interestType: 'percent', interestValue: '35', graceDays: '3',
  fineType: 'percent', fineValue: '5', finePeriod: 'monthly' };

let r = parseContractForm(base);
assert.strictEqual(r.ok, true);
assert.strictEqual(r.contract.totals.remaining, 1080000, 'المتبقي 10800 جنيه');
assert.strictEqual(r.contract.schedule[0].amount, 90000, 'القسط 900');
assert.strictEqual(r.contract.check, true);
assert.strictEqual(r.contract.terms.graceDays, 3);

r = parseContractForm({ ...base, interestType: 'fixed', interestValue: '500' });
assert.strictEqual(r.contract.totals.interest, 50000, 'الفائدة الثابتة 500');
assert.strictEqual(r.contract.totals.remaining, 850000);

r = parseContractForm({ ...base, interestType: 'none' });
assert.strictEqual(r.contract.totals.interest, 0, 'بدون فائدة');

r = parseContractForm({ ...base, customerName: '', device: '', cashPrice: '0', count: '0', startDate: '' });
assert.strictEqual(r.ok, false);
for (const k of ['customerName', 'device', 'cashPrice', 'count', 'startDate']) assert.ok(r.errors[k], 'خطأ مفقود: ' + k);

r = parseContractForm({ ...base, downPayment: '20000' });
assert.ok(r.errors.downPayment, 'المقدم أكبر من السعر لازم يترفض');

r = parseContractForm({ ...base, graceDays: '2.5' });
assert.ok(r.errors.graceDays, 'السماح لازم يكون أيام صحيحة');

r = parseContractForm({ ...base, frequency: 'hourly' });
assert.ok(r.errors.frequency, 'تكرار غير معروف يترفض');

r = parseContractForm({ ...base, clientId: '' });
assert.ok(r.errors.clientId, 'لازم يختار عميل من القائمة');
assert.strictEqual(parseContractForm(base).contract.clientId, 'cl1');

console.log('✓ فورم العقد: حساب صحيح للنسبة والمبلغ والبدون فائدة، والتحقق من كل الحقول');
