// Các trang của giáo viên: tổng quan, lớp, học sinh, bài tập, chấm tự luận
const TT = { co: 'Có mặt', muon: 'Muộn', phep: 'Phép', vang: 'Vắng' };
const V = {}; // V.ten(thamSo) trả về { dau, than }

const MENU = [['gv', 'nha', 'Tổng quan'], ['gv-lop', 'lop', 'Lớp'], ['gv-hs', 'nguoi', 'Học sinh'], ['gv-bai', 'bai', 'Bài tập'], ['gv-phi', 'tien', 'Học phí']];
function khungGV(muc, { dau, than, kieu = '', lopDau = '' }) {
  return `<div class="co-menu"><header class="dau dai ${lopDau}" style="${kieu}"><div class="menu gv"><a class="ten" href="#gv">Sổ lớp</a><nav aria-label="Menu chính">${MENU.map(([h, i, t]) => `<a href="#${h}" ${h === muc ? 'aria-current="page"' : ''}>${icon(i)}<span>${t}</span></a>`).join('')}</nav><a class="nut trang vua" href="#gv-giao">Giao bài mới</a></div>${dau}</header><main class="dai">${than}</main></div>`;
}

/* ---- Tổng quan ---- */
V.tongQuan = () => {
  const nay = new Date(), dt = Ngay.cong(nay, -((nay.getDay() + 6) % 7)), homNay = Ngay.nay(), th = Ngay.thang();
  const tuan = [0, 1, 2, 3, 4, 5, 6].map(i => { const d = Ngay.cong(dt, i), n = Ngay.iso(d); return { d, n, ca: S.buoi.filter(b => b.ngay === n).sort((a, b) => a.gio.localeCompare(b.gio)) }; });
  const cho = Kho.choCham(), choBai = [...new Set(cho.map(n => n.bai))].map(Kho.bai);
  const mo = S.bai.filter(b => !Kho.hetHan(b)).sort((a, b) => a.han.localeCompare(b.han)).map(b => ({ b, thieu: Kho.nguoiLam(b).filter(h => !Kho.nop(b.id, h.id)) }));
  const no = S.hs.map(h => ({ h, con: Math.max(0, Kho.phi(h.id, th).con + Kho.noTruoc(h.id, th)) })).filter(x => x.con > 0).sort((a, b) => b.con - a.con);
  const chuaDD = S.buoi.filter(b => b.ngay === homNay && !Object.keys(b.diemDanh).length);
  const phu = [cho.length && `${cho.length} bài tự luận chờ chấm`, chuaDD.length && `${chuaDD.length} buổi hôm nay chưa điểm danh`].filter(Boolean).join(', ') || 'Không còn việc tồn';
  return {
    dau: `<div class="tieude"><div><h1>${Ngay.THU[nay.getDay()]}, ${ngayNgan(homNay)}</h1><p class="nho">${phu}</p></div></div>
    <div class="tuan">${tuan.map(({ d, n, ca }) => `<section class="ngay ${n === homNay ? 'nay' : ''}"><header>${Ngay.NGAN[d.getDay()]} <span class="so">${ngayNgan(n)}</span>${n === homNay ? '<span class="an">hôm nay</span>' : ''}</header>${ca.map(b => {
      const l = Kho.lop(b.lop), a = Object.values(b.diemDanh), co = a.filter(x => x === 'co' || x === 'muon').length;
      return `<a class="ca ${n > homNay ? 'xa' : ''}" style="${mau(l)}" href="#gv-lop-${l.id}-diemdanh" data-a="moBuoi" data-b="${b.id}"><b>${esc(l.ten)}</b><small>${b.gio}–${b.den}</small>${b.noiDung ? `<small>${esc(b.noiDung)}</small>` : ''}<span class="duoi ${a.length ? 'xong' : ''}">${a.length ? `Có mặt ${co}/${a.length}` : n > homNay ? '' : 'Điểm danh'}</span></a>`;
    }).join('')}</section>`).join('')}</div>`,
    than: `<div class="ba">
    <section><div class="dauma"><h2>Chờ chấm tự luận</h2><span class="so">${cho.length}</span></div><ul class="ds">${choBai.map(b => { const c = cho.filter(n => n.bai === b.id); return `<li><div><b>${esc(b.ten)}</b><br><small>${b.lop.map(l => esc(Kho.lop(l).ten)).join(', ')}, ${c.length} bài</small></div><a class="nut vua" href="#gv-cham-${c[0].id}">Chấm</a></li>`; }).join('') || '<li class="trong">Đã chấm hết.</li>'}</ul></section>
    <section><div class="dauma"><h2>Chưa nộp bài</h2><span class="so">${mo.reduce((s, x) => s + x.thieu.length, 0)}</span></div><ul class="ds">${mo.map(({ b, thieu }) => `<li><div><a class="hsten" href="#gv-bai-${b.id}"><b>${esc(b.ten)}</b></a><br><small>${b.lop.map(l => esc(Kho.lop(l).ten)).join(', ')}, thiếu ${thieu.length} em, ${conLai(b)}</small></div><button class="nut phu vua" data-a="nhacBai" data-b="${b.id}">Nhắc</button></li>`).join('') || '<li class="trong">Không có bài đang mở.</li>'}</ul></section>
    <section><div class="dauma"><h2>Chưa đủ học phí</h2><span class="so">${no.length} em</span></div><ul class="ds">${no.slice(0, 4).map(({ h, con }) => `<li><div><a class="hsten" href="#gv-hs-${h.id}"><b>${esc(h.ten)}</b></a><br><small>${Kho.lopCua(h.id).map(l => esc(l.ten)).join(', ') || 'Đã nghỉ'}</small></div><span class="so">${tien(con)}</span></li>`).join('')}</ul>${no.length > 4 ? `<p style="padding-top:12px"><a href="#gv-phi">Xem cả ${no.length} em</a></p>` : ''}</section></div>`,
  };
};
HD.moBuoi = ({ b }) => { S.xem.buoi = b; Kho.luu(); };
HD.nhacBai = ({ b }) => {
  b = Kho.bai(b); const thieu = Kho.nguoiLam(b).filter(h => !Kho.nop(b.id, h.id));
  hopTinNhan('Tin nhắn nhắc nộp bài', `Bài về nhà "${b.ten}" (${b.lop.map(l => Kho.lop(l).ten).join(', ')}) nộp trước ${gioNgay(b.han)}.\nCác em chưa nộp:\n${thieu.map((h, i) => `${i + 1}. ${h.ten}`).join('\n')}\nCác em vào làm bài đúng hạn nhé.`);
};

/* ---- Danh sách lớp ---- */
V.cacLop = () => ({
  dau: `<div class="tieude"><h1>Các lớp</h1><button class="nut trang" data-a="themLop">Thêm lớp</button></div>`,
  than: `<div class="bia">${Kho.lopMo().map(l => {
    const hs = Kho.siSo(l.id), tb = Kho.tb(hs.map(h => Kho.tbHS(h.id, l.id)).filter(x => x != null)), cc = hs.map(h => Kho.chuyenCan(h.id, l.id)), t = cc.reduce((s, c) => s + c.tong, 0);
    return `<a class="vo" style="${mau(l)}" href="#gv-lop-${l.id}"><div class="nhanvo"><h2>${esc(l.ten)}</h2><dl><div><dt>Sĩ số</dt><dd>${hs.length} em</dd></div><div><dt>Lịch</dt><dd>${lichChu(l)}</dd></div><div><dt>Học phí</dt><dd>${tien(l.hocPhi)}</dd></div></dl></div><div class="goc"><span>Điểm TB ${so(tb)}</span><span>${t ? `Đi học ${Math.round(cc.reduce((s, c) => s + c.co, 0) / t * 100)}%` : ''}</span></div></a>`;
  }).join('') || '<p class="trong">Chưa có lớp nào. Bấm "Thêm lớp" để bắt đầu.</p>'}</div>${S.lop.some(l => l.nghi) ? `<section class="hep" style="margin-top:34px"><div class="dauma"><h2>Lớp đã nghỉ</h2></div><ul class="ds">${S.lop.filter(l => l.nghi).map(l => `<li><div><a class="hsten" href="#gv-lop-${l.id}"><b>${esc(l.ten)}</b></a><br><small>Học tới ${ngayDu(l.nghi)}, ${Kho.siSo(l.id).length} em</small></div><button class="nut phu vua" data-a="hocLai" data-l="${l.id}">Mở lại lớp</button></li>`).join('')}</ul></section>` : ''}`,
});
NH.oTien = el => { const n = docTien(el.value); el.value = n ? n.toLocaleString('vi-VN') : ''; };

/* ---- Trang lớp ---- */
const TAB = [['hocsinh', 'Học sinh'], ['diemdanh', 'Điểm danh'], ['baitap', 'Bài tập'], ['ketqua', 'Kết quả'], ['hocphi', 'Học phí']];
V.lop = (id, tab = 'hocsinh') => {
  const l = Kho.lop(id); if (!l) return V.cacLop();
  const hs = Kho.siSo(id);
  return {
    kieu: mau(l), lopDau: tab === 'diemdanh' ? 'gon' : '',
    dau: `<div class="tieude"><div><a class="lui" href="#gv-lop">‹ Các lớp</a><h1>${esc(l.ten)}</h1><div class="hangnut caidat"><button class="nut trang vua" data-a="suaLop" data-l="${id}">Cài đặt lớp</button>${l.nghi ? '' : `<button class="nut trang vua" data-a="choNghi" data-l="${id}">Cho lớp nghỉ</button>`}</div></div><div class="nhanvo"><dl><div><dt>Sĩ số</dt><dd>${hs.length} em</dd></div><div><dt>Lịch</dt><dd>${lichChu(l)}</dd></div><div><dt>Học phí</dt><dd>${tien(l.hocPhi)}/tháng</dd></div></dl></div></div>`,
    than: `<nav class="tab" aria-label="Mục của lớp">${TAB.map(([k, t]) => `<a href="#gv-lop-${id}-${k}" ${k === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${l.nghi ? bangNghi(`Lớp đã nghỉ, học tới ${ngayDu(l.nghi)}. Điểm danh, điểm và học phí cũ vẫn xem được.`, `data-l="${id}"`, 'Mở lại lớp') : ''}${(TABLOP[tab] || TABLOP.hocsinh)(l, hs)}`,
  };
};
const TABLOP = {
  hocsinh: (l, hs) => `${l.nghi ? '' : `<div class="hangnut" style="margin-bottom:14px"><button class="nut" data-a="themHS" data-l="${l.id}">Thêm học sinh</button><button class="nut phu" data-a="nhapExcel" data-l="${l.id}">Dán từ Excel</button>${GG.bat ? `<button class="nut phu" data-a="capMK" data-l="${l.id}">Cấp mật khẩu</button>` : ''}</div>`}
  ${hs.length ? `<table class="stack"><thead><tr><th>Họ tên</th><th>Tài khoản</th><th>Phụ huynh</th><th class="p">Đi học</th><th class="p">Điểm TB</th></tr></thead><tbody>${hs.map(h => { const c = Kho.chuyenCan(h.id, l.id); return `<tr><td class="dautien"><a class="hsten" href="#gv-hs-${h.id}">${esc(h.ten)}</a><br><small>${esc(h.truong)}</small></td><td>${esc(h.taiKhoan)}</td><td class="so">${esc(h.sdtPH)}</td><td class="p">${c.tong ? `${c.co}/${c.tong}` : '–'}</td><td class="p">${so(Kho.tbHS(h.id, l.id))}</td></tr>`; }).join('')}</tbody></table>` : '<p class="trong">Lớp chưa có học sinh. Thêm từng em hoặc dán cả danh sách từ Excel.</p>'}${daNghi(l.id)}`,

  diemdanh(l) {
    const homNay = Ngay.nay(), ds = Kho.buoiCua(l.id), b = ds.find(x => x.id === S.xem.buoi) || ds.filter(x => x.ngay <= homNay).at(-1) || ds[0];
    const them = l.nghi ? '' : `<button class="nut phu" data-a="themBuoi" data-l="${l.id}">Thêm buổi học bù</button>`;
    if (!b) return `<p class="trong">Lớp chưa có buổi học nào.</p>${them}`;
    const hs = Kho.siSoBuoi(b);
    return `<div class="ddkhung"><div class="buois" aria-label="Chọn buổi học">${ds.filter(x => l.nghi || cachNgay(x.ngay) > -40).map(x => `<button data-a="chonBuoi" data-b="${x.id}" aria-pressed="${x === b}" class="${Object.keys(x.diemDanh).length ? '' : 'chua'}">${Ngay.NGAN[Ngay.tu(x.ngay).getDay()]}<b>${ngayNgan(x.ngay)}</b></button>`).join('')}</div>
    <h2 class="ddngay">${Ngay.THU[Ngay.tu(b.ngay).getDay()]}, ${ngayNgan(b.ngay)}, ${b.gio}–${b.den}</h2>
    <div class="ddthanh"><span id="ddTong" role="status">${ddChu(b, hs)}</span><button class="nut" id="ddHet" data-a="coMatHet" data-b="${b.id}" ${demDD(b, hs).ghi === hs.length ? 'disabled' : ''}>${ddNut(b, hs)}</button></div>
    <div class="ddnd"><div><label for="noiDung">Nội dung buổi học</label><input class="o" id="noiDung" data-i="noiDung" data-b="${b.id}" value="${esc(b.noiDung)}" placeholder="Phụ huynh sẽ thấy dòng này"></div>${them}</div>
    <div class="ddds">${hs.map(h => `<div class="dd"><button class="ddten" data-a="moNX" data-h="${h.id}" aria-label="Nhận xét ${esc(h.ten)}"><b>${esc(h.ten)}</b><small class="${b.nhanXet[h.id] ? 'co' : ''}">${esc(b.nhanXet[h.id]) || 'Thêm nhận xét'}</small></button><div class="bon" role="group" aria-label="Điểm danh ${esc(h.ten)}">${Object.entries(TT).map(([k, t]) => `<button data-a="diemDanh" data-b="${b.id}" data-h="${h.id}" data-t="${k}" aria-pressed="${b.diemDanh[h.id] === k}">${k === 'co' ? 'Có<span class="rong"> mặt</span>' : t}</button>`).join('')}</div><input class="o" id="nx-${h.id}" data-i="nhanXet" data-b="${b.id}" data-h="${h.id}" value="${esc(b.nhanXet[h.id])}" placeholder="Nhận xét" aria-label="Nhận xét ${esc(h.ten)}" enterkeyhint="done"></div>`).join('')}</div></div>`;
  },

  baitap: l => { const ds = Kho.baiCua(l.id); return `<div class="hangnut" style="margin-bottom:14px" ${l.nghi ? 'hidden' : ''}><button class="nut" data-a="giaoCho" data-l="${l.id}">Giao bài mới</button><button class="nut phu" data-a="layKho" data-l="${l.id}">Chọn từ kho bài</button></div>${ds.length ? bangBai(ds) : '<p class="trong">Chưa giao bài nào cho lớp này.</p>'}`; },

  ketqua(l) {
    const hs = Kho.siSoCa(l.id), ds = Kho.baiCua(l.id).reverse();
    if (!ds.length || !hs.length) return '<p class="trong">Chưa có kết quả để hiển thị.</p>';
    const o = (b, h) => { const n = Kho.nop(b.id, h.id); if (!n && !Kho.duocGiao(b, h.id)) return '<span class="nho">không giao</span>'; if (!n) return Kho.hetHan(b) ? '<span class="the do">Thiếu</span>' : '<span class="nho">chưa nộp</span>'; const k = Kho.kq(n); return `<a href="#gv-cham-${n.id}" style="color:inherit;text-decoration:none">${k.choCham ? '<span class="the cho">Chờ chấm</span>' : k.tong < 5 ? `<b style="color:var(--do)">${so(k.tong)}</b>` : so(k.tong)}</a>`; };
    return `<div class="scroll"><table style="min-width:${220 + ds.length * 120}px"><thead><tr><th>Học sinh</th>${ds.map(b => `<th class="p"><a href="#gv-bai-${b.id}" style="color:inherit">${esc(b.ten)}</a><br><span style="font-weight:400">${ngayNgan(b.han)}</span></th>`).join('')}<th class="p">TB</th></tr></thead><tbody>${hs.map(h => `<tr><td><a class="hsten" href="#gv-hs-${h.id}">${esc(h.ten)}</a></td>${ds.map(b => `<td class="p">${o(b, h)}</td>`).join('')}<td class="p"><b>${so(Kho.tbHS(h.id, l.id))}</b></td></tr>`).join('')}
    <tr><td><b>Cả lớp</b></td>${ds.map(b => `<td class="p"><b>${so(Kho.tb(hs.map(h => Kho.nop(b.id, h.id)).filter(Boolean).map(Kho.kq).filter(k => !k.choCham).map(k => k.tong)))}</b></td>`).join('')}<td></td></tr></tbody></table></div><p class="nho" style="margin-top:12px">Điểm dưới 5 in đỏ. Điểm trung bình chỉ tính bài đã nộp và chấm xong.</p>`;
  },

  hocphi: (l, hs) => { hs = Kho.siSoCa(l.id).filter(h => hs.includes(h) || Kho.khoan(h.id, Ngay.thang()).some(k => k.lop === l.id)); return `<div class="hep luoi" style="margin-bottom:22px"><div style="max-width:260px"><label for="mucLop">Mức mặc định mỗi tháng</label><input class="o" id="mucLop" inputmode="numeric" data-i="oTien" data-c="mucLop" data-l="${l.id}" value="${l.hocPhi.toLocaleString('vi-VN')}"></div><p class="nho">Đổi mức này chỉ ảnh hưởng những tháng chưa tạo khoản thu. Các tháng cũ giữ nguyên.</p></div>
  <table class="stack"><thead><tr><th>Học sinh</th><th>Mức đang áp dụng</th><th class="p">${tenThang(Ngay.thang())}</th><th></th></tr></thead><tbody>${hs.map(h => { const g = Kho.ghi(h.id, l.id), k = S.thu.find(x => x.hs === h.id && x.lop === l.id && x.thang === Ngay.thang()); return `<tr><td class="dautien"><a class="hsten" href="#gv-hs-${h.id}">${esc(h.ten)}</a></td><td>${g.mucRieng == null ? 'Mặc định' : `<b>${tien(g.mucRieng)}</b><br><small>${esc(g.lyDoMuc)}</small>`}</td><td class="p">${k ? tien(k.soTien) : '–'}${k?.lyDo ? `<br><small>${esc(k.lyDo)}</small>` : ''}</td><td class="p"><button class="lien" data-a="mucRieng" data-h="${h.id}" data-l="${l.id}">Đặt mức riêng</button></td></tr>`; }).join('')}</tbody></table>`; },
};

const buoi = id => S.buoi.find(b => b.id === id);
HD.chonBuoi = ({ b }) => { S.xem.buoi = b; ve(); };
HD.diemDanh = ({ b, h, t }, el) => {
  const x = buoi(b); if (x.diemDanh[h] === t) delete x.diemDanh[h]; else x.diemDanh[h] = t;
  $$('button', el.parentElement).forEach(n => n.setAttribute('aria-pressed', n.dataset.t === x.diemDanh[h]));
  capNhatDD(x); Kho.luu();
};
const demDD = (b, hs) => ({ co: hs.filter(h => ['co', 'muon'].includes(b.diemDanh[h.id])).length, ghi: hs.filter(h => b.diemDanh[h.id]).length });
function ddChu(b, hs) { const { co, ghi } = demDD(b, hs); return !ghi ? 'Chưa điểm danh' : `Có mặt ${co}/${hs.length}${ghi < hs.length ? `, chưa ghi ${hs.length - ghi}` : ', đã đủ'}`; }
const ddNut = (b, hs) => demDD(b, hs).ghi ? 'Còn lại có mặt' : 'Tất cả có mặt';
function capNhatDD(b) { const hs = Kho.siSoBuoi(b); $('#ddTong').textContent = ddChu(b, hs); $('#ddHet').textContent = ddNut(b, hs); $('#ddHet').disabled = demDD(b, hs).ghi === hs.length; }
// Trên điện thoại ô nhận xét ẩn đi, chạm vào tên mới mở
HD.moNX = ({ h }, el) => { el.parentElement.classList.toggle('mo'); const o = $('#nx-' + h); if (o.offsetParent) o.focus(); };
HD.coMatHet = ({ b }) => { const x = buoi(b); Kho.siSoBuoi(x).forEach(h => { x.diemDanh[h.id] ??= 'co'; }); Kho.luu(); ve(); };
NH.noiDung = el => { buoi(el.dataset.b).noiDung = el.value; Kho.luu(); };
NH.nhanXet = el => { const x = buoi(el.dataset.b); if (el.value.trim()) x.nhanXet[el.dataset.h] = el.value; else delete x.nhanXet[el.dataset.h]; const n = $('.ddten small', el.parentElement); n.textContent = el.value.trim() || 'Thêm nhận xét'; n.classList.toggle('co', !!el.value.trim()); Kho.luu(); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.i === 'nhanXet') { e.target.blur(); e.target.parentElement.classList.remove('mo'); } });
HD.themBuoi = ({ l }) => moHop('Thêm buổi học bù', `<div><label for="bNgay">Ngày</label><input class="o" id="bNgay" type="date" name="ngay" value="${Ngay.nay()}" required></div><div class="luoi hai"><div><label for="bGio">Giờ vào</label><input class="o" id="bGio" type="time" name="gio" value="18:00" required></div><div><label for="bDen">Giờ ra</label><input class="o" id="bDen" type="time" name="den" value="19:30" required></div></div>`, {
  nut: 'Thêm buổi', luu(f) { const d = Object.fromEntries(new FormData(f)), b = { id: Kho.id('bu'), lop: l, ...d, noiDung: 'Học bù', diemDanh: {}, nhanXet: {} }; S.buoi.push(b); S.xem.buoi = b.id; },
});

HD.themHS = ({ l }) => moHop('Thêm học sinh', `<div><label for="hTen">Họ tên</label><input class="o" id="hTen" name="ten" required autocomplete="off"></div><div class="luoi hai"><div><label for="hSdt">Điện thoại phụ huynh</label><input class="o" id="hSdt" name="sdt" inputmode="tel" autocomplete="off"></div><div><label for="hTruong">Trường</label><input class="o" id="hTruong" name="truong" autocomplete="off"></div></div>
  ${l ? '' : `<div><label for="hLop">Lớp</label><select class="o" id="hLop" name="lop">${Kho.lopMo().map(x => `<option value="${x.id}">${esc(x.ten)}</option>`).join('')}</select></div>`}<p class="nho">Tài khoản và mã PIN phụ huynh được tạo tự động.</p>`, {
  nut: 'Thêm học sinh', luu(f) { const d = Object.fromEntries(new FormData(f)); if (!d.ten.trim()) return false; const h = Kho.themHS(d.ten.trim(), d.sdt.trim(), d.truong.trim(), l || d.lop); bao(`Đã thêm ${h.ten}, tài khoản ${h.taiKhoan}`); },
});
HD.nhapExcel = ({ l }) => moHop('Dán danh sách từ Excel', `<p>Trong Excel, chọn ba cột theo thứ tự <b>Họ tên, Điện thoại phụ huynh, Trường</b> rồi chép và dán vào đây.</p><textarea class="o" id="xl" name="xl" rows="7" required aria-label="Danh sách học sinh" placeholder="Nguyễn Văn Mẫu&#9;0900 555 101&#9;THCS Hoa Sen"></textarea>`, {
  nut: 'Thêm vào lớp', luu(f) {
    const ds = f.xl.value.split('\n').map(r => r.split('\t').map(x => x.trim())).filter(r => r[0] && !/^họ (và )?tên$/i.test(r[0]));
    if (!ds.length) return false;
    ds.forEach(r => Kho.themHS(r[0], r[1] || '', r[2] || '', l)); bao(`Đã thêm ${ds.length} học sinh kèm tài khoản`);
  },
});

/* ---- Học sinh ---- */
V.cacHS = () => ({
  dau: `<div class="tieude"><h1>Học sinh</h1><button class="nut trang" data-a="themHS">Thêm học sinh</button></div>`,
  than: `<div class="luoi hai" style="max-width:620px;margin-bottom:16px"><div><label for="timHS">Tìm theo tên hoặc số điện thoại</label><input class="o" id="timHS" type="search" data-i="timHS" value="${esc(S.xem.tim || '')}"></div><div><label for="locLop">Lớp</label><select class="o" id="locLop" data-i="timHS"><option value="">Tất cả đang học</option><option value="nghi" ${S.xem.locLop === 'nghi' ? 'selected' : ''}>Đã nghỉ học</option>${S.lop.map(l => `<option value="${l.id}" ${S.xem.locLop === l.id ? 'selected' : ''}>${esc(l.ten)}${l.nghi ? ' (đã nghỉ)' : ''}</option>`).join('')}</select></div></div><div id="dsHS">${bangHS()}</div>`,
});
function bangHS() {
  const t = boDau(S.xem.tim || '').replace(/\s+/g, ' ').trim(), th = Ngay.thang();
  const ds = sapTen(S.hs.filter(h => (!t || boDau(h.ten).includes(t) || h.sdtPH.replace(/\s/g, '').includes(t.replace(/\s/g, ''))) && (S.xem.locLop === 'nghi' ? h.nghi : S.xem.locLop ? Kho.ghi(h.id, S.xem.locLop) : t || !h.nghi)));
  return ds.length ? `<table class="stack"><thead><tr><th>Họ tên</th><th>Lớp</th><th class="p">Điểm TB</th><th class="p">Đi học</th><th>Học phí tháng này</th></tr></thead><tbody>${ds.map(h => { const c = Kho.chuyenCan(h.id); return `<tr><td class="dautien"><a class="hsten" href="#gv-hs-${h.id}">${esc(h.ten)}</a><br><small>${esc(h.truong)}</small></td><td>${h.nghi ? `<span class="the">Nghỉ từ ${ngayDu(h.nghi)}</span>` : Kho.lopCua(h.id).map(l => esc(l.ten)).join(', ') || 'Chưa xếp lớp'}</td><td class="p">${so(Kho.tbHS(h.id))}</td><td class="p">${c.tong ? Math.round(c.co / c.tong * 100) + '%' : '–'}</td><td>${thePhi(h.id, th)}</td></tr>`; }).join('')}</tbody></table>` : '<p class="trong">Không tìm thấy học sinh nào.</p>';
}
NH.timHS = () => { S.xem.tim = $('#timHS').value; S.xem.locLop = $('#locLop').value; $('#dsHS').innerHTML = bangHS(); nhanBang(); };

function khoiCC(h) {
  const c = Kho.chuyenCan(h);
  return `<div class="dauma"><h2>Chuyên cần</h2><span class="so">${c.co}/${c.tong} buổi</span></div><div style="padding-top:14px">${c.tong ? `<div class="cham">${c.ds.map(b => `<span class="${b.diemDanh[h]}" title="${ngayNgan(b.ngay)}, ${esc(Kho.lop(b.lop).ten)}: ${TT[b.diemDanh[h]]}">${{ co: '✓', muon: 'M', phep: 'P', vang: 'V' }[b.diemDanh[h]]}</span>`).join('')}</div><p class="nho" style="margin-top:10px">M: muộn ${c.muon}, P: nghỉ phép ${c.phep}, V: vắng không phép ${c.vang}</p>` : '<p class="nho">Chưa có buổi nào.</p>'}</div>`;
}
V.hs = id => {
  const h = Kho.hs(id); if (!h) return V.cacHS();
  const d = Kho.diemHS(id), bai = S.bai.filter(b => Kho.duocGiao(b, id)).sort((a, b) => b.han.localeCompare(a.han)), th = Ngay.thang(), chuaVao = h.nghi ? [] : Kho.lopMo().filter(l => { const g = Kho.ghi(id, l.id); return !g || g.nghi; });
  return {
    dau: `<div class="tieude"><div><a class="lui" href="#gv-hs">‹ Học sinh</a><h1>${esc(h.ten)}</h1><p class="nho">${[esc(h.truong), Kho.lopCua(id).map(l => esc(l.ten)).join(', ')].filter(Boolean).join(', ')}</p><div class="hangnut caidat"><button class="nut trang vua" data-a="suaHS" data-h="${id}">Sửa thông tin</button>${h.nghi ? '' : `<button class="nut trang vua" data-a="choNghi" data-h="${id}">Cho nghỉ học</button>`}</div></div><div class="nhanvo"><dl><div><dt>Tài khoản</dt><dd>${esc(h.taiKhoan)}</dd></div><div><dt>Phụ huynh</dt><dd>${esc(h.sdtPH) || '–'}</dd></div><div><dt>PIN tra cứu</dt><dd>${h.pinRieng ? 'Phụ huynh tự đặt' : h.pin}</dd></div></dl></div></div>`,
    than: `${h.nghi ? bangNghi(`Em đã nghỉ học, học tới ${ngayDu(h.nghi)}. Điểm danh, điểm và học phí cũ vẫn xem được.`, `data-h="${id}"`, 'Cho học lại') : ''}<div class="chinhphu"><div>
      <section class="khoi"><div class="dauma"><h2>Điểm bài về nhà</h2><span class="so">Trung bình ${so(Kho.tbHS(id))}</span></div><div style="padding-top:16px">${bieuDo(d)}</div></section>
      <section class="khoi"><div class="dauma"><h2>Các bài đã giao</h2></div><ul class="ds">${bai.map(b => { const n = Kho.nop(b.id, id), k = n && Kho.kq(n); return `<li><div><b>${esc(b.ten)}</b><br><small>${n ? 'Nộp ' + gioNgay(n.luc) : 'Hạn ' + gioNgay(b.han)}</small></div>${n ? k.choCham ? `<a class="nut vua" href="#gv-cham-${n.id}">Chấm</a>` : `<a href="#gv-cham-${n.id}" class="diem" aria-label="Điểm ${so(k.tong)}, mở bài làm">${so(k.tong)}</a>` : Kho.hetHan(b) ? '<span class="the do">Không nộp</span>' : '<span class="the">Chưa nộp</span>'}</li>`; }).join('')}</ul></section></div>
    <div><section class="khoi">${khoiCC(id)}</section>
      <section class="khoi">${khoiPhi(id)}</section>
      <section class="khoi"><label for="ghiChu">Ghi chú riêng của giáo viên</label><textarea class="o" id="ghiChu" rows="3" data-i="ghiChu" data-h="${id}" placeholder="Học sinh và phụ huynh không thấy">${esc(h.ghiChu)}</textarea></section>
      <section class="khoi"><div class="dauma"><h2>Lớp đang học</h2></div><ul class="ds">${Kho.lopCua(id).map(l => `<li><a href="#gv-lop-${l.id}">${esc(l.ten)}</a><button class="lien" data-a="choNghi" data-h="${id}" data-l="${l.id}">Cho nghỉ lớp này</button></li>`).join('') || '<li class="trong">Hiện không học lớp nào.</li>'}${h.nghi ? '' : S.ghiDanh.filter(g => g.hs === id && !Kho.conHoc(g)).map(g => { const l = Kho.lop(g.lop); return `<li><div><a href="#gv-lop-${l.id}">${esc(l.ten)}</a><br><small>${g.nghi ? 'Em nghỉ' : 'Lớp nghỉ'}, học tới ${ngayDu(Kho.ngayNghi(g))}</small></div>${g.nghi && !l.nghi ? `<button class="lien" data-a="hocLai" data-h="${id}" data-l="${l.id}">Học lại</button>` : ''}</li>`; }).join('')}</ul>
      <div class="hangnut" style="margin-top:12px">${chuaVao.length ? `<button class="nut phu vua" data-a="vaoLop" data-h="${id}">Thêm vào lớp</button>` : ''}<button class="nut phu vua" data-a="guiPH" data-h="${id}">Tin gửi phụ huynh</button>${GG.bat ? `<button class="nut phu vua" data-a="capMK" data-h="${id}">Cấp lại mật khẩu</button>` : ''}</div></section></div></div>`,
  };
};
NH.ghiChu = el => { Kho.hs(el.dataset.h).ghiChu = el.value; Kho.luu(); };
HD.vaoLop = ({ h }) => moHop('Thêm vào lớp', `<div><label for="vl">Lớp</label><select class="o" id="vl" name="lop">${Kho.lopMo().filter(l => { const g = Kho.ghi(h, l.id); return !g || g.nghi; }).map(l => `<option value="${l.id}">${esc(l.ten)}, ${tien(l.hocPhi)}/tháng</option>`).join('')}</select></div><p class="nho">Khoản thu tháng này của lớp mới được tạo theo mức mặc định, bạn có thể sửa lại nếu em vào giữa tháng.</p>`, { nut: 'Thêm vào lớp', luu: f => { Kho.vaoLop(h, f.lop.value); } });
HD.guiPH = ({ h }) => { h = Kho.hs(h); hopTinNhan('Tin gửi phụ huynh', `Kính gửi phụ huynh em ${h.ten},\nPhụ huynh xem điểm, chuyên cần và học phí của em tại link riêng dưới đây.\nLink: ${GG.bat ? location.href.split('#')[0] : 'https://solop.example/'}#ph-${h.taiKhoan}\nMã học sinh: ${h.taiKhoan}\nMã PIN: ${h.pinRieng ? 'mã phụ huynh đã tự đặt' : `${h.pin}${GG.bat ? ' (lần đầu vào sẽ được yêu cầu đổi sang mã riêng)' : ''}`}\nVui lòng không chia sẻ mã này cho người khác.`); };

/* ---- Bài tập ---- */
function bangBai(ds) {
  return `<table class="stack"><thead><tr><th>Bài</th><th>Lớp</th><th>Hạn nộp</th><th style="width:22%">Đã nộp</th><th class="p">Điểm TB</th></tr></thead><tbody>${ds.map(b => {
    const ai = Kho.nguoiLam(b), n = ai.map(h => Kho.nop(b.id, h.id)).filter(Boolean), k = n.map(Kho.kq), cho = k.filter(x => x.choCham).length;
    return `<tr><td class="dautien"><a class="hsten" href="#gv-bai-${b.id}">${esc(b.ten)}</a><br><small>${cauTrucChu(b.cauTruc)}</small></td><td>${b.lop.map(l => esc(Kho.lop(l).ten)).join(', ')}</td><td>${gioNgay(b.han)}<br><small>${conLai(b)}</small></td><td><span class="so">${n.length}/${ai.length}</span>${cho ? ` <span class="the cho">${cho} chờ chấm</span>` : ''}<div class="thanh" style="margin-top:5px"><i style="width:${ai.length ? n.length / ai.length * 100 : 0}%"></i></div></td><td class="p">${so(Kho.tb(k.filter(x => !x.choCham).map(x => x.tong)))}</td></tr>`;
  }).join('')}</tbody></table>`;
}
V.cacBai = () => {
  const l = S.xem.locBai || '', ds = S.bai.filter(b => b.lop.length && (!l || b.lop.includes(l))).sort((a, b) => b.han.localeCompare(a.han));
  return { dau: '<div class="tieude"><h1>Bài tập về nhà</h1></div>', than: `${tabBai('gv-bai')}<div class="chon" style="margin-bottom:16px" role="group" aria-label="Lọc theo lớp">${[{ id: '', ten: 'Tất cả' }, ...S.lop].map(x => `<button data-a="locBai" data-l="${x.id}" aria-pressed="${x.id === l}">${esc(x.ten)}</button>`).join('')}</div>${ds.length ? bangBai(ds) : '<p class="trong">Chưa có bài nào.</p>'}` };
};
HD.locBai = ({ l }) => { S.xem.locBai = l; ve(); };

V.bai = id => {
  const b = Kho.bai(id); if (!b || !b.lop.length) return V.cacBai();
  const ai = Kho.nguoiLam(b), nop = ai.map(h => ({ h, n: Kho.nop(id, h.id) })), co = nop.filter(x => x.n).map(x => ({ ...x, k: Kho.kq(x.n) })), thieu = nop.filter(x => !x.n), c = b.cauTruc;
  const tb = Kho.tb(co.filter(x => !x.k.choCham).map(x => x.k.tong));
  const saiNhieu = (lay, dung) => { const m = {}; co.forEach(x => { const v = lay(x.n.traLoi); if (v && v !== dung) m[v] = (m[v] || 0) + 1; }); const q = Object.entries(m).sort((a, z) => z[1] - a[1])[0]; return q && q[1] > 1 ? `${q[1]} em chọn ${q[0]}` : ''; };
  const tl = [
    ...Array.from({ length: c.tn }, (_, i) => ({ t: `Trắc nghiệm ${i + 1}`, r: co.filter(x => x.k.tn[i]).length / co.length, g: saiNhieu(t => t.tn[i], b.dapAn.tn[i]) })),
    ...Array.from({ length: c.ds }, (_, i) => [0, 1, 2, 3].map(j => ({ t: `Đúng sai ${i + 1}${'abcd'[j]}`, r: co.filter(x => x.k.ds[i][j]).length / co.length, g: '' }))).flat(),
    ...Array.from({ length: c.tln }, (_, i) => ({ t: `Trả lời ngắn ${i + 1}`, r: co.filter(x => x.k.tln[i]).length / co.length, g: '' })),
  ];
  const khac = Kho.cungGoc(b).filter(x => x !== b && x.lop.length);
  const yeu = tl.filter(x => x.r < 0.5).length;
  return {
    dau: `<div class="tieude"><div><a class="lui" href="#gv-bai">‹ Bài tập</a><h1>${esc(b.ten)}</h1><p class="nho">${b.lop.map(l => esc(Kho.lop(l).ten)).join(', ')}, hạn ${gioNgay(b.han)}, ${conLai(b)}</p></div><div class="hangnut"><button class="nut trang" data-a="giaoLai" data-b="${id}">Giao cho lớp khác</button><a class="nut trang" href="#gv-sua-${id}">Sửa bài, đáp án</a></div></div>`,
    than: `${khac.length ? `<p class="khoi">Bài này còn giao cho ${khac.map(x => `<a href="#gv-bai-${x.id}">${x.lop.map(l => esc(Kho.lop(l).ten)).join(', ')}</a> (hạn ${ngayNgan(x.han)})`).join(', ')}.</p>` : ''}<div class="baso khoi"><div><div class="lon">${co.length}/${ai.length}</div><small>em đã nộp</small></div><div><div class="lon">${so(tb)}</div><small>điểm trung bình</small></div><div><div class="lon">${co.filter(x => x.k.choCham).length}</div><small>bài chờ chấm tự luận</small></div></div>
    <div class="chinhphu khoi"><section><div class="dauma"><h2>${co.length ? yeu ? `${yeu} câu có dưới một nửa số em làm đúng` : 'Câu nào cũng có ít nhất một nửa số em làm đúng' : 'Tỉ lệ đúng từng câu'}</h2></div>${co.length ? `<div class="caus" style="padding-top:14px">${tl.map(x => `<div><span>${x.t}</span><div class="thanh ${x.r < 0.5 ? 'do' : ''}"><i style="width:${x.r * 100}%"></i></div><span class="p">${Math.round(x.r * 100)}%</span><span class="ghi nho">${[x.r < 0.5 && '<b style="color:var(--do)">Nên chữa</b>', x.g].filter(Boolean).join(', ')}</span></div>`).join('')}</div>` : '<p class="trong">Chưa có em nào nộp.</p>'}</section>
    <div><section class="khoi"><div class="dauma"><h2>Đã nộp</h2><span class="so">${co.length}</span></div><ul class="ds">${co.sort((x, y) => y.k.choCham - x.k.choCham).map(({ h, n, k }) => `<li><div><b>${esc(h.ten)}</b><br><small>${gioNgay(n.luc)}${n.luc > b.han ? ', nộp muộn' : ''}${n.lan > 1 ? `, lần ${n.lan}` : ''}</small></div><a class="${k.choCham ? 'nut vua' : 'diem'}" href="#gv-cham-${n.id}" aria-label="${k.choCham ? 'Chấm bài' : 'Điểm ' + so(k.tong) + ', mở bài làm'}">${k.choCham ? 'Chấm' : so(k.tong)}</a></li>`).join('') || '<li class="trong">Chưa có bài nộp.</li>'}</ul></section>
    <section class="khoi"><div class="dauma"><h2>Chưa nộp</h2><span class="so">${thieu.length}</span></div><p style="padding:12px 0">${thieu.map(x => esc(x.h.ten)).join(', ') || 'Cả lớp đã nộp đủ.'}</p>${thieu.length ? `<button class="nut phu vua" data-a="nhacBai" data-b="${id}">Soạn tin nhắc</button>` : ''}</section></div></div>`,
  };
};

/* ---- Xem bài làm và chấm tự luận ---- */
let but = null;
V.cham = id => {
  const n = S.nop.find(x => x.id === id); if (!n) return V.cacBai();
  const b = Kho.bai(n.bai), h = Kho.hs(n.hs), k = Kho.kq(n), c = b.cauTruc, cho = Kho.choCham().filter(x => x.bai === b.id), vt = cho.findIndex(x => x.id === id);
  but ??= matchMedia('(pointer:coarse)').matches ? 'xem' : 'but';
  const nut = (k2, t) => `<button data-a="chonBut" data-k="${k2}" aria-pressed="${but === k2}">${t}</button>`;
  const phai = `<div class="phai"><div class="ketqua" style="margin-bottom:14px"><div class="vongdiem" id="tongCham">${k.choCham ? '?' : so(k.tong)}</div><div><div>Phần tự chấm: <b>${so(k.tuDong)}</b></div>${c.tl ? `<div>Tự luận: <b id="tlCham">${k.choCham ? 'chưa chấm' : so(k.phan.tl)}</b></div>` : ''}<small>Thang ${so(Cham.toiDa(b))} điểm</small></div></div>
    ${c.tl ? lap(c.tl, i => `<div style="margin-bottom:12px"><label for="tl${i}">Tự luận câu ${i + 1} (tối đa ${so(b.diem.tl)})</label><div class="hangnut"><input class="o" style="width:90px" id="tl${i}" data-i="diemTL" data-n="${id}" data-k="${i}" inputmode="decimal" value="${n.diemTL[i] == null ? '' : so(n.diemTL[i])}"><span class="chon">${[0, .5, .75, 1].map(x => `<button data-a="diemNhanh" data-k="${i}" data-x="${so(b.diem.tl * x)}">${so(b.diem.tl * x)}</button>`).join('')}</span></div></div>`) : ''}
    <label for="loiPhe">Lời phê</label><textarea class="o phe" id="loiPhe" rows="3" data-i="loiPhe" data-n="${id}">${esc(n.loiPhe)}</textarea>
    <div class="chon" style="margin:8px 0 16px">${['Trình bày rõ ràng.', 'Thiếu điều kiện của ẩn.', 'Tính toán nhầm.', 'Xem lại cách lập phương trình.'].map(t => `<button data-a="pheNhanh" data-t="${t}" style="font-size:14px;min-height:36px;padding:0 10px">${t}</button>`).join('')}</div>
    <button class="nut" style="width:100%" data-a="chamTiep" data-n="${id}">${cho.some(x => x.id !== id) ? 'Lưu và sang bài tiếp' : 'Lưu và xong'}</button></div>`;
  return {
    dau: `<div class="tieude"><div><a class="lui" href="#gv-bai-${b.id}">‹ ${esc(b.ten)}</a><h1>${esc(h.ten)}</h1><p class="nho">Nộp ${gioNgay(n.luc)}${vt >= 0 ? `, bài ${vt + 1} trong ${cho.length} bài chờ chấm` : ''}</p></div></div>`,
    than: `<div class="chamluoi"><div>${c.tl ? `<div class="cuve chon" role="toolbar" aria-label="Bút chấm">${nut('xem', 'Cuộn xem')}${nut('but', 'Bút đỏ')}${nut('✓', '✓ Đúng')}${nut('✗', '✗ Sai')}${nut('chu', 'Ghi chữ')}<button data-a="hoanTac" data-n="${id}">Hoàn tác</button></div>${n.traLoi.anh.map((a, i) => `<div class="khunganh ${but === 'xem' ? '' : 've'}" data-ve="${i}" data-n="${id}">${anhHTML(a, n.net[i])}</div>`).join('') || '<p class="trong">Em này không gửi ảnh bài tự luận.</p>'}` : ''}<details ${c.tl ? '' : 'open'}><summary style="font-weight:600;min-height:44px;cursor:pointer;padding-block:10px">Phiếu trả lời (${so(k.tuDong)} điểm, máy chấm)</summary>${phieuKQ(b, n, true)}</details></div>${phai}</div>`,
  };
};
const nopId = id => S.nop.find(x => x.id === id);
HD.chonBut = ({ k }, el) => { but = k; $$('[data-a=chonBut]').forEach(x => x.setAttribute('aria-pressed', x === el)); $$('[data-ve]').forEach(x => x.classList.toggle('ve', k !== 'xem')); };
function veLaiAnh(n) { $$('[data-ve]').forEach(e => { e.innerHTML = anhHTML(n.traLoi.anh[e.dataset.ve], n.net[e.dataset.ve]); ganAnh(e); }); Kho.luu(); }
HD.hoanTac = ({ n }) => { n = nopId(n); const cuoi = Object.values(n.net).flat().sort((a, b) => a.l - b.l).at(-1); if (!cuoi) return bao('Chưa có nét nào để hoàn tác'); for (const i in n.net) n.net[i] = n.net[i].filter(x => x !== cuoi); veLaiAnh(n); };
document.addEventListener('pointerdown', e => {
  const o = e.target.closest?.('[data-ve]'); if (!o || but === 'xem' || e.button) return;
  e.preventDefault();
  const n = nopId(o.dataset.n), i = o.dataset.ve, r = o.firstElementChild.getBoundingClientRect(), q = v => [+((v.clientX - r.left) / r.width).toFixed(4), +((v.clientY - r.top) / r.height).toFixed(4)];
  const them = x => { (n.net[i] ??= []).push({ ...x, l: Date.now() }); veLaiAnh(n); }, [x, y] = q(e);
  if (but === 'chu') return moHop('Ghi chữ lên bài', '<input class="o" name="t" id="chuGhi" maxlength="40" required aria-label="Nội dung" autocomplete="off">', { nut: 'Ghi', luu: f => { (n.net[i] ??= []).push({ x, y, t: f.t.value, l: Date.now() }); } });
  if (but !== 'but') return them({ x, y, t: but });
  const p = [[x, y]], pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); $('.lop-net', o).append(pl); o.setPointerCapture(e.pointerId);
  o.onpointermove = v => { p.push(q(v)); pl.setAttribute('points', p.map(a => a.join(',')).join(' ')); };
  o.onpointerup = o.onpointercancel = () => { o.onpointermove = o.onpointerup = o.onpointercancel = null; if (p.length > 1) them({ p }); else pl.remove(); };
});
NH.diemTL = el => {
  const n = nopId(el.dataset.n), b = Kho.bai(n.bai), t = el.value.trim().replace(',', '.'), v = t === '' ? null : Number(t), sai = v != null && (isNaN(v) || v < 0 || v > b.diem.tl);
  el.setAttribute('aria-invalid', sai); el.style.borderColor = sai ? 'var(--do)' : '';
  if (sai) return bao(`Điểm phải từ 0 đến ${so(b.diem.tl)}`);
  n.diemTL[el.dataset.k] = v; Kho.luu();
  const k = Kho.kq(n); $('#tongCham').textContent = k.choCham ? '?' : so(k.tong); $('#tlCham').textContent = k.choCham ? 'chưa chấm' : so(k.phan.tl);
};
HD.diemNhanh = ({ k, x }) => { const o = $('#tl' + k); o.value = x; NH.diemTL(o); };
NH.loiPhe = el => { nopId(el.dataset.n).loiPhe = el.value; Kho.luu(); };
HD.pheNhanh = ({ t }) => { const o = $('#loiPhe'); o.value = (o.value.trim() + ' ' + t).trim(); NH.loiPhe(o); };
HD.chamTiep = ({ n }) => {
  const x = nopId(n), b = Kho.bai(x.bai);
  if (Kho.kq(x).choCham) { bao('Chưa nhập điểm tự luận'); return $$('[data-i=diemTL]').find(o => !o.value)?.focus(); }
  if ($('[aria-invalid=true]')) return bao('Có ô điểm chưa hợp lệ');
  const tiep = Kho.choCham().find(y => y.bai === b.id);
  bao(`Đã lưu điểm của ${Kho.hs(x.hs).ten}`); location.hash = tiep ? 'gv-cham-' + tiep.id : 'gv-bai-' + b.id;
};
