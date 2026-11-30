# حرب الشبكة · The Grid War

لعبة ويب للجوال: نقاط ومربعات على شبكة معينات متساوية القياس (isometric)، حتى ٤ لاعبين.

- `index.html` — اللعبة كاملة (PixiJS + GSAP)، تعمل كتطبيق PWA.
- `a/` — الموسيقى والمؤثرات.
- `tools/effects-lab/` — مختبر المؤثرات.
- `design/canvas/` — لوحات التصميم.

## التشغيل
افتح `index.html` عبر أي خادم ثابت، أو فعّل GitHub Pages على فرع `main`.

## اللعب عبر الإنترنت
يعمل عبر Supabase Realtime. ضع رابط المشروع والمفتاح العام في `SUPA` داخل `index.html`.
بدونهما تعمل الغرف بين نوافذ نفس الجهاز فقط (`?net=local`).

## الاعتمادات
الموسيقى: Eric Matyas (soundimage.org) و Under The Sun من Keys of Moon (CC BY 4.0). المؤثرات: Mixkit.
