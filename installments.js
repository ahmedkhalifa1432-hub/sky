// حالة القسط والتحصيل، كلها بالقروش وبدون DOM عشان نختبرها
import { calcFine } from './calc.js';

const DAY = 86400000;
const dayOf = (s) => Date.UTC(...s.split('-').map((x, i) => (i === 1 ? Number(x) - 1 : Number(x))));

// الحالة: paid | partial | overdue | today | upcoming
export function installmentStatus(inst, terms, todayStr) {
  const paid = inst.paidAmount || 0;
  const remainingPrincipal = Math.max(0, inst.amount - paid);
  if (remainingPrincipal === 0) return { status: 'paid', daysLate: 0, fine: 0, totalDue: 0 };

  const daysLate = Math.floor((dayOf(todayStr) - dayOf(inst.dueDate)) / DAY);
  let status;
  if (daysLate > 0) status = 'overdue';
  else if (daysLate === 0) status = 'today';
  else status = 'upcoming';
  if (paid > 0 && status !== 'paid') status = status === 'overdue' ? 'overdue' : 'partial';

  const fine = daysLate > 0
    ? calcFine({ amount: inst.amount, daysLate, graceDays: terms.graceDays || 0, fineType: terms.fineType,
        finePercent: terms.fineType === 'percent' ? terms.fineValue : 0,
        fineFixed: terms.fineType === 'fixed' ? terms.fineValue : 0,
        finePeriod: terms.finePeriod || 'monthly' })
    : 0;

  return { status, daysLate: Math.max(0, daysLate), fine, totalDue: remainingPrincipal + fine };
}

// تسجيل دفعة: بتتقبل بس لو مش أكبر من المستحق، وبتحدد الحالة
export function applyPayment(inst, amountPiastres, paidOn) {
  if (!Number.isInteger(amountPiastres) || amountPiastres <= 0) throw new Error('المبلغ لازم يكون أكبر من صفر');
  const paid = (inst.paidAmount || 0) + amountPiastres;
  if (paid > inst.amount + (inst.fineAccrued || 0)) throw new Error('المبلغ أكبر من المستحق');
  const done = paid >= inst.amount;
  return {
    ...inst,
    paidAmount: paid,
    status: done ? 'paid' : 'partial',
    paidOn: done ? paidOn : inst.paidOn || null,
  };
}
