// المخازن: كل حركة سجل مستقل، والرصيد بيتحسب من الحركات (مفيش رقم مخزّن يتعدل بالغلط)
const TYPES = ['opening', 'in', 'out', 'transfer_out', 'transfer_in', 'adjust'];

export function validateMovement(m, balanceNow, { allowNegative = false } = {}) {
  if (!TYPES.includes(m.type)) throw new Error('نوع الحركة غير معروف');
  if (!Number.isInteger(m.qty) || m.qty === 0) throw new Error('الكمية لازم تكون رقم صحيح غير صفر');
  if (m.type !== 'adjust' && m.qty < 0) throw new Error('الكمية لازم تكون موجبة (النوع بيحدد الاتجاه)');
  const delta = signedQty(m);
  if (!allowNegative && balanceNow + delta < 0) throw new Error(`الرصيد مش كفاية (المتاح ${balanceNow})`);
  return { ...m, delta };
}

export function signedQty(m) {
  if (m.type === 'out' || m.type === 'transfer_out') return -Math.abs(m.qty);
  if (m.type === 'adjust') return m.qty; // الجرد: موجب أو سالب
  return Math.abs(m.qty); // opening, in, transfer_in
}

// رصيد صنف في مخزن من الحركات
export function balance(movements, productId, warehouseId) {
  return movements
    .filter(m => m.productId === productId && m.warehouseId === warehouseId)
    .reduce((s, m) => s + signedQty(m), 0);
}

// التحويل: حركتين مرتبطين، اللي بيخرج والداخل
export function transferPair({ productId, fromWarehouse, toWarehouse, qty, date, by }, balanceFrom, movements) {
  if (fromWarehouse === toWarehouse) throw new Error('المخزن المصدر والمستلم لازم يكونوا مختلفين');
  validateMovement({ type: 'transfer_out', qty }, balanceFrom);
  const ref = `tr-${date}-${productId}-${fromWarehouse}-${toWarehouse}-${qty}`;
  return [
    { type: 'transfer_out', productId, warehouseId: fromWarehouse, qty, date, by, ref },
    { type: 'transfer_in', productId, warehouseId: toWarehouse, qty, date, by, ref },
  ];
}

// الأجهزة بالسيريال: كل سيريال له حالة وموقع واحد
export function serialState(serialEvents, serial) {
  const evs = serialEvents.filter(e => e.serial === serial).sort((a, b) => a.at.localeCompare(b.at));
  if (!evs.length) return null;
  const last = evs[evs.length - 1];
  return { serial, status: last.status, warehouseId: last.warehouseId, history: evs };
}

export { TYPES };

// قائمة السيريالات: بتتقسم بالسطر أو الفاصلة، وبتتشال المكرر والفاضي
export function parseSerials(text) {
  return [...new Set(String(text || '').split(/[\n,،]+/).map(x => x.trim()).filter(Boolean))];
}

// التحقق من السيريالات قبل إدخال أي جهاز: لازم عدد السيريالات = الكمية، وكل واحد منها ليه حالة "في المخزن"
export function validateSerialIssue({ trackSerial, qty, serials, serialEvents, warehouseId }) {
  if (!trackSerial) {
    if (serials.length) throw new Error('الصنف ده مش بيتتبع بالسيريال');
    return [];
  }
  if (serials.length !== qty) throw new Error(`لازم تكتب ${qty} سيريال، ومكتوب ${serials.length}`);
  for (const sn of serials) {
    const st = serialState(serialEvents, sn);
    if (!st) throw new Error(`السيريال ${sn} مش موجود في المخزن`);
    if (st.status !== 'in_stock') throw new Error(`السيريال ${sn} حالته: ${st.status}`);
    if (st.warehouseId !== warehouseId) throw new Error(`السيريال ${sn} موجود في مخزن تاني`);
  }
  return serials;
}
