// Ritten: herkenning van dashboardfoto's.
// Leest de kilometerstand met Tesseract (lokaal meegeleverd in lib/) en haalt tijd en GPS uit de EXIF van de foto.
// Alles gebeurt op de iPhone zelf: de foto verlaat het toestel niet.
window.RitOCR = (() => {
  let workerP = null, progressCb = null;

  function getWorker() {
    if (!workerP) {
      workerP = Tesseract.createWorker('eng', 1, {
        workerPath: 'lib/worker.min.js',
        corePath: 'lib/core',
        langPath: 'lib/lang',
        gzip: true,
        // Worker vanaf een gewoon adres (geen blob), zodat de offline-cache ook de herkenningsbestanden levert.
        workerBlobURL: false,
        logger: m => progressCb && progressCb(m)
      }).then(async w => {
        await w.setParameters({ tessedit_pageseg_mode: '11', tessedit_char_whitelist: '0123456789.,kmKMODOTRIPAB ' });
        return w;
      }).catch(e => { workerP = null; throw e; });
    }
    return workerP;
  }

  /* ---------- afbeelding inladen en voorbewerken ---------- */
  async function loadBitmap(file) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) {
      const url = URL.createObjectURL(file);
      try {
        const img = new Image(); img.decoding = 'async'; img.src = url; await img.decode();
        return img;
      } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
    }
  }
  function toCanvas(src, maxSide, crop) {
    const sw = crop ? crop.w : src.width, sh = crop ? crop.h : src.height;
    const k = Math.min(1, maxSide / Math.max(sw, sh)) * (crop ? Math.max(1, 900 / Math.max(sw, sh)) : 1);
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, crop ? crop.x : 0, crop ? crop.y : 0, sw, sh, 0, 0, c.width, c.height);
    return c;
  }
  // Grijswaarden met contrast-rek; dashboards zijn meestal lichte cijfers op donker, dus ook een omgekeerde versie.
  function prepare(canvas) {
    const g = canvas.getContext('2d', { willReadFrequently: true });
    const im = g.getImageData(0, 0, canvas.width, canvas.height), d = im.data;
    const hist = new Uint32Array(256); let sum = 0;
    for (let i = 0; i < d.length; i += 4) { const y = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000 | 0; d[i] = y; hist[y]++; sum += y; }
    const n = d.length / 4, mean = sum / n;
    let lo = 0, hi = 255, acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > n * 0.02) { lo = v; break; } }
    acc = 0; for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > n * 0.02) { hi = v; break; } }
    const span = Math.max(1, hi - lo);
    const mk = inv => {
      const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height;
      const cg = c.getContext('2d'); const out = cg.createImageData(c.width, c.height), o = out.data;
      for (let i = 0; i < d.length; i += 4) { let y = Math.max(0, Math.min(255, (d[i] - lo) * 255 / span)); if (inv) y = 255 - y; o[i] = o[i + 1] = o[i + 2] = y; o[i + 3] = 255; }
      cg.putImageData(out, 0, 0); return c;
    };
    // Tesseract leest donkere tekst op een lichte achtergrond het best.
    return mean < 110 ? [mk(true), mk(false)] : [mk(false), mk(true)];
  }

  /* ---------- getallen vinden en wegen ---------- */
  function wordsOf(data) {
    const out = [];
    for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) {
      const words = (l.words || []).map(w => ({ t: w.text, c: w.confidence, h: w.bbox ? w.bbox.y1 - w.bbox.y0 : 0 }));
      out.push({ text: l.text || words.map(w => w.t).join(' '), words });
    }
    if (!out.length && data.text) data.text.split('\n').forEach(t => out.push({ text: t, words: [] }));
    return out;
  }
  function candidates(lines, expected) {
    const found = new Map();
    const maxH = Math.max(1, ...lines.flatMap(l => l.words.map(w => w.h)));
    for (const l of lines) {
      const text = l.text.replace(/\s+/g, ' ');
      const re = /\d{1,3}(?:[.,\s]\d{3})+(?![.,]?\d)|\d{4,7}(?![.,]\d)/g;
      let m;
      while ((m = re.exec(text))) {
        const raw = m[0];
        const digits = raw.replace(/[^\d]/g, '');
        if (digits.length < 3 || digits.length > 7 || digits[0] === '0') continue;
        const n = parseInt(digits, 10);
        const word = l.words.find(w => w.t.replace(/[^\d]/g, '').includes(digits.slice(0, 3)));
        let s = (word ? word.c : 60) / 100;
        if (digits.length >= 5 && digits.length <= 6) s += 0.35; else if (digits.length === 4 || digits.length === 7) s += 0.1; else s -= 0.4;
        const around = text.slice(Math.max(0, m.index - 8), m.index + raw.length + 6).toUpperCase();
        if (/ODO/.test(around)) s += 0.5;
        if (/KM/.test(around)) s += 0.25;
        if (/TRIP/.test(around)) s -= 0.6;
        if (word && word.h) s += 0.25 * word.h / maxH;
        if (expected != null) {
          const d = n - expected;
          if (d >= 0 && d <= 3000) s += 1.2 - d / 3000 * 0.4;
          else if (d < 0) s -= 1.2;
          else s -= 0.5;
        }
        const prev = found.get(n);
        if (!prev || prev.score < s) found.set(n, { value: n, score: s, conf: word ? Math.round(word.c) : null });
      }
    }
    return [...found.values()].sort((a, b) => b.score - a.score);
  }

  async function readCanvas(canvas, expected, onStep) {
    const w = await getWorker();
    const variants = prepare(canvas);
    let best = [];
    for (let i = 0; i < variants.length; i++) {
      onStep && onStep(i);
      const { data } = await w.recognize(variants[i], {}, { blocks: true, text: true });
      const c = candidates(wordsOf(data), expected);
      best = mergeCands(best, c);
      if (best[0] && best[0].score > (expected != null ? 1.6 : 1.1)) break;
    }
    return best.slice(0, 5);
  }
  function mergeCands(a, b) {
    const m = new Map(); [...a, ...b].forEach(x => { const p = m.get(x.value); if (!p || p.score < x.score) m.set(x.value, x); });
    return [...m.values()].sort((x, y) => y.score - x.score);
  }

  /* ---------- EXIF: opnametijd en GPS ---------- */
  function exif(buf) {
    const v = new DataView(buf);
    if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return {};
    let o = 2;
    while (o + 4 < v.byteLength) {
      if (v.getUint8(o) !== 0xFF) return {};
      const mk = v.getUint8(o + 1), len = v.getUint16(o + 2);
      if (mk === 0xE1 && v.getUint32(o + 4) === 0x45786966) return parseTiff(v, o + 10);
      if (mk === 0xDA) return {};
      o += 2 + len;
    }
    return {};
  }
  function parseTiff(v, t) {
    const le = v.getUint16(t) === 0x4949;
    const u16 = p => v.getUint16(p, le), u32 = p => v.getUint32(p, le);
    const ifd = off => {
      const res = {}; const p = t + off; if (p + 2 > v.byteLength) return res;
      const n = u16(p);
      for (let i = 0; i < n; i++) {
        const e = p + 2 + i * 12; if (e + 12 > v.byteLength) break;
        const tag = u16(e), type = u16(e + 2), cnt = u32(e + 4);
        const size = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 }[type] || 1;
        const vp = size * cnt > 4 ? t + u32(e + 8) : e + 8;
        let val;
        if (type === 2) { let s = ''; for (let k = 0; k < cnt - 1 && vp + k < v.byteLength; k++) s += String.fromCharCode(v.getUint8(vp + k)); val = s; }
        else if (type === 5) { val = []; for (let k = 0; k < cnt; k++) { const d = u32(vp + k * 8 + 4); val.push(d ? u32(vp + k * 8) / d : 0); } }
        else if (type === 3) val = cnt === 1 ? u16(vp) : null;
        else if (type === 4) val = u32(vp);
        else if (type === 1 || type === 7) val = cnt === 1 ? v.getUint8(vp) : null;
        res[tag] = val;
      }
      return res;
    };
    try {
      const i0 = ifd(u32(t + 4));
      const ex = i0[0x8769] ? ifd(i0[0x8769]) : {};
      const gps = i0[0x8825] ? ifd(i0[0x8825]) : {};
      let time = null;
      const dt = ex[0x9003] || i0[0x0132];
      if (dt && /^\d{4}:\d\d:\d\d \d\d:\d\d:\d\d/.test(dt)) {
        const iso = dt.replace(/^(\d{4}):(\d\d):(\d\d) /, '$1-$2-$3T');
        const off = ex[0x9011];
        time = new Date(off && /^[+-]\d\d:\d\d$/.test(off) ? iso + off : iso);
        if (isNaN(time)) time = null;
      }
      let lat = null, lon = null;
      if (Array.isArray(gps[2]) && Array.isArray(gps[4])) {
        const dms = a => a[0] + (a[1] || 0) / 60 + (a[2] || 0) / 3600;
        lat = dms(gps[2]) * (gps[1] === 'S' ? -1 : 1);
        lon = dms(gps[4]) * (gps[3] === 'W' ? -1 : 1);
        if (!isFinite(lat) || !isFinite(lon) || (lat === 0 && lon === 0)) lat = lon = null;
      }
      return { time, lat, lon };
    } catch (e) { return {}; }
  }

  /* ---------- publiek ---------- */
  async function analyse(file, expected, onProgress) {
    progressCb = onProgress;
    const buf = await file.arrayBuffer();
    const meta = exif(buf);
    const bmp = await loadBitmap(file);
    const full = toCanvas(bmp, 1800);
    const thumb = toCanvas(bmp, 240).toDataURL('image/jpeg', 0.7);
    const preview = toCanvas(bmp, 1100).toDataURL('image/jpeg', 0.82);
    const cands = await readCanvas(full, expected);
    return { meta, cands, thumb, preview, size: { w: bmp.width, h: bmp.height }, bitmap: bmp };
  }
  // Opnieuw lezen binnen een door de gebruiker getekend kader (fracties 0..1 van de foto).
  async function readRegion(bitmap, frac, expected) {
    const crop = { x: frac.x * bitmap.width, y: frac.y * bitmap.height, w: Math.max(8, frac.w * bitmap.width), h: Math.max(8, frac.h * bitmap.height) };
    return readCanvas(toCanvas(bitmap, 1800, crop), expected);
  }
  function warm() { getWorker().catch(() => {}); }
  return { analyse, readRegion, exif, warm, _candidates: candidates };
})();
