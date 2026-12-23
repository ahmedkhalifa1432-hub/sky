// رسائل واتساب: بنفتح رابط wa.me بالرسالة جاهزة، والإرسال نفسه بيتم من تطبيق واتساب
export function toWhatsAppNumber(phone) {
  const d = String(phone || '').replace(/\D/g, '');
  if (/^01[0125]\d{8}$/.test(d)) return '20' + d.slice(1);
  if (/^20\d{10}$/.test(d)) return d;
  throw new Error('رقم الموبايل غير صالح للواتساب');
}

export function whatsAppLink(phone, message) {
  return `https://wa.me/${toWhatsAppNumber(phone)}?text=${encodeURIComponent(message)}`;
}

// قفل الفترات المحاسبية: مينفعش قيد يدوي بتاريخ قبل تاريخ القفل
export function assertNotLocked(date, lockDate) {
  if (lockDate && date <= lockDate) throw new Error(`الفترة مقفولة لحد ${lockDate}`);
  return true;
}
