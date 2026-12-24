// المشتريات والموردين: كل الأرقام بالقروش، والرصيد المستحق للمورد بيتحسب من الفواتير والدفعات
export function validateSupplier(f) {
  const errors = {};
  const name = (f.name || '').trim();
  const phone = String(f.phone || '').replace(/\s/g, '');
  if (name.length < 2) errors.name = 'اكتب اسم المورد';
  if (phone && !/^01[0125]\d{8}$/.test(phone) && !/^\d{6,15}$/.test(phone)) errors.phone = 'رقم التليفون غير صحيح';
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, errors: {}, supplier: { name, phone, address: (f.address || '').trim() } };
}

// فاتورة شراء: صنف واحد لكل فاتورة، وجزء منها ممكن يتدفع نقد والباقي آجل
export function validatePurchase({ supplierId, productId, warehouseId, qty, unitCost, paidNow, serials = [], trackSerial = false }) {
  if (!supplierId) throw new Error('اختار المورد');
  if (!productId) throw new Error('اختار الصنف');
  if (!warehouseId) throw new Error('اختار المخزن اللي هيدخله الصنف');
  if (!Number.isInteger(qty) || qty <= 0) throw new Error('الكمية لازم تكون رقم صحيح أكبر من صفر');
  if (!Number.isInteger(unitCost) || unitCost < 0) throw new Error('سعر الوحدة لازم يكون بالقروش ومش سالب');
  const total = qty * unitCost;
  if (!Number.isInteger(paidNow) || paidNow < 0 || paidNow > total) throw new Error('المدفوع نقداً لازم يكون بين صفر والإجمالي');
  if (trackSerial && serials.length !== qty) throw new Error(`لازم تكتب ${qty} سيريال، ومكتوب ${serials.length}`);
  if (!trackSerial && serials.length) throw new Error('الصنف ده مش بيتتبع بالسيريال');
  return { total, paidNow, due: total - paidNow };
}

// دفعة للمورد: مش أكبر من المستحق
export function validateSupplierPayment(amount, dueNow) {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('المبلغ لازم يكون أكبر من صفر');
  if (amount > dueNow) throw new Error(`المبلغ أكبر من المستحق للمورد (${dueNow})`);
  return amount;
}

// المستحق للمورد = الآجل من الفواتير - الدفعات
export function supplierDue(purchases, payments, supplierId, purchaseReturns = []) {
  const bought = purchases.filter(p => p.supplierId === supplierId).reduce((s, p) => s + (p.due || 0), 0);
  const paid = payments.filter(p => p.supplierId === supplierId).reduce((s, p) => s + p.amount, 0);
  const credited = purchaseReturns.filter(r => r.supplierId === supplierId).reduce((s, r) => s + (r.credit || 0), 0);
  return bought - paid - credited;
}

// خصم الفاتورة بيتوزع على البنود بنسبة قيمتها، والفرق من التقريب على آخر بند
export function splitDiscount(gross, discount) {
  const total = gross.reduce((s, x) => s + x, 0);
  if (!Number.isInteger(discount) || discount < 0 || discount > total) throw new Error('الخصم لازم يكون بين صفر والإجمالي');
  let used = 0, acc = 0;
  return gross.map(g => { acc += g; const upTo = total ? Math.round(discount * acc / total) : 0; const share = upTo - used; used = upTo; return share; });
}
