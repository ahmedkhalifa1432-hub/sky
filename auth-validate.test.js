'use strict';
import assert from 'node:assert';
import { validateLogin } from './auth-validate.js';
let n = 0; const t = (name, fn) => { fn(); n++; console.log('✓', name); };

t('بيانات صحيحة', () => {
  const r = validateLogin({ email: ' ahmed@sky.com ', password: '123456' });
  assert.strictEqual(r.ok, true); assert.strictEqual(r.email, 'ahmed@sky.com');
});
t('إيميل فاضي', () => assert.strictEqual(validateLogin({ email: '', password: '123456' }).errors.email, 'اكتب البريد الإلكتروني'));
t('إيميل غلط', () => assert.ok(validateLogin({ email: 'ahmed@', password: '123456' }).errors.email));
t('رقم موبايل مش مقبول كبريد', () => assert.ok(validateLogin({ email: '01012345678', password: '123456' }).errors.email));
t('كلمة مرور قصيرة', () => assert.ok(validateLogin({ email: 'a@b.co', password: '123' }).errors.password));
t('كلمة مرور فاضية', () => assert.ok(validateLogin({ email: 'a@b.co', password: '' }).errors.password));
console.log(`\nنجح ${n} اختبار`);
