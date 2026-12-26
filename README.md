# Zahi Salon
Beauty parlor aur salon ka offline hisaab. Zahi Tech, 0301-8820444.

- `app/`: asal app (screens aur hisaab), EXE aur APK dono isi se bante hain
- `android/`: Android APK
- `desktop/`: Windows EXE (`app/` ko `desktop/app/` mein copy kar ke `npm install` aur `npm run dist`)
- `test.js`: hisaab ke test (`node test.js`)

Signing key is repo mein kabhi na daalein. GitHub par bina sign ki APK banti hai, sign baad mein hoti hai.

## Yaad rakhne ki baatein
- Interface Zahi Order (`sajji007/zahi-order`) jaisa hai: hara header, neela bara button, peela WhatsApp, Outfit aur Barlow Condensed.
- `app/data.js` hisaab, `app/pic.js` rang wali receipt, `app/app.js` screens.
- Data mein sirf naye khanay jorein, purane kabhi na badlein. `android/phone_test.py` purani 1.1.0 par naya version laga kar data dekhta hai.
- App id `pk.zahi.salon` aur signing key (alias `zahi-salon`, SHA-256 85aa72e3...ce2a4bdb) kabhi na badlein. Key user ke paas hai.
- Har release par `versionCode` barhayein.
- `app/more.js`: stamp card, messages, offers, feedback, contacts, ghar par service, cancel jurmana. Jurmane aur stamp ka usool booking/bill ke sath likha jata hai, baad mein badalne se purana nahi badalta.
- Booking ka advance `pays` mein `apid` ke sath likha jata hai aur usi booking ke bill mein `cr` ban kar lagta hai.
