# 🚀 تعليمات نشر الموقع على GitHub Pages

## الخطوة 1: إنشاء مستودع GitHub
1. اذهب إلى [github.com](https://github.com) وأنشئ حساب إذا لم يكن لديك
2. اضغط على "New repository" (الزر الأخضر)
3. اسم المستودع: `water-cup-game`
4. اختر "Public"
5. اضغط "Create repository"

## الخطوة 2: رفع الملفات
### الطريقة الأولى: عبر واجهة GitHub
1. في صفحة المستودع الجديد، اضغط على "uploading an existing file"
2. اسحب وأفلت الملفات التالية:
   - `index.html`
   - `style.css`
   - `script.js`
   - `README.md`
3. اكتب رسالة: "Initial commit - Water Cup Game"
4. اضغط "Commit changes"

### الطريقة الثانية: عبر Git (للمستخدمين المتقدمين)
```bash
git init
git add .
git commit -m "Initial commit - Water Cup Game"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/water-cup-game.git
git push -u origin main
```

## الخطوة 3: تفعيل GitHub Pages
1. في صفحة المستودع، اضغط على "Settings"
2. انتقل إلى قسم "Pages" في القائمة الجانبية
3. في "Source"، اختر "Deploy from a branch"
4. اختر "main" branch و "/ (root)" folder
5. اضغط "Save"
6. انتظر بضع دقائق حتى يتم النشر

## الخطوة 4: الحصول على رابط الموقع
بعد النشر، ستحصل على رابط مثل:
`https://YOUR_USERNAME.github.io/water-cup-game`

## 🎮 كيفية اللعب مع صديقك:
1. أرسل له رابط الموقع
2. أنت: أنشئ لعبة جديدة واحصل على الكود
3. صديقك: يدخل الموقع، يذهب للخوادم، ويدخل الكود
4. ابدأوا اللعب!

## 🔧 نصائح إضافية:
- تأكد من أن جميع الملفات في المجلد الجذر
- لا تضع الملفات في مجلد فرعي
- الموقع سيعمل تلقائياً على جميع الأجهزة
