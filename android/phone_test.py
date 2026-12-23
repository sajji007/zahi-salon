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
print(adb('install', '-r', 'out/app-debug.apk').decode())
start(); shot('setup')
tap('class="android.widget.EditText"'); sh('input text NoorParlor'); time.sleep(1); shot('keyboard')
sh('input keyevent 111'); time.sleep(1)
tap('text="Shuru karein"'); find('Services aur rate'); shot('services')
sh('input keyevent 4'); time.sleep(1.5); find('Aaj ki sale'); shot('home')
tap('text="Bill"'); tap('text="Threading'); shot('bill'); tap('text="Bill save karein"'); find('Bill #1'); shot('receipt')
tap('text="Print"'); time.sleep(5); shot('print')
sh(f'am force-stop {P}'); sh('am force-stop com.android.printspooler'); start(); find('Rs 300'); shot('dobara_khola')
print(sh('ls -R /sdcard/Download'))
assert 'Zahi Salon 20' in sh('ls -R /sdcard/Download'), 'rozana backup nahi bana'
assert 'FATAL' not in sh('logcat -d -s AndroidRuntime:E'), 'crash'
print('PHONE TEST THEEK')
