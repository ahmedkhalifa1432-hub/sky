// الشؤون القانونية: ملف قانوني لكل عقد متأخر، بمراحل وسجل متابعة
import { contractSummary } from './contract-summary.js';

export const STAGES = { warning: 'إنذار', complaint: 'محضر / شكوى', lawsuit: 'قضية', judgment: 'حكم', settlement: 'تسوية', closed: 'مقفول' };

// العقود اللي فيها أقساط متأخرة ومالهاش ملف مفتوح
export function overdueCandidates(contracts, installments, cases, today) {
  const open = new Set(cases.filter(c => c.stage !== 'closed').map(c => c.contractId));
  return contracts.filter(k => !open.has(k.id)).map(k => {
    const s = contractSummary(k, installments, today);
    const late = s.rows.filter(r => r.status === 'overdue');
    return {
      contract: k, overdueCount: late.length,
      overdueAmount: late.reduce((t, r) => t + r.totalDue, 0),
      daysLate: Math.max(0, ...late.map(r => r.daysLate)),
    };
  }).filter(x => x.overdueCount > 0).sort((a, b) => b.daysLate - a.daysLate);
}

// متابعة جديدة (أو فتح ملف): بترجع الحقول اللي هتتحفظ
export function caseUpdate(current, f, today, by) {
  const stage = f.stage;
  const note = (f.note || '').trim();
  const nextDate = f.nextDate || '';
  if (!STAGES[stage]) throw new Error('المرحلة غير صحيحة');
  if (note.length < 3) throw new Error('اكتب تفاصيل المتابعة');
  if (stage !== 'closed' && nextDate && nextDate < today) throw new Error('الموعد القادم غير صحيح: فات');
  return {
    stage,
    nextDate: stage === 'closed' ? '' : nextDate,
    lawyer: (f.lawyer || '').trim(),
    caseNumber: (f.caseNumber || '').trim(),
    history: [...(current?.history || []), { date: today, stage, note, by }],
  };
}
