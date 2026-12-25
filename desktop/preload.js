const { contextBridge, ipcRenderer } = require('electron');
const call = n => (...a) => { const r = ipcRenderer.sendSync(n, ...a); if (r.err) throw new Error(r.err); return r.v; };
contextBridge.exposeInMainWorld('zahiPC', Object.fromEntries(['load', 'save', 'daily', 'saveFile', 'open', 'copyPic'].map(n => [n, call(n)])));
