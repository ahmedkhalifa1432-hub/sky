// ملخص عقد واحد من أقساطه: بيحسب الإجماليات من الأقساط نفسها، مش من رقم محفوظ
import { installmentStatus } from './installments.js';

export function contractSummary(contract, installments, todayStr) {
  const mine = installments
    .filter(i => i.contractId === contract.id)
    .sort((a, b) => a.number - b.number);

  let paid = 0, outstanding = 0, fines = 0, overdueCount = 0, nextDue = null;
  const rows = mine.map(i => {
    const st = installmentStatus(i, contract.terms || {}, todayStr);
    paid += i.paidAmount || 0;
    outstanding += Math.max(0, i.amount - (i.paidAmount || 0));
    fines += st.fine;
    if (st.status === 'overdue') overdueCount++;
    if (st.status !== 'paid' && !nextDue) nextDue = i.dueDate;
    return { ...i, ...st };
  });

  return {
    count: mine.length,
    paid,
    outstanding,        // المتبقي من أصل الأقساط
    fines,              // غرامات مستحقة حالياً
    totalDue: outstanding + fines,
    overdueCount,
    nextDue,
    closed: mine.length > 0 && mine.every(i => i.status === 'paid'),
    rows,
  };
}
