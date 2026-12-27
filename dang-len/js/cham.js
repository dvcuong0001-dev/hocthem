// Chấm điểm và đọc đáp án dán nhanh. Không đụng tới giao diện, dùng lại được khi nối Google.
const Cham = {
  THANG: {
    bo: { ten: 'Thang của Bộ (0,1 / 0,25 / 0,5 / 1)', tile: [0, 0.1, 0.25, 0.5, 1] },
    deu: { ten: 'Chia đều, mỗi ý 1/4 điểm', tile: [0, 0.25, 0.5, 0.75, 1] },
  },

  tron: x => Math.round((x + 1e-9) * 100) / 100,

  // "0,5", "0.50", ".5" đều thành "0.5"
  chuanHoa(s) {
    s = String(s ?? '').trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.').toLowerCase();
    return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? String(Number(s)) : s;
  },

  // Nhiều đáp án đúng cách nhau bằng dấu |
  dungTLN(traLoi, dapAn) {
    const t = Cham.chuanHoa(traLoi);
    return t !== '' && String(dapAn).split('|').some(d => Cham.chuanHoa(d) === t);
  },

  toiDa(bai) {
    const c = bai.cauTruc, d = bai.diem;
    return Cham.tron(c.tn * d.tn + c.ds * d.ds + c.tln * d.tln + c.tl * d.tl);
  },

  // diemTL: mảng điểm giáo viên cho từng câu tự luận, null là chưa chấm
  cham(bai, traLoi, diemTL = []) {
    const c = bai.cauTruc, d = bai.diem, k = bai.dapAn, tile = Cham.THANG[bai.thang || 'bo'].tile;
    const day = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const tn = day(c.tn, i => !!traLoi.tn?.[i] && traLoi.tn[i] === k.tn[i]);
    const ds = day(c.ds, i => day(4, j => !!traLoi.ds?.[i]?.[j] && traLoi.ds[i][j] === k.ds[i][j]));
    const tln = day(c.tln, i => Cham.dungTLN(traLoi.tln?.[i], k.tln[i]));
    const dem = a => a.filter(Boolean).length;
    const phan = {
      tn: Cham.tron(dem(tn) * d.tn),
      ds: Cham.tron(ds.reduce((s, y) => s + tile[dem(y)] * d.ds, 0)),
      tln: Cham.tron(dem(tln) * d.tln),
      tl: Cham.tron(day(c.tl, i => diemTL[i] ?? 0).reduce((s, x) => s + x, 0)),
    };
    const choCham = c.tl > 0 && day(c.tl, i => diemTL[i]).some(x => x == null);
    const tuDong = Cham.tron(phan.tn + phan.ds + phan.tln);
    return { tn, ds, tln, phan, tuDong, choCham, tong: Cham.tron(tuDong + phan.tl) };
  },

  // "1A 2C 3B", "1.A 2.C" hoặc "ACB"
  docTN(s, n) {
    const kq = Array(n).fill(''); s = s.toUpperCase();
    const m = [...s.matchAll(/(\d+)\s*[.:)\-]?\s*([ABCD])(?![A-Z])/g)];
    if (m.length) m.forEach(([, i, c]) => { if (i >= 1 && i <= n) kq[i - 1] = c; });
    else [...s.replace(/[^ABCD]/g, '')].slice(0, n).forEach((c, i) => { kq[i] = c; });
    return kq;
  },

  // "1: ĐSSĐ 2: ĐĐSĐ" (gõ D thay Đ cũng được)
  docDS(s, n) {
    const kq = Array.from({ length: n }, () => ['', '', '', '']);
    s = s.normalize('NFC').toUpperCase().replace(/D/g, 'Đ');
    const m = [...s.matchAll(/(?:(\d+)\s*[.:)\-]?\s*)?([ĐS](?:[\s,]*[ĐS]){3})/g)];
    m.forEach(([, i, y], t) => {
      const vt = i ? i - 1 : t;
      if (vt >= 0 && vt < n) kq[vt] = [...y.replace(/[^ĐS]/g, '')];
    });
    return kq;
  },

  // "1: 4; 2: 2; 3: 1,5" hoặc "4; 2; 1,5"
  docTLN(s, n) {
    const kq = Array(n).fill('');
    s.split(/[;\n]+/).map(x => x.trim()).filter(Boolean).forEach((x, t) => {
      const m = x.match(/^(\d+)\s*(?:[:)]|\.\s)\s*(.+)$/);
      const vt = m ? m[1] - 1 : t;
      if (vt >= 0 && vt < n) kq[vt] = (m ? m[2] : x).trim();
    });
    return kq;
  },

  demLam(bai, tl) {
    const c = bai.cauTruc;
    const tn = (tl.tn || []).slice(0, c.tn).filter(Boolean).length;
    const ds = (tl.ds || []).slice(0, c.ds).filter(y => y && y.filter(Boolean).length === 4).length;
    const tln = (tl.tln || []).slice(0, c.tln).filter(x => String(x || '').trim()).length;
    const anh = c.tl > 0 && (tl.anh || []).length > 0 ? 1 : 0;
    return { lam: tn + ds + tln + anh, tong: c.tn + c.ds + c.tln + (c.tl > 0 ? 1 : 0) };
  },
};
if (typeof module !== 'undefined') module.exports = Cham;
