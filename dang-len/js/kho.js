// Nơi lưu dữ liệu ở phía trình duyệt. Bản bấm thử lưu trong trình duyệt; khi có địa chỉ máy chủ thì google.js lo việc lưu.
const KHOA = 'so-lop-mau-1';
Object.assign(Kho, {
  nap() {
    try { S = JSON.parse(localStorage.getItem(KHOA)); } catch { S = null; }
    if (!S || S.phienBan !== 1) S = taoDuLieu();
    // Dữ liệu bấm thử từ bản trước vẫn dùng được
    S.dieuChinh ??= []; S.dinhKy ??= []; S.bai.forEach(b => { b.goc ??= b.id; }); S.ghiDanh.forEach(g => { g.id ??= `${g.hs}-${g.lop}`; });
  },
  luu() { if (GG.bat) return GG.luu(); try { localStorage.setItem(KHOA, JSON.stringify(S)); } catch { /* trình duyệt chặn lưu: vẫn dùng được trong phiên này */ } },
  datLai() { S = taoDuLieu(); Kho.luu(); Tep.xoaHet(); },
});

// File đề và ảnh bài làm: giữ trong IndexedDB của trình duyệt
const Tep = {
  nho: new Map(), url: new Map(), _db: null,
  db() {
    return Tep._db ??= new Promise((ok, loi) => {
      const y = indexedDB.open('so-lop-mau', 1);
      y.onupgradeneeded = () => y.result.createObjectStore('tep');
      y.onsuccess = () => ok(y.result); y.onerror = () => loi(y.error);
    });
  },
  async lam(kieu, f) {
    try {
      const db = await Tep.db();
      return await new Promise((ok, loi) => { const y = f(db.transaction('tep', kieu).objectStore('tep')); y.onsuccess = () => ok(y.result); y.onerror = () => loi(y.error); });
    } catch { return undefined; }
  },
  async luu(blob) { const id = Kho.id('t'); await Tep.giu(id, blob); return id; },
  async doc(id) { if (!Tep.nho.has(id)) { const b = await Tep.lam('readonly', s => s.get(id)); if (b) Tep.nho.set(id, b); else if (GG.bat) await GG.taiVe(id); } return Tep.nho.get(id); },
  async giu(id, blob) { Tep.nho.set(id, blob); await Tep.lam('readwrite', s => s.put(blob, id)); },
  async link(id) { if (!Tep.url.has(id)) { const b = await Tep.doc(id); if (!b) return ''; Tep.url.set(id, URL.createObjectURL(b)); } return Tep.url.get(id); },
  xoaHet() { Tep.nho.clear(); Tep.url.forEach(u => URL.revokeObjectURL(u)); Tep.url.clear(); Tep.lam('readwrite', s => s.clear()); },
  // Thu nhỏ ảnh ngay trên máy học sinh trước khi gửi
  async nenAnh(file) {
    const b = await createImageBitmap(file), k = Math.min(1, 1500 / Math.max(b.width, b.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(b.width * k), height: Math.round(b.height * k) });
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    return new Promise((ok, loi) => c.toBlob(x => x ? ok(x) : loi(new Error('nen')), 'image/jpeg', 0.75));
  },
};
