'use strict';
/* Zahi Salon - data aur hisaab. Yahan screen ka koi kaam nahi. */
const VERSION = '1.4.0';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const p2 = n => String(n).padStart(2, '0');
const ymd = (d = new Date()) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const hm = (d = new Date()) => p2(d.getHours()) + ':' + p2(d.getMinutes());
const dayAdd = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
const num = v => { const n = parseFloat(String(v ?? '').replace(/,/g, '')); return isFinite(n) && n > 0 ? n : 0; };
const rs = n => { n = Math.round(n || 0); return (n < 0 ? '-' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const sum = (a, f) => a.reduce((s, x) => s + (f(x) || 0), 0);

const STARTER = {
  ladies: [['Threading','Skin',300,15],['Facial','Skin',2500,60],['Cleansing','Skin',1000,30],['Bleach','Skin',800,30],['Waxing','Skin',1500,45],['Polish','Skin',1200,30],['Hair cut','Hair',1200,40],['Hair color','Hair',4500,100],['Hair treatment','Hair',3500,90],['Blow dry','Hair',1000,30],['Party makeup','Makeup',6000,90],['Mehndi','Makeup',1500,60],['Manicure','Hath paon',1200,40],['Pedicure','Hath paon',1500,45]],
  gents: [['Hair cut','Baal',400,30],['Shave','Dari',200,15],['Beard set','Dari',250,20],['Bachon ki cutting','Baal',300,25],['Hair color','Baal',1000,45],['Head massage','Skin',300,15],['Facial','Skin',1500,45],['Cleansing','Skin',600,25],['Hair wash','Baal',150,10],['Dulha package','Dulha',8000,120]]
};
const blank = () => ({ v: 1, shop: null, services: [], staff: [], cust: [], bills: [], pays: [], appts: [], bridal: [], packs: [], cpacks: [], items: [], stk: [], exp: [], led: [], att: {}, chairs: {}, seq: 0, trash: [], cash: [], galla: null, cfg: {}, fines: [], offers: [], fb: [] });

/* ---- save / load: EXE, APK aur browser teeno ---- */
const Store = {
  load() {
    let s = null;
    if (window.zahiPC) s = window.zahiPC.load(); else if (window.ZahiApp) s = window.ZahiApp.load(); else s = localStorage.getItem('zs');
    return s ? Object.assign(blank(), JSON.parse(s)) : blank();
  },
  save(db) {
    const s = JSON.stringify(db);
    if (window.zahiPC) return window.zahiPC.save(s);
    if (window.ZahiApp) return window.ZahiApp.save(s);
    localStorage.setItem('zs', s); return true;
  }
};
const by = (a, id) => a.find(x => x.id === id);

const H = {
  sub: b => sum(b.lines, l => l.p * l.q),
  live: db => db.bills.filter(b => !b.void),
  udhaar(db, cid) { return (by(db.cust, cid)?.open || 0) + sum(db.bills, b => !b.void && b.cid === cid ? b.due : 0) - sum(db.pays, p => p.cid === cid ? p.amt : 0) + sum(db.fines, f => f.cid === cid && f.m === 'Udhaar' ? f.amt : 0); },
  /* discount har line par barabar hissa; package sitting par package ki fi-sitting raqam */
  comm(b, l) {
    if (!l.sid || !l.pct) return 0;
    if (l.k === 'sit') return l.base * l.pct / 100;
    if (l.k !== 'svc') return 0;
    const s = H.sub(b); return s ? l.p * l.q * (1 - b.disc / s) * l.pct / 100 : 0;
  },
  staffMonth(db, sid, ym) {
    const st = by(db.staff, sid), bills = H.live(db).filter(b => b.d.startsWith(ym));
    let work = 0, comm = 0;
    for (const b of bills) { const s = H.sub(b); for (const l of b.lines) if (l.sid === sid) { comm += H.comm(b, l); work += l.k === 'sit' ? l.base : l.k === 'svc' && s ? l.p * l.q * (1 - b.disc / s) : 0; } }
    const L = k => sum(db.led, x => x.sid === sid && x.k === k && x.ym === ym ? x.amt : 0);
    const r = { work, comm: Math.round(comm), sal: ym >= st.from.slice(0, 7) ? st.sal : 0, bonus: L('bonus'), adv: L('adv'), cut: L('cut'), pay: L('pay') };
    r.net = r.sal + r.comm + r.bonus - r.adv - r.cut - r.pay; return r;
  },
  range(db, a, z) {
    const i = x => x.d >= a && x.d <= z, B = H.live(db).filter(i), P = db.pays.filter(i), m = {};
    const br = db.bridal.flatMap(x => x.adv).filter(i);
    const add = (k, n) => { if (n) m[k] = (m[k] || 0) + n; };
    B.forEach(b => { add(b.m, b.paid); add('Advance se', b.cr); }); br.forEach(x => add(x.m, x.amt)); const FN = db.fines.filter(i), fd = sum(FN, f => f.m === 'Udhaar' ? f.amt : 0); FN.forEach(f => f.m !== 'Udhaar' && add(f.m, f.amt));
    const r = { bills: B, n: B.length, bill: sum(B, b => b.total), bridal: sum(br, x => x.amt), m, fine: sum(FN, f => f.amt), due: sum(B, H.bdue) + fd, cr: sum(B, b => b.cr), was: sum(P, p => p.amt),
      exp: sum(db.exp.filter(i), x => x.amt), stk: sum(db.stk.filter(i), x => x.amt), staff: sum(db.led.filter(x => i(x) && (x.k === 'adv' || x.k === 'pay')), x => x.amt) };
    r.sale = r.bill + r.bridal + r.fine; r.got = r.sale - r.due - r.cr + r.was; r.left = r.got - r.exp - r.stk - r.staff; return r;
  },
  /* asal munafa: lage hue maal ki khareed, commission aur din ke hisaab se salary nikaal kar */
  profit(db, a, z) {
    const r = H.range(db, a, z), t = ymd(), end = z > t ? t : z;
    const mat = sum(r.bills, b => sum(b.used || [], u => u.q * (u.c ?? by(db.items, u.iid)?.cost ?? 0))), comm = sum(r.bills, b => sum(b.lines, l => H.comm(b, l)));
    let sal = 0;
    for (let d = a, i = 0; d <= end && i < 1500; d = dayAdd(d, 1), i++) { const [y, m] = d.split('-').map(Number), n = new Date(y, m, 0).getDate(); sal += sum(db.staff, s => s.sal && d >= s.from && !(s.off && d >= (s.offD || s.from)) ? s.sal / n : 0); }
    const L = k => sum(db.led.filter(x => x.k === k && x.d >= a && x.d <= z), x => x.amt), bonus = L('bonus') - L('cut');
    return { sale: r.sale, mat, exp: r.exp, comm, sal, bonus, net: r.sale - mat - r.exp - comm - sal - bonus };
  },
  /* galla: sirf naqad. id ke pehle 8 huroof entry ka waqt hain */
  flow(db) {
    const l = [], add = (id, d, a, t) => { if (a) l.push({ id, d, a, t }); };
    H.live(db).forEach(b => b.m === 'Cash' && add(b.id, b.d, b.paid, `Bill #${b.no}, ${b.cn}`));
    db.pays.forEach(p => p.m === 'Cash' && add(p.id, p.d, p.amt, (p.amt < 0 ? 'Jama wapas kiye, ' : p.apid ? 'Booking advance, ' : 'Udhaar mila, ') + (by(db.cust, p.cid)?.n || '')));
    db.bridal.forEach(x => x.adv.forEach(p => p.m === 'Cash' && add(p.id, p.d, p.amt, (p.amt < 0 ? 'Booking wapas, ' : 'Booking, ') + x.cn)));
    db.fines.forEach(f => f.m === 'Cash' && add(f.id, f.d, f.amt, 'Jurmana, ' + f.cn));
    db.exp.forEach(e => add(e.id, e.d, -e.amt, 'Kharcha, ' + e.n));
    db.stk.forEach(e => add(e.id, e.d, -e.amt, 'Maal, ' + (by(db.items, e.iid)?.n || '')));
    db.led.forEach(e => (e.k === 'adv' || e.k === 'pay') && add(e.id, e.d, -e.amt, 'Staff, ' + (by(db.staff, e.sid)?.n || '')));
    db.cash.forEach(e => add(e.id, e.d, e.amt, e.n));
    return db.galla ? l.filter(x => (parseInt(x.id.slice(0, 8), 36) || 0) >= db.galla.at).reverse().sort((a, b) => parseInt(b.id.slice(0, 8), 36) - parseInt(a.id.slice(0, 8), 36)) : [];
  },
  hand: db => db.galla ? db.galla.open + sum(H.flow(db), x => x.a) : 0,
  last: (db, cid) => H.live(db).reduce((m, b) => b.cid === cid && b.d > m ? b.d : m, ''),
  /* mitayi hui cheez 30 din tak wapas aa sakti hai */
  bin(db, key, id, name, pid) {
    const a = key === 'adv' ? by(db.bridal, pid).adv : db[key], i = a.findIndex(x => x.id === id); if (i < 0) return;
    const [o] = a.splice(i, 1); if (key === 'stk') { const it = by(db.items, o.iid); if (it) it.q = +Math.max(0, it.q - o.q).toFixed(3); }
    db.trash.push({ id: uid(), at: Date.now(), key, name, o, pid: pid || '' });
  },
  unbin(db, id) {
    const i = db.trash.findIndex(x => x.id === id); if (i < 0) return; const t = db.trash[i], a = t.key === 'adv' ? by(db.bridal, t.pid)?.adv : db[t.key];
    if (!a) throw 'Yeh wapas nahi aa sakta'; if (t.key === 'stk') { const it = by(db.items, t.o.iid); if (!it) throw 'Pehle cheez wapas layein'; it.q = +(it.q + t.o.q).toFixed(3); }
    a.push(t.o); db.trash.splice(i, 1);
  },
  /* bill badalna: purana cancel, naya usi number, din aur waqt par. Beech mein masla ho to kuch nahi badalta */
  editBill(db, id, d) {
    const n = JSON.parse(JSON.stringify(db)), o = by(n.bills, id); H.voidBill(n, id); n.bills = n.bills.filter(b => b.id !== id);
    const b = H.saveBill(n, { ...d, when: { id, no: o.no, d: o.d, t: o.t } });
    b.lines.forEach(l => { const w = o.lines.find(x => x.sid === l.sid && l.sid); if (w) l.pct = w.pct; }); b.ed = ymd(); if (!o.st) delete b.st; if (o.fq) b.fq = o.fq;
    n.bills.sort((x, y) => x.no - y.no); return n;
  },
  /* ghar par service: kam az kam kaam YA kam az kam afrad, dono mein se ek poora ho */
  homeQuote(c, work, n, area) {
    const ar = (c.areas || []).find(x => x.n === area), fee = ar ? ar.fee : num(c.fee), free = c.free > 0 && work >= c.free;
    const ok = !(c.min > 0 || c.minP > 0) || (c.min > 0 && work >= c.min) || (c.minP > 0 && n >= c.minP);
    return { fee: free ? 0 : fee, free, ok };
  },
  /* customer ki jama raqam. Booking ka advance usi booking ke bill mein poora lagta hai, purana udhaar alag rehta hai */
  credit: (db, cid, apid) => cid ? Math.max(0, -H.udhaar(db, cid), apid ? sum(db.pays, p => p.apid === apid && p.cid === cid ? p.amt : 0) - sum(H.live(db), b => b.apid === apid ? b.cr || 0 : 0) : 0) : 0,
  bdue: b => b.due - (b.cr || 0),
  crew: a => [...new Set([a.sid, ...(a.team || [])].filter(Boolean))],
  brTotal: x => sum(x.evs, e => e.p + (e.h || 0)), brPaid: x => sum(x.adv, a => a.amt),
  low: db => db.items.filter(i => i.q <= i.min),

  /* bill pakka: stock, package aur udhaar ek sath */
  /* stamp card: har bill par stamp bill ke sath likha jata hai, is liye bill cancel ho to stamp bhi hat jata hai */
  stamps: (db, cid) => (by(db.cust, cid)?.st0 || 0) + sum(H.live(db), b => b.cid === cid ? (b.st || 0) - (b.rew || 0) : 0),
  rewAmt(db, lines) {
    const y = db.cfg.loy || {}, sub = H.sub({ lines });
    if (y.t === 'svc') { const l = lines.find(l => l.k === 'svc' && l.ref === y.svc); return l ? l.p : 0; }
    return Math.min(sub, y.t === 'pc' ? Math.round(sub * num(y.v) / 100) : num(y.v));
  },
  /* cancel ka jurmana: usool booking ke waqt wala chalta hai, baad mein badla hua nahi */
  apptFine(a, now = Date.now()) {
    if (!a.rule) return { late: false, amt: 0 };
    const [y, m, d] = a.d.split('-').map(Number), left = (new Date(y, m - 1, d, 0, mins(a.t)).getTime() - now) / 36e5;
    return left >= a.rule.h ? { late: false, amt: 0, left } : { late: true, left, amt: a.rule.t === 'pc' ? Math.round((a.p || 0) * a.rule.f / 100) : a.rule.f };
  },
  bridalFine(x, day = ymd()) {
    if (!x.rule) return { late: false, amt: 0 };
    const f = x.evs.map(e => e.d).sort()[0], late = dayAdd(day, x.rule.d) > f;
    return { late, amt: late ? Math.round(H.brTotal(x) * x.rule.f / 100) : 0 };
  },
  saveBill(db, d) {
    const W = d.when || {}, day = W.d || ymd();
    if (!d.lines.length) throw 'Pehle koi service chunein';
    if (d.rew && (!d.cid || !db.cfg.loy?.on || H.stamps(db, d.cid) < db.cfg.loy.n)) throw 'Stamp card abhi poora nahi';
    const sub = H.sub(d), rd = d.rew ? H.rewAmt(db, d.lines) : 0, disc = Math.min(num(d.disc) + rd, sub), total = sub - disc;
    if (d.rew && !rd) throw 'Inaam wali service bill mein lagayein';
    const paid = d.paid === '' || d.paid == null ? (d.m === 'Udhaar' ? 0 : total - Math.min(total, H.credit(db, d.cid, d.apid))) : Math.min(num(d.paid), total);
    const due = total - paid, cr = Math.min(due, H.credit(db, d.cid, d.apid));
    let cid = d.cid;
    const needC = due > 0 || d.lines.some(l => l.k === 'pack' || l.k === 'sit');
    if (!cid && needC) throw due > 0 ? 'Udhaar ke liye customer chunein' : 'Package ke liye customer chunein';
    const want = {}, use = {};
    for (const l of d.lines) {
      if (l.k === 'item') want[l.ref] = (want[l.ref] || 0) + l.q;
      if (l.k === 'sit') { const c = by(db.cpacks, l.ref), n = sum(d.lines, x => x.k === 'sit' && x.ref === l.ref ? x.q : 0); if (!c || c.cid !== cid) throw 'Yeh package is customer ka nahi'; if (c.used + n > c.sit) throw 'Package ki itni sitting baqi nahi'; if (c.exp && c.exp < day) throw 'Package ki muddat khatam ho chuki hai'; }
      if (l.k === 'svc' || l.k === 'sit') for (const u of by(db.services, l.k === 'svc' ? l.ref : l.svc)?.use || []) use[u.iid] = (use[u.iid] || 0) + u.q * l.q;
    }
    for (const k in want) { const it = by(db.items, k); if (!it || it.q < want[k]) throw (it ? it.n : 'Cheez') + ' stock mein itni nahi'; }
    const used = [];
    for (const src of [want, use]) for (const k in src) { const it = by(db.items, k); if (!it) continue; const q = Math.min(src[k], Math.max(0, it.q)); it.q = +(it.q - q).toFixed(3); used.push({ iid: k, q, c: it.cost }); }
    const b = { id: W.id || uid(), no: W.no || ++db.seq, d: day, t: W.t || hm(), cid: cid || '', cn: cid ? by(db.cust, cid).n : (d.cn || 'Walk-in'), disc, total, paid, due, m: paid > 0 ? (d.m === 'Udhaar' || d.m === 'Advance' ? 'Cash' : d.m) : due && cr === due ? 'Advance' : 'Udhaar', used, ...(cr ? { cr } : {}), ...(d.apid ? { apid: d.apid } : {}),
      lines: d.lines.map(l => ({ k: l.k, ref: l.ref, svc: l.svc, n: l.n, q: l.q, p: num(l.p), base: l.base || 0, sid: l.sid || '', pct: l.sid ? (by(db.staff, l.sid)?.pct || 0) : 0 })) };
    for (const l of b.lines) {
      if (l.k === 'sit') by(db.cpacks, l.ref).used += l.q;
      if (l.k === 'pack') { const p = by(db.packs, l.ref); for (let i = 0; i < l.q; i++) db.cpacks.push({ id: uid(), cid, n: p.n, svc: p.items[0], sit: p.sit, used: 0, p: l.p * (1 - (sub ? disc / sub : 0)), d: b.d, exp: p.days ? dayAdd(b.d, p.days) : '', bid: b.id }); }
    }
    const y = db.cfg.loy;
    if (d.rew) { b.rew = y.n; b.rd = rd; }
    else if (y?.on && cid && total > 0 && total >= num(y.min) && !H.live(db).some(x => x.cid === cid && x.d === day && x.st)) b.st = 1;
    if (d.apid) { const a = by(db.appts, d.apid); if (a) a.st = 'done'; }
    if (d.chair) delete db.chairs[d.chair];
    db.bills.push(b); return b;
  },
  voidBill(db, id) {
    const b = by(db.bills, id); if (!b || b.void) return;
    if (db.cpacks.some(c => c.bid === id && c.used > 0)) throw 'Is bill ka package istemal ho chuka hai, pehle woh bill cancel karein';
    db.cpacks = db.cpacks.filter(c => c.bid !== id);
    for (const l of b.lines) if (l.k === 'sit') { const c = by(db.cpacks, l.ref); if (c) c.used = Math.max(0, c.used - l.q); }
    for (const u of b.used) { const it = by(db.items, u.iid); if (it) it.q = +(it.q + u.q).toFixed(3); }
    b.void = true;
  },
  clash: (db, a) => H.crew(a).length && db.appts.find(x => x.id !== a.id && x.st !== 'cancel' && H.crew(x).some(s => H.crew(a).includes(s)) && x.d === a.d && mins(x.t) < mins(a.t) + a.min && mins(a.t) < mins(x.t) + x.min)
};
if (typeof module !== 'undefined') module.exports = { H, blank, uid, ymd, dayAdd, num, rs, STARTER };
