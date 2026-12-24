import assert from 'node:assert';
import { eligibleContracts, caseStats, newCase, caseUpdate } from './legal.js';

const contracts = [{ id: 'a', terms: {} }, { id: 'b', terms: {} }];
const inst = [{ contractId: 'a', number: 1, dueDate: '2027-01-01', amount: 10 }, { contractId: 'b', number: 1, dueDate: '2026-01-01', amount: 10 }];
assert.strictEqual(eligibleContracts(contracts, inst, [], '2026-02-01')[0].contract.id, 'b');
assert.strictEqual(eligibleContracts(contracts, inst, [{ contractId: 'b', stage: 'lawsuit' }], '2026-02-01').length, 1);
assert.deepStrictEqual(caseStats([{ stage: 'lawsuit', nextDate: '2026-01-01' }, { stage: 'closed' }], '2026-02-01'), { total: 2, open: 1, court: 1, due: 1 });

const c = newCase({ contractId: 'a', priority: 'normal', openDate: '2026-02-01' }, '2026-02-01', 'u');
assert.strictEqual(c.history.length, 1);
assert.strictEqual(caseUpdate(c, { stage: 'closed', note: 'سدد', nextDate: '2027-01-01' }, '2026-02-02', 'u').nextDate, '');
assert.throws(() => newCase({ priority: 'normal', openDate: '2026-02-01' }, '2026-02-01'));
assert.throws(() => caseUpdate(c, { stage: 'court', note: '' }, '2026-02-02'));
console.log('✓ الشؤون القانونية: العقود المتاحة، والإحصائيات، والملفات');
