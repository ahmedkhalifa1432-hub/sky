// تحويل بيانات فورم العقد لمدخلات محرك الحسابات + التحقق منها (بدون DOM عشان نختبرها)
import { buildContract, toEgp } from './calc.js';

const FREQS = ['daily', 'weekly', 'monthly', 'quarterly', 'semiannual', 'annual'];
const INTEREST = ['none', 'percent', 'fixed'];
const FINE_TYPES = ['none', 'percent', 'fixed'];

export function parseContractForm(f) {
  const errors = {};
  const num = (v) => (v === '' || v == null ? NaN : Number(v));

  const cashPrice = num(f.cashPrice);
  const downPayment = f.downPayment === '' || f.downPayment == null ? 0 : num(f.downPayment);
  const count = Number(f.count);
  const interestType = INTEREST.includes(f.interestType) ? f.interestType : 'none';
  const interestValue = f.interestValue === '' || f.interestValue == null ? 0 : num(f.interestValue);
  const fineType = FINE_TYPES.includes(f.fineType) ? f.fineType : 'none';
  const fineValue = f.fineValue === '' || f.fineValue == null ? 0 : num(f.fineValue);
  const finePeriod = FREQS.includes(f.finePeriod) ? f.finePeriod : 'monthly';
  const graceDays = f.graceDays === '' || f.graceDays == null ? 0 : Number(f.graceDays);

  if (!f.clientId) errors.clientId = 'اختار العميل من القائمة';
  if (!f.customerName?.trim()) errors.customerName = 'اكتب اسم العميل';
  if (!f.device?.trim()) errors.device = 'اكتب اسم الجهاز';
  if (!(cashPrice > 0)) errors.cashPrice = 'سعر الجهاز لازم يكون أكبر من صفر';
  if (!(downPayment >= 0) || downPayment > cashPrice) errors.downPayment = 'المقدم لازم يكون بين صفر وسعر الجهاز';
  if (!Number.isInteger(count) || count < 1 || count > 120) errors.count = 'عدد الأقساط من 1 لـ 120';
  if (!FREQS.includes(f.frequency)) errors.frequency = 'اختار التكرار';
  if (!f.startDate) errors.startDate = 'اختار تاريخ أول قسط';
  if (interestType !== 'none' && !(interestValue >= 0)) errors.interestValue = 'قيمة الفائدة غير صحيحة';
  if (fineType !== 'none' && !(fineValue >= 0)) errors.fineValue = 'قيمة الغرامة غير صحيحة';
  if (!(graceDays >= 0) || !Number.isInteger(graceDays)) errors.graceDays = 'فترة السماح لازم تكون أيام صحيحة';

  if (Object.keys(errors).length) return { ok: false, errors };

  const interestBase = f.interestBase === 'total' ? 'total' : 'after';
  const input = {
    cashPrice, downPayment, count, frequency: f.frequency, startDate: f.startDate, interestBase,
    interestType,
    interestPercent: interestType === 'percent' ? interestValue : 0,
    interestFixed: interestType === 'fixed' ? interestValue : 0,
  };
  const calc = buildContract(input);

  return {
    ok: true,
    errors: {},
    contract: {
      clientId: f.clientId,
      interestBase,
      customerName: f.customerName.trim(),
      device: f.device.trim(),
      frequency: f.frequency,
      startDate: f.startDate,
      terms: {
        interestType, interestValue, graceDays,
        fineType, fineValue, finePeriod,
      },
      totals: {
        cashPrice: calc.cashPrice, downPayment: calc.downPayment, financed: calc.financed,
        interest: calc.interest, totalAfterInterest: calc.totalAfterInterest, remaining: calc.remaining,
      },
      schedule: calc.schedule,
      check: calc.check,
    },
  };
}

// عرض مختصر للمبالغ بالجنيه
export const egp = (p) => toEgp(p).toFixed(2);
