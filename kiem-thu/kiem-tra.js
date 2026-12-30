// Kiểm tra máy chủ: quyền, đáp án, nộp bài, học phí. Chạy: node kiem-thu/kiem-tra.js
const a = require('assert'), M = require('./may-chu-gia.js');
M.chay('caiDat()'); const nk = M.nhatKy.join('\n'), lay = r => nk.match(r)[1];
const goi = (viec, d) => M.goi({ viec, ...d }), duoc = (v, d) => { const r = goi(v, d); a(r.ok, v + ': ' + r.loi); return r.kq; }, cam = (v, d, ma) => { const r = goi(v, d); a(!r.ok, v + ' phải bị từ chối'); if (ma) a.equal(r.ma, ma, r.loi); return r; };
const gv = duoc('dangNhap', { taiKhoan: 'giaovien', matKhau: lay(/giaovien \/ (\S+)/) }).the, hs0 = duoc('dangNhap', { taiKhoan: 'KhoiNM ', matKhau: lay(/mẫu: khoinm \/ (\w+)\n/) }).the, pinK = lay(/PIN (\d+)/), ph0 = duoc('dangNhap', { vai: 'ph', taiKhoan: 'khoinm', matKhau: pinK }).the;
// Lần đầu: chưa đổi thì không làm được gì; đổi xong phiên cũ và mật khẩu được cấp hết tác dụng
const mkK = lay(/mẫu: khoinm \/ (\w+)\n/); for (const the of [hs0, ph0]) for (const v of ['tai', 'taiVe', 'nopBai', 'taiLen']) cam(v, { the }, 'doiMK');
cam('doiMK', { the: hs0, moi: mkK }); cam('doiMK', { the: hs0, moi: 'abc' }); for (const moi of [pinK, '12345', 'abcdef', '111111', '123456']) cam('doiMK', { the: ph0, moi });
const dHS = duoc('doiMK', { the: hs0, moi: 'khoi-rieng' }), dPH = duoc('doiMK', { the: ph0, moi: '482915' }), hs = dHS.the, ph = dPH.the; a.equal(dHS.doiMK, false); a.equal(dPH.doiMK, false); a.equal(dPH.id, 'h34');
cam('tai', { the: hs0 }, 'phien'); cam('tai', { the: ph0 }, 'phien'); cam('dangNhap', { taiKhoan: 'khoinm', matKhau: mkK }, 'sai'); cam('dangNhap', { vai: 'ph', taiKhoan: 'khoinm', matKhau: pinK }, 'sai'); cam('dangNhap', { taiKhoan: 'khoinm', matKhau: '482915' }, 'sai');
a.equal(duoc('dangNhap', { taiKhoan: 'khoinm', matKhau: 'khoi-rieng' }).doiMK, false); a.equal(duoc('dangNhap', { vai: 'ph', taiKhoan: 'khoinm', matKhau: '482915' }).doiMK, false); cam('doiMK', { the: ph, cu: pinK, moi: '737373' }, 'sai');
{ const h = duoc('tai', { the: gv }).du.hs, k = h.find(x => x.id === 'h34'); a.equal(k.pinRieng, true); a.equal(k.coMK, true); a.equal(h.filter(x => x.pinRieng).length, 1); a(!JSON.stringify(h).includes('482915')); }
// Đọc lại đúng y dữ liệu đã ghi
const du = duoc('tai', { the: gv }).du, mau = M.chay('JSON.stringify(taoDuLieu())'), m = JSON.parse(mau);
for (const t of ['buoi', 'thu', 'dong']) a.deepEqual(du[t], m[t], t);
for (const t of ['lop', 'ghiDanh']) a.deepEqual(du[t], m[t].map(x => ({ ...x, nghi: '' })), t);
a.equal(du.nop.length, m.nop.length); a.deepEqual(du.nop[0].traLoi, m.nop[0].traLoi); a.deepEqual(du.bai[18].dapAn, m.bai[18].dapAn);
// Không phiên, phiên giả, sai quyền
cam('tai', {}, 'phien'); cam('tai', { the: hs.replace(/.$/, c => c === 'A' ? 'B' : 'A') + 'x' }, 'phien'); cam('constructor', { the: gv });
for (const the of [hs, ph]) { cam('ghi', { the, ops: [{ t: 'dong', id: 'x', v: { hs: 'h34', soTien: 1 } }] }, 'quyen'); cam('capMK', { the, hs: ['h1'] }, 'quyen'); }
cam('nopBai', { the: ph, bai: 'b17' });
// Học sinh: không lộ đáp án, không thấy em khác
const h = duoc('tai', { the: hs }).du, chu = JSON.stringify(h), b17 = h.bai.find(b => b.id === 'b17');
a.deepEqual(b17.dapAn.tn, ['', '', '', '', '', '']); a.equal(b17.mo, false); a.equal(h.hs.length, 1); a(!('pin' in h.hs[0]) && !('ghiChu' in h.hs[0]) && !('sdtPH' in h.hs[0]));
a(h.nop.every(n => n.hs === 'h34')); a.equal(h.thu.length + h.dong.length + h.buoi.length, 0); a(!chu.includes(pinK)); a(h.bai.every(b => b.bo === null));
const p = duoc('tai', { the: ph }).du; a(p.bai.every(b => b.dapAn.tn.every(x => x === ''))); a(p.buoi.length > 5 && p.buoi.every(b => Object.keys(b.diemDanh).every(k => k === 'h34'))); a(p.thu.length && p.thu.every(k => k.hs === 'h34')); a(!JSON.stringify(p).includes('Tính toán nhanh'));
// Tệp
const jpg = Buffer.concat([Buffer.from('ffd8ffe000', 'hex'), Buffer.alloc(300, 7)]).toString('base64'), pdf = Buffer.from('%PDF-1.4 abc').toString('base64');
cam('taiLen', { the: hs, bai: 'b17', b64: pdf }); cam('taiLen', { the: hs, bai: 'b19', b64: jpg }); cam('taiLen', { the: hs, bai: 'b17', b64: Buffer.from('<html>').toString('base64') }); cam('taiLen', { the: ph, b64: jpg });
const anh = duoc('taiLen', { the: hs, bai: 'b17', b64: jpg }).id, de = duoc('taiLen', { the: gv, ten: 'de/1.pdf', b64: pdf }).id;
a.equal(duoc('taiVe', { the: hs, id: anh }).b64, jpg); cam('taiVe', { the: hs, id: de }); cam('taiVe', { the: ph, id: anh }.id ? { the: hs, id: 'drv1' } : {});
// Nộp bài
const dung = m.bai.find(b => b.id === 'b17').dapAn, tl = { ...dung, tn: ['A', ...dung.tn.slice(1)], anh: [{ tep: anh }, { tep: 'bậy' }] };
cam('nopBai', { the: hs, bai: 'b16', traLoi: tl }, 'hetHan'); cam('nopBai', { the: hs, bai: 'b19', traLoi: tl });
let r = duoc('nopBai', { the: hs, bai: 'b17', ma: 'm1', traLoi: { ...tl, tn: [...tl.tn, 'Z'] } }), n = r.du.nop.find(x => x.bai === 'b17');
a.equal(n.kq.tuDong, 7.5); a.equal(n.kq.choCham, true); a.equal(n.traLoi.anh.length, 1); a.equal(n.traLoi.tn.length, 6); a.deepEqual(n.kq.tn, []); a.equal(n.lan, 1);
a.equal(duoc('nopBai', { the: hs, bai: 'b17', ma: 'm1', traLoi: tl }).du.nop.find(x => x.bai === 'b17').lan, 1, 'gửi lại không tính thêm lần');
// Chấm: chỉ đúng lần nộp, chỉ cột được phép
a.deepEqual(duoc('ghi', { the: gv, ops: [{ t: 'nop', id: n.id, lan: 1, v: { diemTL: [1.5], loiPhe: '=Tốt', luc: '2000-01-01T00:00', net: { 0: [{ p: [[0.1, 0.2], [0.3, 0.4]], l: 1 }] } } }] }).bo, []);
n = duoc('tai', { the: hs }).du.nop.find(x => x.bai === 'b17'); a.equal(n.kq.tong, 9); a.equal(n.loiPhe, '=Tốt'); a(n.luc > '2020'); a.equal(n.net[0].length, 1);
duoc('nopBai', { the: hs, bai: 'b17', ma: 'm2', traLoi: tl }); a.deepEqual(duoc('ghi', { the: gv, ops: [{ t: 'nop', id: n.id, lan: 1, v: { diemTL: [2] } }] }).bo, [n.id]); cam('nopBai', { the: hs, bai: 'b17', ma: 'm3', traLoi: tl });
// Bài hiện đáp án ngay: chưa nộp thì vẫn chưa thấy
duoc('ghi', { the: gv, ops: [{ t: 'bai', id: 'moi1', v: { ...m.bai[17], id: 'sai', lop: ['l12'], bo: ['h27'], hienDapAn: 'ngay', soLan: 1, goc: 'moi1', tep: de } }] });
let q = duoc('tai', { the: hs }).du.bai.find(b => b.id === 'moi1'); a.equal(q.mo, false); a.equal(q.dapAn.tn[0], ''); a.equal(duoc('taiVe', { the: hs, id: de }).b64, pdf);
q = duoc('nopBai', { the: hs, bai: 'moi1', ma: 'z', traLoi: {} }).du.bai.find(b => b.id === 'moi1'); a.equal(q.mo, true); a.equal(q.dapAn.tn[0], 'B');
// Thêm, sửa, xóa dòng; dữ liệu dễ bị Sheets hiểu sai
duoc('ghi', { the: gv, ops: [{ t: 'hs', id: 'hm', v: { ten: '+Lê "A"', truong: '2026-12-01', taiKhoan: 'alem', sdtPH: '0900555001', pin: '012345', ghiChu: '-1' } }, { t: 'ghiDanh', id: 'hm-l9', v: { hs: 'hm', lop: 'l9', mucRieng: null, lyDoMuc: '' } }, { t: 'dong', id: 'd1', xoa: 1 }, { t: 'dong', id: 'dm', v: { hs: 'hm', ngay: '2026-12-27', soTien: 1250000, cach: 'Tiền mặt' } }] });
const d2 = duoc('tai', { the: gv }).du, hm = d2.hs.find(x => x.id === 'hm'); a.equal(hm.ten, '+Lê "A"'); a.equal(hm.truong, '2026-12-01'); a.equal(hm.pin, '012345'); a.equal(hm.sdtPH, '0900555001'); a.equal(hm.ghiChu, '-1'); a.equal(hm.coMK, false);
a(!d2.dong.some(x => x.id === 'd1')); a.equal(d2.dong.find(x => x.id === 'dm').soTien, 1250000); a.equal(d2.dong.length, m.dong.length);
// Mật khẩu: cấp mới làm phiên cũ hết hiệu lực; đổi PIN cũng vậy
const mk = duoc('capMK', { the: gv, hs: ['h34', 'hm'] }).ds; a.equal(mk.length, 2); cam('tai', { the: hs }, 'phien');
const hs2 = duoc('dangNhap', { taiKhoan: 'khoinm', matKhau: mk[0].mk }).the; cam('tai', { the: hs2 }, 'doiMK'); const hs3 = duoc('doiMK', { the: hs2, moi: 'abcdef1' }).the; cam('tai', { the: hs2 }, 'phien'); cam('doiMK', { the: hs3, cu: 'sai', moi: 'abcdef2' }, 'sai'); duoc('doiMK', { the: hs3, cu: 'abcdef1', moi: 'abcdef2' }); cam('tai', { the: hs3 }, 'phien');
duoc('ghi', { the: gv, ops: [{ t: 'hs', id: 'h34', v: { pin: '999999' } }] }); cam('tai', { the: ph }, 'phien'); a.equal(duoc('dangNhap', { vai: 'ph', taiKhoan: 'khoinm', matKhau: '999999' }).doiMK, true); a.equal(duoc('tai', { the: gv }).du.hs.find(x => x.id === 'h34').pinRieng, false);
for (const k in M.nho) delete M.nho[k];
for (let i = 0; i < 5; i++) cam('dangNhap', { vai: 'ph', taiKhoan: 'khoinm', matKhau: '000000' }, 'sai'); cam('dangNhap', { vai: 'ph', taiKhoan: 'khoinm', matKhau: '999999' }, 'khoa');
// Việc hằng ngày: đầu tháng tạo đủ khoản thu, chạy lại không trùng
const thang = M.chay('Ngay.thang()'); duoc('ghi', { the: gv, ops: [...d2.thu, ...d2.dieuChinh.map(x => ({ ...x, dc: 1 }))].filter(x => x.thang === thang).map(x => ({ t: x.dc ? 'dieuChinh' : 'thu', id: x.id, xoa: 1 })) });
M.chay('moiNgay()'); M.chay('moiNgay()'); const d3 = duoc('tai', { the: gv }).du; a.equal(d3.thu.filter(k => k.thang === thang).length, d3.ghiDanh.length); a.equal(d3.dieuChinh.filter(k => k.thang === thang).length, 1); a.equal(new Set(d3.buoi.map(b => b.id)).size, d3.buoi.length);
// Nghỉ học: bảng cũ chưa có cột, việc hằng ngày không tạo thêm, dữ liệu cũ còn nguyên
{
  M.chay("['lop','hs','ghiDanh','tk'].forEach(t => { const s = trang_(t), n = Object.keys(BANG[t][1]).length; s.o.forEach(r => { r.length = Math.min(r.length, n - 1); }); }); NHO_ = {}; 1");
  const t0 = duoc('tai', { the: gv }).du; a.equal(t0.lop[0].nghi, ''); a.equal(t0.hs.length, d3.hs.length);
  const ph1 = t0.hs.find(h => h.id === 'h1'), p10 = duoc('dangNhap', { vai: 'ph', taiKhoan: ph1.taiKhoan, matKhau: ph1.pin }).the, p1 = duoc('doiMK', { the: p10, moi: '582047' }).the, truoc = duoc('tai', { the: p1 }).du;
  const qua = M.chay("Ngay.iso(Ngay.cong(Ngay.tu(Ngay.nay()), -1))");
  duoc('ghi', { the: gv, ops: [{ t: 'hs', id: 'h1', v: { nghi: qua } }, { t: 'lop', id: 'l11', v: { nghi: qua } }, ...t0.thu.filter(k => k.thang === thang).map(k => ({ t: 'thu', id: k.id, xoa: 1 })), ...t0.buoi.filter(b => b.ngay > qua).map(b => ({ t: 'buoi', id: b.id, xoa: 1 }))] });
  a.equal(M.chay("trang_('hs').o[0].slice(-1)[0]"), 'nghi'); M.chay('moiNgay()');
  const t1 = duoc('tai', { the: gv }).du, moi = t1.thu.filter(k => k.thang === thang); a(moi.length > 0 && !moi.some(k => k.hs === 'h1' || k.lop === 'l11')); a.equal(moi.length, t1.ghiDanh.filter(g => g.hs !== 'h1' && g.lop !== 'l11').length);
  a(t1.buoi.some(b => b.ngay > qua && b.lop === 'l9') && !t1.buoi.some(b => b.ngay > qua && b.lop === 'l11'));
  const sau = duoc('tai', { the: p1 }).du; a.equal(sau.hs[0].nghi, qua); a.equal(sau.dong.length, truoc.dong.length); a.equal(sau.nop.length, truoc.nop.length); a.equal(sau.buoi.filter(b => b.diemDanh.h1).length, truoc.buoi.filter(b => b.diemDanh.h1).length);
  duoc('ghi', { the: gv, ops: [{ t: 'hs', id: 'h1', v: { nghi: '' } }] });
}
// Sửa, xóa học sinh: tài khoản đi theo, bài nộp mất theo, người khác không đổi
{
  const mk2 = duoc('capMK', { the: gv, hs: ['h34', 'h1'] }).ds; duoc('ghi', { the: gv, ops: [{ t: 'hs', id: 'h34', v: { ten: 'Khôi Mới', taiKhoan: 'khoimoi' } }] });
  cam('dangNhap', { taiKhoan: 'khoinm', matKhau: mk2[0].mk }, 'sai'); const k = duoc('dangNhap', { taiKhoan: 'khoimoi', matKhau: mk2[0].mk }); a.equal(k.ten, 'Khôi Mới');
  const tr = duoc('tai', { the: gv }); a.equal(tr.ban, '1.3'); a(tr.du.nop.some(n => n.hs === 'h34'));
  duoc('ghi', { the: gv, ops: [{ t: 'hs', id: 'h34', xoa: 1 }, ...['nop', 'thu', 'dong', 'ghiDanh'].flatMap(t => tr.du[t].filter(x => x.hs === 'h34').slice(t === 'nop' ? 1 : 0).map(x => ({ t, id: x.id, xoa: 1 })))] });
  cam('tai', { the: k.the }, 'phien'); cam('dangNhap', { taiKhoan: 'khoimoi', matKhau: mk2[0].mk }, 'sai');
  const s = duoc('tai', { the: gv }).du; for (const t of ['nop', 'thu', 'dong', 'ghiDanh']) a.deepEqual(s[t], tr.du[t].filter(x => x.hs !== 'h34'), t); a.equal(s.hs.length, tr.du.hs.length - 1); duoc('dangNhap', { taiKhoan: s.hs.find(h => h.id === 'h1').taiKhoan, matKhau: mk2[1].mk });
}
// Xóa dữ liệu giả, giữ giáo viên
M.chay('xoaDuLieuGia()'); const d4 = duoc('tai', { the: gv }).du; a.equal(Object.values(d4).reduce((s, x) => s + x.length, 0), 0); duoc('ghi', { the: gv, ops: [{ t: 'lop', id: 'la', v: { ten: 'Lớp thật', lich: [], hocPhi: 1, mau: 0 } }] }); a.equal(duoc('tai', { the: gv }).du.lop[0].ten, 'Lớp thật');
console.log('Tất cả kiểm tra đều đạt');
