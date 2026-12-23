// الفترات والمطابقة المحاسبية
export const COMPANY_TYPES = { retail: 'محل تجاري', installment: 'شركة تقسيط', both: 'بيع نقدي وتقسيط' };

export function setLockDate(current, next) {
  if (next && !/^\d{4}-\d{2}-\d{2}$/.test(next)) throw new Error('تاريخ القفل غير صحيح');
  if (current && next && next < current) throw new Error('مينفعش نرجّع تاريخ القفل لورا');
  return next || '';
}

// مطابقة الخزينة: رصيد سجل النقدية لازم يساوي رصيد حساب الخزينة في ميزان المراجعة
export function reconcileCash(treasuryLedgerBalance, trialBalanceCashBalance) {
  const diff = treasuryLedgerBalance - trialBalanceCashBalance;
  return { matched: diff === 0, diff };
}
