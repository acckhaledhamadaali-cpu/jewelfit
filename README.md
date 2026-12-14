# JewelFit

منصة متعددة الشركات لإدارة مراكز القياس والأجهزة والأخصائيين، مع خطة لإدارة ملفات العملاء وتقارير القياس بعد استكمال ضوابط الخصوصية.

## الحالة الحالية
- واجهة عربية وإنجليزية مع دعم RTL/LTR.
- تصميم أولي لإدارة الشركات والأجهزة والأخصائيين.
- لا توجد بيانات عملاء أو قياسات افتراضية.
- الواجهة الحالية لم تُربط بعد بواجهات API؛ إدخالاتها الحالية ليست تخزيناً دائماً.
- أُضيفت طبقة API أولية لـ Cloudflare Pages Functions ومخطط D1 للمستخدمين والجلسات وعزل مساحات العمل.
- يلزم إعداد D1 وSecrets في Cloudflare قبل عمل API. لا ترفع بيانات حقيقية أو تقارير صحية قبل استكمال اختبار الصلاحيات وربط الواجهة.
- تكامل InBody K3B / Masterfit غير منفذ حتى التحقق من واجهة المورد الرسمية.

## Cloudflare Pages
- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Pages Functions موجودة في مجلد `functions/` بجذر المشروع.

### إعداد قاعدة البيانات
أنشئ قاعدة D1 باسم `jewelfit-db` من Cloudflare Dashboard → Workers & Pages → D1. افتح تبويب Console ونفّذ محتوى الملفين بالترتيب: `migrations/0001_initial.sql` ثم `migrations/0002_secure_workspace.sql`. بعد ذلك اربط القاعدة بمشروع Pages من Settings → Functions → D1 database bindings، واستخدم اسم المتغير `DB`. لا تنفّذ الترحيل مرتين.

### مفتاح التهيئة
أضف Secret باسم `SETUP_TOKEN` في Pages → Settings → Variables and Secrets. استخدم قيمة عشوائية طويلة لا تقل عن 32 حرفاً. لا تضعها في GitHub أو ملفات الواجهة. بعد نجاح إنشاء المالك الأول، احذف هذا السر من إعدادات Pages.

### نقاط API
- `GET /api/health`
- `POST /api/auth/setup` (مرة واحدة)
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET|POST /api/companies`
- `GET|POST /api/devices`
- `GET|POST /api/specialists`

## الأمان
- كلمات المرور مشتقة باستخدام PBKDF2-HMAC-SHA256 مع salt فريد.
- الجلسات تحفظ hash للرمز فقط، والكوكي HttpOnly وSecure وSameSite=Lax.
- توجد حدود محاولات دخول لكل بريد/IP في قاعدة البيانات.
- كل استعلام تشغيلي يقيّد النتائج بمساحة العمل؛ يجب الحفاظ على هذا النمط في أي endpoint جديد.
- سجل التدقيق يسجل عمليات الإنشاء الأساسية.
- لا ترفع بيانات العملاء أو تقارير InBody أو أسرار API إلى هذا المستودع العام.
- قبل الاستخدام الفعلي يلزم اختبار أمني مستقل، وسياسات نسخ احتياطي واحتفاظ، وإكمال الصلاحيات التفصيلية واستعادة كلمات المرور.

## التشغيل المحلي
```bash
npm install
npm run dev
```
