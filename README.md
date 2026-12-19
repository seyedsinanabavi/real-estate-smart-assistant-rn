# Real Estate Smart Assistant — React Native (Expo)

نسخه موبایل پروژه دستیار هوشمند املاک با قابلیت **بک‌آپ‌گیری در پوشه Downloads** (که پس از حذف اپ هم باقی می‌ماند).

## نحوه اجرا
```bash
npm install
npx expo start
```

## بیلد فایل نصب اندروید (APK)
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

## نحوه کار بک‌آپ
- **اندروید:** از `StorageAccessFramework` استفاده می‌کند تا فایل `real-estate-backup-*.json` را مستقیماً در پوشه `Downloads` (یا هر پوشه‌ای که انتخاب کنید) ذخیره کند.
- **iOS:** فایل JSON را می‌سازد و منوی Share را باز می‌کند تا در `Files / Downloads` ذخیره شود.
- با حذف و نصب مجدد اپ، از تب **بک‌آپ → بازیابی از فایل بک‌آپ** فایل را انتخاب کنید.
