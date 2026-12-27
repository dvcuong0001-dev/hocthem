// Google giả lập để thử trên máy, không cần tài khoản Google.
// Chạy: node kiem-thu/may-chu-gia.js rồi mở http://localhost:5179
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm'), cr = require('crypto');
const GOC = path.join(__dirname, '..'), kyTu = b => [...b].map(x => x > 127 ? x - 256 : x);

class Vung {
  constructor(s, h, c, n, m) { Object.assign(this, { s, h, c, n, m }); }
  moi(f) { for (let i = 0; i < this.n; i++) for (let j = 0; j < this.m; j++) f(this.h - 1 + i, this.c - 1 + j, i, j); return this; }
  setNumberFormat(d) { return this.moi((h, c) => { (this.s.dd[h] ??= [])[c] = d; }); }
  setNumberFormats(d) { return this.moi((h, c, i, j) => { (this.s.dd[h] ??= [])[c] = d[i][j]; }); }
  setFontWeight() { return this; }
  clearContent() { return this.moi((h, c) => { if (this.s.o[h]) this.s.o[h][c] = ''; }); }
  setValues(v) {
    if (v.length !== this.n || v.some(x => x.length !== this.m)) throw new Error('Kích thước dữ liệu không khớp vùng');
    return this.moi((h, c, i, j) => {
      let x = v[i][j]; const chu = (this.s.dd[h] || [])[c] === '@';
      if (typeof x === 'object' || x === undefined) throw new Error('Ô không nhận kiểu này');
      if (typeof x === 'string') {
        if (x[0] === '=') throw new Error('Bị hiểu thành công thức: ' + x);
        if (x.length > 50000) throw new Error('Ô quá 50.000 ký tự');
        // Như Google Sheets: ô không phải định dạng chữ sẽ tự đổi ngày và số
        if (!chu && /^\d{4}-\d\d(-\d\d)?$/.test(x)) x = new Date(x); else if (!chu && x !== '' && !isNaN(x)) x = Number(x);
      }
      (this.s.o[h] ??= [])[c] = x;
    });
  }
  getValues() { return Array.from({ length: this.n }, (_, i) => Array.from({ length: this.m }, (_, j) => (this.s.o[this.h - 1 + i] || [])[this.c - 1 + j] ?? '')); }
}
class Trang {
  constructor(ten) { this.ten = ten; this.o = []; this.dd = []; this.max = 1000; }
  getName() { return this.ten; } getMaxRows() { return this.max; } setFrozenRows() {}
  getLastRow() { let i = this.o.length; while (i && !(this.o[i - 1] || []).some(x => x !== '' && x != null)) i--; return i; }
  getLastColumn() { return Math.max(1, ...this.o.map(x => (x || []).length)); }
  insertRowsAfter(_, n) { this.max += n; }
  deleteRow(h) { this.o.splice(h - 1, 1); this.dd.splice(h - 1, 1); this.max--; }
  getRange(h, c, n = 1, m = 1) { if (h < 1 || h + n - 1 > this.max) throw new Error('Vùng vượt quá trang tính'); return new Vung(this, h, c, n, m); }
  getDataRange() { return new Vung(this, 1, 1, Math.max(1, this.getLastRow()), this.getLastColumn()); }
  protect() { const p = { setDescription: () => p, setWarningOnly: () => p }; return p; }
}
const kho = new Map(); let dem = 0;
class Tep {
  constructor(ten, blob, cha) { Object.assign(this, { ten, blob, cha, id: 'drv' + ++dem, rac: false }); kho.set(this.id, this); }
  getId() { return this.id; } getName() { return this.ten; } isTrashed() { return this.rac; } setTrashed(x) { this.rac = x; } getBlob() { return this.blob; }
  moveTo(f) { this.cha = f; } makeCopy(ten, f) { return new Tep(ten, this.blob, f); }
  con(lop) { return [...kho.values()].filter(x => x.cha === this && x instanceof lop && !x.rac); }
}
class ThuMuc extends Tep {
  createFolder(t) { return new ThuMuc(t, null, this); } createFile(b) { return new Tep(b.ten, b, this); }
  getFoldersByName(t) { return lap(this.con(ThuMuc).filter(x => x.ten === t)); } getFiles() { return lap(this.con(Tep).filter(x => !(x instanceof ThuMuc))); }
}
const lap = a => { let i = 0; return { hasNext: () => i < a.length, next: () => a[i++] }; };
const blob = (b, mime, ten) => { b = Buffer.from(b); return { ten, getBytes: () => kyTu(b), getDataAsString: () => b.toString('utf8') }; };
const bang = {}, tt = {}, nho = {}, nhatKy = []; let khoa = false, choLoi = 0;
const vn = (d, m) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map(x => [x.type, x.value])); return m.replace(/'T'/, 'T').replace('yyyy', p.year).replace('MM', p.month).replace('dd', p.day).replace('HH', p.hour).replace('mm', p.minute); };
const dv = {
  console, SpreadsheetApp: { create(ten) { const f = new Tep(ten, null, null), t = [new Trang('Sheet1')]; const s = { getId: () => f.id, getUrl: () => 'gia-lap://' + f.id, setSpreadsheetTimeZone() {}, insertSheet: n => { const x = new Trang(n); t.push(x); return x; }, getSheets: () => [...t], deleteSheet: x => t.splice(t.indexOf(x), 1), getSheetByName: n => t.find(x => x.ten === n) || null }; bang[f.id] = s; return s; }, openById: id => bang[id], flush() {} },
  DriveApp: { createFolder: t => new ThuMuc(t, null, null), getFolderById: id => { const f = kho.get(id); if (!f) throw new Error('khong co'); return f; }, getFileById: id => kho.get(id) },
  Utilities: { formatDate: (d, _, m) => vn(d, m), getUuid: () => cr.randomUUID(), DigestAlgorithm: { SHA_256: 1 }, computeDigest: (_, s) => kyTu(cr.createHash('sha256').update(s).digest()), computeHmacSha256Signature: (v, k) => kyTu(cr.createHmac('sha256', k).update(v).digest()), base64Encode: b => Buffer.from(b).toString('base64'), base64EncodeWebSafe: b => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'), base64Decode: s => kyTu(Buffer.from(s, 'base64')), base64DecodeWebSafe: s => kyTu(Buffer.from(s, 'base64url')), newBlob: blob },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => tt[k] ?? null, setProperty: (k, v) => { tt[k] = v; }, setProperties: o => Object.assign(tt, o) }) },
  CacheService: { getScriptCache: () => ({ get: k => nho[k] ?? null, put: (k, v) => { nho[k] = v; } }) },
  LockService: { getScriptLock: () => ({ tryLock: () => khoa ? false : (khoa = true), releaseLock: () => { khoa = false; } }) },
  ScriptApp: { getProjectTriggers: () => [], deleteTrigger() {}, newTrigger: () => { const x = {}; ['timeBased', 'everyDays', 'atHour', 'inTimezone', 'create'].forEach(k => { x[k] = () => x; }); return x; } },
  ContentService: { MimeType: { JSON: 1 }, createTextOutput: s => ({ s, setMimeType() { return this; } }) },
  Logger: { log: s => { nhatKy.push(s); console.log(s); } },
};
const may = vm.createContext(dv);
vm.runInContext(fs.readFileSync(path.join(GOC, 'google/Code.gs'), 'utf8'), may, { filename: 'Code.gs' });
const chay = m => vm.runInContext(m, may);
module.exports = { chay, nhatKy, bang, kho, tt, nho, goi: d => { may.__e = { postData: { contents: JSON.stringify(d) } }; return JSON.parse(chay('doPost(__e)').s); } };

if (require.main === module) {
  chay('caiDat()');
  const LOAI = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
  http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/exec') { let b = []; q.on('data', x => b.push(x)).on('end', () => { if (choLoi > 0) { choLoi--; return q.socket.destroy(); } setTimeout(() => { may.__e = { postData: { contents: Buffer.concat(b).toString() } }; r.setHeader('content-type', 'application/json'); r.end(chay('doPost(__e)').s); }, 150); }); return; }
    if (u === '/thu/dang-nhap') return r.end(nhatKy.join('\n'));
    if (u === '/thu/mat-mang') { choLoi = 2; return r.end('ok'); }
    if (u === '/js/cau-hinh.js') { r.setHeader('content-type', 'text/javascript'); return r.end("const CAU_HINH = { api: '/exec' };"); }
    const f = path.join(GOC, u === '/' ? 'index.html' : u);
    if (!f.startsWith(GOC + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', (LOAI[f.split('.').pop()] || 'text/plain') + '; charset=utf-8'); r.setHeader('cache-control', 'no-store'); r.end(fs.readFileSync(f));
  }).listen(5179, '127.0.0.1', () => console.log('http://localhost:5179'));
}
