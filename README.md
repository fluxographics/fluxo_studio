# Fluxo portfolio (Access-key gate)

الموقع محمي بمفتاح (Key). لا أحد يشاهد الـ portfolio إلا من يُدخل مفتاحًا صحيحًا.

## الإعداد على Vercel
1. ارفع المجلد إلى GitHub ثم Vercel → Add New Project → Import.
2. Vercel → Settings → Environment Variables أضف:
   - `ACCESS_KEYS` : مفتاح أو عدة مفاتيح مفصولة بفاصلة، مثال:
     `ahmed-7Kq9xT2m,studio-Lm42ZpQ8,client-W3rT9aHe`
   - `OWNER_TOKEN` : مفتاح المالك (أنت فقط) — نص عشوائي طويل مختلف عن مفاتيح الزوار.
   - `SESSION_SECRET` : نص عشوائي طويل (32+ حرف).
3. اعمل Redeploy.

## إدارة المفاتيح
- **إعطاء مفتاح لشخص:** أعطه أحد المفاتيح (يفضّل مفتاح مختلف لكل شخص).
- **سحب الوصول:** احذف المفتاح من `ACCESS_KEYS` ثم Redeploy — تنتهي جلسات هذا المفتاح فورًا.
- مدة بقاء الدخول في المتصفح: 7 أيام (`DAYS` في `api/unlock.js`).
- تسجيل الخروج: `/api/logout`

## ملاحظات
- لم تعد هناك حاجة لـ `DISCORD_CLIENT_SECRET` / `GUILD_ID` / Redirect في Discord.
- ملفات الموقع الحقيقية داخل `private/` ولا تُخدَم إلا بعد التحقق من المفتاح.

## دخول المالك (Owner)
- افتح مرة واحدة على كل جهاز: `https://YOUR-SITE.vercel.app/api/owner?t=OWNER_TOKEN`
  (أو اكتب OWNER_TOKEN في خانة المفتاح). بعدها تدخل مباشرة بدون مفتاح لمدة سنة.
- دخولك لا يتأثر بحذف أو تغيير `ACCESS_KEYS`. لإلغاء كل جلسات المالك غيّر `OWNER_TOKEN`.
