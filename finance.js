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
export function cashLedger({ payments = [], supplierPayments = [], purchases = [], vouchers = [], expenses = [], assets = [] }) {
  const rows = [];
  payments.forEach(p => rows.push({ account: p.accountId || 'main', note: p.reason || p.name || p.note || '', date: p.date, kind: 'تحصيل عميل', amount: p.amount, sign: +1 }));
  vouchers.forEach(v => rows.push({ account: v.accountId || 'main', note: v.reason || v.name || v.note || '', date: v.date, kind: v.type === 'receipt' ? 'سند قبض' : 'سند صرف', amount: v.amount, sign: v.type === 'receipt' ? +1 : -1, party: v.party }));
  supplierPayments.forEach(p => rows.push({ account: p.accountId || 'main', note: p.reason || p.name || p.note || '', date: p.date, kind: 'دفعة مورد', amount: p.amount, sign: -1 }));
  purchases.forEach(p => { if (p.paidNow > 0) rows.push({ account: p.accountId || 'main', note: p.reason || p.name || p.note || '', date: p.date, kind: 'شراء نقدي', amount: p.paidNow, sign: -1 }); });
  expenses.forEach(e => rows.push({ account: e.accountId || 'main', note: e.reason || e.name || e.note || '', date: e.date, kind: 'مصروف: ' + e.category, amount: e.amount, sign: -1 }));
  assets.forEach(a => { if (a.paidNow > 0) rows.push({ account: a.accountId || 'main', note: a.reason || a.name || a.note || '', date: a.purchaseDate, kind: 'شراء أصل', amount: a.paidNow, sign: -1 }); });
  return rows.sort((a, b) => a.date.localeCompare(b.date));
}

export function cashBalance(sources) {
  return cashLedger(sources).reduce((s, r) => s + r.sign * r.amount, 0);
}

// رصيد كل خزنة: حركاتها + التحويلات الداخلة - الخارجة
export function accountBalances(ledger, transfers = []) {
  const b = {};
  ledger.forEach(r => b[r.account] = (b[r.account] || 0) + r.sign * r.amount);
  transfers.forEach(t => { b[t.from] = (b[t.from] || 0) - t.amount; b[t.to] = (b[t.to] || 0) + t.amount; });
  return b;
}
