'use strict';
/* Rang wali receipt aur rate list ki tasveer (Zahi Order jaisi) */
const PIC = (() => {
  const G = '#0B6B4F', Bl = '#1747C9', Y = '#FFC83D', T = '#E3F3EB', K = '#14213D', M = '#4A556E', L = 40, W = 560, X = 76, R = 564;
  const F = (w, s) => `${w} ${s}px Outfit, sans-serif`, N = s => `700 ${s}px "Barlow Condensed", sans-serif`;
  const img = s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = s; });
  /* d: shop, gents, name, no, date, lines[{h}|{t,s,a}], sum[[l,v]], total, paid, due, foot */
  return async d => {
    await Promise.all([document.fonts.load(F(600, 26)), document.fonts.load(N(50))]);
    const logo = d.shop.logo ? await img(d.shop.logo) : null, c = document.createElement('canvas'), x = c.getContext('2d');
    const wrap = (t, f, w) => { x.font = f; const o = []; let u = ''; for (let q of String(t).split(/\s+/)) { while (x.measureText(q).width > w && q.length > 1) { let n = q.length; while (n > 1 && x.measureText(q.slice(0, n)).width > w) n--; if (u) { o.push(u); u = ''; } o.push(q.slice(0, n)); q = q.slice(n); } const v = u ? u + ' ' + q : q; if (x.measureText(v).width > w) { o.push(u); u = q; } else u = v; } if (u) o.push(u); return o; };
    const text = (t, px, py, f, col, al = 'left', max) => { x.fillStyle = col; x.textAlign = al; x.font = f; t = String(t); if (max) while (t.length > 2 && x.measureText(t).width > max) t = t.slice(0, -2) + '…'; x.fillText(t, px, py); };
    const box = (a, b, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
    const icon = (path, cx, cy, s, col) => { x.save(); x.translate(cx - 12 * s, cy - 12 * s); x.scale(s, s); x.strokeStyle = col; x.lineWidth = 1.9; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(path)); x.restore(); };
    const paint = Hh => {
      x.fillStyle = G; x.fillRect(0, 0, 640, Hh); box(L, 84, W, Hh - 84 - 70, 28, '#fff');
      let y = 84; const nm = wrap(d.shop.name, N(56), W - 60).slice(0, 3), ad = wrap([d.shop.phone, d.shop.addr].filter(Boolean).join(' · '), F(400, 23), W - 60).slice(0, 2), hh = 62 + nm.length * 54 + ad.length * 30 + 14;
      x.fillStyle = Bl; x.beginPath(); x.roundRect(L, y, W, hh, [28, 28, 0, 0]); x.fill();
      x.fillStyle = Y; x.beginPath(); x.arc(320, 84, 52, 0, 7); x.fill();
      if (logo) { x.save(); x.beginPath(); x.arc(320, 84, 45, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip(); const k = Math.min(90 / logo.width, 90 / logo.height); x.drawImage(logo, 320 - logo.width * k / 2, 84 - logo.height * k / 2, logo.width * k, logo.height * k); x.restore(); } else icon(IC[d.gents ? 'cut' : 'crown'], 320, d.gents ? 84 : 80, 2.7, K);
      let q = y + 56; nm.forEach(t => text(t, 320, q += 50, N(56), '#fff', 'center')); q += 4; ad.forEach(t => text(t, 320, q += 29, F(400, 23), '#fff', 'center')); y += hh;
      x.fillStyle = T; x.fillRect(L, y, W, 96);
      [[d.nameL || 'Customer', d.name, X, 'left', 210], [d.noL || 'Bill', d.no, 350, 'center', 110], ['Tareekh', d.date, R, 'right', 160]].forEach(([l, v, a, al, w]) => { if (!v) return; text(l, a, y + 36, F(400, 20), '#3B5A4E', al, w); text(v, a, y + 70, F(700, 25), K, al, w); }); y += 104;
      for (const l of d.lines) {
        if (l.h) { y += 44; text(l.h, X, y, F(700, 24), Bl); y += 8; continue; }
        const a = wrap(l.t, F(600, 26), 340), s = l.s ? wrap(l.s, F(400, 21), 340) : []; let z = y + 8; a.forEach(t => text(t, X, z += 32, F(600, 26), K)); text(l.a, R, y + 40, F(700, 26), K, 'right'); s.forEach(t => text(t, X, z += 26, F(400, 21), M)); y = z + 14; x.fillStyle = '#DCE9E3'; x.fillRect(X, y, R - X, 2);
      }
      if (d.big) { y += 34; wrap(d.big, N(58), R - X).slice(0, 4).forEach(t => text(t, 320, y += 58, N(58), G, 'center')); y += 18; wrap(d.body || '', F(500, 27), R - X).slice(0, 10).forEach(t => text(t, 320, y += 38, F(500, 27), K, 'center')); if (d.till) { y += 30; const w = R - X; box(X, y, w, 62, 16, Y); text(d.till, 320, y + 41, F(700, 25), K, 'center', w - 20); y += 62; } }
      if (d.st) { const { n, have, txt } = d.st, r = 41, per = 5, gp = (R - X - per * 2 * r) / (per - 1); y += 24; for (let i = 0; i < n; i++) { const row = Math.floor(i / per), inRow = Math.min(per, n - row * per), off = (R - X - (inRow * 2 * r + (inRow - 1) * gp)) / 2, cx = X + off + r + (i % per) * (2 * r + gp), cy = y + r + row * (2 * r + 16); x.beginPath(); x.arc(cx, cy, r - 2, 0, 7); if (i < have) { x.fillStyle = Y; x.fill(); icon(IC[d.gents ? 'cut' : 'crown'], cx, cy, 2, K); } else { x.strokeStyle = '#8FB8A7'; x.lineWidth = 4; x.stroke(); text(i + 1, cx, cy + 12, N(36), M, 'center'); } } y += Math.ceil(n / per) * (2 * r + 16) + 6; wrap(txt, F(600, 26), R - X).forEach(t => text(t, 320, y += 36, F(600, 26), K, 'center')); y += 6; }
      if (d.total != null) {
        y += 26; x.fillStyle = G; for (const a of [L, L + W]) { x.beginPath(); x.arc(a, y, 14, 0, 7); x.fill(); } x.save(); x.strokeStyle = '#8FB8A7'; x.lineWidth = 4; x.lineCap = 'round'; x.setLineDash([1, 11]); x.beginPath(); x.moveTo(L + 26, y); x.lineTo(L + W - 26, y); x.stroke(); x.restore(); y += 8;
        for (const [l, v] of d.sum || []) { y += 36; text(l, X, y, F(400, 24), M); text(v, R, y, F(600, 24), K, 'right'); }
        y += 48; text('Total', X, y, F(700, 28), K); text('Rs ' + rs(d.total), R, y, N(44), K, 'right'); y += 22;
        const due = d.due > 0, w = due ? 190 : R - X; box(X, y, w, 92, 16, G); text(d.paidL || 'Mila', X + 18, y + 34, F(400, 21), '#fff'); text(rs(d.paid), X + 18, y + 74, N(40), '#fff', 'left', w - 30);
        if (due) { box(X + 204, y, R - X - 204, 92, 16, Y); text('Baqaya', X + 222, y + 34, F(600, 21), K); text('Rs ' + rs(d.due), X + 222, y + 74, N(42), K, 'left', 240); } y += 92;
      }
      y += 26; const ft = wrap(d.foot, F(600, 24), W - 70), fh = ft.length * 32 + 30; x.fillStyle = Bl; x.beginPath(); x.roundRect(L, y, W, fh, [0, 0, 28, 28]); x.fill(); ft.forEach((t, i) => text(t, 320, y + 41 + i * 32, F(600, 24), '#fff', 'center')); y += fh;
      if (d.shop.brand) text('Powered by Zahi Tech · 0301-8820444', 320, y + 42, F(500, 21), '#fff', 'center');
      return y + 70;
    };
    c.width = 640; c.height = 400; const h = Math.ceil(paint(400)); c.height = h; paint(h); return c;
  };
})();
