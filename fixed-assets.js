// الأصول الثابتة: إهلاك قسط ثابت شهري، كل الأرقام بالقروش
export function validateAsset({ name, cost, usefulYears, purchaseDate, salvage = 0 }) {
  if ((name || '').trim().length < 2) throw new Error('اكتب اسم الأصل');
  if (!Number.isInteger(cost) || cost <= 0) throw new Error('تكلفة الأصل لازم تكون أكبر من صفر');
  if (!Number.isInteger(usefulYears) || usefulYears < 1 || usefulYears > 50) throw new Error('العمر الإنتاجي من 1 لـ 50 سنة');
  if (!Number.isInteger(salvage) || salvage < 0 || salvage >= cost) throw new Error('القيمة المتبقية لازم تكون أقل من التكلفة');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate || '')) throw new Error('تاريخ الشراء غير صحيح');
  return { name: name.trim(), cost, usefulYears, salvage, purchaseDate };
}

// الإهلاك الشهري: (التكلفة − المتبقي) ÷ عدد الشهور، والباقي في آخر شهر
export function monthlyDepreciation(asset) {
  const months = asset.usefulYears * 12;
  const base = asset.cost - asset.salvage;
  return { months, perMonth: Math.floor(base / months), remainder: base - Math.floor(base / months) * months };
}

// الإهلاك المتراكم لحد تاريخ معين (شهور كاملة من تاريخ الشراء)
export function accumulatedDepreciation(asset, asOf) {
  const { months, perMonth, remainder } = monthlyDepreciation(asset);
  const [y1, m1] = asset.purchaseDate.split('-').map(Number);
  const [y2, m2] = asOf.split('-').map(Number);
  const elapsed = Math.max(0, (y2 - y1) * 12 + (m2 - m1));
  const counted = Math.min(elapsed, months);
  let total = counted * perMonth;
  if (counted === months) total += remainder;
  const net = asset.cost - total;
  return { accumulated: total, netBook: net, fullyDepreciated: counted === months };
}
