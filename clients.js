// بيانات العميل والضامن: تحقق من الحقول قبل الحفظ
const PHONE_RE = /^01[0125]\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
  const nationalId = String(f.nationalId || '').replace(/\s/g, '');
  const email = (f.email || '').trim();
  const code = f.code === '' || f.code == null ? null : Number(f.code);
  const creditRaw = f.creditLimit === '' || f.creditLimit == null ? null : Number(f.creditLimit);
  const maps = (f.mapsUrl || '').trim();

  if (name.length < 3) errors.name = 'اكتب الاسم الكامل (3 حروف على الأقل)';
  if (!PHONE_RE.test(phone)) errors.phone = 'رقم الموبايل لازم يكون 11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015';
  if (nationalId && !/^\d{14}$/.test(nationalId)) errors.nationalId = 'الرقم القومي لازم يكون 14 رقم';
  if (email && !EMAIL_RE.test(email)) errors.email = 'البريد الإلكتروني غير صحيح';
  if (code !== null && (!Number.isInteger(code) || code < 1)) errors.code = 'كود العميل لازم يكون رقم صحيح أكبر من صفر';
  if (creditRaw !== null && (!(creditRaw >= 0) || !Number.isFinite(creditRaw))) errors.creditLimit = 'الحد الائتماني لازم يكون صفر أو أكتر';
  if (maps && !/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl)/i.test(maps)) errors.mapsUrl = 'رابط خرائط جوجل غير صحيح';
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
      nationalId,
      email,
      code,
      creditLimit: creditRaw === null ? null : Math.round(creditRaw * 100),
      address: (f.address || '').trim(),
      mapsUrl: maps,
      guarantorName: (f.guarantorName || '').trim(),
      guarantorPhone: guarantorPhone || '',
      notes: (f.notes || '').trim(),
    },
  };
}

// الدور: عميل / ضامن / عميل وضامن — حسب وجوده كضامن لغيره وحالة العقود
export function clientRole(client, allClients, hasContracts) {
  const isGuarantor = allClients.some(o => o.id !== client.id && o.guarantorPhone && o.guarantorPhone === client.phone);
  if (isGuarantor && hasContracts) return 'both';
  if (isGuarantor) return 'guarantor';
  return 'client';
}

// صافي الأرصدة الافتتاحية المعتمدة بالقروش: مديونية (+) أو رصيد دائن (-)
export function openingNet(list, clientId) {
  return list.filter(o => o.clientId === clientId && o.status === 'posted')
    .reduce((s, o) => s + (o.type === 'credit' ? -o.amount : o.amount), 0);
}

export function validateOpening(f) {
  const amount = Math.round(Number(f.amount) * 100);
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('اكتب قيمة أكبر من صفر');
  if (!['debit', 'credit'].includes(f.type)) throw new Error('نوع الرصيد غير صحيح');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date || '')) throw new Error('اكتب التاريخ');
  return { amount, type: f.type, date: f.date, branchId: f.branchId || '', notes: (f.notes || '').trim(), status: 'draft' };
}

// أكواد للعملاء اللي مالهمش كود، بعد أكبر كود موجود
export function missingCodes(clients) {
  let n = Math.max(0, ...clients.map(c => c.code || 0));
  return clients.filter(c => !c.code).map(c => ({ id: c.id, code: ++n }));
}
