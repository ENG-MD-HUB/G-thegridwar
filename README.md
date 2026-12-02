# هيمنة الشبكة · Grid Dominion


الرابط: **https://grid-dominion.pages.dev** (اللعبة على Cloudflare Pages، وسيرفر الغرف Worker منفصل).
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

## سيرفر اللعب عبر الإنترنت (Cloudflare)
الواجهة تُنشر تلقائيًا على Cloudflare Pages (مشروع `grid-dominion`، أمر البناء `sh build-pages.sh`، المخرجات `dist`).
المجلد `server/` فيه سيرفر صغير (Workers + Durable Objects، يعمل على الخطة المجانية):
كل غرفة لها كائن مستقل يحفظ اللاعبين وسجل الحركات، فمن ينقطع اتصاله يرجع ويستلم ما فاته.

النشر تلقائي من GitHub Actions بعد إضافة سرّين في إعدادات الريبو:
`CLOUDFLARE_API_TOKEN` و `CLOUDFLARE_ACCOUNT_ID`. بعد النشر ضع رابط السيرفر في `GW_SERVER` داخل `index.html`
(الحالي: `wss://gridwar-server.saudiaviation.workers.dev`، ويُنشر تلقائيًا من Cloudflare عند كل تعديل في `server/`).

تجربة محلية: `cd server && npm i && npx wrangler dev` ثم افتح اللعبة بـ `?srv=ws://127.0.0.1:8787`.


## Code layout (edit `src/`, never `index.html` directly)

```
src/index.html      page template (/*@CSS*/ and /*@JS*/ are filled at build time)
src/css/NN-*.css    styles, loaded in name order. 00-base.css starts with the design tokens
                    (--s1..--s6 spacing, --r-sm..--r-xl radius, --h-btn/--h-chip/--h-sm/--h-ib sizes, --t-* text)
src/js/NN-*.js      game code in order: core, shapes, camera, background, drawing, fx, weapons,
                    danger, rules, bots, end, hud, input, loop, menus, builder, studio, online
tools/build.py      builds index.html (single file served by Pages)
tools/csslint.py    removes overridden declarations and unused selectors without changing the look
tools/shots.py      screenshots of every screen (Arabic, English, desktop) for review
tools/shotdiff.py   compares two screenshot folders
tools/test-all.sh   menu flow + online tests (4 players/teams, rematches, room waits until full)
```

To add a feature: add a numbered file (e.g. `src/js/19-capture-flag.js`), run `python3 tools/build.py`,
then `tools/test-all.sh`.
