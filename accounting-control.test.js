import assert from 'node:assert';
import { setLockDate, reconcileCash, COMPANY_TYPES } from './accounting-control.js';

assert.strictEqual(setLockDate('', '2027-03-31'), '2027-03-31');
assert.strictEqual(setLockDate('2027-03-31', '2027-04-30'), '2027-04-30', 'بنقدم القفل عادي');
assert.throws(() => setLockDate('2027-03-31', '2027-02-28'), /لورا/, 'مينفعش نرجع القفل');
assert.strictEqual(setLockDate('2027-03-31', ''), '', 'ممكن نشيل القفل');
assert.throws(() => setLockDate('', '31/03/2027'), /غير صحيح/);

assert.deepStrictEqual(reconcileCash(99000, 99000), { matched: true, diff: 0 });
assert.deepStrictEqual(reconcileCash(99000, 98000), { matched: false, diff: 1000 });

assert.ok(COMPANY_TYPES.installment);

console.log('✓ الفترات والمطابقة: القفل مايرجعش لورا، ومطابقة الخزينة، وأنواع الشركة');
