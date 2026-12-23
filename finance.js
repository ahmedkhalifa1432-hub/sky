// الخزينة والمالية: رصيد النقدية بيتحسب من كل الحركات النقدية، وكل حاجة بالقروش
export const VOUCHER_TYPES = ['receipt', 'payment'];

export function validateVoucher({ type, amount, party, reason }) {
  if (!VOUCHER_TYPES.includes(type)) throw new Error('نوع السند لازم يكون قبض أو صرف');
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('المبلغ لازم يكون أكبر من صفر');
  if (!(party || '').trim()) throw new Error('اكتب اسم الطرف (من/إلى)');
  return { type, amount, party: party.trim(), reason: (reason || '').trim() };
}

export function validateExpense({ amount, category, note }) {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('المبلغ لازم يكون أكبر من صفر');
  if (!(category || '').trim()) throw new Error('اختار بند المصروف');
  return { amount, category: category.trim(), note: (note || '').trim() };
}

// كل الحركات النقدية في سجل واحد بإشارة (+ داخل / - خارج)
export function cashLedger({ payments = [], supplierPayments = [], purchases = [], vouchers = [], expenses = [] }) {
  const rows = [];
  payments.forEach(p => rows.push({ date: p.date, kind: 'تحصيل عميل', amount: p.amount, sign: +1 }));
  vouchers.forEach(v => rows.push({ date: v.date, kind: v.type === 'receipt' ? 'سند قبض' : 'سند صرف', amount: v.amount, sign: v.type === 'receipt' ? +1 : -1, party: v.party }));
  supplierPayments.forEach(p => rows.push({ date: p.date, kind: 'دفعة مورد', amount: p.amount, sign: -1 }));
  purchases.forEach(p => { if (p.paidNow > 0) rows.push({ date: p.date, kind: 'شراء نقدي', amount: p.paidNow, sign: -1 }); });
  expenses.forEach(e => rows.push({ date: e.date, kind: 'مصروف: ' + e.category, amount: e.amount, sign: -1 }));
  return rows.sort((a, b) => a.date.localeCompare(b.date));
}

export function cashBalance(sources) {
  return cashLedger(sources).reduce((s, r) => s + r.sign * r.amount, 0);
}
