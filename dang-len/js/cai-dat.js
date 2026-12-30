// Cài đặt lớp và học sinh: sửa thông tin, đổi lịch, đổi tài khoản, xóa

// Việc cần mã máy chủ bản mới; máy chủ cũ sẽ không xóa hết được nên chặn lại
const canMay = (ban = 1.1) => !GG.bat || GG.ban >= ban || (moHop('Cần cập nhật máy chủ', '<p>Việc này cần mã máy chủ bản mới. Trong Apps Script, dán file Code.gs mới, lưu lại, rồi vào <b>Triển khai › Quản lý các lần triển khai</b>, bấm bút chì, chọn <b>Phiên bản mới</b>. Sau đó tải lại trang này.</p>'), false);
const xacNhan = `<div><label for="xn">Gõ chữ <b>XÓA</b> để xác nhận</label><input class="o" id="xn" name="xn" autocomplete="off" autocapitalize="characters" required></div>`;
const daGoXoa = f => !f.xn || boDau(f.xn.value).trim() === 'xoa' || loiHop('Chưa gõ đúng chữ XÓA.');

/* ---- Lớp ---- */
function formLop(l) {
  const g = t => l?.lich.find(x => x.thu === t), mau = l?.lich[0] || { gio: '18:00', den: '19:30' };
  return `<div><label for="lTen">Tên lớp</label><input class="o" id="lTen" name="ten" required placeholder="Ví dụ: Toán 10C" value="${esc(l?.ten)}"></div>
  <fieldset class="lichhoc"><legend class="nhanO">Ngày học, giờ vào, giờ ra</legend>${[1, 2, 3, 4, 5, 6, 0].map(t => { const x = g(t) || mau; return `<div><label class="tick"><input type="checkbox" name="thu" value="${t}" ${g(t) ? 'checked' : ''}>${Ngay.NGAN[t]}</label><input class="o" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="18:00" name="gio${t}" value="${x.gio}" aria-label="${Ngay.THU[t]}, giờ vào"><input class="o" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="18:00" name="den${t}" value="${x.den}" aria-label="${Ngay.THU[t]}, giờ ra"></div>`; }).join('')}</fieldset>
  <div><label for="lPhi">Học phí mặc định mỗi tháng</label><input class="o" id="lPhi" name="phi" inputmode="numeric" data-i="oTien" value="${(l?.hocPhi ?? 500000).toLocaleString('vi-VN')}" required></div>`;
}
// Nhận 18:00, 18h, 18h30, 1830; ghi theo 24 giờ để không nhầm sáng chiều
function docGio(t) {
  const m = t.trim().match(/^(\d{1,2})(?:\s*[:hg.]\s*(\d{2})?|(\d{2}))?$/i); if (!m) return '';
  const h = +m[1], p = +(m[2] || m[3] || 0); return h < 24 && p < 60 ? `${String(h).padStart(2, '0')}:${String(p).padStart(2, '0')}` : '';
}
// Trả về dữ liệu hợp lệ, hoặc false và báo lỗi trong hộp
function docLop(f, id) {
  const d = new FormData(f), ten = d.get('ten').trim(), lich = d.getAll('thu').map(t => ({ thu: +t, gio: docGio(d.get('gio' + t)), den: docGio(d.get('den' + t)) }));
  if (!ten) return loiHop('Chưa nhập tên lớp.');
  if (S.lop.some(x => x.id !== id && boDau(x.ten) === boDau(ten))) return loiHop('Đã có lớp khác cùng tên này.');
  if (lich.some(g => !g.gio || !g.den)) return loiHop('Giờ học ghi theo kiểu 24 giờ, ví dụ 18:00 hoặc 18h30.');
  if (lich.some(g => g.gio >= g.den)) return loiHop('Giờ ra phải sau giờ vào ở những ngày đã chọn.');
  return { ten, lich, hocPhi: docTien(d.get('phi')) };
}
HD.themLop = () => moHop('Thêm lớp', formLop(), {
  nut: 'Thêm lớp', luu(f) {
    const d = docLop(f); if (!d) return false;
    const l = { id: Kho.id('l'), ...d, mau: S.lop.length % 4 };
    S.lop.push(l); Kho.taoBuoi(l, Ngay.tu(Ngay.nay()), 15); location.hash = 'gv-lop-' + l.id; bao(`Đã thêm lớp ${l.ten}`);
  },
});
HD.suaLop = ({ l }) => {
  l = Kho.lop(l);
  moHop('Cài đặt lớp', `${formLop(l)}
  <div><label for="lTu">Nếu đổi học phí thì áp dụng</label><select class="o" id="lTu" name="tu"><option value="">Từ tháng chưa tạo khoản thu</option><option value="1">Cả ${tenThang(Ngay.thang()).toLowerCase()}</option></select></div>
  <div><span class="nhanO">Màu của lớp</span><div class="hangnut" style="justify-content:start">${[0, 1, 2, 3].map(i => `<label class="tick"><input type="radio" name="mau" value="${i}" ${i === l.mau % 4 ? 'checked' : ''}><span class="omau" style="${mau({ mau: i })}"></span><span class="an">Màu ${i + 1}</span></label>`).join('')}</div></div>
  <p class="nho">Đổi lịch chỉ thay các buổi sắp tới chưa điểm danh, chưa ghi nội dung. Buổi đã học và buổi học bù giữ nguyên.</p>
  <div class="vungxoa"><p class="nho">Lớp ngừng học thì nên dùng "Cho lớp nghỉ" để giữ lại dữ liệu.</p><button type="button" class="lien" data-a="xoaLop" data-l="${l.id}">Xóa lớp này</button></div>`, {
    luu(f) {
      const d = docLop(f, l.id); if (!d) return false;
      const doiLich = JSON.stringify(d.lich) !== JSON.stringify(l.lich), cu = l.hocPhi;
      Object.assign(l, d, { mau: +f.mau.value });
      if (doiLich) Kho.xepLaiLich(l);
      if (cu !== l.hocPhi && f.tu.value) Kho.doiMucThang(l, Ngay.thang());
      bao('Đã lưu cài đặt lớp');
    },
  });
};
HD.xoaLop = ({ l }) => {
  l = Kho.lop(l);
  const hs = Kho.siSoCa(l.id), rieng = hs.filter(h => Kho.lopTung(h.id).length === 1), buoi = Kho.buoiCua(l.id).filter(b => Object.keys(b.diemDanh).length).length, nop = Kho.nopCuaLop(l.id).length, thu = S.thu.filter(k => k.lop === l.id).length, trong = !hs.length && !buoi && !nop && !thu;
  if ((nop || rieng.length) && !canMay()) return;
  moHop(`Xóa lớp ${esc(l.ten)}?`, `${trong ? '<p>Lớp chưa có học sinh hay dữ liệu nào.</p>' : `<p>Sẽ xóa hẳn: lịch học, <b>${buoi} buổi đã điểm danh</b> và <b>${nop} bài nộp</b> chỉ thuộc lớp này. Đề bài vẫn ở trong kho bài.</p>
  ${thu ? `<div><label for="xPhi">Học phí đã tính của lớp</label><select class="o" id="xPhi" name="phi"><option value="1">Giữ trong sổ của từng em</option><option value="">Xóa luôn, dùng khi tạo nhầm lớp</option></select><small>Tiền các em đã nộp luôn được giữ. Nếu xóa khoản thu, số đã nộp thành tiền đóng trước.</small></div>` : ''}
  ${rieng.length ? `<label class="tick"><input type="checkbox" name="hs" value="1">Xóa luôn ${rieng.length} em chỉ học lớp này</label><p class="nho">Không chọn thì các em ở lại danh sách, ghi là "Chưa xếp lớp". Nếu chọn, điểm, học phí và tiền đã nộp của các em cũng mất.</p>` : ''}${xacNhan}`}`, {
    nut: 'Xóa lớp', luu(f) {
      if (!daGoXoa(f)) return false;
      if (f.hs?.checked) rieng.forEach(h => Kho.xoaHS(h.id));
      Kho.xoaLop(l.id, !!f.phi?.value); location.hash = 'gv-lop'; bao(`Đã xóa lớp ${l.ten}`);
    },
  });
};

/* ---- Học sinh ---- */
HD.suaHS = ({ h }) => {
  h = Kho.hs(h);
  moHop('Sửa thông tin học sinh', `<div><label for="sTen">Họ tên</label><input class="o" id="sTen" name="ten" required autocomplete="off" value="${esc(h.ten)}"></div>
  <div class="luoi hai"><div><label for="sSdt">Điện thoại phụ huynh</label><input class="o" id="sSdt" name="sdt" inputmode="tel" autocomplete="off" value="${esc(h.sdtPH)}"></div><div><label for="sTruong">Trường</label><input class="o" id="sTruong" name="truong" autocomplete="off" value="${esc(h.truong)}"></div></div>
  <div class="luoi hai"><div><label for="sTk">Tài khoản, cũng là mã học sinh</label><input class="o" id="sTk" name="tk" required autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(h.taiKhoan)}"></div><div><label for="sPin">Mã PIN cấp cho phụ huynh</label><input class="o" id="sPin" name="pin" required inputmode="numeric" maxlength="6" autocomplete="off" value="${esc(h.pin)}"></div></div>
  <div><button type="button" class="nut phu vua" data-a="pinMoi">Tạo mã PIN mới</button></div>
  ${h.pinRieng ? '<p class="nho">Phụ huynh đã tự đặt mã PIN riêng nên mã cấp ở trên không còn dùng được. Nếu phụ huynh quên, bấm Tạo mã PIN mới rồi lưu.</p>' : ''}<p class="nho">Đổi tài khoản hoặc mã PIN thì nhớ gửi lại tin cho phụ huynh. Đổi tài khoản không làm đổi mật khẩu của học sinh.</p>
  <div class="vungxoa"><button type="button" class="lien" data-a="xoaHS" data-h="${h.id}">Xóa học sinh này</button></div>`, {
    luu(f) {
      const ten = f.ten.value.trim(), tk = f.tk.value.trim().toLowerCase(), pin = f.pin.value.trim();
      if (!ten) return loiHop('Chưa nhập họ tên.');
      if (!/^[a-z0-9]{3,30}$/.test(tk)) return loiHop('Tài khoản gồm 3 đến 30 chữ cái không dấu hoặc số, không có dấu cách.');
      if (tk === 'giaovien' || S.hs.some(x => x !== h && x.taiKhoan === tk)) return loiHop('Tài khoản này đã có người dùng.');
      if (!/^\d{6}$/.test(pin)) return loiHop('Mã PIN phải đủ 6 số.');
      if (tk !== h.taiKhoan && GG.bat && !(GG.ban >= 1.1)) return loiHop('Đổi tài khoản cần cập nhật mã máy chủ lên bản 1.1.');
      if (pin !== h.pin) h.pinRieng = false;
      Object.assign(h, { ten, taiKhoan: tk, pin, sdtPH: f.sdt.value.trim(), truong: f.truong.value.trim() }); bao('Đã lưu thông tin học sinh');
    },
  });
};
HD.pinMoi = () => { $('#sPin').value = Kho.pinMoi(); };
HD.xoaHS = ({ h }) => {
  if (!canMay()) return;
  h = Kho.hs(h);
  const nop = S.nop.filter(n => n.hs === h.id).length, dong = S.dong.filter(d => d.hs === h.id).reduce((s, d) => s + d.soTien, 0), { thieu, du } = Kho.soPhi(h.id), buoi = Kho.chuyenCan(h.id).tong;
  moHop(`Xóa ${esc(h.ten)}?`, `<p>Sẽ xóa hẳn tài khoản, <b>${nop} bài nộp</b>, <b>${buoi} lần điểm danh</b> và sổ học phí (đã nộp ${tien(dong)}).${thieu ? ` <b style="color:var(--do)">Em còn thiếu ${tien(thieu)}.</b>` : ''}${du ? ` <b style="color:var(--do)">Em còn dư ${tien(du)} đóng trước.</b>` : ''}</p>
  <p class="nho">Nếu em chỉ nghỉ học, hãy dùng "Cho nghỉ học" để giữ lại điểm danh, điểm và học phí.</p>${xacNhan}`, {
    nut: 'Xóa học sinh', luu(f) { if (!daGoXoa(f)) return false; Kho.xoaHS(h.id); location.hash = 'gv-hs'; bao(`Đã xóa ${h.ten}`); },
  });
};

/* ---- Nghỉ học và học lại: giữ nguyên dữ liệu cũ ---- */
const ngayDu = n => `${+n.slice(8)}/${+n.slice(5, 7)}/${n.slice(0, 4)}`;
const bangNghi = (chu, nut, ten) => `<div class="panel bangnghi"><p>${chu}</p><button class="nut phu vua" data-a="hocLai" ${nut}>${ten}</button></div>`;
function daNghi(l) {
  const ds = Kho.siSoCa(l).filter(h => !Kho.siSo(l).includes(h));
  return ds.length ? `<section class="hep" style="margin-top:28px"><div class="dauma"><h2>Đã nghỉ</h2><span class="so">${ds.length} em</span></div><ul class="ds">${ds.map(h => { const g = Kho.ghi(h.id, l), c = Kho.chuyenCan(h.id, l); return `<li><div><a class="hsten" href="#gv-hs-${h.id}"><b>${esc(h.ten)}</b></a><br><small>Học tới ${ngayDu([g.nghi, h.nghi].filter(Boolean).sort()[0])}, đi học ${c.co}/${c.tong}, điểm TB ${so(Kho.tbHS(h.id, l))}</small></div>${h.nghi || Kho.lop(l).nghi ? '' : `<button class="nut phu vua" data-a="hocLai" data-h="${h.id}" data-l="${l}">Học lại</button>`}</li>`; }).join('')}</ul></section>` : '';
}
HD.choNghi = ({ h, l }) => {
  if (!canMay(1.2)) return;
  const hs = h && Kho.hs(h), lop = l && Kho.lop(l), ten = hs ? hs.ten : lop.ten, { thieu, du } = hs ? Kho.soPhi(h) : { thieu: 0, du: 0 };
  const no = !hs ? Kho.siSo(l).filter(x => Kho.soPhi(x.id).thieu > 0).length : 0;
  moHop(hs && lop ? `Cho ${esc(ten)} nghỉ lớp ${esc(lop.ten)}?` : hs ? `Cho ${esc(ten)} nghỉ học?` : `Cho lớp ${esc(ten)} nghỉ?`, `
  <div><label for="nNgay">Ngày học cuối cùng</label><input class="o" id="nNgay" type="date" name="ngay" value="${Ngay.nay()}" max="${Ngay.nay()}" required></div>
  <p><b>Giữ nguyên:</b> điểm danh, nhận xét, điểm, bài đã nộp và sổ học phí.</p>
  <p><b>Dừng lại:</b> khoản thu các tháng sau${lop && !hs ? ', lịch học sau ngày này' : ''} và bài về nhà còn hạn mà ${hs ? 'em' : 'các em'} chưa nộp. ${tenThang(Ngay.thang())} vẫn tính học phí như đã tạo, muốn bớt thì sửa ở mục Học phí.</p>
  ${thieu ? `<p><b style="color:var(--do)">Em còn thiếu ${tien(thieu)}.</b> Khoản này vẫn hiện trong mục Học phí.</p>` : ''}${du ? `<p><b>Em còn dư ${tien(du)} đóng trước.</b></p>` : ''}${no ? `<p><b style="color:var(--do)">${no} em trong lớp còn thiếu học phí.</b> Các khoản này vẫn hiện trong mục Học phí.</p>` : ''}
  <p class="nho">${hs && !lop ? 'Em nghỉ tất cả các lớp. ' : ''}Có thể cho học lại bất cứ lúc nào.</p>`, {
    nut: hs ? 'Cho nghỉ' : 'Cho lớp nghỉ', luu(f) {
      const n = f.ngay.value; if (!n || n > Ngay.nay()) return loiHop('Ngày học cuối không được sau hôm nay.');
      Kho.choNghi({ hs: h, lop: l }, n); bao(hs ? `${ten} đã nghỉ${lop ? ' lớp ' + lop.ten : ' học'}` : `Lớp ${ten} đã nghỉ`);
    },
  });
};
HD.hocLai = ({ h, l }) => {
  const hs = h && Kho.hs(h), lop = l && Kho.lop(l), ten = hs ? hs.ten : lop.ten;
  moHop(hs && lop ? `${esc(ten)} học lại lớp ${esc(lop.ten)}?` : hs ? `Cho ${esc(ten)} học lại?` : `Mở lại lớp ${esc(ten)}?`, `<p>${hs ? 'Em' : 'Các em'} có tên trở lại khi điểm danh và giao bài${hs ? '' : ', lịch học được xếp lại từ hôm nay'}. Khoản thu ${tenThang(Ngay.thang()).toLowerCase()} được tạo cả tháng nếu chưa có, bạn có thể sửa ở mục Học phí.</p>`, {
    nut: hs ? 'Cho học lại' : 'Mở lại lớp', luu() { Kho.hocLai({ hs: h, lop: l }); bao(hs ? `${ten} đã học lại` : `Đã mở lại lớp ${ten}`); },
  });
};
