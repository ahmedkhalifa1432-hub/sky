// حسابات الرئيسية: كلها من السجلات (العقود + الأقساط + الدفعات) بدون أرقام مخزنة مسبقاً
import { installmentStatus } from './installments.js';

const monthOf = (s) => s.slice(0, 7);

export function dashboardStats({ contracts, installments, payments }, todayStr) {
  const thisMonth = monthOf(todayStr);
  const contractsById = new Map(contracts.map(c => [c.id, c]));

  // تحصيل اليوم والشهر من سجل الدفعات
  const collectedToday = payments.filter(p => p.date === todayStr).reduce((s, p) => s + p.amount, 0);
  const collectedMonth = payments.filter(p => monthOf(p.date) === thisMonth).reduce((s, p) => s + p.amount, 0);

  // مبيعات الشهر: العقود اللي اتعملت في الشهر ده
  const salesMonth = contracts.filter(c => monthOf(c.startDate || '') === thisMonth);
  const salesMonthValue = salesMonth.reduce((s, c) => s + (c.totals?.cashPrice || 0), 0);

  let overdueCount = 0, overdueAmount = 0, dueToday = 0, dueTodayCount = 0, upcoming7 = 0;
  const in7 = addDays(todayStr, 7);
  for (const i of installments) {
    const c = contractsById.get(i.contractId);
    if (!c) continue;
    const st = installmentStatus(i, c.terms || {}, todayStr);
    if (st.status === 'paid') continue;
    if (st.status === 'overdue') { overdueCount++; overdueAmount += st.totalDue; }
    if (st.status === 'today') { dueTodayCount++; dueToday += st.totalDue; }
    if (i.dueDate > todayStr && i.dueDate <= in7) upcoming7 += Math.max(0, i.amount - (i.paidAmount || 0));
  }

  const openContracts = contracts.filter(c => {
    const mine = installments.filter(i => i.contractId === c.id);
    return mine.length > 0 && mine.some(i => i.status !== 'paid');
  }).length;

  return {
    collectedToday, collectedMonth,
    salesMonthCount: salesMonth.length, salesMonthValue,
    overdueCount, overdueAmount,
    dueTodayCount, dueToday,
    upcoming7,
    openContracts,
  };
}

export function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// تحصيل آخر N يوم (للرسم البياني)
export function collectionSeries(payments, todayStr, days) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = addDays(todayStr, -i);
    out.push({ date: d, amount: payments.filter(p => p.date === d).reduce((s, p) => s + p.amount, 0) });
  }
  return out;
}

// أصل الأقساط غير المحصّلة + عدد العملاء
export function portfolio(installments) {
  return installments.reduce((s, i) => s + Math.max(0, i.amount - (i.paidAmount || 0)), 0);
}
