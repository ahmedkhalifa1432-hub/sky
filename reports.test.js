import assert from 'node:assert';
import { periodReport, toCSV, validateTemplate, renderTemplate, inRange } from './reports.js';

const data = {
  contracts: [{ startDate: '2027-03-02', totals: { cashPrice: 800000, interest: 200000 } }, { startDate: '2027-02-28', totals: { cashPrice: 1, interest: 0 } }],
  payments: [{ date: '2027-03-05', amount: 100000 }, { date: '2027-04-01', amount: 999 }],
  purchases: [{ date: '2027-03-03', total: 45000 }],
  expenses: [{ date: '2027-03-07', amount: 7000 }],
};
const r = periodReport(data, '2027-03-01', '2027-03-31');
assert.strictEqual(r.salesCount, 1, 'العقد اللي قبل الفترة مش داخل');
assert.strictEqual(r.salesValue, 800000);
assert.strictEqual(r.interest, 200000);
assert.strictEqual(r.collected, 100000, 'التحصيل اللي بعد الفترة مش داخل');
assert.strictEqual(r.purchases, 45000);
assert.strictEqual(r.expenses, 7000);
assert.strictEqual(inRange('2027-03-31', '2027-03-01', '2027-03-31'), true, 'آخر يوم داخل');

// CSV: فواصل وأسطر وعلامات اقتباس بتتهرب صح
const csv = toCSV([{ n: 'أحمد, "الكبير"', v: 5 }], [{ label: 'الاسم', get: x => x.n }, { label: 'القيمة', get: x => x.v }]);
assert.ok(csv.startsWith('\uFEFF'), 'BOM عشان إكسل يقرأ العربي');
assert.ok(csv.includes('"أحمد, ""الكبير"""'), 'الاقتباس بيتهرب');

// قوالب الرسائل
assert.strictEqual(validateTemplate('مرحباً {الاسم}، المبلغ {المبلغ} بتاريخ {التاريخ}'), 'مرحباً {الاسم}، المبلغ {المبلغ} بتاريخ {التاريخ}');
assert.throws(() => validateTemplate('مرحباً {اسم_غلط}'), /غير معروفة/);
assert.throws(() => validateTemplate('ab'), /اكتب/);
assert.strictEqual(renderTemplate('أهلاً {الاسم}، عليك {المبلغ}', { الاسم: 'أحمد', المبلغ: '500 ج.م' }), 'أهلاً أحمد، عليك 500 ج.م');

console.log('✓ التقارير: الفترة بالتواريخ، وCSV بالعربي، وقوالب الرسائل بمتغيرات معروفة');
