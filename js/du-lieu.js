// Dữ liệu giả. Mỗi mảng tương ứng một trang tính trong Google Sheets sau này.
const Ngay = {
  iso: d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
  tu: s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); },
  cong: (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n),
  nay: () => Ngay.iso(new Date()),
  bayGio: () => { const d = new Date(); return `${Ngay.iso(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; },
  thang: (lui = 0) => { const d = new Date(); return Ngay.iso(new Date(d.getFullYear(), d.getMonth() + lui, 1)).slice(0, 7); },
  themThang: (t, n) => { const [y, m] = t.split('-').map(Number); return Ngay.iso(new Date(y, m - 1 + n, 1)).slice(0, 7); },
  THU: ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'],
  NGAN: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
};

function taoDuLieu() {
  let hat = 20261;
  const r = () => { hat = (hat + 0x6D2B79F5) | 0; let t = Math.imul(hat ^ (hat >>> 15), 1 | hat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const chon = a => a[Math.floor(r() * a.length)];
  const homNay = Ngay.tu(Ngay.nay());

  const lop = [
    { id: 'l9', ten: 'Toán 9A', lich: [{ thu: 2, gio: '18:00', den: '19:30' }, { thu: 4, gio: '18:00', den: '19:30' }], hocPhi: 500000, mau: 1 },
    { id: 'l11', ten: 'Toán 11B', lich: [{ thu: 1, gio: '19:30', den: '21:00' }, { thu: 5, gio: '19:30', den: '21:00' }], hocPhi: 600000, mau: 2 },
    { id: 'l12', ten: 'Toán 12A', lich: [{ thu: 3, gio: '19:00', den: '21:00' }, { thu: 6, gio: '17:30', den: '19:30' }], hocPhi: 700000, mau: 0 },
    { id: 'ld', ten: 'Luyện đề 12', lich: [{ thu: 0, gio: '08:30', den: '10:30' }], hocPhi: 400000, mau: 3 },
  ];

  const ten = {
    l9: ['Bùi Gia Hân', 'Đặng Quốc Bảo', 'Đỗ Khánh Vy', 'Hoàng Đức Anh', 'Lê Bảo Ngọc', 'Lương Tuấn Kiệt', 'Mai Phương Linh', 'Ngô Hải Đăng', 'Nguyễn Hà My', 'Nguyễn Tiến Đạt', 'Phạm Thảo Nhi', 'Trần Minh Quân', 'Trịnh Ngọc Diệp', 'Vũ Hoàng Long'],
    l11: ['Cao Thanh Tùng', 'Dương Mỹ Duyên', 'Đinh Công Thành', 'Hồ Ngọc Trâm', 'Huỳnh Nhật Minh', 'Lê Hoàng Yến', 'Lý Gia Bảo', 'Nguyễn Anh Thư', 'Nguyễn Phúc Khang', 'Phan Đình Nam', 'Tạ Kim Ngân', 'Trần Quỳnh Chi', 'Võ Thành Đạt'],
    l12: ['Châu Bảo Trân', 'Đoàn Việt Hoàng', 'Hà Minh Tuệ', 'Lâm Tường Vy', 'Lê Quang Huy', 'Lưu Hồng Nhung', 'Nguyễn Minh Khôi', 'Nguyễn Thu Trang', 'Phạm Đăng Khoa', 'Phùng Lan Anh', 'Quách Trung Hiếu', 'Tô Yến Nhi', 'Trần Hữu Phước', 'Trương Ngọc Mai', 'Vương Quốc Hưng'],
  };
  const truong = { l9: ['THCS Hoa Sen', 'THCS Ban Mai'], l11: ['THPT Bình Minh', 'THPT Hướng Dương'], l12: ['THPT Bình Minh', 'THPT Hướng Dương'] };
  const hs = [], ghiDanh = [], sucHoc = {};
  let so = 0;
  for (const l of ['l9', 'l11', 'l12']) for (const t of ten[l]) {
    so++;
    const id = 'h' + so;
    hs.push({ id, ten: t, truong: chon(truong[l]), taiKhoan: taoTaiKhoan(t, hs), sdtPH: `0900 555 ${String(so).padStart(3, '0')}`, pin: String(100000 + Math.floor(r() * 900000)), ghiChu: '' });
    sucHoc[id] = 0.5 + r() * 0.45;
    ghiDanh.push({ hs: id, lop: l, mucRieng: null, lyDoMuc: '' });
    if (l === 'l12' && (so - 27) % 3 !== 2) ghiDanh.push({ hs: id, lop: 'ld', mucRieng: null, lyDoMuc: '' });
  }
  const cua = l => ghiDanh.filter(g => g.lop === l).map(g => g.hs);
  const khoi = hs.find(h => h.ten === 'Nguyễn Minh Khôi');
  khoi.pin = '246810'; sucHoc[khoi.id] = 0.8;
  if (!ghiDanh.some(g => g.hs === khoi.id && g.lop === 'ld')) ghiDanh.push({ hs: khoi.id, lop: 'ld', mucRieng: null, lyDoMuc: '' });
  khoi.ghiChu = 'Tính toán nhanh, hay sót điều kiện xác định. Cần nhắc trình bày đủ bước.';
  const giam = (t, l, m, ly) => { const h = hs.find(x => x.ten === t); Object.assign(ghiDanh.find(g => g.hs === h.id && g.lop === l), { mucRieng: m, lyDoMuc: ly }); };
  giam('Nguyễn Hà My', 'l9', 400000, 'Anh em ruột cùng học');
  giam('Nguyễn Tiến Đạt', 'l9', 400000, 'Anh em ruột cùng học');
  giam('Trần Hữu Phước', 'l12', 350000, 'Hoàn cảnh khó khăn, giảm 50%');

  // Buổi học: 8 tuần trước tới hết tuần sau
  const noiDung = {
    l9: ['Căn bậc hai', 'Rút gọn biểu thức', 'Hàm số bậc nhất', 'Đường tròn', 'Góc với đường tròn', 'Phương trình bậc nhất hai ẩn', 'Hệ phương trình bậc nhất hai ẩn'],
    l11: ['Hàm số lượng giác', 'Phương trình lượng giác', 'Dãy số', 'Ôn tập dãy số', 'Cấp số cộng', 'Cấp số nhân'],
    l12: ['Vectơ trong không gian', 'Tọa độ của vectơ', 'Tính đơn điệu', 'Cực trị', 'Giá trị lớn nhất, nhỏ nhất', 'Đơn điệu, cực trị và bài toán tối ưu'],
    ld: ['Chữa đề số 1', 'Chữa đề số 2', 'Chữa đề số 3', 'Chữa đề số 4', 'Chữa đề số 5'],
  };
  const loiNhan = ['Hăng hái phát biểu.', 'Tiếp thu tốt, làm bài cẩn thận.', 'Cần tập trung hơn khi chữa bài.', 'Quên vở bài tập.', 'Tính toán còn nhầm dấu.', 'Tiến bộ rõ so với tuần trước.'];
  const buoi = [], dem = {};
  const dauTuan = Ngay.cong(homNay, -((homNay.getDay() + 6) % 7));
  for (let i = -56; i < 14; i++) {
    const d = Ngay.cong(dauTuan, i), ngay = Ngay.iso(d);
    for (const l of lop) for (const g of l.lich) if (g.thu === d.getDay()) {
      const n = dem[l.id] = (dem[l.id] ?? -1) + 1;
      const b = { id: `${l.id}-${ngay.replace(/-/g, '')}`, lop: l.id, ngay, gio: g.gio, den: g.den, noiDung: '', diemDanh: {}, nhanXet: {} };
      if (d < homNay) {
                for (const h of cua(l.id)) {
          const x = r();
          b.diemDanh[h] = x < 0.88 ? 'co' : x < 0.93 ? 'muon' : x < 0.98 ? 'phep' : 'vang';
          if (r() < 0.12) b.nhanXet[h] = chon(loiNhan);
        }
      }
      buoi.push(b);
    }
  }
  // Hai buổi mỗi chủ đề, buổi gần nhất trùng với bài về nhà đang mở
  for (const l of lop) {
    const nd = noiDung[l.id], qua = buoi.filter(b => b.lop === l.id && b.ngay < Ngay.iso(homNay)).reverse(), moi = l.lich.length;
    qua.forEach((b, i) => { b.noiDung = nd[(nd.length * 9 - 1 - Math.floor(i / moi)) % nd.length]; });
  }
  const cuoiKhoi = buoi.filter(b => b.lop === 'l12' && b.diemDanh[khoi.id]).slice(-3);
  if (cuoiKhoi[2]) { cuoiKhoi[2].diemDanh[khoi.id] = 'co'; cuoiKhoi[2].nhanXet[khoi.id] = 'Làm tốt bài tối ưu, nhớ đặt điều kiện cho ẩn.'; }
  if (cuoiKhoi[1]) cuoiKhoi[1].diemDanh[khoi.id] = 'phep';

  // Bài tập: mỗi lớp 4 bài đã xong, 3 lớp có bài đang mở
  const bai = [], nop = [];
  const lamThu = (b, h, tat) => {
    const p = kho => r() < Math.min(0.97, Math.max(0.12, sucHoc[h] + 0.12 - kho));
    const c = b.cauTruc, k = b.dapAn, day = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    return {
      tn: day(c.tn, i => p(i * 0.02) ? k.tn[i] : chon([...'ABCD'].filter(x => x !== k.tn[i]))),
      ds: day(c.ds, i => day(4, j => p(j * 0.08) ? k.ds[i][j] : (k.ds[i][j] === 'Đ' ? 'S' : 'Đ'))),
      tln: day(c.tln, i => p(0.12 + i * 0.05) ? k.tln[i] : String(Math.floor(r() * 9) + 11)),
      anh: c.tl ? [{ mau: b.de, sai: !p(0.1) }] : [],
    };
  };
  const cu = {
    l9: ['Căn thức bậc hai', 'Hàm số bậc nhất', 'Góc với đường tròn', 'Phương trình bậc nhất hai ẩn'],
    l11: ['Hàm số lượng giác', 'Phương trình lượng giác', 'Dãy số', 'Cấp số cộng cơ bản'],
    l12: ['Tính đơn điệu', 'Cực trị cơ bản', 'Giá trị lớn nhất, nhỏ nhất', 'Đường tiệm cận'],
    ld: ['Đề luyện số 1', 'Đề luyện số 2', 'Đề luyện số 3', 'Đề luyện số 4'],
  };
  let sb = 0, sn = 0;
  for (const l of lop) cu[l.id].forEach((t, i) => {
    const c = { tn: 12, ds: 2, tln: 4, tl: 0 };
    const giao = Ngay.cong(homNay, -(4 - i) * 9 - 3), han = Ngay.iso(Ngay.cong(giao, 5));
    const b = {
      id: 'b' + (++sb), ten: t, lop: [l.id], de: null, file: `BTVN_${sb}.pdf`, cauTruc: c, diem: { tn: 0.35, ds: 1, tln: 0.95, tl: 0 }, thang: 'bo',
      dapAn: { tn: Array.from({ length: 12 }, () => chon([...'ABCD'])), ds: [0, 1].map(() => Array.from({ length: 4 }, () => chon(['Đ', 'S']))), tln: Array.from({ length: 4 }, () => String(Math.floor(r() * 40) / (r() < 0.3 ? 2 : 1)).replace('.', ',')) },
      giao: Ngay.iso(giao), han: han + 'T21:00', soLan: 1, hienDapAn: 'sauhan', nopTre: false,
    };
    bai.push(b);
    for (const h of cua(l.id)) if (h === khoi.id || r() < 0.9) nop.push({ id: 'n' + (++sn), bai: b.id, hs: h, luc: Ngay.iso(Ngay.cong(giao, 1 + Math.floor(r() * 4))) + `T${19 + Math.floor(r() * 3)}:${10 + Math.floor(r() * 49)}`, lan: 1, traLoi: lamThu(b, h), diemTL: [], net: {}, loiPhe: '' });
  });
  for (const [l, de, conLai, tile] of [['l12', 'd12', 2, 0.65], ['l11', 'd11', 1, 0.7], ['l9', 'd9', 3, 0.4]]) {
    const m = DE_MAU[de];
    const b = { id: 'b' + (++sb), ten: m.ten, lop: [l], de, file: m.file, cauTruc: m.cauTruc, diem: m.diem, thang: 'bo', dapAn: m.dapAn, giao: Ngay.iso(Ngay.cong(homNay, -2)), han: Ngay.iso(Ngay.cong(homNay, conLai)) + 'T21:00', soLan: 2, hienDapAn: 'sauhan', nopTre: false };
    bai.push(b);
    let i = 0;
    for (const h of cua(l)) if (h !== khoi.id && r() < tile) {
      const n = { id: 'n' + (++sn), bai: b.id, hs: h, luc: Ngay.iso(Ngay.cong(homNay, -1)) + `T${17 + Math.floor(r() * 5)}:${10 + Math.floor(r() * 49)}`, lan: 1, traLoi: lamThu(b, h), diemTL: [null], net: {}, loiPhe: '' };
      if (i++ % 2) { const sai = n.traLoi.anh[0].sai; n.diemTL = [sai ? 0.75 : 2]; n.loiPhe = sai ? 'Đọc kỹ đề, xem lại bước lập phương trình.' : 'Trình bày rõ ràng, đủ điều kiện.'; }
      nop.push(n);
    }
  }

  // Học phí: một khoản cho mỗi học sinh, mỗi lớp, mỗi tháng
  const thu = [];
  for (const lui of [-2, -1, 0]) for (const g of ghiDanh) {
    const th = Ngay.thang(lui), goc = g.mucRieng ?? lop.find(l => l.id === g.lop).hocPhi;
    thu.push({ id: `${th}-${g.hs}-${g.lop}`, thang: th, hs: g.hs, lop: g.lop, goc, soTien: goc, lyDo: '' });
  }
  const sua = (t, l, lui, tien, ly) => { const h = hs.find(x => x.ten === t).id; Object.assign(thu.find(k => k.hs === h && k.lop === l && k.thang === Ngay.thang(lui)), { soTien: tien, lyDo: ly }); };
  sua('Lê Bảo Ngọc', 'l9', 0, 375000, 'Nghỉ ốm 2 buổi');
  sua('Phan Đình Nam', 'l11', 0, 450000, 'Vào học giữa tháng');
  // Thu thêm và giảm trừ
  const idHS = t => hs.find(x => x.ten === t).id, dieuChinh = [], dinhKy = [];
  cua('l12').forEach((h, i) => dieuChinh.push({ id: 'c' + i, hs: h, thang: Ngay.thang(), ten: 'Tài liệu', soTien: 50000, dot: 'dot1', lop: 'l12' }));
  dieuChinh.push({ id: 'cg', hs: idHS('Trương Ngọc Mai'), thang: Ngay.thang(), ten: 'Giảm trừ', soTien: -100000 });
  dinhKy.push({ id: 'k1', hs: idHS('Cao Thanh Tùng'), ten: 'Miễn giảm hằng tháng', soTien: -100000, tu: Ngay.thang(-2) });
  for (const lui of [-2, -1, 0]) dieuChinh.push({ id: 'ck' + lui, hs: idHS('Cao Thanh Tùng'), thang: Ngay.thang(lui), ten: 'Miễn giảm hằng tháng', soTien: -100000, dk: 'k1' });
  // Đóng một lần 3 tháng, và đóng trước một khoản tròn
  const dongTruoc = { [idHS('Đặng Quốc Bảo')]: 1500000, [idHS('Huỳnh Nhật Minh')]: 1000000 };
  const dong = [];
  let sd = 0;
  for (const lui of [-2, -1, 0]) for (const h of hs) {
    const th = Ngay.thang(lui), tong = [...thu, ...dieuChinh].filter(k => k.hs === h.id && k.thang === th).reduce((s, k) => s + k.soTien, 0);
    const x = r(), ngayDong = `${th}-${String(3 + Math.floor(r() * 9)).padStart(2, '0')}`;
    const dongDu = lui < -1 ? true : lui === -1 ? x < 0.96 : x < 0.74;
    if (lui === 0 && dongTruoc[h.id]) { dong.push({ id: 'd' + (++sd), hs: h.id, ngay: `${th}-01`, soTien: dongTruoc[h.id], cach: 'Chuyển khoản' }); continue; }
    if (ngayDong > Ngay.nay() || h.id === khoi.id && lui === 0) continue;
    if (dongDu) dong.push({ id: 'd' + (++sd), hs: h.id, ngay: ngayDong, soTien: tong, cach: r() < 0.7 ? 'Chuyển khoản' : 'Tiền mặt' });
    else if (lui === 0 && x < 0.82) dong.push({ id: 'd' + (++sd), hs: h.id, ngay: ngayDong, soTien: 300000, cach: 'Tiền mặt' });
  }

  bai.forEach(b => { b.goc = b.id; });
  ghiDanh.forEach(g => { g.id = `${g.hs}-${g.lop}`; });
  return { phienBan: 1, lop, hs, ghiDanh, buoi, bai, nop, thu, dieuChinh, dinhKy, dong, nhap: {}, xem: { hs: khoi.id, moPH: false } };
}

function boDau(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
// Nguyễn Minh Khôi -> khoinm, trùng thì thêm số
function taoTaiKhoan(ten, ds) {
  const t = boDau(ten).replace(/[^a-z ]/g, '').trim().split(/\s+/), goc = t[t.length - 1] + t.slice(0, -1).map(x => x[0]).join('');
  let k = goc, i = 2;
  while (ds.some(h => h.taiKhoan === k)) k = goc + i++;
  return k;
}
if (typeof module !== 'undefined') module.exports = { taoDuLieu, taoTaiKhoan, Ngay, boDau };
