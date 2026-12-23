import assert from 'node:assert';
import { validateBranch, validateRep, validatePartner, distributeProfit } from './company.js';

assert.strictEqual(validateBranch({ name: 'فرع المعادي', address: '' }).name, 'فرع المعادي');
assert.throws(() => validateBranch({ name: 'x' }), /اسم/);

assert.deepStrictEqual(validateRep({ name: 'محمود', phone: '010 1234 5678', commissionPct: 5 }).commissionBps, 500);
assert.throws(() => validateRep({ name: 'محمود', phone: '0501234567' }), /غير صحيح/);
assert.throws(() => validateRep({ name: 'محمود', phone: '01012345678', commissionPct: 120 }), /من 0 لـ 100/);

// الشركاء: مجموع النسب ما يتعداش 100%
const p1 = validatePartner({ name: 'أحمد', sharePct: 60 });
assert.strictEqual(p1.shareBps, 6000);
const p2 = validatePartner({ name: 'محمد', sharePct: 40 }, [p1]);
assert.strictEqual(p2.shareBps, 4000);
assert.throws(() => validatePartner({ name: 'علي', sharePct: 1 }, [p1, p2]), /هيتعدى 100%/);
assert.throws(() => validatePartner({ name: 'علي', sharePct: 0 }), /أكبر من صفر/);

// توزيع الربح: مجموع الحصص = الربح بالظبط، والفرق بيروح لأكبر شريك
const parts = [{ name: 'أحمد', shareBps: 3333 }, { name: 'محمد', shareBps: 3333 }, { name: 'علي', shareBps: 3334 }];
const dist = distributeProfit(100001, parts);
assert.strictEqual(dist.reduce((s, r) => s + r.amount, 0), 100001, 'مفيش قرش ضايع أو زيادة');
const floors = parts.map(x => Math.floor(100001 * x.shareBps / 10000));
assert.deepStrictEqual(dist.map(r => r.amount).slice(0, 2), floors.slice(0, 2), 'الشركاء الأصغر بياخدوا الحصة المقربة');
assert.strictEqual(dist[2].amount, floors[2] + (100001 - floors.reduce((a, b) => a + b, 0)), 'الفرق في أكبر شريك');

console.log('✓ إدارة الشركة: الفروع، المناديب، نسب الشركاء المحدودة بـ 100%، وتوزيع الربح بدون فرق');
