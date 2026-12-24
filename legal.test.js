import assert from 'node:assert';
import { overdueCandidates, caseUpdate } from './legal.js';

const contracts = [{ id: 'a', terms: {} }, { id: 'b', terms: {} }];
const inst = [
  { contractId: 'a', number: 1, dueDate: '2026-01-01', amount: 1000, paidAmount: 400 },
  { contractId: 'b', number: 1, dueDate: '2027-01-01', amount: 1000 },
];
const list = overdueCandidates(contracts, inst, [], '2026-01-11');
assert.strictEqual(list.length, 1);
assert.strictEqual(list[0].overdueAmount, 600);
assert.strictEqual(list[0].daysLate, 10);
assert.strictEqual(overdueCandidates(contracts, inst, [{ contractId: 'a', stage: 'lawsuit' }], '2026-01-11').length, 0);
assert.strictEqual(overdueCandidates(contracts, inst, [{ contractId: 'a', stage: 'closed' }], '2026-01-11').length, 1);

const c = caseUpdate(null, { stage: 'warning', note: 'تم الإنذار' }, '2026-01-11', 'u');
assert.strictEqual(c.history.length, 1);
assert.strictEqual(caseUpdate(c, { stage: 'closed', note: 'سدد بالكامل', nextDate: '2026-02-01' }, '2026-01-12', 'u').nextDate, '');
assert.throws(() => caseUpdate(c, { stage: 'x', note: 'abc' }, '2026-01-12'));
assert.throws(() => caseUpdate(c, { stage: 'lawsuit', note: '' }, '2026-01-12'));
assert.throws(() => caseUpdate(c, { stage: 'lawsuit', note: 'جلسة', nextDate: '2025-01-01' }, '2026-01-12'));
console.log('✓ الشؤون القانونية: المتأخرين، والملفات، والمتابعات');
