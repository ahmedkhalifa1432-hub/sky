import assert from 'node:assert';
import { toWhatsAppNumber, whatsAppLink, assertNotLocked } from './whatsapp.js';

assert.strictEqual(toWhatsAppNumber('01012345678'), '201012345678');
assert.strictEqual(toWhatsAppNumber('+20 101 234 5678'), '201012345678');
assert.strictEqual(toWhatsAppNumber('201012345678'), '201012345678');
assert.throws(() => toWhatsAppNumber('0501234567'), /غير صالح/);

const link = whatsAppLink('01012345678', 'مرحباً أحمد، قسطك 500 ج.م');
assert.ok(link.startsWith('https://wa.me/201012345678?text='));
assert.ok(!link.includes(' '), 'الرسالة متشفرة');
assert.strictEqual(decodeURIComponent(link.split('?text=')[1]), 'مرحباً أحمد، قسطك 500 ج.م');

assert.strictEqual(assertNotLocked('2027-04-01', '2027-03-31'), true);
assert.throws(() => assertNotLocked('2027-03-31', '2027-03-31'), /مقفولة/, 'يوم القفل نفسه مقفول');
assert.strictEqual(assertNotLocked('2027-03-01', ''), true, 'مفيش قفل');

console.log('✓ واتساب: تحويل الرقم لصيغة الدولة، ورابط الرسالة، وقفل الفترات');
