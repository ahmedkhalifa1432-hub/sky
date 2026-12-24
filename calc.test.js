import assert from 'node:assert';
import { toEgp, buildContract, calcFine, buildDates } from './calc.js';

let n = 0;
const t = (name, fn) => { fn(); n++; console.log('✓', name); };

t('الحالة الأساسية من الفيديو: 10000 / 2000 / 35% / 12 قسط = 900', () => {
  const c = buildContract({ cashPrice: 10000, downPayment: 2000, interestType: 'percent', interestPercent: 35, count: 12, frequency: 'monthly', startDate: '2027-01-23' });
  assert.strictEqual(toEgp(c.remaining), 10800);
  assert.strictEqual(toEgp(c.schedule[0].amount), 900);
  assert.strictEqual(c.check, true);
});

t('مبلغ ثابت 500: 10000 / 2000 / 12 قسط = 708.33 والأخير 708.37', () => {
  const c = buildContract({ cashPrice: 10000, downPayment: 2000, interestType: 'fixed', interestFixed: 500, count: 12, frequency: 'monthly', startDate: '2027-01-23' });
  assert.strictEqual(toEgp(c.remaining), 8500);
  assert.strictEqual(toEgp(c.schedule[0].amount), 708.33);
  assert.strictEqual(toEgp(c.schedule[11].amount), 708.37);
  assert.strictEqual(c.check, true);
});

t('المجموع دايماً = المتبقي بالظبط حتى مع أرقام كسرية', () => {
  const c = buildContract({ cashPrice: 1234.57, downPayment: 100.03, interestType: 'percent', interestPercent: 17.5, count: 7, frequency: 'weekly', startDate: '2027-02-01' });
  assert.strictEqual(c.check, true);
});

t('بدون فائدة', () => {
  const c = buildContract({ cashPrice: 1000, downPayment: 0, interestType: 'none', count: 4, frequency: 'monthly', startDate: '2027-01-01' });
  assert.strictEqual(c.interest, 0);
  assert.strictEqual(toEgp(c.schedule[0].amount), 250);
});

t('تواريخ شهرية: 31 يناير ← 28 فبراير ← 31 مارس', () => {
  assert.deepStrictEqual(buildDates('2027-01-31', 3, 'monthly'), ['2027-01-31', '2027-02-28', '2027-03-31']);
});

t('تواريخ أسبوعية ويومية وربع سنوية', () => {
  assert.deepStrictEqual(buildDates('2027-01-01', 3, 'weekly'), ['2027-01-01', '2027-01-08', '2027-01-15']);
  assert.deepStrictEqual(buildDates('2027-01-01', 2, 'daily'), ['2027-01-01', '2027-01-02']);
  assert.deepStrictEqual(buildDates('2027-01-15', 2, 'quarterly'), ['2027-01-15', '2027-04-15']);
});

t('غرامة نسبة 5% على 941.67 بعد سماح 3 أيام، تأخير 40 يوم شهري = 47.08', () => {
  const f = calcFine({ amount: 94167, daysLate: 40, graceDays: 3, fineType: 'percent', finePercent: 5, finePeriod: 'monthly' });
  assert.strictEqual(toEgp(f), 47.08);
});

t('التأخير داخل فترة السماح = صفر', () => {
  assert.strictEqual(calcFine({ amount: 10000, daysLate: 3, graceDays: 3, fineType: 'fixed', fineFixed: 10, finePeriod: 'daily' }), 0);
});

t('غرامة ثابتة يومية بعد السماح: 5 أيام سماح، 8 أيام تأخير = 3 × 10 = 30', () => {
  assert.strictEqual(toEgp(calcFine({ amount: 10000, daysLate: 8, graceDays: 5, fineType: 'fixed', fineFixed: 10, finePeriod: 'daily' })), 30);
});

t('الغرامة الجزئية للفترة مش بتتحسب (25 يوم من شهري = صفر)', () => {
  assert.strictEqual(calcFine({ amount: 10000, daysLate: 25, graceDays: 0, fineType: 'percent', finePercent: 5, finePeriod: 'monthly' }), 0);
});

t('أخطاء الإدخال بتترفض', () => {
  assert.throws(() => buildContract({ cashPrice: 100, downPayment: 200, count: 2, frequency: 'monthly', startDate: '2027-01-01', interestType: 'none' }));
  assert.throws(() => buildContract({ cashPrice: 100, count: 0, frequency: 'monthly', startDate: '2027-01-01', interestType: 'none' }));
});

{
  const c = buildContract({ cashPrice: 10000, downPayment: 2000, interestType: 'percent', interestPercent: 35, interestBase: 'total', count: 10, frequency: 'monthly', startDate: '2027-01-01' });
  assert.strictEqual(toEgp(c.interest), 3500, 'الفائدة على الإجمالي قبل خصم المقدم');
  assert.strictEqual(toEgp(c.remaining), 11500);
  assert.strictEqual(c.check, true);
  n++; console.log('✓ أساس الفائدة: على إجمالي المبلغ');
}
console.log(`\nنجح ${n} اختبار`);
