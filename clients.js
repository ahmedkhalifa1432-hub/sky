// بيانات العميل والضامن: تحقق من الحقول قبل الحفظ
const PHONE_RE = /^01[0125]\d{8}$/;

export function normalizePhone(v) {
  const digits = String(v || '').replace(/[^\d+]/g, '');
  if (digits.startsWith('+20')) return '0' + digits.slice(3);
  if (digits.startsWith('0020')) return '0' + digits.slice(4);
  return digits;
}

export function validateClient(f) {
  const errors = {};
  const name = (f.name || '').trim();
  const phone = normalizePhone(f.phone);
  const guarantorPhone = normalizePhone(f.guarantorPhone);

  if (name.length < 3) errors.name = 'اكتب الاسم الكامل (3 حروف على الأقل)';
  if (!PHONE_RE.test(phone)) errors.phone = 'رقم الموبايل لازم يكون 11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015';
  if (f.guarantorName || guarantorPhone) {
    if (!(f.guarantorName || '').trim()) errors.guarantorName = 'اكتب اسم الضامن';
    if (!PHONE_RE.test(guarantorPhone)) errors.guarantorPhone = 'رقم موبايل الضامن غير صحيح';
    if (guarantorPhone && guarantorPhone === phone) errors.guarantorPhone = 'الضامن ما ينفعش يكون نفس رقم العميل';
  }
  if (Object.keys(errors).length) return { ok: false, errors };

  return {
    ok: true,
    errors: {},
    client: {
      name,
      phone,
      address: (f.address || '').trim(),
      guarantorName: (f.guarantorName || '').trim(),
      guarantorPhone: guarantorPhone || '',
      notes: (f.notes || '').trim(),
    },
  };
}
