// تعديل عقد موجود: الحقول الحساسة بتتقفل بعد أول دفعة، والغرامات بتتطبق على الجاي بس
const ALWAYS_EDITABLE = ['customerName', 'device'];
const EDITABLE_UNTIL_PAID = ['graceDays', 'fineType', 'fineValue', 'finePeriod'];
const LOCKED_AFTER_PAYMENT = ['cashPrice', 'downPayment', 'interestType', 'interestValue', 'count', 'frequency', 'startDate'];

export function hasPayments(installments) {
  return installments.some(i => (i.paidAmount || 0) > 0);
}

export function editableFields(installments) {
  return hasPayments(installments)
    ? [...ALWAYS_EDITABLE, ...EDITABLE_UNTIL_PAID]
    : [...ALWAYS_EDITABLE, ...EDITABLE_UNTIL_PAID, ...LOCKED_AFTER_PAYMENT];
}

// بيرجع الحقول اللي اتغيرت فعلاً، ويرفض لو حاول يغيّر حقل مقفول
export function diffContract(original, changes, installments) {
  const allowed = new Set(editableFields(installments));
  const changed = [];
  for (const key of Object.keys(changes)) {
    const before = original[key] ?? (original.terms || {})[key];
    if (String(before) === String(changes[key])) continue;
    if (!allowed.has(key)) throw new Error(`الحقل "${key}" مقفول لأن العقد فيه دفعات`);
    changed.push(key);
  }
  return changed;
}

export function closedContract(installments) {
  return installments.length > 0 && installments.every(i => i.status === 'paid');
}
