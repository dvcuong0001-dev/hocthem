// ===== Máy chủ Sổ lớp, chạy trong tài khoản Google của trung tâm =====
// Hàm có dấu _ ở cuối là hàm nội bộ. Các hàm bạn được chạy tay: caiDat, datLaiMatKhauGiaoVien, xoaDuLieuGia.
const MUI_GIO = 'Asia/Ho_Chi_Minh', PHIEN_BAN = '1.3';

// Giờ luôn theo Việt Nam, không phụ thuộc cài đặt tài khoản
Ngay.bayGio = () => Utilities.formatDate(new Date(), MUI_GIO, "yyyy-MM-dd'T'HH:mm");
Ngay.nay = () => Ngay.bayGio().slice(0, 10);
Ngay.thang = (lui = 0) => Ngay.themThang(Ngay.nay().slice(0, 7), lui);

// Kiểu cột: s chữ, n số, b có/không, j dữ liệu gộp, x chỉ để xem (máy tự ghi, không đọc lại)
const BANG = {
  lop: ['Lop', { id: 's', ten: 's', lich: 'j', hocPhi: 'n', mau: 'n', nghi: 's' }],
  hs: ['HocSinh', { id: 's', ten: 's', truong: 's', taiKhoan: 's', sdtPH: 's', pin: 's', ghiChu: 's', nghi: 's' }],
  ghiDanh: ['GhiDanh', { id: 's', hs: 's', lop: 's', mucRieng: 'n', lyDoMuc: 's', tenHS: 'x', tenLop: 'x', nghi: 's' }],
  buoi: ['BuoiHoc', { id: 's', lop: 's', ngay: 's', gio: 's', den: 's', noiDung: 's', diemDanh: 'j', nhanXet: 'j', tenLop: 'x' }],
  bai: ['BaiTap', { id: 's', ten: 's', lop: 'j', bo: 'j', de: 's', tep: 's', loai: 's', file: 's', cauTruc: 'j', diem: 'j', thang: 's', dapAn: 'j', giao: 's', han: 's', soLan: 'n', hienDapAn: 's', nopTre: 'b', goc: 's' }],
  nop: ['BaiNop', { id: 's', bai: 's', hs: 's', luc: 's', lan: 'n', traLoi: 'j', diemTL: 'j', net: 'j', loiPhe: 's', ma: 's', tenHS: 'x' }],
  thu: ['KhoanThu', { id: 's', thang: 's', hs: 's', lop: 's', goc: 'n', soTien: 'n', lyDo: 's', tenHS: 'x', tenLop: 'x' }],
  dieuChinh: ['ThuThemGiamTru', { id: 's', thang: 's', hs: 's', ten: 's', soTien: 'n', dk: 's', dot: 's', lop: 's', tenHS: 'x' }],
  dinhKy: ['HangThang', { id: 's', hs: 's', ten: 's', soTien: 'n', tu: 's', tenHS: 'x' }],
  dong: ['DaDong', { id: 's', hs: 's', ngay: 's', soTien: 'n', cach: 's', tenHS: 'x' }],
  tk: ['TaiKhoan', { id: 's', vai: 's', ten: 's', taiKhoan: 's', muoi: 's', bam: 's', tuDoi: 's' }],
  tep: ['Tep', { id: 's', loai: 's', hs: 's', bai: 's', drive: 's', ten: 's', mime: 's', luc: 's' }],
};
const CHINH = ['lop', 'hs', 'ghiDanh', 'buoi', 'bai', 'nop', 'thu', 'dieuChinh', 'dinhKy', 'dong'];

class Loi_ { constructor(chu, ma) { this.chu = chu; this.ma = ma || 'loi'; } }
const tuChoi_ = (chu, ma) => { throw new Loi_(chu, ma); };

/* ---------- Đọc, ghi Sheets ---------- */
let NHO_ = {}, SS_ = null;
const cai_ = () => PropertiesService.getScriptProperties();
function ss_() { if (!SS_) { const id = cai_().getProperty('SHEET'); if (!id) tuChoi_('Máy chủ chưa cài đặt. Hãy chạy hàm caiDat trước.'); SS_ = SpreadsheetApp.openById(id); } return SS_; }
const trang_ = t => ss_().getSheetByName(BANG[t][0]);

function vaoO_(v, k) {
  if (k === 'n') return v == null || v === '' ? '' : Number(v);
  if (k === 'b') return v ? 'co' : '';
  let s = v == null ? '' : k === 'j' ? JSON.stringify(v) : String(v);
  if (s.length > 49000) tuChoi_('Một mục có quá nhiều dữ liệu để lưu vào Google Sheets. Hãy xóa bớt nét bút hoặc rút ngắn nội dung.', 'daiQua');
  return /^[=+\-@']/.test(s) ? '\u200B' + s : s; // không để Sheets hiểu nhầm là công thức
}
function raO_(v, k, cot) {
  if (Object.prototype.toString.call(v) === '[object Date]') v = Utilities.formatDate(v, MUI_GIO, /^(thang|tu)$/.test(cot) ? 'yyyy-MM' : /^(gio|den)$/.test(cot) ? 'HH:mm' : /^(han|luc)$/.test(cot) ? "yyyy-MM-dd'T'HH:mm" : 'yyyy-MM-dd');
  if (k === 'n') return v === '' || v == null ? null : Number(v);
  if (k === 'b') return v === 'co' || v === true;
  const s = String(v == null ? '' : v).replace(/^\u200B/, '');
  return k === 'j' ? (s ? JSON.parse(s) : null) : s;
}
// Trả về { ds, hang }: các dòng và số thứ tự dòng trong trang tính
function doc_(t) {
  if (NHO_[t]) return NHO_[t];
  const cot = Object.entries(BANG[t][1]), v = trang_(t).getDataRange().getValues(), ds = [], hang = {};
  for (let i = 1; i < v.length; i++) {
    if (v[i][0] === '') continue;
    const o = {}; cot.forEach(([c, k], j) => { if (k !== 'x') o[c] = raO_(v[i][j], k, c); });
    ds.push(o); hang[o.id] = i + 1;
  }
  return (NHO_[t] = { ds, hang });
}
const tim_ = (t, id) => doc_(t).ds.find(x => x.id === id);
const thanhHang_ = (t, o) => Object.entries(BANG[t][1]).map(([c, k]) => {
  if (k !== 'x') return vaoO_(o[c], k);
  const x = c === 'tenHS' ? tim_('hs', o.hs) : tim_('lop', o.lop); return vaoO_(x ? x.ten : '', 's');
});
const dinhDang_ = t => Object.values(BANG[t][1]).map(k => k === 'n' ? '#,##0' : '@');
function ghiVung_(t, hang, ds) {
  const sh = trang_(t), het = hang + ds.length - 1;
  if (het > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), het - sh.getMaxRows() + 200);
  // Bảng tạo từ bản cũ còn thiếu cột mới: bổ sung tiêu đề
  if (sh.getLastColumn() < Object.keys(BANG[t][1]).length) sh.getRange(1, 1, 1, Object.keys(BANG[t][1]).length).setValues([Object.keys(BANG[t][1])]);
  const o = ds.map(x => thanhHang_(t, x)), dd = dinhDang_(t), v = sh.getRange(hang, 1, ds.length, dd.length);
  v.setNumberFormats(ds.map(() => dd)); v.setValues(o);
}
// sua: các dòng thêm hoặc đổi; xoa: các id cần bỏ
function ghi_(t, sua, xoa) {
  const d = doc_(t), moi = []; xoa = xoa || [];
  // Nhiều dòng một lúc: ghi lại cả trang cho nhanh, thay vì từng dòng
  if (xoa.length + sua.filter(o => d.hang[o.id]).length > 8) {
    const bo = {}, thay = {}, sh = trang_(t), cu = sh.getLastRow(); xoa.forEach(id => { bo[id] = true; }); sua.forEach(o => { thay[o.id] = o; });
    const ds = d.ds.filter(o => !bo[o.id]).map(o => thay[o.id] || o).concat(sua.filter(o => !d.hang[o.id]));
    if (ds.length) ghiVung_(t, 2, ds);
    if (cu > ds.length + 1) sh.getRange(ds.length + 2, 1, cu - ds.length - 1, sh.getLastColumn()).clearContent();
    delete NHO_[t]; return;
  }
  sua.forEach(o => { if (d.hang[o.id]) ghiVung_(t, d.hang[o.id], [o]); else moi.push(o); });
  if (moi.length) ghiVung_(t, trang_(t).getLastRow() + 1, moi);
  xoa.map(id => d.hang[id]).filter(Boolean).sort((a, b) => b - a).forEach(h => trang_(t).deleteRow(h));
  delete NHO_[t];
}
function napS_(ten) { S = { nop: [], thu: [], dieuChinh: [], dinhKy: [], dong: [], buoi: [] }; ten.forEach(t => { S[t] = doc_(t).ds; }); }
// Mọi việc ghi xếp hàng, tránh hai người ghi đè nhau
function khoa_(f) {
  const k = LockService.getScriptLock();
  if (!k.tryLock(25000)) tuChoi_('Máy chủ đang bận, vui lòng thử lại.', 'ban');
  try { NHO_ = {}; const r = f(); SpreadsheetApp.flush(); return r; } finally { k.releaseLock(); }
}

/* ---------- Mật khẩu và phiên đăng nhập ---------- */
const KY_TU = 'abcdefghjkmnpqrstuvwxyz23456789';
function ngauNhien_(n) {
  let s = '';
  while (s.length < n) Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid()).forEach(b => { b &= 255; if (b < 248 && s.length < n) s += KY_TU[b % 31]; });
  return s;
}
function bam_(mk, muoi) { let x = muoi + mk; for (let i = 0; i < 200; i++) x = Utilities.base64Encode(Utilities.computeHmacSha256Signature(x, muoi)); return x; }
const ky_ = s => Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, cai_().getProperty('BI_MAT')));
function datMK_(id, vai, ten, taiKhoan, mk) { const muoi = ngauNhien_(16); return { id, vai, ten, taiKhoan, muoi, bam: bam_(mk, muoi) }; }
// Mã PIN phụ huynh tự đặt nằm ở bảng TaiKhoan, đã băm; cột pin của học sinh luôn là mã giáo viên cấp
const maTK_ = (vai, id) => vai === 'ph' ? 'ph-' + id : id;
// Cột tuDoi ghi lúc người dùng tự đổi. Còn trống nghĩa là vẫn dùng mật khẩu giáo viên cấp
const phaiDoi_ = (vai, id) => { if (vai === 'gv') return false; const t = tim_('tk', maTK_(vai, id)); return !t || !t.tuDoi; };
// Đổi mật khẩu hoặc mã PIN là mọi phiên cũ hết hiệu lực
function vanTay_(vai, id) {
  if (vai === 'ph') { const h = tim_('hs', id), r = h && tim_('tk', maTK_('ph', id)); if (r) return ky_(r.bam).slice(0, 12); return h && h.pin ? ky_('pin' + h.pin).slice(0, 12) : ''; }
  const t = doc_('tk').ds.find(x => x.id === id && x.vai === vai); return t ? ky_(t.bam).slice(0, 12) : '';
}
function taoPhien_(vai, id, ten, taiKhoan) {
  const p = Utilities.base64EncodeWebSafe(JSON.stringify({ vai, id, v: vanTay_(vai, id), het: Date.now() + (vai === 'gv' ? 7 : 60) * 864e5 }));
  return { the: p + '.' + ky_(p), vai, id, ten, taiKhoan, doiMK: phaiDoi_(vai, id) };
}
function xemPhien_(the) {
  const sai = () => tuChoi_('Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.', 'phien'), [p, k] = String(the || '').split('.');
  if (!p || !k || ky_(p) !== k) sai();
  const d = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p)).getDataAsString());
  const v = vanTay_(d.vai, d.id);
  if (d.het < Date.now() || !v || v !== d.v) sai();
  return d;
}
// Sai 5 lần thì khóa 15 phút
function demSai_(khoa) { const c = CacheService.getScriptCache(), n = Number(c.get(khoa) || 0); if (n >= 5) tuChoi_('Nhập sai quá 5 lần. Vui lòng thử lại sau 15 phút.', 'khoa'); return () => c.put(khoa, String(n + 1), 900); }

/* ---------- Các việc giao diện gọi tới ---------- */
const VIEC = {
  dangNhap(d) {
    const ten = String(d.taiKhoan || '').trim().toLowerCase(), mk = String(d.matKhau || '').trim(), ph = d.vai === 'ph';
    const sai = demSai_('sai:' + (ph ? 'ph:' : '') + ten.slice(0, 60));
    if (ph) {
      const h = doc_('hs').ds.find(x => x.taiKhoan === ten);
      const r = h && tim_('tk', maTK_('ph', h.id));
      if (!h || (r ? bam_(mk, r.muoi) !== r.bam : !h.pin || h.pin !== mk)) { sai(); tuChoi_('Mã học sinh hoặc mã PIN chưa đúng.', 'sai'); }
      return taoPhien_('ph', h.id, h.ten, ten);
    }
    const t = doc_('tk').ds.find(x => x.taiKhoan === ten && x.vai !== 'ph');
    if (!t || bam_(mk, t.muoi) !== t.bam) { sai(); tuChoi_('Tài khoản hoặc mật khẩu chưa đúng.', 'sai'); }
    return taoPhien_(t.vai, t.id, t.ten, ten);
  },

  tai(d, p) { return p.vai === 'gv' ? goiGV_() : goiNha_(p.id, p.vai === 'ph'); },

  // Giáo viên lưu thay đổi: mỗi thao tác là { t: bảng, id, v: các cột đổi } hoặc { t, id, xoa: 1 }
  ghi(d, p) {
    chiGV_(p);
    return khoa_(() => {
      const bo = [];
      CHINH.forEach(t => {
        const cua = (d.ops || []).filter(o => o.t === t && o.id); if (!cua.length) return;
        const cot = BANG[t][1], sua = [], xoa = [], pinMoi = [];
        cua.forEach(o => {
          const cu = tim_(t, o.id);
          if (o.xoa) { if (cu) xoa.push(o.id); return; }
          // Bài nộp: giáo viên chỉ được chấm, và chỉ chấm đúng lần nộp đang xem
          if (t === 'nop' && (!cu || cu.lan !== o.lan)) return void bo.push(o.id);
          const x = Object.assign({ id: o.id }, cu);
          Object.keys(o.v || {}).forEach(c => { if (cot[c] && cot[c] !== 'x' && c !== 'id' && (t !== 'nop' || ['diemTL', 'net', 'loiPhe'].includes(c))) x[c] = o.v[c]; });
          if (t === 'hs' && cu && cu.pin !== x.pin) pinMoi.push(x.id);
          sua.push(x);
        });
        ghi_(t, sua, xoa);
        if (t === 'hs') dongBoTK_(sua, xoa, pinMoi);
      });
      // Bài vừa nộp trong lúc giáo viên xóa học sinh
      const hsXoa = (d.ops || []).filter(o => o.t === 'hs' && o.xoa).map(o => o.id);
      if (hsXoa.length) ghi_('nop', [], doc_('nop').ds.filter(n => hsXoa.includes(n.hs)).map(n => n.id));
      return { bo };
    });
  },

  nopBai(d, p) {
    if (p.vai !== 'hs') tuChoi_('Chỉ học sinh được nộp bài.');
    return khoa_(() => {
      napS_(['lop', 'hs', 'ghiDanh', 'bai', 'nop']);
      const b = duocLam_(d.bai, p.id), cu = Kho.nop(b.id, p.id);
      if (cu && d.ma && cu.ma === d.ma) return goiNha_(p.id, false); // gửi lại do mạng chập chờn
      if (cu && cu.lan >= b.soLan) tuChoi_('Em đã dùng hết số lần nộp của bài này.');
      const n = { id: cu ? cu.id : Kho.id('n'), bai: b.id, hs: p.id, luc: Ngay.bayGio(), lan: cu ? cu.lan + 1 : 1, traLoi: sachTraLoi_(d.traLoi || {}, b, p.id), diemTL: Array(b.cauTruc.tl).fill(null), net: {}, loiPhe: '', ma: String(d.ma || '').slice(0, 40) };
      ghi_('nop', [n]);
      return Object.assign(goiNha_(p.id, false), { moi: n.id });
    });
  },

  // Tải tệp lên Drive. Giáo viên: đề. Học sinh: ảnh bài làm.
  taiLen(d, p) {
    if (p.vai === 'ph') tuChoi_('Phụ huynh chỉ xem.');
    const by = Utilities.base64Decode(String(d.b64 || '')), mime = kieuTep_(by), gv = p.vai === 'gv';
    if (!mime || (!gv && mime === 'application/pdf')) tuChoi_(gv ? 'Chỉ nhận file PDF hoặc ảnh JPG, PNG.' : 'Chỉ nhận ảnh JPG hoặc PNG.');
    if (by.length > (gv ? 15e6 : 5e6)) tuChoi_('Tệp quá lớn.');
    let ten = String(d.ten || 'de').replace(/[\\/:*?"<>|\n]/g, ' ').slice(0, 100), noi = ['Đề bài'], bai = '';
    if (!gv) {
      napS_(['lop', 'hs', 'ghiDanh', 'bai', 'nop']);
      const b = duocLam_(d.bai, p.id), lop = b.lop.find(l => Kho.ghi(p.id, l));
      if (doc_('tep').ds.filter(x => x.hs === p.id && x.bai === b.id).length >= 40) tuChoi_('Em đã gửi quá nhiều ảnh cho bài này. Hãy báo giáo viên.');
      bai = b.id; noi = ['Bài làm', Kho.lop(lop).ten, b.ten + ' (' + b.id + ')']; ten = Kho.hs(p.id).ten + ' - ' + Ngay.bayGio().replace(/[T:]/g, ' ') + (mime === 'image/png' ? '.png' : '.jpg');
    }
    return khoa_(() => {
      const f = thuMuc_(noi).createFile(Utilities.newBlob(by, mime, ten)), id = 'g' + ngauNhien_(20);
      ghi_('tep', [{ id, loai: gv ? 'de' : 'anh', hs: gv ? '' : p.id, bai, drive: f.getId(), ten, mime, luc: Ngay.bayGio() }]);
      return { id };
    });
  },

  taiVe(d, p) {
    const t = tim_('tep', String(d.id || '')), cam = () => tuChoi_('Không tìm thấy tệp này.');
    if (!t) cam();
    if (p.vai !== 'gv') {
      if (t.loai === 'anh') { if (t.hs !== p.id) cam(); }
      else { napS_(['lop', 'hs', 'ghiDanh', 'bai', 'nop']); if (!S.bai.some(b => b.tep === t.id && Kho.duocGiao(b, p.id))) cam(); }
    }
    return { b64: Utilities.base64Encode(DriveApp.getFileById(t.drive).getBlob().getBytes()), mime: t.mime };
  },

  // Cấp mật khẩu mới cho học sinh; chỉ hiện một lần cho giáo viên
  capMK(d, p) {
    chiGV_(p);
    return khoa_(() => {
      const ra = [], sua = [];
      [...new Set(d.hs || [])].forEach(id => { const h = tim_('hs', id); if (!h) return; const mk = ngauNhien_(6); sua.push(datMK_(id, 'hs', h.ten, h.taiKhoan, mk)); ra.push({ id, mk }); });
      ghi_('tk', sua); return { ds: ra };
    });
  },

  doiMK(d, p) {
    const ph = p.vai === 'ph', moi = String(d.moi || '').trim(), it = p.vai === 'gv' ? 8 : 6;
    if (ph && !/^\d{6}$/.test(moi)) tuChoi_('Mã PIN mới phải đủ 6 số.');
    if (ph && (/^(\d)\1{5}$/.test(moi) || ['123456', '654321'].includes(moi))) tuChoi_('Mã PIN này quá dễ đoán. Hãy chọn mã khác.');
    if (moi.length < it) tuChoi_('Mật khẩu mới cần ít nhất ' + it + ' ký tự.');
    return khoa_(() => {
      xemPhien_(d.the); // vừa chờ xếp hàng, mật khẩu có thể đã được cấp lại
      const id = maTK_(p.vai, p.id), h = p.vai === 'gv' ? null : tim_('hs', p.id), t = tim_('tk', id) || { id, vai: 'ph', ten: h.ten, taiKhoan: h.taiKhoan };
      const la = mk => t.bam ? bam_(mk, t.muoi) === t.bam : h.pin === mk;
      // Lần đầu vừa đăng nhập bằng mật khẩu được cấp nên không hỏi lại
      if (!phaiDoi_(p.vai, p.id)) { const sai = demSai_('doi:' + id); if (!la(String(d.cu || '').trim())) { sai(); tuChoi_(ph ? 'Mã PIN hiện tại chưa đúng.' : 'Mật khẩu hiện tại chưa đúng.', 'sai'); } }
      if (la(moi) || (ph && h.pin === moi)) tuChoi_(ph ? 'Mã PIN mới phải khác mã giáo viên cấp và mã đang dùng.' : 'Mật khẩu mới phải khác mật khẩu đang dùng.');
      ghi_('tk', [Object.assign(datMK_(id, p.vai, t.ten, t.taiKhoan, moi), { tuDoi: Ngay.bayGio() })]);
      return taoPhien_(p.vai, p.id, t.ten, t.taiKhoan);
    });
  },
};
// Tài khoản đăng nhập đi theo học sinh: đổi tên, đổi tài khoản, xóa. Giáo viên cấp PIN mới thì bỏ PIN phụ huynh tự đặt
function dongBoTK_(sua, xoa, pinMoi) {
  const tk = doc_('tk').ds.filter(t => t.vai !== 'gv'), doi = [], boPH = xoa.concat(pinMoi).map(id => maTK_('ph', id));
  sua.forEach(h => tk.forEach(t => { if ((t.id === h.id || t.id === maTK_('ph', h.id)) && !boPH.includes(t.id) && (t.ten !== h.ten || t.taiKhoan !== h.taiKhoan)) doi.push(Object.assign({}, t, { ten: h.ten, taiKhoan: h.taiKhoan })); }));
  const bo = tk.filter(t => xoa.includes(t.id) || boPH.includes(t.id)).map(t => t.id);
  if (doi.length || bo.length) ghi_('tk', doi, bo);
}
const chiGV_ = p => { if (p.vai !== 'gv') tuChoi_('Bạn không có quyền làm việc này.', 'quyen'); };

// Bài đang mở và đúng là giao cho em này
function duocLam_(id, hs) {
  const b = S.bai.find(x => x.id === id);
  if (!b || !Kho.duocGiao(b, hs)) tuChoi_('Bài này không giao cho em.');
  if (Kho.hetHan(b) && !b.nopTre) tuChoi_('Bài đã hết hạn nộp.', 'hetHan');
  return b;
}
// Chỉ giữ đúng những ô có trong phiếu
function sachTraLoi_(t, b, hs) {
  const c = b.cauTruc, day = (n, f) => Array.from({ length: n }, (_, i) => f(i)), o = (a, i) => Array.isArray(a) ? a[i] : undefined, mot = (v, ds) => ds.includes(v) ? v : '';
  const anh = c.tl && Array.isArray(t.anh) ? t.anh.slice(0, 10).map(a => {
    if (a && a.mau && a.mau === b.de) return { mau: b.de, sai: false };
    const x = a && tim_('tep', String(a.tep)); return x && x.loai === 'anh' && x.hs === hs && x.bai === b.id ? { tep: x.id } : null;
  }).filter(Boolean) : [];
  return { tn: day(c.tn, i => mot(o(t.tn, i), ['A', 'B', 'C', 'D'])), ds: day(c.ds, i => day(4, j => mot(o(o(t.ds, i), j), ['Đ', 'S']))), tln: day(c.tln, i => String(o(t.tln, i) || '').slice(0, 40)), anh };
}
// Nhìn vào nội dung tệp, không tin phần mở rộng
function kieuTep_(b) {
  const h = b.slice(0, 5).map(x => (x & 255).toString(16).padStart(2, '0')).join('');
  return h.startsWith('ffd8ff') ? 'image/jpeg' : h.startsWith('89504e47') ? 'image/png' : h === '255044462d' ? 'application/pdf' : '';
}

function goiGV_() {
  const r = {}; CHINH.forEach(t => { r[t] = doc_(t).ds; });
  const co = {}; doc_('tk').ds.forEach(t => { co[t.id] = true; });
  r.hs = r.hs.map(h => Object.assign({}, h, { coMK: !!co[h.id], pinRieng: !!co[maTK_('ph', h.id)] }));
  return { du: r, ban: PHIEN_BAN };
}
// Gói dữ liệu của riêng một em. Học sinh không nhận đáp án khi chưa được phép; phụ huynh nhận thêm chuyên cần và học phí.
function goiNha_(hs, ph) {
  napS_(['lop', 'hs', 'ghiDanh', 'bai', 'nop'].concat(ph ? ['buoi', 'thu', 'dieuChinh', 'dinhKy', 'dong'] : []));
  const h = Kho.hs(hs), ghi = S.ghiDanh.filter(g => g.hs === hs), lopCo = ghi.map(g => g.lop), cua = a => a.filter(x => x.hs === hs);
  // Khoản thu cũ có thể thuộc lớp em đã nghỉ, vẫn cần tên lớp
  const lopXem = ph ? lopCo.concat(cua(S.thu).map(k => k.lop)) : lopCo;
  const nop = cua(S.nop).filter(n => Kho.bai(n.bai)), daNop = {};
  nop.forEach(n => { daNop[n.bai] = true; });
  const bai = S.bai.filter(b => Kho.duocGiao(b, hs)).map(b => {
    const mo = !ph && !!daNop[b.id] && Kho.xemDapAn(b), c = b.cauTruc, trong = n => Array(n).fill('');
    return Object.assign({}, b, { bo: null, goc: '', mo, lop: b.lop.filter(l => lopCo.includes(l)), dapAn: mo ? b.dapAn : { tn: trong(c.tn), ds: trong(c.ds).map(() => trong(4)), tln: trong(c.tln) } });
  });
  const duoc = {}; bai.forEach(b => { duoc[b.id] = b; });
  const nopRa = nop.filter(n => duoc[n.bai]).map(n => {
    const k = Cham.cham(Kho.bai(n.bai), n.traLoi, n.diemTL || []), mo = duoc[n.bai].mo;
    if (!mo) { k.tn = []; k.ds = []; k.tln = []; }
    return { id: n.id, bai: n.bai, hs, luc: n.luc, lan: n.lan, traLoi: ph ? {} : n.traLoi, diemTL: [], net: k.choCham || ph ? {} : n.net || {}, loiPhe: k.choCham ? '' : n.loiPhe, kq: k };
  });
  const mot = m => m && m[hs] ? { [hs]: m[hs] } : {};
  return { du: {
    lop: S.lop.filter(l => lopXem.includes(l.id)).map(l => Object.assign({}, l, ph ? {} : { hocPhi: 0 })),
    hs: [{ id: h.id, ten: h.ten, truong: h.truong, taiKhoan: h.taiKhoan, nghi: h.nghi }],
    ghiDanh: ghi.map(g => ph ? g : { id: g.id, hs: g.hs, lop: g.lop, mucRieng: null, lyDoMuc: '', nghi: g.nghi }),
    buoi: ph ? S.buoi.filter(b => lopXem.includes(b.lop)).map(b => Object.assign({}, b, { diemDanh: mot(b.diemDanh), nhanXet: mot(b.nhanXet) })) : [],
    bai, nop: nopRa, thu: ph ? cua(S.thu) : [], dieuChinh: ph ? cua(S.dieuChinh) : [], dinhKy: ph ? cua(S.dinhKy) : [], dong: ph ? cua(S.dong) : [],
  } };
}

/* ---------- Drive ---------- */
function thuMuc_(ten) {
  const nho = cai_(), khoa = 'TM:' + ten.join('/').slice(-200), id = nho.getProperty(khoa);
  if (id) try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* thư mục đã bị xóa: tạo lại */ }
  let f = DriveApp.getFolderById(nho.getProperty('THU_MUC'));
  ten.forEach(t => { const co = f.getFoldersByName(t); f = co.hasNext() ? co.next() : f.createFolder(t); });
  nho.setProperty(khoa, f.getId()); return f;
}

/* ---------- Cửa vào ---------- */
function doPost(e) {
  let r; NHO_ = {}; S = null;
  try {
    const d = JSON.parse(e.postData.contents), f = Object.prototype.hasOwnProperty.call(VIEC, d.viec) && VIEC[d.viec];
    if (!f) tuChoi_('Không có việc này.');
    const p = d.viec === 'dangNhap' ? null : xemPhien_(d.the);
    if (p && d.viec !== 'doiMK' && phaiDoi_(p.vai, p.id)) tuChoi_('Cần đổi ' + (p.vai === 'ph' ? 'mã PIN' : 'mật khẩu') + ' được cấp trước khi dùng tiếp. Hãy tải lại trang.', 'doiMK');
    r = { ok: true, kq: f(d, p) };
  } catch (x) {
    if (!(x instanceof Loi_)) console.error(x && x.stack || x);
    r = { ok: false, loi: x instanceof Loi_ ? x.chu : 'Máy chủ gặp lỗi. Vui lòng thử lại.', ma: x instanceof Loi_ ? x.ma : 'may' };
  }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('Máy chủ Sổ lớp đang chạy, bản ' + PHIEN_BAN + '.'); }

/* ---------- Cài đặt, chạy tay ---------- */
function caiDat_() {
  const p = cai_();
  if (p.getProperty('SHEET')) { Logger.log('Đã cài đặt từ trước, không làm gì thêm. Bảng dữ liệu: ' + ss_().getUrl()); return; }
  const tm = DriveApp.createFolder('Sổ lớp'), ss = SpreadsheetApp.create('Sổ lớp - Dữ liệu');
  DriveApp.getFileById(ss.getId()).moveTo(tm); ss.setSpreadsheetTimeZone(MUI_GIO);
  Object.keys(BANG).forEach(t => {
    const [ten, cot] = BANG[t], k = Object.keys(cot), sh = ss.insertSheet(ten);
    sh.getRange(1, 1, sh.getMaxRows(), k.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, k.length).setValues([k]).setFontWeight('bold'); sh.setFrozenRows(1);
    sh.protect().setDescription('Web tự ghi vào đây. Sửa tay có thể làm hỏng dữ liệu.').setWarningOnly(true);
  });
  ss.getSheets().filter(s => !Object.values(BANG).some(b => b[0] === s.getName())).forEach(s => ss.deleteSheet(s));
  p.setProperties({ THU_MUC: tm.getId(), BI_MAT: ngauNhien_(48), SHEET: ss.getId() });
  SS_ = ss; NHO_ = {};
  const mk = ngauNhien_(10), mkHS = ngauNhien_(6), d = taoDuLieu(), khoi = d.hs.find(h => h.taiKhoan === 'khoinm');
  khoi.pin = String(100000 + parseInt(Utilities.getUuid().slice(0, 7), 16) % 900000);
  CHINH.forEach(t => ghi_(t, d[t]));
  ghi_('tk', [datMK_('gv1', 'gv', 'Giáo viên', 'giaovien', mk), datMK_(khoi.id, 'hs', khoi.ten, khoi.taiKhoan, mkHS)]);
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('moiNgay').timeBased().everyDays(1).atHour(1).inTimezone(MUI_GIO).create();
  Logger.log(['CÀI ĐẶT XONG. Ghi lại các dòng dưới đây:', 'Giáo viên: giaovien / ' + mk, 'Học sinh mẫu: khoinm / ' + mkHS, 'Phụ huynh mẫu: khoinm / PIN ' + khoi.pin, 'Bảng dữ liệu: ' + ss.getUrl()].join('\n'));
}
function datLaiMatKhauGiaoVien() {
  const mk = ngauNhien_(10); khoa_(() => ghi_('tk', [datMK_('gv1', 'gv', 'Giáo viên', 'giaovien', mk)]));
  Logger.log('Mật khẩu mới của giaovien: ' + mk);
}
// Khi bắt đầu dùng thật: sao lưu rồi xóa mọi lớp, học sinh, bài, học phí. Giữ tài khoản giáo viên.
function xoaDuLieuGia() {
  const ten = saoLuu_('truoc-khi-xoa');
  khoa_(() => { CHINH.concat('tk', 'tep').forEach(t => { const giu = t === 'tk' ? doc_(t).ds.filter(x => x.vai === 'gv') : [], sh = trang_(t), n = sh.getLastRow(); if (n > 1) sh.getRange(2, 1, n - 1, sh.getLastColumn()).clearContent(); delete NHO_[t]; if (giu.length) ghi_(t, giu); }); });
  Logger.log('Đã xóa dữ liệu giả. Bản sao lưu: ' + ten + ' trong thư mục Sổ lớp / Sao lưu.');
}
// Tự chạy lúc 1 giờ sáng: tạo khoản thu đầu tháng, lịch học 2 tuần tới, sao lưu
function moiNgay() {
  saoLuu_('');
  khoa_(() => {
    napS_(CHINH); const can = ['thu', 'dieuChinh', 'buoi'], cu = can.map(t => S[t].length);
    can.forEach(t => { S[t] = S[t].slice(); }); Kho.chuanBi();
    can.forEach((t, i) => ghi_(t, S[t].slice(cu[i])));
  });
}
function saoLuu_(them) {
  const tm = thuMuc_(['Sao lưu']), ten = 'Sổ lớp ' + Ngay.bayGio().replace(/[T:]/g, '-') + (them ? ' ' + them : '');
  DriveApp.getFileById(cai_().getProperty('SHEET')).makeCopy(ten, tm);
  const ds = [], it = tm.getFiles(); while (it.hasNext()) ds.push(it.next());
  // Giữ 30 bản hằng ngày gần nhất; bản "trước khi xóa" giữ mãi
  ds.filter(f => /^Sổ lớp [\d-]+$/.test(f.getName())).sort((a, b) => a.getName() < b.getName() ? 1 : -1).slice(30).forEach(f => f.setTrashed(true));
  return ten;
}
