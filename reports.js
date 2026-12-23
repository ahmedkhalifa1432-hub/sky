// التقارير والإعدادات: تقارير بفترة، وتصدير CSV، ورسائل واتساب بقوالب
export function inRange(date, from, to) {
  return date >= from && date <= to;
}

export function periodReport({ contracts, payments, purchases, expenses }, from, to) {
  const sales = contracts.filter(c => inRange(c.startDate || '', from, to));
  const pays = payments.filter(p => inRange(p.date, from, to));
  const buys = purchases.filter(p => inRange(p.date, from, to));
  const exps = expenses.filter(e => inRange(e.date, from, to));
  const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
  return {
    from, to,
    salesCount: sales.length,
    salesValue: sum(sales, c => c.totals?.cashPrice || 0),
    interest: sum(sales, c => c.totals?.interest || 0),
    collected: sum(pays, p => p.amount),
    purchases: sum(buys, p => p.total || 0),
    expenses: sum(exps, e => e.amount),
  };
}

export function toCSV(rows, headers) {
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return '\uFEFF' + [headers.map(h => esc(h.label)).join(','), ...rows.map(r => headers.map(h => esc(h.get(r))).join(','))].join('\r\n');
}

// قالب رسالة: {الاسم} {المبلغ} {التاريخ} — بيتبدل، ولو متغير مش معروف بيترفض
const VARS = ['الاسم', 'المبلغ', 'التاريخ', 'الشركة'];
export function validateTemplate(t) {
  if (!t || t.trim().length < 5) throw new Error('اكتب نص الرسالة');
  const found = [...t.matchAll(/\{([^}]+)\}/g)].map(m => m[1]);
  const bad = found.filter(v => !VARS.includes(v));
  if (bad.length) throw new Error('متغيرات غير معروفة: ' + bad.join('، '));
  return t;
}
export function renderTemplate(t, vars) {
  return t.replace(/\{([^}]+)\}/g, (_, k) => (vars[k] ?? ''));
}
