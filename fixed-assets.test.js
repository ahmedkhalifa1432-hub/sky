import assert from 'node:assert';
import { validateAsset, monthlyDepreciation, accumulatedDepreciation } from './fixed-assets.js';

const a = validateAsset({ name: 'سيارة توصيل', cost: 1200000, usefulYears: 1, purchaseDate: '2027-01-15', salvage: 0 });
assert.strictEqual(monthlyDepreciation(a).perMonth, 100000, '12 شهر × 1000 جنيه');

// بعد 3 شهور كاملة من يناير → إبريل (شهر الشراء مش محسوب، 3 شهور)
assert.deepStrictEqual(accumulatedDepreciation(a, '2027-04-01'), { accumulated: 300000, netBook: 900000, fullyDepreciated: false });
// قبل الشراء = صفر
assert.strictEqual(accumulatedDepreciation(a, '2026-12-01').accumulated, 0);
// بعد العمر الكامل: مستهلك بالكامل، والنسبة المتبقية ماتزيدش
const done = accumulatedDepreciation(a, '2030-01-01');
assert.strictEqual(done.accumulated, 1200000);
assert.strictEqual(done.netBook, 0);
assert.strictEqual(done.fullyDepreciated, true);

// قيمة متبقية: الإهلاك على التكلفة ناقص المتبقي
const b = validateAsset({ name: 'ماكينة', cost: 100000, usefulYears: 2, purchaseDate: '2027-01-01', salvage: 10000 });
assert.strictEqual(accumulatedDepreciation(b, '2028-01-01').netBook, 55000, 'بعد سنة من 2 = نص الإهلاك');
assert.strictEqual(accumulatedDepreciation(b, '2030-01-01').netBook, 10000, 'آخر العمر = القيمة المتبقية، مش صفر');

// الباقي (الفرق من القسمة) بيتحمل في الآخر
const c = validateAsset({ name: 'أداة', cost: 1000, usefulYears: 1, purchaseDate: '2027-01-01' });
const cd = accumulatedDepreciation(c, '2028-01-01');
assert.strictEqual(cd.accumulated, 1000, 'مجموع الإهلاك = التكلفة بالظبط');

assert.throws(() => validateAsset({ name: 'x', cost: 100, usefulYears: 1, purchaseDate: '2027-01-01' }), /اسم/);
assert.throws(() => validateAsset({ name: 'أصل', cost: 0, usefulYears: 1, purchaseDate: '2027-01-01' }), /أكبر من صفر/);
assert.throws(() => validateAsset({ name: 'أصل', cost: 100, usefulYears: 0, purchaseDate: '2027-01-01' }), /العمر/);
assert.throws(() => validateAsset({ name: 'أصل', cost: 100, usefulYears: 1, purchaseDate: '01/01/2027' }), /تاريخ/);
assert.throws(() => validateAsset({ name: 'أصل', cost: 100, usefulYears: 1, purchaseDate: '2027-01-01', salvage: 100 }), /أقل من التكلفة/);

console.log('✓ الأصول الثابتة: إهلاك قسط ثابت، والقيمة المتبقية، والباقي من القسمة، والتحقق');
