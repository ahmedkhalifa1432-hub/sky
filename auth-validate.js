'use strict';
// التحقق من بيانات الدخول قبل ما نبعتها لـ Firebase
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateLogin({ email, password }) {
  const errors = {};
  const e = (email || '').trim();
  const p = password || '';
  if (!e) errors.email = 'اكتب البريد الإلكتروني';
  else if (!EMAIL_RE.test(e)) errors.email = 'البريد الإلكتروني غير صحيح';
  if (!p) errors.password = 'اكتب كلمة المرور';
  else if (p.length < 6) errors.password = 'كلمة المرور لازم تكون 6 حروف أو أكتر';
  return { ok: Object.keys(errors).length === 0, errors, email: e };
}

export { validateLogin };
