'use strict';
const { app, BrowserWindow, ipcMain, shell, dialog, Menu, clipboard, ClipboardItem } = require('electron');
const fs = require('fs'), path = require('path');
if (process.env.ZS_DATA) app.setPath('userData', process.env.ZS_DATA);
if (!app.requestSingleInstanceLock()) app.quit();
const file = () => path.join(app.getPath('userData'), 'zahi-salon.json');
const ok = p => { const s = fs.readFileSync(p, 'utf8'); JSON.parse(s); return s; };
// pehle nayi file likho, phir badlo: bijli jaye to bhi purana data bacha rahe
function write(p, s) {
  const t = p + '.new', h = fs.openSync(t, 'w');
  try { fs.writeSync(h, s); fs.fsyncSync(h); } finally { fs.closeSync(h); }
  if (fs.existsSync(p)) fs.copyFileSync(p, p + '.bak');
  fs.renameSync(t, p);
}
const on = (n, f) => ipcMain.on(n, (e, ...a) => { try { e.returnValue = { v: f(...a) }; } catch (er) { e.returnValue = { err: String(er.message || er) }; } });
let win;
on('load', () => { const p = file(); if (!fs.existsSync(p) && !fs.existsSync(p + '.bak')) return null; try { return ok(p); } catch { return ok(p + '.bak'); } });
on('save', s => { write(file(), s); return true; });
on('daily', (d, s) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(d)) return;
  const dir = path.join(app.getPath('documents'), 'Zahi Salon Backup'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `Zahi Salon ${d}.json`), s);
  const L = fs.readdirSync(dir).filter(f => /^Zahi Salon \d{4}-\d\d-\d\d\.json$/.test(f)).sort();
  L.slice(0, -30).forEach(f => fs.unlinkSync(path.join(dir, f)));
});
on('saveFile', (n, s) => { const p = dialog.showSaveDialogSync(win, { defaultPath: path.join(app.getPath('documents'), path.basename(n)) }); if (!p) return ''; fs.writeFileSync(p, s); return p; });
// naye Electron mein clipboard async hai; returnValue baad mein dene se sendSync intezar karta hai
ipcMain.on('copyPic', async (e, u) => {
  try {
    const m = /^data:image\/png;base64,(.+)$/.exec(u); if (!m) throw new Error('tasveer nahi');
    await clipboard.write([new ClipboardItem({ 'image/png': new Blob([Buffer.from(m[1], 'base64')], { type: 'image/png' }) })]);
    e.returnValue = { v: true };
  } catch (er) { e.returnValue = { err: String(er.message || er) }; }
});
on('open', u => { if (/^https:\/\/wa\.me\//.test(u)) shell.openExternal(u); });
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({ width: 1280, height: 800, minWidth: 380, minHeight: 600, title: 'Zahi Salon', backgroundColor: '#F4F8F6', webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
});
app.on('window-all-closed', () => app.quit());
