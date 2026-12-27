// Học phí theo tháng. Tiền nộp vào sổ của từng em, tự trừ từ tháng cũ tới tháng mới; phần dư để dành cho tháng sau.
const cong = x => (x < 0 ? '−' : '+') + tien(Math.abs(x));
const duChu = (h, du) => { const t = Kho.duDen(h, du); return t ? `đủ đến hết ${tenThang(t).toLowerCase()}` : 'tự trừ vào tháng sau'; };
function thePhi(h, th) {
  if (!Kho.coPhi(h, th)) return '<span class="nho">Không có</span>';
  const p = Kho.phi(h, th);
  return !p.con ? '<span class="the dung">Đã đóng</span>' : p.dong ? `<span class="the cho">Còn ${tien(p.con)}</span>` : '<span class="the do">Chưa đóng</span>';
}
// Dòng giải thích vì sao số phải thu khác mức thường
const chiTiet = (h, th) => [...Kho.khoan(h, th).filter(k => k.lyDo).map(k => `${esc(k.lyDo)} (mức thường ${tien(k.goc)})`), ...Kho.dc(h, th).map(d => `${esc(d.ten)} ${cong(d.soTien)}`)].map(t => `<br><small>${t}</small>`).join('');

V.phi = (th = Ngay.thang()) => {
  const sau = Ngay.thang(1), thangs = [...new Set([...Kho.cacThang().slice(-4), sau])].sort(), loc = S.xem.locPhi || '';
  const chuaTao = !Kho.cacThang().includes(th);
  const tatCa = sapTen(S.hs.slice()).map(h => ({ h, p: Kho.phi(h.id, th), no: Kho.noTruoc(h.id, th), du: Kho.soPhi(h.id).du })).filter(x => Kho.coPhi(x.h.id, th) || x.no > 0 || x.du > 0); // em đã nghỉ mà còn nợ hoặc còn dư vẫn có mặt
  const ds = tatCa.filter(x => !loc || (loc === 'no' ? x.p.con + x.no > 0 : loc === 'du' ? x.du > 0 : Kho.khoan(x.h.id, th).some(k => k.lop === loc)));
  const tong = k => tatCa.reduce((s, x) => s + x.p[k], 0), phai = tong('phai'), dong = tong('dong'), thieu = tatCa.filter(x => x.p.con > 0).length;
  const nhan = S.dong.filter(d => d.ngay.startsWith(th)).reduce((s, d) => s + d.soTien, 0);
  const dot = [...new Set(S.dieuChinh.filter(d => d.thang === th && d.dot).map(d => d.dot))].map(k => S.dieuChinh.filter(d => d.dot === k));
  return {
    dau: `<div class="tieude"><div><h1>Học phí ${tenThang(th).toLowerCase()}</h1></div><div class="hangnut">${chuaTao ? '' : `<button class="nut trang" data-a="thuThem" data-t="${th}">Thu thêm cả lớp</button>`}<button class="nut trang" data-a="mucMacDinh">Mức mặc định các lớp</button></div></div>`,
    than: `<div class="chon" style="margin-bottom:24px" role="group" aria-label="Chọn tháng">${thangs.map(t => `<a href="#gv-phi-${t}" ${t === th ? 'aria-current="page"' : ''}>${+t.slice(5)}/${t.slice(0, 4)}</a>`).join('')}</div>
    ${chuaTao ? `<div class="hep luoi"><h2>Chưa tạo khoản thu ${tenThang(th).toLowerCase()}</h2><p>Hệ thống tự tạo vào ngày 1, lấy mức mặc định của lớp, mức riêng và khoản miễn giảm hằng tháng của từng em. Em nào đã đóng trước thì được trừ ngay. Bạn có thể tạo trước để sửa sớm.</p><div><button class="nut" data-a="taoThang" data-t="${th}">Tạo khoản thu cho ${S.ghiDanh.filter(Kho.conHoc).length} lượt học</button></div></div>` : `
    <div class="hep" style="margin-bottom:26px"><div class="lon">${tien(dong)}</div><p style="margin:4px 0 10px">đã đủ cho tháng này trong tổng ${tien(phai)}${thieu ? `, còn ${thieu} em chưa đóng đủ` : ', đã thu đủ'}</p><div class="thanh" style="height:14px;border-radius:7px"><i style="width:${phai ? dong / phai * 100 : 0}%"></i></div><p class="nho" style="margin-top:8px">Tiền thực nhận trong tháng: ${tien(nhan)}, gồm cả tiền trả nợ cũ và đóng trước.</p></div>
    ${dot.length ? `<div class="hep khoi" style="margin-bottom:26px"><h3>Khoản thu thêm cả lớp</h3><ul class="ds">${dot.map(d => `<li><div>${esc(d[0].ten)}, ${esc(Kho.lop(d[0].lop)?.ten)}, ${d.length} em</div><span class="so">${tien(d[0].soTien)}/em</span><button class="lien" data-a="boDot" data-k="${d[0].dot}">Bỏ</button></li>`).join('')}</ul></div>` : ''}
    <div class="chon" style="margin-bottom:12px" role="group" aria-label="Lọc">${[['', 'Tất cả'], ['no', 'Chưa đóng đủ'], ['du', 'Đóng trước còn dư'], ...S.lop.filter(l => !l.nghi || S.thu.some(k => k.lop === l.id && k.thang === th)).map(l => [l.id, l.ten])].map(([k, t]) => `<button data-a="locPhi" data-k="${k}" aria-pressed="${k === loc}">${esc(t)}</button>`).join('')}</div>
    ${ds.length ? `<table class="stack"><thead><tr><th>Học sinh</th><th class="p">Phải thu</th><th class="p">Nợ tháng trước</th><th class="p">Đã đóng</th><th>Tình trạng</th><th class="p">Buổi nghỉ</th><th></th></tr></thead><tbody>${ds.map(({ h, p, no, du }) => {
      const c = Kho.chuyenCan(h.id, null, th), nut = `data-h="${h.id}" data-t="${th}"`;
      return `<tr><td class="dautien"><a class="hsten" href="#gv-hs-${h.id}">${esc(h.ten)}</a><br><small>${Kho.khoan(h.id, th).map(x => esc(Kho.lop(x.lop).ten)).join(', ')}${Kho.lopCua(h.id).length ? '' : ' (đã nghỉ)'}</small></td><td class="p">${tien(p.phai)}${chiTiet(h.id, th)}</td><td class="p">${no ? `<b style="color:var(--do)">${tien(no)}</b>` : ''}</td><td class="p">${p.dong ? tien(p.dong) : ''}</td><td>${thePhi(h.id, th)}${du ? `<br><small>Dư ${tien(du)}, ${duChu(h.id, du)}</small>` : ''}</td><td class="p">${c.tong ? c.phep + c.vang || '0' : '–'}</td><td class="p"><span class="hangnut" style="justify-content:flex-end;flex-wrap:nowrap">${p.con + no ? `<button class="nut phu vua" data-a="nhacPhi" ${nut}>Nhắc</button>` : ''}<button class="nut phu vua" data-a="suaPhi" ${nut}>Sửa</button><button class="nut ${p.con + no ? '' : 'phu'} vua" data-a="ghiDong" ${nut}>Thu tiền</button></span></td></tr>`;
    }).join('')}</tbody></table>` : '<p class="trong">Không có em nào trong mục này.</p>'}`}`,
  };
};
HD.locPhi = ({ k }) => { S.xem.locPhi = k; ve(); };
HD.taoThang = ({ t }) => { Kho.taoThang(t); Kho.luu(); ve(); bao(`Đã tạo khoản thu ${tenThang(t).toLowerCase()}`); };

/* ---- Thu tiền: một tháng, nhiều tháng hoặc một khoản bất kỳ ---- */
// Số cần nộp để đủ tới hết từng tháng, tính từ tháng t
function mocDong(h, t) {
  const s = Kho.soPhi(h), kq = []; let can = Kho.noTruoc(h, t) - s.du;
  for (let i = 0; i < 12; i++) { const m = Ngay.themThang(t, i); can += s.thang[m] && S.thu.some(k => k.thang === m) ? s.thang[m].con : Kho.uocThang(h, m); if (can > 0 && can !== kq.at(-1)?.can) kq.push({ m, can }); }
  return kq;
}
HD.ghiDong = ({ h, t }) => {
  const s = Kho.soPhi(h), moc = mocDong(h, t), no = Kho.noTruoc(h, t), macDinh = s.thang[t]?.con + no > 0 ? moc[0]?.can : 0;
  moHop(`Thu tiền của ${esc(Kho.hs(h).ten)}`, `<p id="fHien" data-h="${h}">${s.thieu ? `Đang thiếu ${tien(s.thieu)}${no ? `, trong đó nợ tháng trước ${tien(no)}` : ''}.` : s.du ? `Đã đóng đủ, còn dư ${tien(s.du)}, ${duChu(h, s.du)}.` : 'Đã đóng đủ các tháng.'}</p>
  <div><label for="fDen">Đóng đến hết</label><select class="o" id="fDen" data-i="dongDen">${moc.map(({ m, can }) => `<option value="${can}">${tenThang(m)}: ${tien(can)}</option>`).join('')}<option value="" ${macDinh ? '' : 'selected'}>Khoản khác, tự nhập số tiền</option></select></div>
  <div class="luoi hai"><div><label for="fGiam">Giảm trừ vào tổng</label><input class="o" id="fGiam" name="giam" inputmode="numeric" data-i="dongGiam" placeholder="Ví dụ: 100.000"></div><div><label for="fLy">Lý do giảm</label><input class="o" id="fLy" name="ly" placeholder="Ví dụ: đóng nhiều tháng"></div></div>
  <div><label for="fTien">Số tiền nhận được</label><input class="o" id="fTien" name="tien" inputmode="numeric" data-i="dongTien" value="${macDinh ? macDinh.toLocaleString('vi-VN') : ''}"></div>
  <p id="fSau" style="font-weight:600"></p>
  <div class="luoi hai"><div><label for="fCach">Hình thức</label><select class="o" id="fCach" name="cach"><option>Chuyển khoản</option><option>Tiền mặt</option></select></div><div><label for="fNgay">Ngày nhận</label><input class="o" type="date" id="fNgay" name="ngay" value="${Ngay.nay()}" required></div></div>`, {
    nut: 'Ghi đã thu', luu(f) {
      const n = docTien(f.tien.value), g = docTien(f.giam.value);
      if (!n && !g) return loiHop('Chưa nhập số tiền.');
      if (g > Kho.phi(h, t).phai) return loiHop(`Giảm trừ không được lớn hơn số phải thu của ${tenThang(t).toLowerCase()}, ${tien(Kho.phi(h, t).phai)}.`);
      if (g) Kho.themDC(h, t, f.ly.value.trim() || 'Giảm trừ', -g);
      if (n) Kho.thuTien(h, n, f.cach.value, f.ngay.value);
      bao(n ? `Đã thu ${tien(n)}${g ? `, giảm trừ ${tien(g)}` : ''}` : `Đã giảm trừ ${tien(g)}`);
    },
  });
  tinhSau();
};
function tinhSau() {
  const h = $('#fHien').dataset.h, s = Kho.soPhi(h), sau = docTien($('#fTien').value) + docTien($('#fGiam').value) + s.du - s.thieu;
  $('#fSau').textContent = sau > 0 ? `Sau khi ghi: dư ${tien(sau)}, ${duChu(h, sau)}.` : sau < 0 ? `Sau khi ghi: còn thiếu ${tien(-sau)}.` : 'Sau khi ghi: vừa đủ, không nợ không dư.';
}
NH.dongDen = el => { if (el.value) $('#fTien').value = Math.max(0, +el.value - docTien($('#fGiam').value)).toLocaleString('vi-VN'); else { $('#fTien').value = ''; $('#fTien').focus(); } tinhSau(); };
NH.dongGiam = el => { NH.oTien(el); if ($('#fDen').value) NH.dongDen($('#fDen')); else tinhSau(); };
NH.dongTien = el => { NH.oTien(el); $('#fDen').value = ''; tinhSau(); };

/* ---- Sửa khoản thu của một em trong một tháng ---- */
HD.suaPhi = ({ h, t }) => {
  const k = Kho.khoan(h, t), d = Kho.dc(h, t);
  if (!k.length && !d.length) return bao('Tháng này em chưa có khoản thu');
  moHop(`${esc(Kho.hs(h).ten)}, ${tenThang(t).toLowerCase()}`, `${k.map((x, i) => `<div class="luoi hai"><div><label for="sp${i}">${esc(Kho.lop(x.lop).ten)}</label><input class="o" id="sp${i}" name="so${i}" inputmode="numeric" data-i="oTien" value="${x.soTien.toLocaleString('vi-VN')}"><small>Mức thường ${tien(x.goc)}</small></div><div><label for="sl${i}">Lý do nếu khác mức thường</label><input class="o" id="sl${i}" name="ly${i}" value="${esc(x.lyDo)}" placeholder="Ví dụ: nghỉ 2 buổi"></div></div>`).join('')}
  ${d.length ? `<div><span class="nhanO">Thu thêm và giảm trừ</span>${d.map(x => { const lap = x.dk && S.dinhKy.some(q => q.id === x.dk); return `<div style="border-bottom:1px solid var(--line);padding:4px 0"><div style="display:flex;justify-content:space-between;gap:12px"><span>${esc(x.ten)}${lap ? ' (hằng tháng)' : ''}</span><span class="so">${cong(x.soTien)}</span></div><div style="display:flex;flex-wrap:wrap;gap:0 20px"><label class="tick nho"><input type="checkbox" name="bo" value="${x.id}">Bỏ ở tháng này</label>${lap ? `<label class="tick nho"><input type="checkbox" name="dung" value="${x.dk}">Dừng từ các tháng chưa tạo</label>` : ''}</div></div>`; }).join('')}</div>` : ''}
  <div class="panel luoi"><b>Thêm một khoản</b><div class="luoi hai"><div><label for="kLoai">Loại</label><select class="o" id="kLoai" name="loai"><option value="-1">Giảm trừ</option><option value="1">Thu thêm</option></select></div><div><label for="kTien">Số tiền</label><input class="o" id="kTien" name="ktien" inputmode="numeric" data-i="oTien" placeholder="100.000"></div></div>
  <div class="luoi hai"><div><label for="kTen">Nội dung</label><input class="o" id="kTen" name="kten" placeholder="Ví dụ: tài liệu, miễn giảm"></div><div><label for="kLap">Áp dụng</label><select class="o" id="kLap" name="lap"><option value="">Chỉ tháng này</option><option value="1">Mọi tháng, từ tháng này</option></select></div></div></div>`, {
    luu(f) {
      const fd = new FormData(f), bo = fd.getAll('bo'), them = docTien(f.ktien.value) * +f.loai.value;
      if (k.reduce((s, _, i) => s + docTien(f['so' + i].value), 0) + d.filter(x => !bo.includes(x.id)).reduce((s, x) => s + x.soTien, 0) + them < 0) return loiHop('Tổng giảm trừ đang lớn hơn học phí của tháng này.');
      k.forEach((x, i) => { x.soTien = docTien(f['so' + i].value); x.lyDo = x.soTien === x.goc ? '' : f['ly' + i].value.trim() || 'Điều chỉnh'; });
      S.dieuChinh = S.dieuChinh.filter(x => !bo.includes(x.id)); S.dinhKy = S.dinhKy.filter(x => !fd.getAll('dung').includes(x.id));
      if (them) Kho.themDC(h, t, f.kten.value.trim() || (them < 0 ? 'Giảm trừ' : 'Thu thêm'), them, !!f.lap.value);
      bao('Đã lưu học phí');
    },
  });
};

/* ---- Thu thêm cho cả lớp, ví dụ tiền tài liệu ---- */
const chonEm = l => Kho.siSo(l).map(h => `<label class="tick"><input type="checkbox" name="em" value="${h.id}" checked>${esc(h.ten)}</label>`).join('') || '<p class="nho">Lớp chưa có học sinh.</p>';
HD.thuThem = ({ t }) => moHop(`Thu thêm, ${tenThang(t).toLowerCase()}`, `<div class="luoi hai"><div><label for="tLop">Lớp</label><select class="o" id="tLop" name="lop" data-i="thuLop">${Kho.lopMo().map(l => `<option value="${l.id}">${esc(l.ten)}</option>`).join('')}</select></div><div><label for="tTien">Số tiền mỗi em</label><input class="o" id="tTien" name="tien" inputmode="numeric" data-i="oTien" placeholder="50.000"></div></div><div><label for="tTen">Nội dung</label><input class="o" id="tTen" name="ten" value="Tài liệu"></div>
  <div><span class="nhanO">Các em phải nộp (bỏ chọn em không lấy)</span><div id="tEm" style="max-height:230px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:0 12px">${chonEm(Kho.lopMo()[0].id)}</div></div>`, {
  nut: 'Thêm khoản thu', luu(f) {
    const n = docTien(f.tien.value), em = new FormData(f).getAll('em'), dot = Kho.id('dot');
    if (!n) return loiHop('Chưa nhập số tiền.'); if (!em.length) return loiHop('Chưa chọn em nào.');
    em.forEach(h => S.dieuChinh.push({ id: Kho.id('c'), hs: h, thang: t, ten: f.ten.value.trim() || 'Thu thêm', soTien: n, dot, lop: f.lop.value })); bao(`Đã thêm ${tien(n)} cho ${em.length} em`);
  },
});
NH.thuLop = el => { $('#tEm').innerHTML = chonEm(el.value); };
HD.boDot = ({ k }) => { const d = S.dieuChinh.filter(x => x.dot === k); moHop(`Bỏ khoản ${esc(d[0].ten)}?`, `<p>${d.length} em sẽ không còn phải nộp ${tien(d[0].soTien)}. Em nào đã nộp thì số tiền đó thành tiền đóng trước.</p>`, { nut: 'Bỏ khoản này', luu: () => { S.dieuChinh = S.dieuChinh.filter(x => x.dot !== k); } }); };

HD.nhacPhi = ({ h, t }) => {
  const e = Kho.hs(h), p = Kho.phi(h, t), no = Kho.noTruoc(h, t);
  const dong = [...Kho.khoan(h, t).map(k => `- ${Kho.lop(k.lop).ten}: ${tien(k.soTien)}${k.lyDo ? ` (${k.lyDo})` : ''}`), ...Kho.dc(h, t).map(d => `- ${d.ten}: ${cong(d.soTien)}`)].join('\n');
  hopTinNhan('Tin nhắn nhắc học phí', `Kính gửi phụ huynh em ${e.ten},\nHọc phí ${tenThang(t).toLowerCase()}: ${tien(p.phai)}\n${dong}${p.dong ? `\nĐã đóng: ${tien(p.dong)}` : ''}${no ? `\nTháng trước còn thiếu: ${tien(no)}` : ''}\nTổng cần đóng: ${tien(p.con + no)}.\nNội dung chuyển khoản: HP ${+t.slice(5)} ${boDau(e.ten).toUpperCase()}\nTrân trọng cảm ơn phụ huynh.`);
};

// Khối học phí ở trang học sinh
function khoiPhi(h) {
  const s = Kho.soPhi(h), th = Ngay.thang(), d = S.dong.filter(x => x.hs === h).sort((a, b) => b.ngay.localeCompare(a.ngay));
  return `<div class="dauma"><h2>Học phí</h2><span>${s.thieu ? `<b style="color:var(--do)">Thiếu ${tien(s.thieu)}</b>` : s.du ? `Dư ${tien(s.du)}` : 'Đã đóng đủ'}</span></div>${s.du ? `<p class="nho" style="padding-top:10px">Tiền đóng trước ${duChu(h, s.du)}.</p>` : ''}
  <ul class="ds">${Object.keys(s.thang).reverse().filter(t => Kho.coPhi(h, t)).slice(0, 4).map(t => `<li><div><b>${tenThang(t)}</b><br><small class="so">${tien(s.thang[t].phai)}</small>${chiTiet(h, t)}</div>${thePhi(h, t)}</li>`).join('')}</ul>
  <div class="hangnut" style="margin:12px 0 20px"><button class="nut vua" data-a="ghiDong" data-h="${h}" data-t="${th}">Thu tiền</button><button class="nut phu vua" data-a="suaPhi" data-h="${h}" data-t="${th}">Sửa tháng này</button></div>
  <h3>Các lần đã nộp</h3><ul class="ds">${d.slice(0, 8).map(x => `<li><div><span class="so">${tien(x.soTien)}</span><br><small>${ngayNgan(x.ngay)}/${x.ngay.slice(0, 4)}, ${x.cach.toLowerCase()}</small></div><button class="lien" data-a="xoaDong" data-k="${x.id}">Xóa</button></li>`).join('') || '<li class="trong">Chưa nộp lần nào.</li>'}</ul>`;
}
HD.xoaDong = ({ k }) => { const d = S.dong.find(x => x.id === k); moHop('Xóa lần nộp này?', `<p>${tien(d.soTien)}, ngày ${ngayNgan(d.ngay)}, của ${esc(Kho.hs(d.hs).ten)}. Số còn thiếu và số dư được tính lại.</p>`, { nut: 'Xóa', luu: () => { S.dong = S.dong.filter(x => x !== d); } }); };

HD.mucMacDinh = () => moHop('Mức học phí mặc định', `<p class="nho">Áp dụng cho các tháng chưa tạo khoản thu. Tháng đã tạo giữ nguyên.</p>${Kho.lopMo().map(l => `<div style="display:grid;grid-template-columns:1fr 170px;gap:12px;align-items:center"><label for="md-${l.id}" style="margin:0;font-size:16px">${esc(l.ten)}</label><input class="o" id="md-${l.id}" name="${l.id}" inputmode="numeric" data-i="oTien" value="${l.hocPhi.toLocaleString('vi-VN')}"></div>`).join('')}`, {
  luu: f => { S.lop.forEach(l => { l.hocPhi = docTien(f[l.id].value); }); bao('Đã lưu mức mặc định'); },
});
TEP.mucLop = el => { const l = Kho.lop(el.dataset.l); l.hocPhi = docTien(el.value); Kho.luu(); ve(); bao(`Mức mặc định của ${l.ten} là ${tien(l.hocPhi)}`); };
HD.mucRieng = ({ h, l }) => {
  const g = Kho.ghi(h, l);
  moHop(`Mức riêng của ${esc(Kho.hs(h).ten)}`, `<p class="nho">Dùng cho các tháng sau. Để trống số tiền nếu muốn quay về mức mặc định ${tien(Kho.lop(l).hocPhi)}.</p><div class="luoi hai"><div><label for="mr">Mỗi tháng</label><input class="o" id="mr" name="m" inputmode="numeric" data-i="oTien" value="${g.mucRieng == null ? '' : g.mucRieng.toLocaleString('vi-VN')}"></div><div><label for="mrl">Lý do</label><input class="o" id="mrl" name="l" value="${esc(g.lyDoMuc)}" placeholder="Ví dụ: anh em ruột"></div></div>`, {
    luu: f => { const t = f.m.value.trim(); g.mucRieng = t ? docTien(t) : null; g.lyDoMuc = t ? f.l.value.trim() : ''; },
  });
};
