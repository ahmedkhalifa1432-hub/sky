// محرك حسابات العقد: كل المبالغ بالقروش (أعداد صحيحة) لتفادي أخطاء الكسور.
'use strict';

const FREQ_DAYS = { daily: 1, weekly: 7, monthly: null, quarterly: null, semiannual: null, annual: null };
const FREQ_MONTHS = { monthly: 1, quarterly: 3, semiannual: 6, annual: 12 };

const toPiastres = (egp) => Math.round(Number(egp) * 100);
const toEgp = (p) => p / 100;

// نسبة من مبلغ بالقروش، مع تقريب لأقرب قرش
function percentOf(piastres, percent) {
  return Math.round((piastres * Number(percent)) / 100);
}

// الفائدة: نسبة أو مبلغ ثابت، واختيار واحد بس
function calcInterest({ financed, interestType, interestPercent = 0, interestFixed = 0 }) {
  if (interestType === 'percent') return percentOf(financed, interestPercent);
  if (interestType === 'fixed') return toPiastres(interestFixed);
  return 0; // بدون فائدة
}

// جدول العقد
function buildContract(input) {
  const { cashPrice, downPayment = 0, count, frequency, startDate } = input;
  const price = toPiastres(cashPrice);
  const down = toPiastres(downPayment);
  if (price <= 0) throw new Error('سعر الجهاز لازم يكون أكبر من صفر');
  if (down < 0 || down > price) throw new Error('المقدم لازم يكون بين صفر وسعر الجهاز');
  if (!Number.isInteger(count) || count < 1) throw new Error('عدد الأقساط لازم يكون رقم صحيح ≥ 1');
  if (!(frequency in FREQ_DAYS)) throw new Error('تكرار غير معروف');

  const financed = price - down;
  const interestBaseAmt = input.interestBase === "total" ? price : financed;
  const interest = calcInterest({ ...input, financed: interestBaseAmt });
  const remaining = financed + interest;
  const base = Math.floor(remaining / count);
  const amounts = Array(count).fill(base);
  amounts[count - 1] += remaining - base * count; // القسط الأخير يستوعب الفرق

  const dates = buildDates(startDate, count, frequency);
  const schedule = amounts.map((amt, i) => ({ number: i + 1, dueDate: dates[i], amount: amt }));

  return {
    cashPrice: price, downPayment: down, financed, interest,
    totalAfterInterest: price + interest,
    remaining,
    schedule,
    check: schedule.reduce((s, x) => s + x.amount, 0) === remaining,
  };
}

// تواريخ الأقساط: الفترة بتتحسب من تاريخ البداية الأصلي، عشان الشهور مايتراكمش فيها خطأ
function buildDates(startDate, count, frequency) {
  const start = new Date(startDate + 'T00:00:00');
  const out = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(start);
    if (frequency in FREQ_MONTHS) {
      const months = i * FREQ_MONTHS[frequency];
      const day = start.getDate();
      d.setDate(1);
      d.setMonth(start.getMonth() + months);
      const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      d.setDate(Math.min(day, last)); // لو اليوم مش موجود في الشهر (زي 31)، ناخد آخر يوم
    } else {
      d.setDate(start.getDate() + i * FREQ_DAYS[frequency]);
    }
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

// الغرامة على قسط متأخر
// fineType: 'percent' أو 'fixed' أو 'none'
// finePeriod: daily | weekly | monthly | quarterly | semiannual | annual
function calcFine({ amount, daysLate, graceDays = 0, fineType, finePercent = 0, fineFixed = 0, finePeriod = 'monthly' }) {
  if (fineType === 'none' || !fineType) return 0;
  const afterGrace = daysLate - graceDays;
  if (afterGrace <= 0) return 0;
  const periodDays = periodLengthDays(finePeriod);
  const completed = Math.floor(afterGrace / periodDays);
  if (completed <= 0) return 0;
  const perPeriod = fineType === 'percent' ? percentOf(amount, finePercent) : toPiastres(fineFixed);
  return completed * perPeriod;
}

function periodLengthDays(period) {
  if (period === 'daily') return 1;
  if (period === 'weekly') return 7;
  if (period in FREQ_MONTHS) return FREQ_MONTHS[period] * 30;
  throw new Error('فترة غرامة غير معروفة');
}

export { toPiastres, toEgp, calcInterest, buildContract, buildDates, calcFine, periodLengthDays };
