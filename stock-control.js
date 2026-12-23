// مطابقة المخزون والتسويات وإيقاف الحركات
import { balance } from './stock.js';

// مطابقة: رصيد الحركات مقابل عدد السيريالات الموجودة فعلاً في المخزن (للأصناف اللي بتتتبع بالسيريال)
export function reconcileSerials({ products, movements, serialEvents, warehouses }) {
  const mismatches = [];
  const latest = new Map();
  for (const e of [...serialEvents].sort((a, b) => a.at.localeCompare(b.at))) latest.set(e.serial, e);
  for (const p of products.filter(x => x.trackSerial)) {
    for (const w of warehouses) {
      const book = balance(movements, p.id, w.id);
      let physical = 0;
      for (const e of latest.values()) if (e.productId === p.id && e.warehouseId === w.id && e.status === 'in_stock') physical++;
      if (book !== physical) mismatches.push({ product: p.name, warehouse: w.name, book, physical, diff: physical - book });
    }
  }
  return mismatches;
}

// إيقاف الحركات: لما يبقى مفعّل، مفيش حركة مخزون تتسجل (الجرد بيفضل مسموح)
export function assertStockOpen(settings, kind = 'movement') {
  if (settings?.stockFrozen && kind !== 'count') throw new Error('حركات المخزون متوقفة مؤقتاً من الإعدادات');
  return true;
}
