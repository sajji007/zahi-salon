# Asal Android (emulator) par: install, setup, bill, band kar ke dobara kholna, back button
import subprocess, time, re, os
os.makedirs('shots', exist_ok=True)
P = 'pk.zahi.salon'
def adb(*a): return subprocess.run(['adb', *a], capture_output=True, check=False).stdout
def sh(c): return adb('shell', c).decode(errors='replace')
n = 0
def shot(t):
    global n; n += 1; open(f'shots/{n:02d}_{t}.png', 'wb').write(adb('exec-out', 'screencap', '-p'))
def ui():
    sh('uiautomator dump /sdcard/u.xml'); return sh('cat /sdcard/u.xml')
def find(rx, tries=15):
    for _ in range(tries):
        for m in re.finditer(r'<node [^>]*>', ui()):
            t = m[0]
            if re.search(rx, t):
                b = list(map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', t).groups()))
                if b[2] > b[0] and b[3] > b[1]: return (b[0] + b[2]) // 2, (b[1] + b[3]) // 2
        time.sleep(1)
    shot('nahi_mila'); print(ui()[:6000]); raise SystemExit('nahi mila: ' + rx)
def tap(rx): x, y = find(rx); sh(f'input tap {x} {y}'); time.sleep(1.5)
def start(): sh(f'am start -W -n {P}/.MainActivity'); time.sleep(4)
print(adb('install', '-r', 'out/old-1.1.0-debug.apk').decode())
# emulator ke apne launcher ka 'not responding' dialog raaste mein na aaye; hamari app ka crash logcat se pakra jata hai
sh('logcat -G 8M'); sh('settings put global hide_error_dialogs 1'); time.sleep(20)
if 'responding' in ui(): tap('text="Wait"')
start(); shot('purana_setup')
tap('class="android.widget.EditText"'); sh('input text NoorParlor'); time.sleep(1); shot('keyboard')
sh('input keyevent 111'); time.sleep(1)
tap('text="Shuru karein"'); find('Services aur rate'); shot('services')
sh('input keyevent 4'); time.sleep(1.5); find('Aaj ki sale'); shot('home')
tap('text="Bill"'); tap('text="Threading'); shot('bill'); tap('text="Bill save karein"'); find('Bill #1'); shot('receipt')
# 1.1 ke upar 1.2, 1.3, phir naya version
for v in ('1.2.0', '1.3.0'): print(adb('install', '-r', f'out/old-{v}-debug.apk').decode()); start(); find('Rs 300')
print(adb('install', '-r', 'out/app-debug.apk').decode())
assert 'versionName=1.4.0' in sh(f'dumpsys package {P}'), 'update nahi laga'
start(); find('Rs 300'); shot('update_ke_baad')
tap("Naya bill"); tap("text=\"Facial"); shot('naya_bill'); tap('text="Save karein"'); find('Bill #2'); time.sleep(3); shot('receipt')
tap('Receipt WhatsApp'); time.sleep(4); shot('bhejna'); sh('input keyevent 4'); time.sleep(1.5)
tap('text="Print"'); time.sleep(8); shot('print')
sh(f'am force-stop {P}'); sh('am force-stop com.android.printspooler'); start(); find('Rs 2,800'); shot('dobara_khola')
tap('Settings'); tap('Backup banayein'); time.sleep(2); shot('settings')
tap('Backup wapas'); time.sleep(4); tap('text="Zahi Salon backup'); time.sleep(3); tap('text="Haan, wapas'); find('Rs 2,800'); shot('backup_wapas')
tap('text="Messages'); find('Contact list'); shot('messages'); sh('input keyevent 4'); time.sleep(1)
C = 'content insert --uri content://com.android.contacts/'
sh(C + 'raw_contacts --bind account_type:n: --bind account_name:n:')
rid = re.findall(r'_id=(\d+)', sh('content query --uri content://com.android.contacts/raw_contacts --projection _id'))[-1]
sh(C + f'data --bind raw_contact_id:i:{rid} --bind mimetype:s:vnd.android.cursor.item/name --bind data1:s:Bushra')
sh(C + f'data --bind raw_contact_id:i:{rid} --bind mimetype:s:vnd.android.cursor.item/phone_v2 --bind data1:s:+923017654321 --bind data2:i:2')
tap('text="Customer"'); tap('text="Naya"'); tap('Phone ke contacts'); time.sleep(3); shot('contact_chunna'); tap('text="Bushra"'); time.sleep(2); find('03017654321'); shot('contact_aaya')
tap('text="Save karein"'); find('text="Bushra'); sh('input keyevent 4'); time.sleep(1)
tap('text="Messages'); tap('Customers ko phone'); time.sleep(4); shot('phone_mein_save'); sh('input keyevent 4'); time.sleep(1); start()
print(sh('ls -R /sdcard/Download'))
sh(f'pm clear {P}'); start(); tap('text="Demo dekhein"'); find('Demo Beauty'); shot('demo'); tap('text="Baari"'); tap('Ghar par booking'); find('Kaun jayega'); shot('ghar_booking'); sh('input keyevent 4'); time.sleep(1); sh('input keyevent 4'); time.sleep(1); start(); find('Demo Beauty')
assert 'Zahi Salon 20' in sh('ls -R /sdcard/Download'), 'rozana backup nahi bana'
L = sh('logcat -d -s AndroidRuntime:E'); print('CRASHLOG', L[:5000])
assert f'Process: {P}' not in L, 'hamari app crash hui'
assert f'ANR in {P}' not in sh('logcat -d -s ActivityManager:E'), 'app atki'
print('PHONE TEST THEEK')
