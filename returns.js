// المرتجعات: مرتجع مبيعات بيرجع المخزون وقيمة للعميل، ومرتجع مشتريات بيخرج من المخزون ويقلل المستحق للمورد
import { serialState } from './stock.js';

export function validateSalesReturn({ contractId, productId, warehouseId, qty, serials, trackSerial, serialEvents, refund = 0 }) {
  if (!contractId) throw new Error('اختار العقد');
  if (!productId || !warehouseId) throw new Error('اختار الصنف والمخزن اللي هيرجع له');
  if (!Number.isInteger(qty) || qty <= 0) throw new Error('الكمية لازم تكون رقم صحيح أكبر من صفر');
  if (!Number.isInteger(refund) || refund < 0) throw new Error('مبلغ الرد لازم يكون صفر أو أكتر');
  if (trackSerial) {
    if (serials.length !== qty) throw new Error(`لازم تكتب ${qty} سيريال، ومكتوب ${serials.length}`);
    for (const sn of serials) {
      const st = serialState(serialEvents, sn);
      if (!st) throw new Error(`السيريال ${sn} مش موجود`);
      if (st.status !== 'sold') throw new Error(`السيريال ${sn} مش متباع عشان يترجع`);
      const soldTo = [...st.history].reverse().find(h => h.status === 'sold');
      if (soldTo.contractId !== contractId) throw new Error(`السيريال ${sn} مش متباع في العقد ده`);
    }
  } else if (serials.length) {
    throw new Error('الصنف ده مش بيتتبع بالسيريال');
  }
  return { qty, refund };
}

export function validatePurchaseReturn({ productId, warehouseId, qty, serials, trackSerial, serialEvents, balanceNow, credit = 0 }) {
  if (!productId || !warehouseId) throw new Error('اختار الصنف والمخزن');
  if (!Number.isInteger(qty) || qty <= 0) throw new Error('الكمية لازم تكون رقم صحيح أكبر من صفر');
  if (qty > balanceNow) throw new Error(`الرصيد مش كفاية للمرتجع (المتاح ${balanceNow})`);
  if (!Number.isInteger(credit) || credit < 0) throw new Error('قيمة المرتجع لازم تكون صفر أو أكتر');
  if (trackSerial) {
    if (serials.length !== qty) throw new Error(`لازم تكتب ${qty} سيريال، ومكتوب ${serials.length}`);
    for (const sn of serials) {
      const st = serialState(serialEvents, sn);
      if (!st || st.status !== 'in_stock') throw new Error(`السيريال ${sn} مش موجود في المخزن`);
      if (st.warehouseId !== warehouseId) throw new Error(`السيريال ${sn} في مخزن تاني`);
    }
  } else if (serials.length) {
    throw new Error('الصنف ده مش بيتتبع بالسيريال');
  }
  return { qty, credit };
}
