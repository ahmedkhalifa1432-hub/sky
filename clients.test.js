import assert from 'node:assert';
import { validateClient, normalizePhone } from './clients.js';

assert.strictEqual(normalizePhone('+20 101 234 5678'), '01012345678');
assert.strictEqual(normalizePhone('0020 112 345 6789'), '01123456789');

let r = validateClient({ name: 'أحمد محمد', phone: '01012345678' });
assert.strictEqual(r.ok, true);
assert.strictEqual(r.client.guarantorPhone, '');

r = validateClient({ name: 'أحمد محمد', phone: '+201012345678', guarantorName: 'محمود', guarantorPhone: '01199998888' });
assert.strictEqual(r.ok, true);
assert.strictEqual(r.client.phone, '01012345678', 'الرقم بيتوحد');

r = validateClient({ name: 'ab', phone: '0501234567' });
assert.ok(r.errors.name);
assert.ok(r.errors.phone, 'رقم غير مصري يترفض');

r = validateClient({ name: 'أحمد', phone: '01012345678', guarantorName: 'محمود' });
assert.ok(r.errors.guarantorPhone, 'الضامن لازم رقمه');

r = validateClient({ name: 'أحمد', phone: '01012345678', guarantorPhone: '01012345678' });
assert.ok(r.errors.guarantorPhone, 'الضامن ما ينفعش يكون نفس العميل');

console.log('✓ العملاء: توحيد الأرقام، والتحقق من الاسم والموبايل، وبيانات الضامن');
