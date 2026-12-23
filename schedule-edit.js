// تخصيص الأقساط يدوياً: كل تعديل بيتثبّت، والباقي بيتوزع تلقائياً، والمجموع دايماً = المتبقي
import { buildDates } from './calc.js';


// توزيع تلقائي متساوي بالقروش، والفرق في القسط الأخير
export function evenSplit(total, count) {
  const base = Math.floor(total / count);
  const out = Array(count).fill(base);
  out[count - 1] += total - base * count;
  return out;
}

// الأقساط: [{ amount, locked }]
export function createState(remaining, count) {
  return evenSplit(remaining, count).map(amount => ({ amount, locked: false }));
}

// تعديل قسط واحد: يتثبّت، والباقي يتوزع على الأقساط غير المقفولة
export function setAmount(state, index, newAmount, remaining) {
  if (!Number.isInteger(newAmount) || newAmount <= 0) throw new Error('القسط لازم يكون أكبر من صفر');
  if (newAmount >= remaining) throw new Error('القسط أكبر من أو يساوي المتبقي كله');
  const next = state.map((x, i) => (i === index ? { amount: newAmount, locked: true } : { ...x }));
  const lockedSum = next.reduce((s, x) => s + (x.locked ? x.amount : 0), 0);
  const free = next.map((x, i) => i).filter(i => !next[i].locked);
  const rest = remaining - lockedSum;
  if (rest < 0) throw new Error('مجموع الأقساط المثبتة أكبر من المتبقي');
  if (free.length === 0) {
    if (rest !== 0) throw new Error('لازم المجموع يساوي المتبقي بالظبط');
    return next;
  }
  if (rest < free.length) throw new Error('مفيش مبلغ كفاية يتوزع على الأقساط الباقية');
  const parts = evenSplit(rest, free.length);
  free.forEach((idx, k) => { next[idx].amount = parts[k]; });
  return next;
}

// رجوع للتوزيع التلقائي
export function resetState(remaining, count) {
  return createState(remaining, count);
}

export function total(state) {
  return state.reduce((s, x) => s + x.amount, 0);
}

// تعديل تاريخ قسط: الأقساط اللي بعده تتبع نفس التكرار من التاريخ الجديد
export function setDate(dates, index, newDate, frequency) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) throw new Error('تاريخ غير صحيح');
  const out = dates.slice();
  out[index] = newDate;
  // كل تاريخ بعده = التاريخ الجديد + k فترات بنفس القاعدة (بدون تراكم أخطاء)
  const series = buildDates(newDate, out.length - index, frequency);
  for (let i = index + 1; i < out.length; i++) out[i] = series[i - index];
  return out;
}
