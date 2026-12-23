import assert from 'node:assert';
import { createState, setAmount, resetState, total, setDate, evenSplit } from './schedule-edit.js';

const R = 1080000; // 10800 جنيه
const N = 12;

let s = createState(R, N);
assert.strictEqual(total(s), R);
assert.strictEqual(s[0].amount, 90000);

// تعديل قسط واحد: يتثبّت، والباقي يتوزع والمجموع ثابت
s = setAmount(createState(R, N), 0, 50000, R);
assert.strictEqual(s[0].amount, 50000);
assert.strictEqual(s[0].locked, true);
assert.strictEqual(total(s), R, 'المجموع لازم يفضل = المتبقي');
assert.ok(s.slice(1).every(x => x.amount >= 0 && !x.locked), 'الباقي غير مقفول');

// تعديل أكتر من قسط
s = setAmount(s, 5, 20000, R);
assert.strictEqual(total(s), R);
assert.strictEqual(s[5].locked, true);
assert.strictEqual(s[0].amount, 50000, 'الأقساط المثبتة متتغيرش');

// رفض القيم الغلط
assert.throws(() => setAmount(createState(R, N), 0, 0, R));
assert.throws(() => setAmount(createState(R, N), 0, R, R), 'القسط = المتبقي');
assert.throws(() => setAmount(createState(R, N), 0, 1.5, R), 'لازم أعداد صحيحة بالقروش');

// لو المثبت استهلك كل الباقي، الأقساط الباقية لازم تبقى صفر، فنرفض
let t = createState(1000, 2);
t = setAmount(t, 0, 999, 1000); // الباقي 1 قرش لقسط واحد
assert.strictEqual(total(t), 1000);
assert.throws(() => setAmount(createState(1000, 3), 0, 999, 1000), 'قرش واحد مايكفيش قسطين');

// رجوع للتلقائي
const r = resetState(R, N);
assert.ok(r.every(x => !x.locked));
assert.strictEqual(total(r), R);

// تاريخ: تغيير قسط يتبعه الباقي بنفس التكرار
const dates = ['2027-01-23','2027-02-23','2027-03-23','2027-04-23'];
const moved = setDate(dates, 1, '2027-02-10', 'monthly');
assert.deepStrictEqual(moved, ['2027-01-23','2027-02-10','2027-03-10','2027-04-10']);

const weekly = setDate(['2027-01-01','2027-01-08','2027-01-15'], 0, '2027-01-02', 'weekly');
assert.deepStrictEqual(weekly, ['2027-01-02','2027-01-09','2027-01-16']);

assert.throws(() => setDate(dates, 0, '2027/01/01', 'monthly'));

assert.deepStrictEqual(evenSplit(10, 3), [3, 3, 4]);

console.log('✓ تخصيص الأقساط: تثبيت، توزيع تلقائي، المجموع ثابت، رفض القيم الغلط، تواريخ بتتبع التكرار');
