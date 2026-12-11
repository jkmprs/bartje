// Bartje: de rittenregistratie als PDF, zonder bibliotheek en zonder netwerk.
// Gebruikt de standaardletter Helvetica die elke PDF-lezer heeft, dus er hoeft geen lettertype in het bestand.
// Tekst gaat in WinAnsi-codering (Nederlandse tekens als é, ë, ï, ü); de breedtes per teken komen uit
// de Adobe Core 14-metrieken van Helvetica en Helvetica-Bold, nodig om tekst netjes af te breken.
window.RitPDF = (() => {
  const W = [[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,0,0,0,0,0,0,1000,556,556,0,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,0,1000,500,333,944,0,500,667,278,333,556,556,0,556,260,556,333,737,370,556,584,333,737,333,400,584,0,0,333,556,537,278,333,0,365,556,0,834,0,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],
             [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,0,0,0,0,0,0,1000,556,556,0,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,0,1000,556,333,944,0,500,667,278,333,556,556,0,556,280,556,333,737,370,556,584,333,737,333,400,584,0,0,333,611,556,278,333,0,365,556,0,834,0,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556]];
  // Tekens buiten Latin-1 die WinAnsi wel kent.
  const CP = {0x20ac:128,0x201a:130,0x192:131,0x201e:132,0x2026:133,0x2020:134,0x2021:135,0x2c6:136,0x2030:137,0x160:138,0x2039:139,0x152:140,0x17d:142,
    0x2018:145,0x2019:146,0x201c:147,0x201d:148,0x2022:149,0x2013:150,0x2014:151,0x2dc:152,0x2122:153,0x161:154,0x203a:155,0x153:156,0x17e:158,0x178:159};
  const code = ch => { const c = ch.codePointAt(0); return (c >= 32 && c < 127) || (c >= 160 && c < 256) ? c : CP[c] || 63; };
  const width = (s, bold, size) => { let w = 0; for (const ch of s) w += W[bold ? 1 : 0][code(ch) - 32] || 556; return w * size / 1000; };
  // Alleen ASCII in het bestand: haakjes en backslash ontsnappen, al het andere boven 126 als octaal.
  const pstr = s => { let o = ''; for (const ch of s) { const c = code(ch); o += c === 40 || c === 41 || c === 92 ? '\\' + ch : c > 126 ? '\\' + c.toString(8).padStart(3, '0') : String.fromCharCode(c); } return '(' + o + ')'; };
  const n2 = v => (Math.round(v * 100) / 100).toString();

  // Tekst afbreken op woorden; een te lang woord wordt op tekens gebroken.
  function wrap(text, maxW, bold, size) {
    const out = [];
    for (const para of String(text ?? '').replace(/\s+/g, ' ').trim().split('\n')) {
      let line = '';
      for (const word of para.split(' ')) {
        const t = line ? line + ' ' + word : word;
        if (width(t, bold, size) <= maxW) { line = t; continue; }
        if (line) out.push(line);
        line = '';
        let w = word;
        while (width(w, bold, size) > maxW) { let i = w.length; while (i > 1 && width(w.slice(0, i), bold, size) > maxW) i--; out.push(w.slice(0, i)); w = w.slice(i); }
        line = w;
      }
      if (line || !out.length) out.push(line);
    }
    return out;
  }

  // Een eenvoudige pagina-opbouw: coördinaten vanaf linksboven, in punten.
  const PW = 841.89, PH = 595.28, M = 36;
  function makeDoc() {
    const pages = [];
    const page = () => { const p = { ops: [] }; pages.push(p); return p; };
    const text = (p, x, y, s, { bold = false, size = 8, align = 'left', gray = 0 } = {}) => {
      if (!s) return;
      const dx = align === 'right' ? -width(s, bold, size) : align === 'center' ? -width(s, bold, size) / 2 : 0;
      p.ops.push(`BT ${gray} g /F${bold ? 2 : 1} ${size} Tf ${n2(x + dx)} ${n2(PH - y)} Td ${pstr(s)} Tj ET`);
    };
    const line = (p, x1, y1, x2, y2, { w = 0.4, gray = 0.75 } = {}) => p.ops.push(`${gray} G ${w} w ${n2(x1)} ${n2(PH - y1)} m ${n2(x2)} ${n2(PH - y2)} l S`);
    const fill = (p, x, y, w, h, gray) => p.ops.push(`${gray} g ${n2(x)} ${n2(PH - y - h)} ${n2(w)} ${n2(h)} re f`);
    return { pages, page, text, line, fill };
  }

  function serialize(pages, title) {
    const objs = [];
    const add = s => { objs.push(s); return objs.length; };
    const cat = add(''), root = add('');
    const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const kids = [];
    for (const p of pages) {
      const body = p.ops.join('\n');
      const c = add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
      kids.push(add(`<< /Type /Page /Parent ${root} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`));
    }
    objs[cat - 1] = `<< /Type /Catalog /Pages ${root} 0 R >>`;
    objs[root - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
    const info = add(`<< /Title ${pstr(title)} /Producer (Bartje) >>`);
    let out = '%PDF-1.4\n';  // alles is ASCII, dus de lengte van de tekst is het aantal bytes
    const off = [];
    objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const x = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${x}\n%%EOF\n`;
    return new Blob([out], { type: 'application/pdf' });
  }

  // Rapport: titel, gegevens van bestuurder en auto, een tabel die over pagina's doorloopt, en totalen.
  // cols: [{label, w, align}]; rows: arrays met tekst; totals: [[label, waarde]]
  function report({ title, info, cols, rows, totals, footer, note }) {
    const D = makeDoc(), FS = 7.6, LH = 9.4, PAD = 3, BOTTOM = PH - M - 14;
    let p, y;
    const xs = []; { let x = M; for (const c of cols) { xs.push(x); x += c.w; } }
    const right = M + cols.reduce((a, c) => a + c.w, 0);
    const headLines = cols.map(c => wrap(c.label, c.w - 2 * PAD, true, FS));
    const headH = Math.max(...headLines.map(l => l.length)) * LH + 2 * PAD;
    const header = () => {
      D.fill(p, M, y, right - M, headH, 0.92);
      cols.forEach((c, i) => headLines[i].forEach((l, j) => D.text(p, c.align === 'right' ? xs[i] + c.w - PAD : xs[i] + PAD, y + PAD + (j + 1) * LH - 2.2, l, { bold: true, size: FS, align: c.align || 'left' })));
      y += headH;
    };
    const newPage = first => {
      p = D.page(); y = M;
      if (first) {
        D.text(p, M, y + 16, title, { bold: true, size: 16 }); y += 30;
        const half = Math.ceil(info.length / 2);
        info.forEach(([k, v], i) => { const col = i < half ? 0 : 1, row = i < half ? i : i - half;
          D.text(p, M + col * 380, y + row * 13, k, { size: 9, gray: 0.35 }); D.text(p, M + col * 380 + 130, y + row * 13, v || '', { size: 9, bold: !!v }); });
        y += half * 13 + 10;
        if (note) { for (const l of wrap(note, right - M, false, 8)) { D.text(p, M, y, l, { size: 8, gray: 0.35 }); y += 10; } y += 4; }
      }
      header();
    };
    newPage(true);
    rows.forEach((r, ri) => {
      const cells = cols.map((c, i) => wrap(r[i], c.w - 2 * PAD, false, FS));
      const h = Math.max(...cells.map(l => l.length)) * LH + 2 * PAD;
      if (y + h > BOTTOM) newPage(false);
      if (ri % 2) D.fill(p, M, y, right - M, h, 0.975);
      cells.forEach((ls, i) => ls.forEach((l, j) => D.text(p, cols[i].align === 'right' ? xs[i] + cols[i].w - PAD : xs[i] + PAD, y + PAD + (j + 1) * LH - 2.2, l, { size: FS, align: cols[i].align || 'left' })));
      y += h; D.line(p, M, y, right, y, { w: 0.3, gray: 0.8 });
    });
    if (!rows.length) { D.text(p, M + PAD, y + 14, 'Geen ritten in deze periode.', { size: 9, gray: 0.35 }); y += 20; }
    const th = totals.length * 13 + 12;
    if (y + th > BOTTOM) { p = D.page(); y = M; }
    y += 12;
    totals.forEach(([k, v]) => { D.text(p, M, y + 8, k, { size: 9, bold: true }); D.text(p, M + 300, y + 8, String(v), { size: 9, bold: true, align: 'right' }); y += 13; });
    const n = D.pages.length;
    D.pages.forEach((pg, i) => {
      D.text(pg, M, PH - M + 6, footer, { size: 7, gray: 0.45 });
      D.text(pg, right, PH - M + 6, `Pagina ${i + 1} van ${n}`, { size: 7, gray: 0.45, align: 'right' });
    });
    return serialize(D.pages, title);
  }

  return { report, wrap, width };
})();
