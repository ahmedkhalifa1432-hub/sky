// الحسابات: دليل حسابات، وقيود مزدوجة، وميزان مراجعة. كل الأرقام بالقروش.
// القيود المشتقة بتتبني من السجلات الأصلية (عقود، تحصيل، مشتريات...)، والقيود اليدوية بتتسجل مستقلة.

export const ACCOUNTS = [
  { code: '1000', name: 'الخزينة', type: 'asset' },
  { code: '1100', name: 'أقساط العملاء (مستحق)', type: 'asset' },
  { code: '1200', name: 'المخزون', type: 'asset' },
  { code: '1500', name: 'الأصول الثابتة', type: 'asset' },
  { code: '2000', name: 'مستحق للموردين', type: 'liability' },
  { code: '3000', name: 'رأس المال', type: 'equity' },
  { code: '4000', name: 'إيرادات المبيعات', type: 'revenue' },
  { code: '4100', name: 'إيرادات الفوائد', type: 'revenue' },
  { code: '4200', name: 'إيرادات الغرامات', type: 'revenue' },
  { code: '5000', name: 'تكلفة البضاعة المباعة', type: 'expense' },
  { code: '5100', name: 'المصروفات', type: 'expense' },
];
const CODES = new Set(ACCOUNTS.map(a => a.code));

// قيد: مجموع المدين = مجموع الدائن، وكل سطر له حساب معروف ومبلغ صحيح
export function validateEntry(lines) {
  if (!Array.isArray(lines) || lines.length < 2) throw new Error('القيد لازم يكون سطرين على الأقل');
  let dr = 0, cr = 0;
  for (const l of lines) {
    if (!CODES.has(l.account)) throw new Error(`حساب غير معروف: ${l.account}`);
    if (!Number.isInteger(l.debit || 0) || !Number.isInteger(l.credit || 0)) throw new Error('المبالغ لازم تكون قروش صحيحة');
    if ((l.debit || 0) < 0 || (l.credit || 0) < 0) throw new Error('المبالغ مش ممكن تكون سالبة');
    if ((l.debit || 0) > 0 && (l.credit || 0) > 0) throw new Error('السطر ليه مدين أو دائن، مش الاتنين');
    dr += l.debit || 0; cr += l.credit || 0;
  }
  if (dr === 0) throw new Error('القيد لازم يكون فيه مبلغ');
  if (dr !== cr) throw new Error(`القيد مش متوازن: مدين ${dr} ≠ دائن ${cr}`);
  return { debit: dr, credit: cr };
}

// قيود مشتقة من الأحداث: كل حدث بيرجع سطور قيد متوازنة
export function entryForSale({ cashPrice, interest, costOfGoods }) {
  const lines = [
    { account: '1100', debit: cashPrice + interest },
    { account: '4000', credit: cashPrice },
  ];
  if (interest) lines.push({ account: '4100', credit: interest });
  if (costOfGoods) lines.push({ account: '5000', debit: costOfGoods }, { account: '1200', credit: costOfGoods });
  return lines;
}
export function entryForCollection(amount) {
  return [{ account: '1000', debit: amount }, { account: '1100', credit: amount }];
}
export function entryForFine(amount) {
  return [{ account: '1100', debit: amount }, { account: '4200', credit: amount }];
}
export function entryForPurchase({ total, paidNow, stockValue = total }) {
  const lines = [{ account: '1200', debit: stockValue }];
  if (paidNow) lines.push({ account: '1000', credit: paidNow });
  if (total - paidNow) lines.push({ account: '2000', credit: total - paidNow });
  return lines;
}
export function entryForSupplierPayment(amount) {
  return [{ account: '2000', debit: amount }, { account: '1000', credit: amount }];
}
export function entryForExpense(amount) {
  return [{ account: '5100', debit: amount }, { account: '1000', credit: amount }];
}

// ميزان المراجعة: مجموع المدين والدائن لكل حساب + الرصيد
export function trialBalance(entries) {
  const sums = {};
  for (const e of entries) for (const l of e.lines) {
    sums[l.account] = sums[l.account] || { debit: 0, credit: 0 };
    sums[l.account].debit += l.debit || 0;
    sums[l.account].credit += l.credit || 0;
  }
  const rows = ACCOUNTS.map(a => {
    const s = sums[a.code] || { debit: 0, credit: 0 };
    return { ...a, debit: s.debit, credit: s.credit, balance: s.debit - s.credit };
  });
  const totalDebit = rows.reduce((t, r) => t + r.debit, 0);
  const totalCredit = rows.reduce((t, r) => t + r.credit, 0);
  return { rows, totalDebit, totalCredit, balanced: totalDebit === totalCredit };
}

// قائمة الدخل: إيرادات − مصروفات (تكلفة + مصروفات)
export function incomeStatement(tb) {
  const get = (code) => tb.rows.find(r => r.code === code);
  const revenue = ['4000','4100','4200'].reduce((s, c) => s + (-get(c).balance), 0);
  const expenses = ['5000','5100'].reduce((s, c) => s + get(c).balance, 0);
  return { revenue, expenses, netProfit: revenue - expenses };
}

// قيود مشتقة من السجلات الأصلية: الدالة دي بتجمعهم كلهم في قائمة قيود واحدة
// sources: { contracts, payments, purchases, supplierPayments, expenses, stockMovements, products, journalEntries }
export function derivedEntries(src) {
  const out = [];
  const productCost = new Map((src.products || []).map(p => [p.id, p.costPrice || 0]));

  for (const c of src.contracts || []) {
    const t = c.totals || {};
    out.push({ id: 'sale-' + c.id, date: c.startDate, source: 'عقد', lines: entryForSale({
      cashPrice: t.cashPrice || 0, interest: t.interest || 0, costOfGoods: 0 }) });
  }
  // تكلفة البضاعة من الصرف على العقود
  for (const m of src.stockMovements || []) {
    if (m.type === 'out' && m.contractId) {
      const cost = (m.qty || 0) * (productCost.get(m.productId) || 0);
      if (cost) out.push({ id: 'cogs-' + m.id, date: m.date, source: 'صرف مخزون', lines: [
        { account: '5000', debit: cost }, { account: '1200', credit: cost }] });
    }
  }
  for (const p of src.payments || []) out.push({ id: 'pay-' + p.id, date: p.date, source: 'تحصيل', lines: entryForCollection(p.amount) });
  for (const p of src.purchases || []) out.push({ id: 'pur-' + p.id, date: p.date, source: 'فاتورة شراء', lines: entryForPurchase({ total: p.total, paidNow: p.paidNow || 0 }) });
  for (const p of src.supplierPayments || []) out.push({ id: 'sp-' + p.id, date: p.date, source: 'دفعة مورد', lines: entryForSupplierPayment(p.amount) });
  for (const e of src.expenses || []) out.push({ id: 'ex-' + e.id, date: e.date, source: 'مصروف', lines: entryForExpense(e.amount) });
  for (const j of src.journalEntries || []) out.push({ id: 'manual-' + j.id, date: j.date, source: 'قيد يدوي', lines: j.lines });
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
