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
sh('settings put global hide_error_dialogs 1'); time.sleep(20)
if 'responding' in ui(): tap('text="Wait"')
start(); shot('purana_setup')
tap('class="android.widget.EditText"'); sh('input text NoorParlor'); time.sleep(1); shot('keyboard')
sh('input keyevent 111'); time.sleep(1)
tap('text="Shuru karein"'); find('Services aur rate'); shot('services')
sh('input keyevent 4'); time.sleep(1.5); find('Aaj ki sale'); shot('home')
tap('text="Bill"'); tap('text="Threading'); shot('bill'); tap('text="Bill save karein"'); find('Bill #1'); shot('receipt')
# ab naya version purane ke upar
print(adb('install', '-r', 'out/app-debug.apk').decode())
assert 'versionName=1.2.0' in sh(f'dumpsys package {P}'), 'update nahi laga'
start(); find('Rs 300'); shot('update_ke_baad')
tap("Naya bill"); tap("text=\"Facial"); shot('naya_bill'); tap('text="Save karein"'); find('Bill #2'); time.sleep(3); shot('receipt')
tap('Receipt WhatsApp'); time.sleep(4); shot('bhejna'); sh('input keyevent 4'); time.sleep(1.5)
tap('text="Print"'); time.sleep(8); shot('print')
sh(f'am force-stop {P}'); sh('am force-stop com.android.printspooler'); start(); find('Rs 2,800'); shot('dobara_khola')
tap('Settings'); tap('Backup banayein'); time.sleep(2); shot('settings')
tap('Backup wapas'); time.sleep(4); tap('text="Zahi Salon backup'); time.sleep(3); tap('text="Haan, wapas'); find('Rs 2,800'); shot('backup_wapas')
print(sh('ls -R /sdcard/Download'))
sh(f'pm clear {P}'); start(); tap('text="Demo dekhein"'); find('Demo Beauty'); shot('demo'); sh('input keyevent 4'); time.sleep(1); start(); find('Demo Beauty')
assert 'Zahi Salon 20' in sh('ls -R /sdcard/Download'), 'rozana backup nahi bana'
assert 'FATAL' not in sh('logcat -d -s AndroidRuntime:E'), 'crash'
assert f'ANR in {P}' not in sh('logcat -d -s ActivityManager:E'), 'app atki'
print('PHONE TEST THEEK')
