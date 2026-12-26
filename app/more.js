'use strict';
/* Zahi Salon - stamp card, messages, offers, feedback, contact, ghar par service, cancel jurmana */
const CF0 = { loy: { on: false, n: 10, min: 500, t: 'rs', v: 500, svc: '' }, rule: { on: false, h: 24, t: 'rs', f: 500, bd: 7, bf: 20 }, home: { on: false, fee: 500, min: 0, minP: 0, free: 0, bfee: 0, areas: [] }, tpl: {} };
function CF(k) { return { ...CF0[k], ...(db.cfg[k] || {}) }; }
const TPL = {
  week: ['Hafta-war reminder', 'Assalam o Alaikum {naam},\n{parlor} aap ka intezar kar raha hai. Is hafte ki booking ke liye isi number par jawab dein.\n{stamp}'],
  offer: ['Nayi offer', 'Assalam o Alaikum {naam},\n{parlor} ki nayi offer:\n\n*{offer}*\n{tafseel}\n{tak}'],
  fb: ['Feedback', 'Assalam o Alaikum {naam},\n{parlor} aane ka shukriya. Aap ko hamara kaam kaisa laga? 1 se 5 tak number bhejein (5 sab se acha), aur koi kami ho to zaroor batayein.']
};
const tplT = k => CF('tpl')[k] || TPL[k][1];
const rewTxt = () => { const y = CF('loy'); return y.t === 'svc' ? svN(y.svc) + ' muft' : y.t === 'pc' ? y.v + '% riayat' : 'Rs ' + rs(y.v) + ' ki riayat'; };
const have = cid => Math.max(0, H.stamps(db, cid));
const stampLine = c => { const y = CF('loy'); if (!y.on) return ''; const h = have(c.id); return h >= y.n ? `Aap ka stamp card poora hai, agli dafa ${rewTxt()}!` : `Aap ke stamps: ${h}/${y.n}. Card poora hone par ${rewTxt()}.`; };
const fillT = (t, c, o = {}) => t.replace(/\{(naam|parlor|stamp|offer|tafseel|tak)\}/g, (_, k) => ({ naam: c.n, parlor: db.shop.name, stamp: stampLine(c), offer: o.n || '', tafseel: o.tx || '', tak: o.till ? 'Aakhri din: ' + dl(o.till) : '' })[k]).replace(/\n{3,}/g, '\n\n').trim();
const ruleTxt = r => `Booking ${r.h} ghante pehle tak muft cancel ho sakti hai. Us ke baad ${r.t === 'pc' ? r.f + '%' : 'Rs ' + rs(r.f)} jurmana hoga.`;
const bRuleTxt = r => `Pehle function se ${r.d} din pehle tak muft cancel. Us ke baad kul raqam ka ${r.f}% jurmana.`;
const homeLine = p => ({ k: 'home', ref: 'home', n: 'Ghar par service', q: 1, p, sid: '' });
function stampFoot(b) {
  const y = CF('loy'), c = by(db.cust, b.cid); if (!y.on || !c || b.void) return {};
  const h = (c.st0 || 0) + sum(H.live(db), x => x.cid === b.cid && x.no <= b.no ? (x.st || 0) - (x.rew || 0) : 0);
  return h > 0 ? { foot: `${db.shop.note || 'Shukriya, phir aaiye ga'} · Stamp card: ${Math.min(h, y.n)}/${y.n}` } : {};
}
const cardPic = c => { const y = CF('loy'), h = Math.min(have(c.id), y.n); return PIC({ ...shopPic(), nameL: 'Stamp card', name: c.n, date: dd(ymd()), lines: [], st: { n: y.n, have: h, txt: h >= y.n ? `Card poora! Agli dafa ${rewTxt()}` : `${y.n - h} stamp aur, phir ${rewTxt()}` } }); };
const offerPic = o => PIC({ ...shopPic(), nameL: 'Khaas', name: 'Nayi offer', date: dd(ymd()), lines: [], big: o.n, body: o.tx, till: o.till ? 'Aakhri din: ' + dl(o.till) : '', foot: db.shop.phone ? 'Booking: ' + db.shop.phone : 'Aaj hi tashreef layein' });
const dots = (n, h) => `<div class="dots">${Array.from({ length: n }, (_, i) => `<i class="${i < h ? 'on' : ''}">${i + 1}</i>`).join('')}</div>`;
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);

/* bill aur customer ki screen ke hissay */
function loyBill(c) {
  const y = CF('loy'); if (!c || (!y.on && !dr.rew)) return ''; const h = have(c.id) + (dr.edit ? by(db.bills, dr.edit).rew || 0 : 0);
  if (h < y.n) return `<div class="c f"><span>Stamp card</span><b>${h}/${y.n}</b></div>`;
  return `<button class="c am f" data-a="rew" aria-pressed="${dr.rew}"><span><b>Stamp card poora: ${esc(rewTxt())}</b><br><span class="s">${dr.rew ? 'Inaam lag gaya. Hatane ke liye tap karein' : 'Inaam lagane ke liye tap karein'}</span></span>${ic(dr.rew ? 'x' : 'star')}</button>`;
}
function homeBill() { const y = CF('home'); if (!y.on || dr.lines.some(l => l.k === 'home')) return ''; const q = billQ(); return B(`Ghar par service +${rs(q.fee)}`, 'homeL', '', 'sm') + (q.ok ? '' : `<p class="s">Ghar par service ke liye ${homeMin(y)} hona chahiye.</p>`); }
const billQ = () => { const L = dr.lines.filter(l => l.k === 'svc'); return H.homeQuote(CF('home'), sum(L, l => num(l.p) * l.q), Math.max(0, ...L.map(l => l.q)), ''); };
const homeMin = c => [c.min > 0 && `kam az kam Rs ${rs(c.min)} ka kaam`, c.minP > 0 && `kam az kam ${c.minP} afrad`].filter(Boolean).join(' ya ');
/* customer ko dikhane ke liye ghar par service ki shartein */
function homeRate() {
  const c = CF('home'); if (!c.on) return [];
  return [{ h: 'Ghar par service' }, { t: 'Ghar aane ke charges', s: homeMin(c) ? 'Shart: ' + homeMin(c) : '', a: rs(c.fee) }, ...c.areas.map(x => ({ t: x.n, a: rs(x.fee) })), ...(c.bfee ? [{ t: 'Dulhan ke ghar', s: 'fi function', a: rs(c.bfee) }] : []), ...(c.free ? [{ t: `Rs ${rs(c.free)} ya zyada ka kaam`, s: 'ghar aane ke charges', a: 'Muft' }] : [])];
}
const dur = m => [m >= 60 && Math.floor(m / 60) + (m < 120 ? ' ghanta' : ' ghante'), m % 60 && m % 60 + ' min'].filter(Boolean).join(' ') || '0 min';
const apAdv = a => sum(db.pays, p => p.apid === a.id ? p.amt : 0);
const apQ = a => a.q || Object.fromEntries(a.svc.map(s => [s, 1]));
const apWork = a => Object.entries(apQ(a)).map(([s, n]) => svN(s) + (n > 1 ? ' x' + n : '')).join(', ');
function apLines(a) {
  if (!a.home) return a.svc.forEach(s => addSvc(dr, s, a.sid));
  for (const [s, n] of Object.entries(apQ(a))) { const k = dr.lines.length; addSvc(dr, s, a.sid); if (dr.lines[k]) { dr.lines[k].q = n; if (a.r?.[s] != null) dr.lines[k].p = a.r[s]; } }
  if (a.hf) dr.lines.push(homeLine(a.hf));
}
const apPic = a => { const c = CF('home'), adv = apAdv(a); return PIC({ ...shopPic(), name: a.cn, noL: 'Afrad', no: a.n || '', date: dd(a.d), lines: [{ h: `Ghar par, ${dl(a.d)}, ${t12(a.t)}` }, ...Object.entries(apQ(a)).map(([s, n]) => { const p = a.r?.[s] ?? by(db.services, s)?.p ?? 0; return { t: svN(s), s: n > 1 ? `${n} x ${rs(p)}` : '', a: rs(p * n) }; }), { t: 'Ghar aane ke charges', s: a.addr || a.area || '', a: a.hf ? rs(a.hf) : 'Muft' }], total: a.p, paid: adv, due: a.p - adv, paidL: 'Advance mila', foot: a.rule ? ruleTxt(a.rule) : db.shop.note || 'Shukriya' }); };

/* ghar par booking ki screen */
let hb = null;
const hbC = () => {
  const c = CF('home'), S = Object.keys(hb.q).filter(s => hb.q[s] > 0 && by(db.services, s)), r = s => hb.r[s] ?? by(db.services, s).p, work = sum(S, s => r(s) * hb.q[s]), n = num(hb.n) || Math.max(0, ...S.map(s => hb.q[s])), z = H.homeQuote(c, work, n, hb.area), fee = hb.hf === '' ? z.fee : num(hb.hf), crew = hb.crew.length || 1;
  return { S, r, work, n, z, fee, total: work + fee, min: Math.ceil(sum(S, s => by(db.services, s).min * hb.q[s]) / crew) };
};
function hbSum() {
  const c = CF('home'), k = hbC(); if (!k.S.length) return `<div class="c"><b>Shart</b><br>${esc(homeMin(c) || 'Kam az kam ki koi shart nahi')}${c.free ? `<br><span class="s">Rs ${rs(c.free)} ya zyada ke kaam par ghar aane ke charges muft.</span>` : ''}</div>`;
  const miss = [c.min > 0 && `Rs ${rs(c.min - k.work)} ka kaam aur`, c.minP > 0 && `${c.minP - k.n} afrad aur`].filter(Boolean).join(', ya ');
  return `<div class="c ${k.z.ok ? 't' : 'am'}">${k.z.ok ? '<b>Shart poori hai</b>' : `<b>Shart poori nahi</b><br>Chahiye: ${miss}`}<div class="f" style="margin-top:6px"><span>Kaam, ${k.n} afrad</span><b>${rs(k.work)}</b></div><div class="f"><span>Ghar aane ke charges</span><b>${k.fee ? rs(k.fee) : 'Muft'}</b></div><div class="f"><span>Andazan waqt${hb.crew.length > 1 ? ` (${hb.crew.length} staff)` : ''}</span><b>${dur(k.min)}</b></div></div>`;
}
const hbTot = () => `<span class="s">Kul</span><br><span class="big pos">Rs ${rs(hbC().S.length ? hbC().total : 0)}</span>`;
function hbIn(k, v) { hb[k] = v; if (k === 'cid') { const c = by(db.cust, v); if (c?.addr && !hb.addr) hb.addr = c.addr; return draw(); } if (k === 'area') hb.hf = ''; if (k === 'hf' || k === 'n' || k === 'area') { $('#hs').innerHTML = hbSum(); $('#ht').innerHTML = hbTot(); if (k === 'area') draw(); } }
const hf = (k, l, type = 'text', ph = '') => `<label class="fl">${l}<input data-i="hb:${k}" type="${type === 'num' ? 'text' : type}" ${type === 'num' ? 'inputmode="decimal"' : ''} value="${esc(hb[k])}" placeholder="${esc(ph)}" autocomplete="off"></label>`;
function hbSave() {
  const k = hbC(), old = hb.id && by(db.appts, hb.id), ru = CF('rule'); if (!k.S.length) throw 'Kaam chunein'; need(hb.d && hb.t, 'Din aur waqt likhein'); if (!hb.cid) need(hb.cn.trim(), 'Customer ka naam likhein'); need(hb.addr.trim(), 'Ghar ka pata likhein');
  const nw = { id: hb.id || uid(), d: hb.d, t: hb.t, sid: hb.crew[0] || '', team: hb.crew.slice(1), svc: k.S, q: Object.fromEntries(k.S.map(s => [s, hb.q[s]])), r: Object.fromEntries(k.S.map(s => [s, k.r(s)])), n: k.n, min: k.min, st: old ? old.st : 'open', home: true, area: hb.area, hf: k.fee, addr: hb.addr.trim(), p: k.total }, cl = H.clash(db, nw);
  if (cl) throw `${H.crew(cl).filter(s => H.crew(nw).includes(s)).map(sn).join(', ')} ke paas ${t12(cl.t)} par ${cl.cn} hai`;
  const c = hb.cid ? by(db.cust, hb.cid) : findC(hb.cn.trim(), hb.ph.trim()); c.addr = nw.addr; Object.assign(nw, { cid: c.id, cn: c.n, ph: c.ph });
  if (old) Object.assign(old, nw); else { if (ru.on) nw.rule = { h: ru.h, t: ru.t, f: ru.f }; db.appts.push(nw); }
  hb = null; calD = nw.d; commit(); closeS(); stack = [['home'], ['appts']]; draw(1); A.appt(nw.id);
}
function custMore(c) {
  const y = CF('loy'), h = have(c.id), F = db.fines.filter(f => f.cid === c.id), fb = db.fb.filter(f => f.cid === c.id).reverse();
  return (y.on ? `<div class="c"><div class="f"><b>Stamp card</b><span class="s">${h >= y.n ? 'Poora: ' + esc(rewTxt()) : `${h}/${y.n}`}</span></div>${dots(y.n, h)}${B('Card WhatsApp par bhejein', 'cardS', c.id, 'sm')}</div>` : '')
    + (c.addr ? `<div class="c"><b>Pata</b><br>${esc(c.addr)}</div>` : '') + (c.nomsg ? '<div class="c"><span class="tag bad">Offers aur reminder band hain</span></div>' : '')
    + (F.length ? sec('Cancel ka jurmana', list(F.slice().reverse().map(fineRow))) : '') + (fb.length ? sec('Feedback', list(fb.map(fbRow))) : '');
}
const fineRow = f => row(f.cn, `${ds(f.d)}, ${f.m === 'Udhaar' ? 'udhaar mein' : f.m}`, rs(f.amt), 'edFine', f.id);
const fbRow = f => row(by(db.cust, f.cid)?.n || 'Customer', `${ds(f.d)}${f.tx ? ', ' + f.tx : ''}`, `<span class="${f.star <= 2 ? 'neg' : 'pos'}" aria-label="${f.star} mein se 5">${stars(f.star)}</span>`, 'fbEd', f.id);

/* kis ko message baqi hai */
const canMsg = c => !c.gone && !c.nomsg && waNo(c.ph);
const DUE = {
  week: () => db.cust.filter(c => canMsg(c) && (!c.wk || c.wk <= dayAdd(ymd(), -7))).map(c => ({ c })),
  fb: () => { const o = {}; H.live(db).forEach(b => { if (b.d >= dayAdd(ymd(), -7)) o[b.cid] = b; }); return Object.values(o).filter(b => !b.fq && by(db.cust, b.cid) && canMsg(by(db.cust, b.cid))).map(b => ({ c: by(db.cust, b.cid), b })); },
  offer: (o, g) => db.cust.filter(c => canMsg(c) && !o.sent[c.id] && (g === 'door' ? H.last(db, c.id) && H.last(db, c.id) <= dayAdd(ymd(), -30) : g === 'pakke' ? H.live(db).filter(b => b.cid === c.id).length >= 3 : true)).map(c => ({ c }))
};
function msgHome() {
  const w = db.cfg.wk ? DUE.week().length : 0, f = DUE.fb().length; if (!w && !f) return '';
  return `<button class="c am f" data-a="go" data-x="msgs"><span><b>Messages bhejne hain</b><br><span class="s">${[w && `Hafta-war reminder: ${w}`, f && `Feedback: ${f}`].filter(Boolean).join(', ')}</span></span>${ic('msg')}</button>`;
}

/* ek ke baad ek bhejna: tap, WhatsApp, wapas aayein to agla tayyar */
let qx = null;
const qText = () => { const { c } = qx.L[qx.i]; return fillT(tplT(qx.k), c, qx.o); };
function qShow() {
  if (qx.i >= qx.L.length) { const n = qx.n; qx = null; closeS(); draw(); return toast(n ? `${n} customers ko message khul gaya` : 'Koi message nahi bheja', 1); }
  const { c } = qx.L[qx.i], sms = !!window.ZahiApp?.sms;
  sheet(TPL[qx.k][0], `<div class="f"><b style="font-size:20px">${esc(c.n)}</b><span class="s">${qx.i + 1} / ${qx.L.length}</span></div>${qx.o || sms ? pills([['wa', 'WhatsApp'], ...(qx.o ? [['pic', 'Tasveer ke sath']] : []), ...(sms ? [['sms', 'SMS']] : [])], qx.ch, 'qCh') : ''}<div class="c" style="white-space:pre-wrap">${esc(qText())}</div>`, () => { A.qSend(); return false; }, 'Bhejein aur agla', `<button type="button" class="b" data-a="qSkip">Chhorein</button>`);
}
function startQ(k, L, o) { if (!L.length) throw 'Abhi kisi ko bhejna baqi nahi'; qx = { k, L, o, i: 0, n: 0, ch: 'wa' }; qShow(); }

Object.assign(P, {
  homeB() {
    if (!hb) return null; const c = CF('home'), cats = [...new Set(actV().map(s => s.cat))];
    return head(hb.id ? 'Ghar par booking badlein' : 'Ghar par booking', '', B('Shartein', 'homeS', '', 'sm')) + `<div class="bd"><div class="w2"><div><div class="c stk"><label class="fl">Customer<select data-i="hb:cid">${opts(cOpt('Naya naam likhein'), hb.cid)}</select></label>${hb.cid ? '' : `<div class="g2">${hf('cn', 'Naam')}${hf('ph', 'Mobile', 'tel')}</div>`}<div class="g2">${hf('d', 'Din', 'date')}${hf('t', 'Waqt', 'time')}</div>${c.areas.length ? `<label class="fl">Ilaqa<select data-i="hb:area">${opts([['', `Aam (${rs(c.fee)})`], ...c.areas.map(x => [x.n, `${x.n} (${rs(x.fee)})`])], hb.area)}</select></label>` : ''}${hf('addr', 'Ghar ka pata')}</div>
    ${actS().length ? sec('Kaun jayega?', `<div class="pl wr">${actS().map(s => `<button type="button" class="${hb.crew.includes(s.id) ? 'on' : ''}" aria-pressed="${hb.crew.includes(s.id)}" data-a="hbW" data-x="${s.id}">${esc(s.n)}</button>`).join('')}</div>`) : ''}
    ${sec('Kya kaam, kitne afrad ka?', cats.map(k => `<div class="ls" style="margin-bottom:10px">${actV().filter(s => s.cat === k).map(s => { const n = hb.q[s.id] || 0; return `<div class="rw"><span class="g"><b>${esc(s.n)}</b><br><span class="s">${rs(hb.r[s.id] ?? s.p)}</span></span>${n ? `<button type="button" class="b sm" data-a="hbQ" data-x="${s.id}:-1" aria-label="${esc(s.n)} kam karein">-</button><b style="min-width:20px;text-align:center">${n}</b>` : ''}<button type="button" class="b sm" data-a="hbQ" data-x="${s.id}:1" aria-label="${esc(s.n)} barhayein">+</button></div>`; }).join('')}</div>`).join(''))}</div>
    <div><div id="hs">${hbSum()}</div><div class="c stk"><div class="g2">${hf('n', 'Kul afrad', 'num', String(hbC().n || ''))}${hf('hf', 'Charges (Rs)', 'num', String(hbC().z.fee))}</div>${hb.id ? '' : `<div class="g2">${hf('adv', 'Advance mila', 'num')}<label class="fl">Kaise<select data-i="hb:m">${opts(PAY, hb.m)}</select></label></div>`}</div><button type="button" class="c f" data-a="go" data-x="bridal"><span><b>Dulhan ka kaam hai?</b><br><span class="s">Mehndi, baraat, walima ke liye Bridal booking mein "Ghar par" lagayein</span></span>${ic('crown')}</button></div></div></div><div class="ft" style="align-items:center"><div id="ht" style="flex:1">${hbTot()}</div><button type="button" class="b m" style="flex:none;min-width:136px" data-a="hbS">Save karein</button></div>`;
  },
  loy() {
    const y = CF('loy'); if (!y.on) return head('Stamp card') + `<div class="bd"><div class="c stk"><h2>Har bill par ek stamp</h2><p>Misaal: 10 stamp poore hon to agli dafa facial muft, ya Rs 500 ki riayat. Stamp bill save hote hi khud lagta hai.</p>${B('Stamp card shuru karein', 'loyS', '', 'm')}</div></div>`;
    const L = db.cust.filter(c => !c.gone).map(c => [c, have(c.id)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    return head('Stamp card', `${y.n} stamp par ${rewTxt()}`, B('Badlein', 'loyS', '', 'sm')) + `<div class="bd"><div class="g2"><div class="c"><span class="s">Card poore</span><br><span class="big pos">${L.filter(x => x[1] >= y.n).length}</span></div><div class="c"><span class="s">Inaam diye</span><br><span class="big">${H.live(db).filter(b => b.rew).length}</span></div></div>${list(L.map(([c, h]) => row(c.n, h >= y.n ? 'Card poora, inaam tayyar' : `${y.n - h} stamp aur`, h >= y.n ? '<span class="tag">Poora</span>' : `${h}/${y.n}`, 'cardS', c.id)), 'Abhi kisi ka stamp nahi. Bill mein customer chunein to stamp khud lagega.')}<p class="s">Kam az kam Rs ${rs(y.min)} ke bill par ek stamp, din mein ek dafa. Bill cancel ho to stamp bhi hat jata hai.</p></div>`;
  },
  msgs() {
    const w = DUE.week().length, f = DUE.fb().length, n = db.cust.filter(canMsg).length;
    return head('Messages', `${n} customers ko message ja sakta hai`) + `<div class="bd"><div class="ls">${row('Hafta-war reminder', db.cfg.wk ? (w ? `${w} customers baqi, har 7 din baad` : 'Is hafte sab ko ja chuka') : 'Band hai', db.cfg.wk ? (w ? '<span class="tag">Bhejein</span>' : 'Mukammal') : 'Shuru karein', db.cfg.wk ? 'qWeek' : 'wkOn')}${row('Nayi offers', `${db.offers.length} offer`, 'Kholein', 'go', 'offers')}${row('Feedback mangein', f ? `${f} customers, pichle 7 din ke` : 'Koi baqi nahi', f ? '<span class="tag">Bhejein</span>' : '', 'qFb')}${row('Feedback ke jawab', db.fb.length + ' jawab', 'Kholein', 'go', 'fback')}${row('Kal ki booking', 'Yaad dehani', 'Kholein', 'tomo')}${row('Wapas bulayein', 'Jo kaafi din se nahi aaye', 'Kholein', 'go', 'wapas')}</div>${sec('Contact list', `<div class="ls">${row('Contacts se customers layein', 'Phone ke Contacts ki .vcf file chunein', 'Layein', 'vcfIn')}${row('Customers ko phone mein save karein', 'WhatsApp broadcast list ke liye zaroori', 'Save', 'vcfOut')}</div>`)}${sec('Message ki likhai', `<div class="ls">${Object.keys(TPL).map(k => row(TPL[k][0], tplT(k).split('\n')[1] || '', 'Badlein', 'tplE', k)).join('')}${db.cfg.wk ? row('Hafta-war reminder band karein', '', 'Band', 'wkOff') : ''}</div>`)}<p class="s">Har customer par ek tap: message tayyar khulta hai, WhatsApp mein Send dabayein aur wapas aayein, agla tayyar hoga.</p></div>`;
  },
  offers() { return head('Offers') + `<div class="bd">${list(db.offers.slice().reverse().map(o => row(o.n, `${o.till ? (o.till < ymd() ? 'Khatam ' : 'Aakhri din ') + ds(o.till) + ', ' : ''}${Object.keys(o.sent).length} ko bheji`, 'Kholein', 'offO', o.id)), 'Pehli offer likhein, phir sab customers ko bhejein.')}</div><div class="ft">${B('Nayi offer', 'offE', '', 'bl')}</div>`; },
  fback() {
    const F = db.fb, avg = F.length ? sum(F, f => f.star) / F.length : 0, S = {}; F.forEach(f => { const b = by(db.bills, f.bid); new Set((b?.lines || []).map(l => l.sid).filter(Boolean)).forEach(s => { (S[s] = S[s] || []).push(f.star); }); });
    return head('Feedback', `${F.length} jawab`) + `<div class="bd">${F.length ? `<div class="c p"><div class="s">Ausat</div><div class="big">${avg.toFixed(1)} / 5</div></div>${Object.keys(S).length ? sec('Staff ke hisaab se', list(Object.entries(S).map(([s, a]) => row(sn(s), a.length + ' jawab', (sum(a, x => x) / a.length).toFixed(1))))) : ''}` : ''}${list(F.slice().reverse().map(fbRow), 'WhatsApp par jo jawab aaye woh yahan likhein.')}</div><div class="ft">${B('Feedback mangein', 'qFb', '', 'y')}${B('Jawab likhein', 'fbAdd', '', 'm')}</div>`;
  },
  rules() {
    const y = CF('loy'), r = CF('rule'), h = CF('home');
    return head('Usool aur rate') + `<div class="bd"><div class="ls">${row('Stamp card', y.on ? `${y.n} stamp par ${rewTxt()}` : 'Band hai', y.on ? 'Badlein' : 'Lagayein', 'loyS')}${row('Booking cancel ka jurmana', r.on ? ruleTxt(r) : 'Band hai', r.on ? 'Badlein' : 'Lagayein', 'ruleS')}${row('Ghar par service', h.on ? `Charges Rs ${rs(h.fee)}${homeMin(h) ? ', ' + homeMin(h) : ''}` : 'Band hai', h.on ? 'Badlein' : 'Lagayein', 'homeS')}</div>${r.on ? `<p class="s">Bridal: ${bRuleTxt({ d: r.bd, f: r.bf })}</p>` : ''}${sec('Jurmane', list(db.fines.slice().reverse().slice(0, 60).map(fineRow), 'Abhi koi jurmana nahi.'), 'Kul ' + rs(sum(db.fines, f => f.amt)))}</div>`;
  }
});

const cxNote = (id, amt) => { const a = by(db.appts, id); const cr = apAdv(a) ? H.credit(db, a.cid) : 0; if (!waNo(a.ph) && !cr) return; sheet('Booking cancel ho gayi', `${cr ? `<div class="c am">${esc(a.cn)} ke <b>Rs ${rs(cr)}</b> aap ke paas jama hain.</div>${B('Jama raqam wapas karein', 'refund', a.cid)}` : ''}${waNo(a.ph) ? `<p>${esc(a.cn)} ko bata dein?</p>` : ''}`, null, '', !waNo(a.ph) ? '<button type="button" class="b" data-a="close">Theek hai</button>' : `<button type="button" class="b m" data-a="cxWa" data-x="${id}:${amt}">WhatsApp par batayein</button>`); };
const setC = (k, o) => { db.cfg[k] = { ...CF(k), ...o }; };
const vcfE = s => String(s).replace(/([\\,;])/g, '\\$1').replace(/\r?\n/g, ' ');
/* Android ki purani (2.1) aur nayi vcf dono, Urdu naam samet */
function vcfRead(t) {
  t = t.replace(/=\r?\n/g, '').replace(/\r?\n[ \t]/g, ''); const out = [];
  for (const v of t.split(/BEGIN:VCARD/i).slice(1)) {
    const g = k => { const m = v.match(new RegExp('^(?:item\\d+\\.)?' + k + '(?=[;:])([^:\\r\\n]*):(.*)$', 'im')); if (!m) return ''; let s = m[2].trim(); if (/QUOTED-PRINTABLE/i.test(m[1])) try { s = decodeURIComponent(s.replace(/%/g, '%25').replace(/=([0-9A-F]{2})/gi, '%$1')); } catch (e) { } return s.replace(/\\([,;\\])/g, '$1'); };
    const ph = g('TEL').replace(/[^\d+]/g, ''), n = g('FN') || g('N').split(';').filter(Boolean).reverse().join(' '); if (n && waNo(ph)) out.push({ n: n.slice(0, 60), ph: ph.replace(/^(\+92|0092)/, '0') });
  }
  return out;
}
function pickBtn() { return window.ZahiApp?.pickContact ? '<button type="button" class="b sm" data-a="pickCt">Phone ke contacts se chunein</button>' : ''; }
window.zContact = (n, ph) => { const f = $('#sheet form'); if (!f?.elements.n) return; f.elements.n.value = n; f.elements.ph.value = String(ph).replace(/[^\d+]/g, '').replace(/^(\+92|0092)/, '0'); if ($('#cp')) $('#cp').innerHTML = cPick(n); };

Object.assign(A, {
  /* stamp card */
  rew: () => { dr.rew = !dr.rew; const y = CF('loy'); if (dr.rew && y.t === 'svc' && !dr.lines.some(l => l.k === 'svc' && l.ref === y.svc)) addSvc(dr, y.svc); draw(); },
  cardS: id => picSheet('Stamp card', cardPic(by(db.cust, id)), 'cardW', id), cardW: id => { const c = by(db.cust, id); sendPic(c.ph, cardPic(c), 'Stamp card ' + c.n); },
  loyS: () => { const y = CF('loy'); sheet('Stamp card', fl('on', 'Stamp card chalu', y.on || !db.cfg.loy, 'check') + `<div class="g2">${fl('n', 'Kitne stamp par inaam', y.n, 'num')}${fl('min', 'Kam az kam bill (Rs)', y.min, 'num')}</div>` + fl('t', 'Inaam', y.t, 'select', [['rs', 'Rupay ki riayat'], ['pc', 'Fi sad (%) riayat'], ['svc', 'Ek service muft']]) + `<div class="g2">${fl('v', 'Riayat (Rs ya %)', y.v, 'num')}${fl('svc', 'Muft service', y.svc, 'select', [['', 'Chunein'], ...actV().map(s => [s.id, s.n])])}</div>`, f => { const n = Math.round(num(f.n)); if (f.on) { if (n < 2 || n > 20) throw 'Stamp 2 se 20 ke darmiyan rakhein'; if (f.t === 'svc') need(f.svc, 'Muft service chunein'); else need(num(f.v), 'Riayat likhein'); if (f.t === 'pc' && num(f.v) > 100) throw 'Riayat 100% se zyada nahi ho sakti'; } setC('loy', { on: f.on, n: n || 10, min: num(f.min), t: f.t, v: num(f.v), svc: f.svc }); }); },
  /* ghar par service */
  homeL: () => { dr.lines.push(homeLine(billQ().fee)); draw(); },
  homeE: id => { const a = id && by(db.appts, id); hb = a ? { id, cid: a.cid, cn: '', ph: '', d: a.d, t: a.t, area: a.area || '', addr: a.addr || '', q: { ...apQ(a) }, r: { ...(a.r || {}) }, n: a.n || '', hf: String(a.hf), crew: H.crew(a), adv: '', m: 'Cash' } : { id: '', cid: '', cn: '', ph: '', d: calD >= ymd() ? calD : ymd(), t: '12:00', area: '', addr: '', q: {}, r: {}, n: '', hf: '', crew: [], adv: '', m: 'Cash' }; go('homeB'); },
  hbQ: x => { const [s, d] = x.split(':'); hb.q[s] = Math.max(0, Math.min(50, (hb.q[s] || 0) + +d)); draw(); },
  hbW: s => { hb.crew = hb.crew.includes(s) ? hb.crew.filter(x => x !== s) : [...hb.crew, s]; draw(); },
  hbS: () => { const k = hbC(); if (!k.S.length) throw 'Kaam chunein'; if (num(hb.adv) > k.total) throw 'Advance kul raqam se zyada hai'; if (!k.z.ok) return sheet('Shart poori nahi', `<p>Ghar par service ke liye ${esc(homeMin(CF('home')))} hona chahiye. Is booking mein Rs ${rs(k.work)} ka kaam aur ${k.n} afrad hain.</p>`, null, '', '<button type="button" class="b m" data-a="hmOk">Phir bhi booking lein</button>'); A.hmOk(); },
  hmOk: () => { const adv = hb.id ? 0 : num(hb.adv), m = hb.m; hbSave(); if (adv) { const a = db.appts[db.appts.length - 1]; db.pays.push({ id: uid(), cid: a.cid, d: ymd(), amt: adv, m, apid: a.id }); commit(); draw(); A.appt(a.id); } },
  apAdv: id => { const a = by(db.appts, id), q = a.p == null ? Infinity : a.p - apAdv(a); if (q <= 0) throw 'Poori raqam mil chuki hai'; sheet('Advance lein', (isFinite(q) ? `<p>Baqi Rs ${rs(q)}</p>` : '') + fl('amt', 'Kitni raqam mili?', '', 'num') + fl('m', 'Kaise', 'Cash', 'select', PAY), f => { const v = need(num(f.amt), 'Raqam likhein'); if (v > q) throw 'Yeh baqi raqam se zyada hai'; db.pays.push({ id: uid(), cid: a.cid, d: ymd(), amt: v, m: f.m, apid: id }); A.appt(id); }); },
  apPicS: id => picSheet('Booking receipt', apPic(by(db.appts, id)), 'apPicW', id), apPicW: id => { const a = by(db.appts, id); sendPic(a.ph, apPic(a), 'Booking ' + a.cn); },
  refund: id => { const u = H.credit(db, id); if (!u) throw 'Koi raqam jama nahi'; sheet('Jama raqam wapas', `<p>${esc(by(db.cust, id).n)} ke Rs ${rs(u)} jama hain.</p>` + fl('amt', 'Kitni wapas ki?', u, 'num') + fl('m', 'Kaise', 'Cash', 'select', PAY), f => { const v = need(num(f.amt), 'Raqam likhein'); if (v > u) throw 'Itni raqam jama nahi'; db.pays.push({ id: uid(), cid: id, d: ymd(), amt: -v, m: f.m }); }, 'Wapas ki'); },
  homeS: () => {
    const h = CF('home'), nw = db.cfg.home?.min === undefined, ar = i => h.areas[i] || { n: '', fee: 0 };
    sheet('Ghar par service', fl('on', 'Ghar par service dete hain', h.on || !db.cfg.home, 'check') + fl('fee', 'Ghar aane ke aam charges (Rs)', h.fee, 'num')
      + `<h2>Kam az kam kitna kaam ho?</h2><div class="g2">${fl('min', 'Kaam (Rs)', nw ? 5000 : h.min, 'num')}${fl('minP', 'Ya itne afrad', nw ? 3 : h.minP, 'num')}</div><p class="s">Dono mein se ek poora ho to ghar jayenge. Khali chhorein to woh shart nahi.</p>`
      + `<h2>Dulhan ke liye</h2>${fl('bfee', 'Ghar aane ke charges, fi function', h.bfee || (nw ? h.fee : 0), 'num')}<p class="s">Dulhan ke kaam par kam az kam wali shart nahi lagti.</p>`
      + `<h2>Bara kaam ho to charges muft</h2>${fl('free', 'Itne ke kaam par (Rs)', h.free, 'num')}`
      + `<h2>Door ke ilaqay</h2>${[0, 1, 2, 3, 4].map(i => `<div class="g2">${fl('an' + i, i ? '' : 'Ilaqa', ar(i).n)}${fl('af' + i, i ? '' : 'Charges', ar(i).fee, 'num')}</div>`).join('')}<p class="s">In charges par staff ki commission nahi lagti.</p>`,
      f => { const areas = [0, 1, 2, 3, 4].filter(i => f['an' + i]).map(i => ({ n: f['an' + i], fee: num(f['af' + i]) })); if (new Set(areas.map(a => a.n)).size < areas.length) throw 'Ek ilaqa do dafa likha hai'; setC('home', { on: f.on, fee: num(f.fee), min: num(f.min), minP: Math.round(num(f.minP)), bfee: num(f.bfee), free: num(f.free), areas }); });
  },
  /* cancel aur jurmana */
  ruleS: () => { const r = CF('rule'); sheet('Cancel ka jurmana', fl('on', 'Jurmana chalu', r.on || !db.cfg.rule, 'check') + '<h2>Aam booking</h2>' + fl('h', 'Kitne ghante pehle tak muft cancel', r.h, 'num') + `<div class="g2">${fl('t', 'Jurmana', r.t, 'select', [['rs', 'Rupay'], ['pc', 'Booking ka %']])}${fl('f', 'Kitna', r.f, 'num')}</div><h2>Bridal booking</h2><div class="g2">${fl('bd', 'Kitne din pehle tak muft', r.bd, 'num')}${fl('bf', 'Jurmana (kul ka %)', r.bf, 'num')}</div><p class="s">Yeh usool booking ke message mein khud likha jata hai. Sirf nayi bookings par lagega, purani par nahi.</p>`, f => { if (f.on && f.t === 'pc' && num(f.f) > 100 || num(f.bf) > 100) throw '100% se zyada jurmana nahi ho sakta'; setC('rule', { on: f.on, h: num(f.h), t: f.t, f: num(f.f), bd: Math.round(num(f.bd)), bf: num(f.bf) }); }); },
  apX: id => {
    const a = by(db.appts, id), z = H.apptFine(a);
    if (!z.amt) return ask('Booking cancel karein?', a.rule ? (z.late ? 'Muft cancel ka waqt guzar chuka hai, magar jurmana 0 hai.' : 'Muft cancel ka waqt baqi hai, jurmana nahi lagega.') : 'Is booking par jurmane ka usool nahi tha.', 'Haan, cancel karein', () => { a.st = 'cancel'; cxNote(id, 0); });
    sheet('Booking cancel', `<div class="c am"><b>Waqt guzar chuka hai</b><br>${z.left > 0 ? `Booking mein ${z.left < 1 ? '1 ghante se kam' : Math.floor(z.left) + ' ghante'} baqi hain` : 'Booking ka waqt nikal gaya'}, muft cancel ${a.rule.h} ghante pehle tak thi.</div>${hid() ? `<p>Jurmana <b>Rs ${rs(z.amt)}</b></p>` : fl('amt', 'Jurmana', z.amt, 'num')}${fl('m', 'Kaise mila?', 'Udhaar', 'select', [['Udhaar', H.credit(db, a.cid) ? 'Advance se katein' : 'Abhi nahi, khate mein likhein'], ...PAY])}`, f => { const amt = hid() ? z.amt : need(num(f.amt), 'Jurmana likhein, ya maaf karein'); a.st = 'cancel'; db.fines.push({ id: uid(), cid: a.cid, cn: a.cn, apid: id, d: ymd(), amt, m: f.m }); cxNote(id, amt); }, 'Jurmana laga kar cancel', `<button type="button" class="b" data-a="apFree" data-x="${id}">Maaf karein</button>`);
  },
  apFree: id => { by(db.appts, id).st = 'cancel'; commit(); closeS(); draw(); toast('Booking cancel, jurmana maaf'); cxNote(id, 0); },
  cxWa: x => { const [id, amt] = x.split(':'), a = by(db.appts, id); closeS(); wa(a.ph, `Assalam o Alaikum ${a.cn},\n${db.shop.name} mein ${dl(a.d)}, ${t12(a.t)} ki aap ki booking cancel ho gayi hai.${+amt ? `\nMuqarrar waqt ke baad cancel hone par jurmana: Rs ${rs(+amt)}.` : ''}\nDobara booking ke liye isi number par message karein.`); },
  edFine: id => { const x = by(db.fines, id); edRow('Jurmana', x, [['amt', 'Raqam', 'num'], ['m', 'Kaise', 'payu'], ['d', 'Din', 'date']], 'fines', x.cn + ' ka jurmana ' + rs(x.amt)); },
  brX: id => {
    const x = by(db.bridal, id), z = H.bridalFine(x), pd = H.brPaid(x), amt = Math.min(z.amt, pd), fin = () => { x.st = 'cancel'; stack = [['home'], ['bridal']]; };
    if (!pd) return ask('Booking cancel karein?', z.amt ? `Usool ke mutabiq jurmana Rs ${rs(z.amt)} banta hai, magar advance nahi mila tha.` : 'Koi advance nahi mila tha.', 'Haan, cancel karein', fin);
    sheet('Booking cancel', `<p>Advance mila hua: <b>Rs ${rs(pd)}</b></p><div class="c ${z.late ? 'am' : ''}">${x.rule ? (z.late ? `Muft cancel ka waqt guzar gaya. Jurmana kul raqam ka ${x.rule.f}%: Rs ${rs(z.amt)}.` : 'Muft cancel ka waqt baqi hai.') : 'Is booking par jurmane ka usool nahi tha.'}</div>${fl('amt', 'Jurmana jo advance se katega', amt, 'num')}${fl('m', 'Baqi raqam kaise wapas ki?', 'Cash', 'select', PAY)}<p class="s">Advance mein se jurmana kaat kar baqi raqam wapas likhi jayegi.</p>`, f => { const k = num(f.amt); if (k > pd) throw 'Jurmana advance se zyada nahi kat sakta'; if (pd - k > 0) x.adv.push({ id: uid(), d: ymd(), amt: k - pd, m: f.m }); x.fine = k; fin(); toast(pd - k > 0 ? `Rs ${rs(pd - k)} customer ko wapas dein` : 'Booking cancel ho gayi', 1); }, 'Cancel karein');
  },
  /* messages */
  wkOn: () => { db.cfg.wk = true; commit(); draw(); toast('Har 7 din baad home par yaad dehani aayegi', 1); }, wkOff: () => { db.cfg.wk = false; commit(); draw(); },
  qWeek: () => startQ('week', DUE.week()), qFb: () => startQ('fb', DUE.fb()),
  qCh: x => { qx.ch = x; qShow(); }, qSkip: () => { qx.i++; qShow(); },
  qSend: () => {
    const { c, b } = qx.L[qx.i], t = qText(), o = qx.o, ch = qx.ch;
    if (qx.k === 'week') c.wk = ymd(); else if (qx.k === 'fb') b.fq = ymd(); else o.sent[c.id] = ymd();
    commit(); qx.i++; qx.n++; if (ch === 'pic') sendPic(c.ph, offerPic(o), o.n, t); else if (ch === 'sms') ZahiApp.sms(waNo(c.ph), t); else wa(c.ph, t); qShow();
  },
  tplE: k => sheet(TPL[k][0], fl('t', 'Message', tplT(k), 'area').replace('rows="3"', 'rows="9"') + `<p class="s">Yeh lafz khud bhar jate hain: {naam}, {parlor}, {stamp}${k === 'offer' ? ', {offer}, {tafseel}, {tak}' : ''}. Khali chhorein to asal message wapas aa jayega.</p>`, f => { db.cfg.tpl = { ...CF('tpl'), [k]: f.t }; }),
  fbAsk: id => { const b = by(db.bills, id), c = by(db.cust, b.cid); if (!waNo(c.ph)) throw 'Is customer ka number nahi'; b.fq = ymd(); commit(); wa(c.ph, fillT(tplT('fb'), c)); },
  fbAdd: () => A.fbEd(''),
  fbEd: id => { const x = id ? by(db.fb, id) : { star: 5, tx: '', cid: '' }; if (id) binN = 'Feedback ' + (by(db.cust, x.cid)?.n || ''); sheet(id ? 'Feedback badlein' : 'Feedback likhein', (id ? '' : fl('cid', 'Customer', '', 'select', cOpt('Chunein'))) + fl('star', 'Kitne number diye?', String(x.star), 'select', [['5', '5, bohat acha'], ['4', '4, acha'], ['3', '3, theek'], ['2', '2, kamzor'], ['1', '1, bura']]) + fl('tx', 'Kya kaha?', x.tx, 'area'), f => { if (id) Object.assign(x, { star: +f.star, tx: f.tx }); else { need(f.cid, 'Customer chunein'); const b = H.live(db).filter(b => b.cid === f.cid).pop(); db.fb.push({ id: uid(), cid: f.cid, bid: b?.id || '', d: ymd(), star: +f.star, tx: f.tx }); } }, 'Save karein', id ? delBtn('bin', 'fb|' + id + '|', 'Mitayein') : ''); },
  /* offers */
  offE: id => { const o = id ? by(db.offers, id) : { n: '', tx: '', till: dayAdd(ymd(), 7) }; if (id) binN = 'Offer ' + o.n; sheet(id ? 'Offer badlein' : 'Nayi offer', fl('n', 'Offer (misaal: Facial par 20% riayat)', o.n) + fl('tx', 'Tafseel', o.tx, 'area') + fl('till', 'Aakhri din', o.till, 'date'), f => { need(f.n, 'Offer likhein'); if (id) Object.assign(o, { n: f.n, tx: f.tx, till: f.till }); else { const z = { id: uid(), n: f.n, tx: f.tx, till: f.till, sent: {} }; db.offers.push(z); A.offO(z.id); } }, 'Save karein', id ? delBtn('bin', 'offers|' + id + '|', 'Mitayein') : ''); },
  offO: id => { const o = by(db.offers, id), n = g => DUE.offer(o, g).length; sheet(o.n, `<img id="ri" class="pic" alt="Offer ki tasveer"><div class="stk">${B(`Sab customers ko (${n()})`, 'offQ', id + ':', 'y')}<div class="g2">${B(`30 din se nahi aaye (${n('door')})`, 'offQ', id + ':door', 'sm')}${B(`3+ dafa aane wale (${n('pakke')})`, 'offQ', id + ':pakke', 'sm')}</div><div class="g2">${B('Status ya list par', 'offW', id, 'sm')}${B('Badlein', 'offE', id, 'sm')}</div><p class="s">Jin ko yeh offer ja chuki, unhein dobara nahi jayegi. "Status ya list par" se tasveer WhatsApp status ya broadcast list par lagayein.</p></div>`); showPic(offerPic(o)); },
  offQ: x => { const [id, g] = x.split(':'), o = by(db.offers, id); if (o.till && o.till < ymd()) throw 'Is offer ka aakhri din guzar chuka hai'; startQ('offer', DUE.offer(o, g), o); },
  offW: id => { const o = by(db.offers, id); sendPic('', offerPic(o), o.n); },
  /* contacts */
  pickCt: () => ZahiApp.pickContact(),
  vcfOut: () => { const L = db.cust.filter(c => !c.gone && waNo(c.ph)); if (!L.length) throw 'Kisi customer ka number nahi'; const t = L.map(c => `BEGIN:VCARD\r\nVERSION:3.0\r\nN:;${vcfE(c.n)};;;\r\nFN:${vcfE(c.n)}\r\nTEL;TYPE=CELL:+${waNo(c.ph)}\r\nEND:VCARD\r\n`).join(''); if (window.ZahiApp?.openVcf) { if (!ZahiApp.openVcf(t)) toast('Contacts app nahi mili', 0, 1); } else saveFile('Zahi Salon customers.vcf', t); },
  vcfIn: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.vcf,text/vcard,text/x-vcard'; i.onchange = async () => { const got = vcfRead(await i.files[0].text()), old = new Set(db.cust.filter(c => !c.gone).map(c => waNo(c.ph))), L = got.filter(c => { const w = waNo(c.ph); if (old.has(w)) return false; old.add(w); return true; }).sort((a, b) => a.n.localeCompare(b.n)); if (!L.length) return toast(got.length ? 'Yeh sab pehle se customers mein hain' : 'Is file mein koi contact nahi mila', 1, 1); sheet('Kaun kaun customer hai?', `<p class="s">${L.length} naye contact mile. Sirf customers par nishan lagayein.</p><button type="button" class="b sm" data-a="ckAll">Sab par nishan lagayein</button><div>${L.map((c, k) => `<label class="ck"><input type="checkbox" name="v${k}">${esc(c.n)} <span class="s">${esc(c.ph)}</span></label>`).join('')}</div>`, f => { const P1 = L.filter((_, k) => f['v' + k]); if (!P1.length) throw 'Kisi ek par nishan lagayein'; P1.forEach(c => findC(c.n, c.ph)); toast(`${P1.length} customers aa gaye`); }, 'Customers mein dalein'); }; i.click(); },
  ckAll: () => { const c = [...document.querySelectorAll('#sheet input[type=checkbox]')], v = !c.every(x => x.checked); c.forEach(x => { x.checked = v; }); }
});

locked = !!db.shop?.pin && !db.shop.pinHide; draw(1);
