# دفق (DAFQ)

نظام إدارة الأقساط والمبيعات (النسخة الجديدة).

## الملفات
- `login.html` — شاشة الدخول (Firebase Auth)
- `app.html` — الواجهة بعد الدخول (القائمة الجانبية والأقسام)
- `calc.js` — محرك الحسابات (القروش، الفائدة، الأقساط، الغرامة)
- `contract-form.js`, `schedule-edit.js`, `installments.js`, `contract-summary.js`, `contract-edit.js` — منطق العقود والأقساط والتحصيل
- `nav.js` — ترتيب القائمة الجانبية
- `firestore.rules` — قواعد الأمان
- `firebase.json` — إعدادات Hosting وHeaders الأمان

## الإعداد
1. انسخ `firebase-config.js` بإعدادات مشروع Firebase الخاص بك (مش بيانات حقيقية في الكود).
2. انشر قواعد Firestore: `firebase deploy --only firestore:rules`.
3. أضف دومين الموقع في Authentication ← Authorized domains.
4. أنشئ أول أدمن يدوياً من Console (انظر `firestore.rules`).

## الاختبارات
```bash
npm test
```

## ممنوع في المستودع
- مفاتيح الخدمة (`serviceAccount*.json`)
- ملفات `.env`
- بيانات عملاء حقيقية
