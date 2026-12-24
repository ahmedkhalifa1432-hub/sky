// الشؤون القانونية: ملف لكل عقد، بحالة وأولوية ومسؤولين وسجل متابعة
import { contractSummary } from './contract-summary.js';

export const STATUSES = { open: 'مفتوح', court: 'متداول بالمحكمة', judgment: 'صدر حكم', settlement: 'تسوية', closed: 'مغلق' };
export const PRIORITIES = { low: 'منخفضة', normal: 'عادية', urgent: 'عاجلة' };
const OLD = { warning: 'open', complaint: 'open', lawsuit: 'court' };
export const statusOf = (c) => OLD[c.stage] || c.stage;

// العقود غير المنتهية اللي مالهاش ملف مفتوح، المتأخرة الأول
export function eligibleContracts(contracts, installments, cases, today) {
  const taken = new Set(cases.filter(c => statusOf(c) !== 'closed').map(c => c.contractId));
  return contracts.filter(k => !taken.has(k.id))
    .map(k => ({ contract: k, summary: contractSummary(k, installments, today) }))
    .filter(x => !x.summary.closed)
    .sort((a, b) => b.summary.overdueCount - a.summary.overdueCount);
}

export function caseStats(cases, today) {
  const live = cases.filter(c => statusOf(c) !== 'closed');
  return { total: cases.length, open: live.length,
    court: live.filter(c => statusOf(c) === 'court').length,
    due: live.filter(c => c.nextDate && c.nextDate <= today).length };
}

export function newCase(f, today, by) {
  if (!f.contractId) throw new Error('اختار العقد');
  if (!PRIORITIES[f.priority]) throw new Error('الأولوية غير صحيحة');
  if (!f.openDate || f.openDate > today) throw new Error('تاريخ الفتح غير صحيح');
  const note = (f.note || '').trim();
  return { contractId: f.contractId, priority: f.priority, openDate: f.openDate, assignees: f.assignees || [],
    stage: 'open', nextDate: '', lawyer: '', caseNumber: '',
    history: [{ date: f.openDate, stage: 'open', note: note || 'فتح الملف', by }] };
}

export function caseUpdate(current, f, today, by) {
  const note = (f.note || '').trim();
  const nextDate = f.stage === 'closed' ? '' : f.nextDate || '';
  if (!STATUSES[f.stage]) throw new Error('الحالة غير صحيحة');
  if (note.length < 3) throw new Error('اكتب تفاصيل المتابعة');
  if (nextDate && nextDate < today) throw new Error('الموعد القادم فات');
  return { stage: f.stage, nextDate, lawyer: (f.lawyer || '').trim(), caseNumber: (f.caseNumber || '').trim(),
    history: [...(current.history || []), { date: today, stage: f.stage, note, by }] };
}
