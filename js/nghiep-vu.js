// Quy tắc của lớp học: ai được giao bài, điểm, chuyên cần, học phí.
// Dùng chung cho trình duyệt và máy chủ Google, nên không đụng tới giao diện hay nơi lưu.
let S = null;
const tenCuoi = t => t.trim().split(/\s+/).slice(-1)[0];
const sapTen = a => a.sort((x, y) => tenCuoi(x.ten).localeCompare(tenCuoi(y.ten), 'vi') || x.ten.localeCompare(y.ten, 'vi'));

const Kho = {
  id: p => p + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),

  lop: id => S.lop.find(l => l.id === id),
  hs: id => S.hs.find(h => h.id === id),
  bai: id => S.bai.find(b => b.id === id),
  // Nghỉ học: lớp, học sinh, hoặc một em ở một lớp có ngày học cuối (nghi). Dữ liệu cũ giữ nguyên, chỉ thôi phát sinh mới
  ngayNghi: g => [g.nghi, (Kho.hs(g.hs) || {}).nghi, (Kho.lop(g.lop) || {}).nghi].filter(Boolean).sort()[0] || '',
  conHoc: g => !Kho.ngayNghi(g),
  lopMo: () => S.lop.filter(l => !l.nghi),
  // Đang học trong lớp (lớp đã nghỉ thì là các em học tới cuối), và tất cả từng học
  siSo: l => sapTen(S.ghiDanh.filter(g => g.lop === l && !g.nghi && !Kho.hs(g.hs).nghi).map(g => Kho.hs(g.hs))),
  siSoCa: l => sapTen(S.ghiDanh.filter(g => g.lop === l).map(g => Kho.hs(g.hs))),
  // Danh sách của một buổi: em còn học ngày đó, hoặc đã có tên trong buổi
  siSoBuoi: b => sapTen(S.ghiDanh.filter(g => { const n = Kho.ngayNghi(g); return g.lop === b.lop && (!n || b.ngay <= n || b.diemDanh[g.hs]); }).map(g => Kho.hs(g.hs))),
  lopCua: h => S.ghiDanh.filter(g => g.hs === h && Kho.conHoc(g)).map(g => Kho.lop(g.lop)),
  lopTung: h => S.ghiDanh.filter(g => g.hs === h).map(g => Kho.lop(g.lop)),
  ghi: (h, l) => S.ghiDanh.find(g => g.hs === h && g.lop === l),
  buoiCua: l => S.buoi.filter(b => b.lop === l).sort((a, b) => a.ngay.localeCompare(b.ngay)),
  baiCua: l => S.bai.filter(b => b.lop.includes(l)).sort((a, b) => b.han.localeCompare(a.han)),
  // Em đã nghỉ chỉ còn thấy bài đến hạn trước ngày nghỉ hoặc bài đã nộp
  duocGiao: (b, h) => !b.bo?.includes(h) && b.lop.some(l => { const g = Kho.ghi(h, l), n = g && Kho.ngayNghi(g); return g && (!n || b.han.slice(0, 10) <= n || !!Kho.nop(b.id, h)); }),
  nguoiLam: b => sapTen([...new Set(b.lop.flatMap(l => Kho.siSoCa(l)))].filter(h => Kho.duocGiao(b, h.id))),
  // Các lượt giao của cùng một bài trong kho
  cungGoc: b => S.bai.filter(x => x.goc === b.goc),
  nop: (b, h) => S.nop.find(n => n.bai === b && n.hs === h),
  // Học sinh nhận kết quả máy chủ đã chấm sẵn (n.kq), không nhận đáp án
  kq: n => n.kq || Cham.cham(Kho.bai(n.bai), n.traLoi, n.diemTL),
  hetHan: b => b.han < Ngay.bayGio(),
  xemDapAn: b => b.mo != null ? b.mo : b.hienDapAn === 'ngay' || (b.hienDapAn === 'sauhan' && Kho.hetHan(b)),
  choCham: () => S.nop.filter(n => Kho.bai(n.bai) && Kho.kq(n).choCham).sort((a, b) => a.luc.localeCompare(b.luc)),

  // Bài đã có điểm đầy đủ, cũ trước mới sau
  diemHS(h, l) {
    return S.bai.filter(b => (!l || b.lop.includes(l))).map(b => ({ b, n: Kho.nop(b.id, h) })).filter(x => x.n)
      .map(x => ({ ...x, k: Kho.kq(x.n) })).filter(x => !x.k.choCham).sort((a, b) => a.b.han.localeCompare(b.b.han));
  },
  tb(a) { return a.length ? Cham.tron(a.reduce((s, x) => s + x, 0) / a.length) : null; },
  tbHS: (h, l) => Kho.tb(Kho.diemHS(h, l).map(x => x.k.tong / Cham.toiDa(x.b) * 10)),
  chuyenCan(h, l, thang) {
    const a = S.buoi.filter(b => (!l || b.lop === l) && b.diemDanh[h] && (!thang || b.ngay.startsWith(thang))).sort((x, y) => x.ngay.localeCompare(y.ngay));
    const d = t => a.filter(b => b.diemDanh[h] === t).length;
    return { ds: a, tong: a.length, co: d('co') + d('muon'), muon: d('muon'), phep: d('phep'), vang: d('vang') };
  },

  // Học phí
  khoan: (h, th) => S.thu.filter(k => k.hs === h && k.thang === th),
  dc: (h, th) => S.dieuChinh.filter(d => d.hs === h && d.thang === th),
  coPhi: (h, th) => Kho.khoan(h, th).length + Kho.dc(h, th).length > 0,
  // Sổ của một em: tiền nộp trừ dần từ tháng cũ tới tháng mới, còn lại là số dư đóng trước
  soPhi(h) {
    let du = S.dong.filter(d => d.hs === h).reduce((s, d) => s + d.soTien, 0);
    const thang = {};
    for (const t of Kho.cacThang()) {
      const phai = Math.max(0, [...Kho.khoan(h, t), ...Kho.dc(h, t)].reduce((s, k) => s + k.soTien, 0)), dong = Math.min(du, phai);
      du -= dong; thang[t] = { phai, dong, con: phai - dong };
    }
    return { thang, du, thieu: Object.values(thang).reduce((s, p) => s + p.con, 0) };
  },
  phi: (h, th) => Kho.soPhi(h).thang[th] || { phai: 0, dong: 0, con: 0 },
  // Dự tính cho tháng chưa tạo khoản thu
  uocThang: (h, th) => !Kho.lopCua(h).length ? 0 : Math.max(0, S.ghiDanh.filter(g => g.hs === h && Kho.conHoc(g)).reduce((s, g) => s + Kho.mucCua(g), 0) + S.dinhKy.filter(d => d.hs === h && d.tu <= th).reduce((s, d) => s + d.soTien, 0)),
  // Số dư đủ trả tới hết tháng nào
  duDen(h, du) {
    let cuoi = '', t = Ngay.themThang(Kho.cacThang().slice(-1)[0], 1);
    for (let i = 0; i < 24; i++, t = Ngay.themThang(t, 1)) { const u = Kho.uocThang(h, t); if (!u || du < u) break; du -= u; cuoi = t; }
    return cuoi;
  },
  cacThang: () => [...new Set(S.thu.concat(S.dieuChinh).map(k => k.thang))].sort(),
  noTruoc: (h, th) => Object.entries(Kho.soPhi(h).thang).reduce((s, [t, p]) => t < th ? s + p.con : s, 0),
  mucCua: g => g.mucRieng ?? Kho.lop(g.lop).hocPhi,
  taoKhoan(g, th) {
    if (!Kho.conHoc(g) || S.thu.some(k => k.thang === th && k.hs === g.hs && k.lop === g.lop)) return;
    S.thu.push({ id: `${th}-${g.hs}-${g.lop}`, thang: th, hs: g.hs, lop: g.lop, goc: Kho.mucCua(g), soTien: Kho.mucCua(g), lyDo: '' });
  },
  taoThang(th) {
    S.ghiDanh.forEach(g => Kho.taoKhoan(g, th));
    S.dinhKy.forEach(d => { if (d.tu <= th && Kho.khoan(d.hs, th).length && !S.dieuChinh.some(x => x.dk === d.id && x.thang === th)) S.dieuChinh.push({ id: `${d.id}-${th}`, hs: d.hs, thang: th, ten: d.ten, soTien: d.soTien, dk: d.id }); });
  },
  // soTien dương là thu thêm, âm là giảm trừ
  themDC(h, th, ten, soTien, hangThang) {
    if (!hangThang) return void S.dieuChinh.push({ id: Kho.id('c'), hs: h, thang: th, ten, soTien });
    const d = { id: Kho.id('k'), hs: h, ten, soTien, tu: th }; S.dinhKy.push(d);
    Kho.cacThang().filter(t => t >= th).forEach(t => S.dieuChinh.push({ id: Kho.id('c'), hs: h, thang: t, ten, soTien, dk: d.id }));
  },
  thuTien(h, soTien, cach, ngay) { S.dong.push({ id: Kho.id('d'), hs: h, ngay, soTien, cach }); },

  pinMoi: () => String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000),
  themHS(ten, sdtPH, truong, lop) {
    const h = { id: Kho.id('h'), ten, truong, taiKhoan: taoTaiKhoan(ten, S.hs), sdtPH, pin: Kho.pinMoi(), ghiChu: '' };
    S.hs.push(h);
    if (lop) Kho.vaoLop(h.id, lop);
    return h;
  },
  // Tháng này, và các tháng sau nếu đã tạo sớm
  taoTuNay: g => [...new Set([Ngay.thang(), ...Kho.cacThang().filter(t => t > Ngay.thang())])].forEach(t => Kho.taoKhoan(g, t)),
  vaoLop(h, l) {
    let g = Kho.ghi(h, l);
    if (g) g.nghi = ''; else S.ghiDanh.push(g = { id: `${h}-${l}`, hs: h, lop: l, mucRieng: null, lyDoMuc: '' });
    Kho.taoTuNay(g);
  },
  // Việc đầu tháng và hằng ngày: đủ khoản thu tháng này, đủ lịch học 2 tuần tới
  chuanBi() {
    const th = Ngay.thang();
    if (!S.thu.some(k => k.thang === th)) Kho.taoThang(th);
    S.lop.forEach(l => Kho.taoBuoi(l, Ngay.tu(Ngay.nay()), 15));
  },
  // Cho nghỉ: { hs }, { lop } hoặc cả hai. ngay là ngày học cuối
  choNghi({ hs, lop }, ngay) {
    const dung = x => (!hs || x.hs === hs) && (!lop || x.lop === lop), th = ngay.slice(0, 7);
    if (hs && lop) Kho.ghi(hs, lop).nghi = ngay; else if (lop) Kho.lop(lop).nghi = ngay; else Kho.hs(hs).nghi = ngay;
    // Khoản thu của các tháng sau, nếu đã tạo sớm, thì bỏ; tháng nghỉ và trước đó giữ nguyên
    S.thu = S.thu.filter(k => !(k.thang > th && dung(k)));
    S.dieuChinh = S.dieuChinh.filter(d => !(d.thang > th && (dung(d) || d.dk && !Kho.khoan(d.hs, d.thang).length)));
    if (lop && !hs) S.buoi = S.buoi.filter(b => !(b.lop === lop && b.ngay > ngay && !b.noiDung && !Object.keys(b.diemDanh).length && !Object.keys(b.nhanXet).length));
  },
  hocLai({ hs, lop }) {
    if (hs && lop) Kho.ghi(hs, lop).nghi = ''; else if (lop) Kho.lop(lop).nghi = ''; else Kho.hs(hs).nghi = '';
    S.ghiDanh.filter(g => (!hs || g.hs === hs) && (!lop || g.lop === lop)).forEach(Kho.taoTuNay);
    if (lop && !hs) Kho.taoBuoi(Kho.lop(lop), Ngay.tu(Ngay.nay()), 15);
  },
  // Đổi lịch: bỏ các buổi sắp tới còn trống rồi xếp lại 2 tuần. Buổi học bù có mã riêng nên giữ nguyên
  xepLaiLich(l) {
    const nay = Ngay.nay();
    S.buoi = S.buoi.filter(b => !(b.lop === l.id && b.ngay >= nay && b.id === `${l.id}-${b.ngay.replace(/-/g, '')}` && !b.noiDung && !Object.keys(b.diemDanh).length && !Object.keys(b.nhanXet).length));
    Kho.taoBuoi(l, Ngay.tu(nay), 15);
  },
  // Đổi mức cả tháng đã tạo, trừ em có mức riêng hoặc đã sửa tay
  doiMucThang(l, th) {
    S.thu.forEach(k => { const g = Kho.ghi(k.hs, l.id); if (k.lop === l.id && k.thang === th && k.soTien === k.goc && (!g || g.mucRieng == null)) k.goc = k.soTien = l.hocPhi; });
  },
  // Bài nộp chỉ còn thuộc lớp này: mất theo nếu xóa lớp
  nopCuaLop(l) {
    return S.nop.filter(n => { const b = Kho.bai(n.bai); return b && b.lop.includes(l) && (b.lop.length === 1 || Kho.ghi(n.hs, l) && !b.lop.some(x => x !== l && Kho.ghi(n.hs, x))); });
  },
  xoaLop(l, giuPhi) {
    const ten = Kho.lop(l).ten, bo = Kho.nopCuaLop(l);
    // Giữ học phí: đổi thành khoản ghi tên lớp, để số nợ và số dư của từng em không đổi
    if (giuPhi) S.thu.filter(k => k.lop === l && k.soTien).forEach(k => S.dieuChinh.push({ id: 'x' + k.id, hs: k.hs, thang: k.thang, ten: `Học phí ${ten}${k.lyDo ? `, ${k.lyDo}` : ''}`, soTien: k.soTien }));
    S.dieuChinh = giuPhi ? S.dieuChinh : S.dieuChinh.filter(d => d.lop !== l);
    S.dieuChinh.forEach(d => { if (d.lop === l) { d.lop = ''; d.dot = ''; } });
    S.nop = S.nop.filter(n => !bo.includes(n));
    S.bai.forEach(b => { if (b.lop.includes(l)) b.lop = b.lop.filter(x => x !== l); });
    ['thu', 'buoi', 'ghiDanh'].forEach(t => { S[t] = S[t].filter(x => x.lop !== l); });
    S.lop = S.lop.filter(x => x.id !== l); Kho.donXem();
  },
  xoaHS(h) {
    ['nop', 'thu', 'dieuChinh', 'dinhKy', 'dong', 'ghiDanh'].forEach(t => { S[t] = S[t].filter(x => x.hs !== h); });
    S.buoi.forEach(b => { delete b.diemDanh[h]; delete b.nhanXet[h]; });
    S.bai.forEach(b => { if (b.bo && b.bo.includes(h)) b.bo = b.bo.filter(x => x !== h); });
    S.hs = S.hs.filter(x => x.id !== h); Kho.donXem();
  },
  // Bộ lọc và bản nháp đang trỏ tới lớp, học sinh đã xóa
  donXem() {
    if (!S.xem) return;
    ['locLop', 'locPhi', 'locBai', 'khoLop'].forEach(k => { if (S.xem[k] && !Kho.lop(S.xem[k]) && S.xem[k].startsWith('l')) S.xem[k] = ''; });
    const g = S.nhap && S.nhap.giao; if (g && g.lop) g.lop = g.lop.filter(Kho.lop);
    if (S.xem.hs && !Kho.hs(S.xem.hs) && S.hs.length) S.xem.hs = (S.hs.find(h => Kho.lopCua(h.id).length) || S.hs[0]).id;
  },
  taoBuoi(lop, tu, soNgay) {
    if (lop.nghi) return;
    for (let i = 0; i < soNgay; i++) {
      const d = Ngay.cong(tu, i), ngay = Ngay.iso(d);
      const id = `${lop.id}-${ngay.replace(/-/g, '')}`;
      for (const g of lop.lich) if (g.thu === d.getDay() && !S.buoi.some(b => b.id === id)) S.buoi.push({ id, lop: lop.id, ngay, gio: g.gio, den: g.den, noiDung: '', diemDanh: {}, nhanXet: {} });
    }
  },
};
