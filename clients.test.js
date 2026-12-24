import assert from 'node:assert';
import { validateClient, normalizePhone, clientRole, openingNet, validateOpening, missingCodes } from './clients.js';

assert.strictEqual(normalizePhone('+20 101 234 5678'), '01012345678');
assert.strictEqual(normalizePhone('0020 112 345 6789'), '01123456789');

const base = { name: 'بطيخه', phone: '01023658974' };
let r = validateClient(base);
assert.strictEqual(r.ok, true);
assert.strictEqual(r.client.creditLimit, null);
assert.strictEqual(r.client.code, null);

r = validateClient({ ...base, nationalId: '29001010123456', email: 'a@b.co', code: '3', creditLimit: '5000', mapsUrl: 'https://www.google.com/maps/place/x' });
assert.strictEqual(r.ok, true);
assert.strictEqual(r.client.creditLimit, 500000, 'الحد الائتماني بالقروش');
assert.strictEqual(r.client.code, 3);

assert.ok(validateClient({ ...base, nationalId: '123' }).errors.nationalId);
assert.ok(validateClient({ ...base, email: 'bad' }).errors.email);
assert.ok(validateClient({ ...base, code: '0' }).errors.code);
assert.ok(validateClient({ ...base, creditLimit: '-5' }).errors.creditLimit);
assert.ok(validateClient({ ...base, mapsUrl: 'https://example.com' }).errors.mapsUrl);
assert.ok(validateClient({ name: 'ab', phone: '0501234567' }).errors.phone);
assert.ok(validateClient({ ...base, guarantorName: 'محمد' }).errors.guarantorPhone);

// الدور: عميل / ضامن / الاتنين
const all = [
  { id: 'a', phone: '01000000001' },
  { id: 'b', phone: '01000000002', guarantorPhone: '01000000001' },
  { id: 'c', phone: '01000000003', guarantorPhone: '01000000002' },
];
assert.strictEqual(clientRole(all[0], all, false), 'guarantor', 'ضامن بس');
assert.strictEqual(clientRole(all[1], all, false), 'guarantor', 'ضامن لعميل تالت');
assert.strictEqual(clientRole(all[1], all, true), 'both', 'ضامن وعنده عقود');
assert.strictEqual(clientRole(all[2], all, false), 'client');

console.log('✓ العملاء: الحقول الجديدة والتحقق منها، والدور (عميل/ضامن/الاتنين)');
assert.strictEqual(openingNet([{ clientId: 'a', type: 'debit', amount: 500, status: 'posted' }, { clientId: 'a', type: 'credit', amount: 200, status: 'posted' }, { clientId: 'a', type: 'debit', amount: 9, status: 'draft' }], 'a'), 300);
assert.strictEqual(validateOpening({ amount: '10.5', type: 'debit', date: '2026-12-24' }).amount, 1050);
assert.throws(() => validateOpening({ amount: '0', type: 'debit', date: '2026-12-24' }));
assert.deepStrictEqual(missingCodes([{ id: 'x', code: 2 }, { id: 'y' }]), [{ id: 'y', code: 3 }]);
console.log('✓ العملاء: الرصيد الافتتاحي والأكواد');
