// Giao bài mới và sửa bài: tải đề, chọn cấu trúc phiếu, dán đáp án, chọn lớp và hạn nộp
const baiTrong = () => ({ id: '', ten: '', de: null, tep: '', loai: '', file: '', cauTruc: { tn: 12, ds: 4, tln: 6, tl: 0 }, diem: { tn: 0.25, ds: 1, tln: 0.5, tl: 1 }, thang: 'bo', dapAn: phieuTrong({ tn: 12, ds: 4, tln: 6 }), lop: [], han: Ngay.iso(Ngay.cong(new Date(), 3)) + 'T21:00', soLan: 1, hienDapAn: 'sauhan', nopTre: false });
const CAU_TRUC = [['12 – 4 – 6', { tn: 12, ds: 4, tln: 6, tl: 0 }, { tn: 0.25, ds: 1, tln: 0.5, tl: 1 }], ['20 trắc nghiệm', { tn: 20, ds: 0, tln: 0, tl: 0 }, { tn: 0.5, ds: 1, tln: 0.5, tl: 1 }], ['Chỉ tự luận', { tn: 0, ds: 0, tln: 0, tl: 4 }, { tn: 0.25, ds: 1, tln: 0.5, tl: 2.5 }]];
const PHAN = [['tn', 'Trắc nghiệm'], ['ds', 'Chùm đúng sai'], ['tln', 'Trả lời ngắn'], ['tl', 'Tự luận (chụp ảnh)']];
const G = () => S.nhap.giao;
// Có em nào đã nộp ở bất kỳ lớp nào được giao bài này
const daNop = b => { const ds = Kho.cungGoc(b).map(x => x.id); return S.nop.some(n => ds.includes(n.bai)); };

V.giao = id => {
  if (id && G()?.id !== id) { const b = Kho.bai(id); if (!b) return V.cacBai(); S.nhap.giao = JSON.parse(JSON.stringify(b)); }
  if (!id && (!G() || G().id)) S.nhap.giao = { ...baiTrong(), lop: S.xem.giaoLop ? [S.xem.giaoLop] : [] };
  const g = G(), coNop = id && daNop(g), luot = id ? Kho.cungGoc(g).filter(x => x.lop.length).length : 0, nhap = !id || !Kho.bai(id).lop.length;
  phieuDang = { tl: g.dapAn, sau: () => { Kho.luu(); capNhatGiao(); } };
  return {
    dau: `<div class="tieude"><div><a class="lui" href="${!id ? '#gv-bai' : nhap ? '#gv-kho' : '#gv-bai-' + id}">‹ ${!id ? 'Bài tập' : nhap ? 'Kho bài' : 'Quay lại bài'}</a><h1>${id ? 'Sửa bài' : 'Giao bài mới'}</h1>${coNop ? '<p class="nho">Đã có em nộp bài. Khi bạn sửa đáp án, điểm của các em được tính lại ngay.</p>' : ''}${luot > 1 ? `<p class="nho">Bài đã giao ${luot} lượt. Đề và đáp án sửa ở đây áp dụng cho mọi lượt; hạn nộp chỉ đổi ở lượt này.</p>` : ''}</div></div>`,
    than: `<div class="giaoluoi"><div class="xemde">${deHTML(g)}</div><div>
    <section class="khoi"><div class="dauma"><h2>Đề bài</h2></div><div class="luoi" style="padding-top:14px">
      <div class="hangnut"><label class="nut" for="tepDe" style="margin:0;font-size:16px">${g.tep || g.de ? 'Đổi file đề' : 'Chọn file PDF hoặc ảnh'}</label><input class="an" type="file" id="tepDe" data-c="tepDe" accept="application/pdf,image/*"><button class="nut phu" data-a="deMau">Dùng đề mẫu</button></div>
      <div><label for="gTen">Tên bài</label><input class="o" id="gTen" data-i="gTen" value="${esc(g.ten)}" placeholder="Ví dụ: Cực trị của hàm số" autocomplete="off"></div></div></section>
    <section class="khoi"><div class="dauma"><h2>Cấu trúc phiếu</h2><span id="tongDiem"></span></div>
      ${coNop ? '' : `<div class="chon" style="padding-top:14px">${CAU_TRUC.map(([t], i) => `<button data-a="cauTruc" data-k="${i}">${t}</button>`).join('')}</div>`}
      <table style="margin-top:8px"><thead><tr><th>Phần</th><th style="width:92px">Số câu</th><th style="width:100px">Điểm/câu</th></tr></thead><tbody>${PHAN.map(([k, t]) => `<tr><td>${t}</td><td><input class="o" id="sc-${k}" type="number" min="0" max="60" data-i="soCau" data-k="${k}" value="${g.cauTruc[k]}" ${coNop ? 'disabled' : ''} aria-label="Số câu ${t}"></td><td><input class="o" id="dc-${k}" data-i="diemCau" data-k="${k}" inputmode="decimal" value="${so(g.diem[k])}" aria-label="Điểm mỗi câu ${t}"></td></tr>`).join('')}</tbody></table>
      <div style="margin-top:12px"><label for="thangDS">Cách tính điểm chùm đúng sai</label><select class="o" id="thangDS" data-i="thangDS">${Object.entries(Cham.THANG).map(([k, t]) => `<option value="${k}" ${g.thang === k ? 'selected' : ''}>${t.ten}</option>`).join('')}</select></div></section>
    <section class="khoi"><div class="dauma"><h2>Đáp án</h2><span id="thieuDA"></span></div><div class="luoi" style="padding:14px 0" id="oDan">${oDan()}</div><div id="phieuDA">${phieuHTML(g.cauTruc, g.dapAn)}</div></section>
    <section class="khoi"><div class="dauma"><h2>Giao cho lớp</h2></div><div class="luoi" style="padding-top:8px"><div style="display:flex;flex-wrap:wrap;gap:0 22px">${S.lop.filter(l => !l.nghi || g.lop.includes(l.id)).map(l => `<label class="tick"><input type="checkbox" id="gl-${l.id}" data-i="gLop" value="${l.id}" ${g.lop.includes(l.id) ? 'checked' : ''}>${esc(l.ten)}</label>`).join('')}</div>
      <div class="luoi hai"><div><label for="gHan">Hạn nộp</label><input class="o" type="datetime-local" id="gHan" data-i="gHan" value="${g.han}"></div><div><label for="gLan">Số lần được nộp</label><select class="o" id="gLan" data-i="gLan">${[[1, '1 lần'], [2, '2 lần'], [3, '3 lần'], [99, 'Không giới hạn']].map(([v, t]) => `<option value="${v}" ${g.soLan === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
      <div><label for="gHien">Học sinh xem đáp án</label><select class="o" id="gHien" data-i="gHien">${[['sauhan', 'Sau khi hết hạn nộp'], ['ngay', 'Ngay khi nộp bài'], ['khong', 'Không cho xem']].map(([v, t]) => `<option value="${v}" ${g.hienDapAn === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <label class="tick"><input type="checkbox" id="gTre" data-i="gTre" ${g.nopTre ? 'checked' : ''}>Cho nộp muộn (có ghi chú "nộp muộn")</label></div></section>
    <p id="loiGiao" role="alert" style="color:var(--do);font-weight:600;margin:18px 0 8px"></p><button class="nut" data-a="giaoBai" style="width:100%">${nhap ? 'Giao bài' : 'Lưu thay đổi'}</button>${nhap ? '<button class="nut phu" data-a="luuKho" style="width:100%;margin-top:10px">Lưu vào kho, giao sau</button><p class="nho" style="margin-top:8px">Bài đã giao cũng tự nằm trong kho để giao lại cho lớp khác.</p>' : ''}</div></div>`,
  };
};
function oDan() {
  const c = G().cauTruc;
  return [['tn', 'Dán đáp án trắc nghiệm', '1A 2C 3B 4D… hoặc ACBD…'], ['ds', 'Dán đáp án đúng sai', '1: ĐSSĐ 2: ĐĐSĐ…'], ['tln', 'Dán đáp án trả lời ngắn', '1: 4; 2: 1,5; 3: −2']].filter(([k]) => c[k]).map(([k, t, p]) => `<div><label for="dan-${k}">${t}</label><input class="o" id="dan-${k}" data-i="dan" data-k="${k}" placeholder="${p}" autocomplete="off"></div>`).join('')
    + (c.tln ? '<p class="nho">Trả lời ngắn: 0,5 và 0.5 được coi như nhau. Nhiều đáp án đúng thì ngăn bằng dấu |, ví dụ 0,5|1/2.</p>' : '');
}
function thieuDapAn(g) {
  const c = g.cauTruc, d = g.dapAn;
  return d.tn.slice(0, c.tn).filter(x => !x).length + d.ds.slice(0, c.ds).filter(y => y.some(x => !x)).length + d.tln.slice(0, c.tln).filter(x => !x.trim()).length;
}
function capNhatGiao() {
  const g = G(), t = Cham.toiDa(g), n = thieuDapAn(g), co = g.cauTruc.tn + g.cauTruc.ds + g.cauTruc.tln;
  $('#tongDiem').innerHTML = `<span class="the ${t === 10 ? 'dung' : 'cho'}">Tổng ${so(t)} điểm</span>`;
  $('#thieuDA').innerHTML = !co ? '' : `<span class="the ${n ? 'cho' : 'dung'}">${n ? `Còn thiếu ${n} câu` : 'Đã đủ đáp án'}</span>`;
}
function doiCauTruc() {
  const g = G(), c = g.cauTruc, d = g.dapAn, t = phieuTrong(c);
  g.dapAn = { tn: t.tn.map((_, i) => d.tn[i] || ''), ds: t.ds.map((y, i) => d.ds[i] || y), tln: t.tln.map((_, i) => d.tln[i] || '') };
  phieuDang.tl = g.dapAn; $('#oDan').innerHTML = oDan(); $('#phieuDA').innerHTML = phieuHTML(c, g.dapAn); Kho.luu(); capNhatGiao();
}
NH.gTen = el => { G().ten = el.value; Kho.luu(); };
NH.soCau = el => { G().cauTruc[el.dataset.k] = Math.min(60, Math.max(0, Math.floor(+el.value || 0))); doiCauTruc(); };
NH.diemCau = el => { const v = Number(el.value.replace(',', '.')); if (v >= 0) { G().diem[el.dataset.k] = v; Kho.luu(); capNhatGiao(); } };
NH.thangDS = el => { G().thang = el.value; Kho.luu(); };
NH.dan = el => { const g = G(), k = el.dataset.k; if (!el.value.trim()) return; g.dapAn[k] = Cham[{ tn: 'docTN', ds: 'docDS', tln: 'docTLN' }[k]](el.value, g.cauTruc[k]); $('#phieuDA').innerHTML = phieuHTML(g.cauTruc, g.dapAn); Kho.luu(); capNhatGiao(); };
NH.gLop = () => { G().lop = $$('[data-i=gLop]:checked').map(x => x.value); Kho.luu(); };
NH.gHan = el => { G().han = el.value; Kho.luu(); };
NH.gLan = el => { G().soLan = +el.value; Kho.luu(); };
NH.gHien = el => { G().hienDapAn = el.value; Kho.luu(); };
NH.gTre = el => { G().nopTre = el.checked; Kho.luu(); };
HD.cauTruc = ({ k }) => { const [, c, d] = CAU_TRUC[k]; Object.assign(G(), { cauTruc: { ...c }, diem: { ...d } }); doiCauTruc(); PHAN.forEach(([p]) => { $('#sc-' + p).value = c[p]; $('#dc-' + p).value = so(d[p]); }); };
HD.deMau = () => { const m = JSON.parse(JSON.stringify(DE_MAU.d12)); const g = G(), coNop = g.id && daNop(g); if (coNop) return bao('Bài đã có em nộp nên không đổi sang đề mẫu được'); Object.assign(g, { de: 'd12', tep: '', loai: '', file: m.file, ten: m.ten, cauTruc: m.cauTruc, diem: m.diem, dapAn: m.dapAn }); Kho.luu(); ve(); bao('Đã nạp đề mẫu kèm đáp án'); };
HD.giaoCho = ({ l }) => { S.xem.giaoLop = l; if (G()?.id) S.nhap.giao = null; else if (G() && !G().lop.includes(l)) G().lop.push(l); location.hash = 'gv-giao'; };
const TEP = {}; // xử lý chọn file (data-c)
TEP.tepDe = async el => {
  const f = el.files[0]; if (!f) return;
  const loai = f.type.startsWith('image/') ? 'anh' : f.type === 'application/pdf' || /\.pdf$/i.test(f.name) ? 'pdf' : '';
  if (!loai) return bao('Chỉ nhận file PDF hoặc ảnh. File Word thì lưu sang PDF trước nhé.');
  if (f.size > 15e6) return bao('File lớn hơn 15 MB. Hãy nén bớt rồi thử lại.');
  if (GG.bat) bao('Đang tải đề lên Google Drive…');
  let tep; try { tep = await Tep.luuDe(f); } catch (e) { return bao(e.message); }
  const g = G(); if (!g) return;
  Object.assign(g, { tep, loai, file: f.name, de: null }); g.ten ||= f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ');
  Kho.luu(); ve();
};
const NOI_DUNG = ['ten', 'de', 'tep', 'loai', 'file', 'cauTruc', 'diem', 'thang', 'dapAn'];
function luuBai(vaoKho) {
  const g = G(), loi = [], cu = g.id ? Kho.bai(g.id) : null;
  if (!g.tep && !g.de && !cu) loi.push('chưa chọn file đề');
  if (!g.ten.trim()) loi.push('chưa đặt tên bài');
  if (!vaoKho) {
    if (!Object.values(g.cauTruc).some(Boolean)) loi.push('phiếu chưa có câu nào');
    const n = thieuDapAn(g); if (n) loi.push(`còn ${n} câu chưa có đáp án`);
    if (!g.lop.length) loi.push('chưa chọn lớp');
    if (!g.han || !cu?.lop.length && g.han <= Ngay.bayGio()) loi.push('hạn nộp phải ở sau thời điểm này');
  }
  if (loi.length) return void ($('#loiGiao').textContent = `Chưa ${vaoKho ? 'lưu' : 'giao'} được: ${loi.join(', ')}.`);
  const b = JSON.parse(JSON.stringify(g)); b.ten = b.ten.trim();
  if (vaoKho) b.lop = [];
  if (!cu?.lop.length) b.giao = Ngay.nay();
  if (cu) { Object.assign(cu, b); Kho.cungGoc(cu).forEach(x => NOI_DUNG.forEach(k => { x[k] = JSON.parse(JSON.stringify(b[k] ?? null)); })); }
  else { b.id = b.goc = Kho.id('b'); S.bai.push(b); }
  S.nhap.giao = null; S.xem.giaoLop = null; Kho.luu();
  bao(vaoKho ? 'Đã lưu vào kho bài' : cu?.lop.length && g.id ? 'Đã lưu, điểm được tính lại' : `Đã giao bài cho ${b.lop.map(l => Kho.lop(l).ten).join(', ')}`);
  location.hash = vaoKho ? 'gv-kho' : 'gv-bai-' + b.id;
}
HD.giaoBai = () => luuBai(false);
HD.luuKho = () => luuBai(true);

/* ---- Kho bài: mỗi bài một dòng, giao lại được cho lớp khác ---- */
const tabBai = h => `<nav class="tab" aria-label="Bài tập">${[['gv-bai', 'Đã giao'], ['gv-kho', 'Kho bài']].map(([k, t]) => `<a href="#${k}" ${k === h ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
V.kho = () => ({
  dau: '<div class="tieude"><h1>Kho bài tập</h1></div>',
  than: `${tabBai('gv-kho')}<div style="max-width:420px;margin-bottom:10px"><label for="timBai">Tìm bài</label><input class="o" id="timBai" type="search" data-i="timBai" value="${esc(S.xem.timBai || '')}"></div>${S.xem.khoLop ? `<p style="margin-bottom:10px">Đang chọn bài cho <b>${esc(Kho.lop(S.xem.khoLop).ten)}</b>. <button class="lien" data-a="boKhoLop">Xem cả kho</button></p>` : ''}<div id="dsKho">${dsKho()}</div>`,
});
function dsKho() {
  const t = boDau(S.xem.timBai || '').trim(), l = S.xem.khoLop;
  const ds = [...new Set(S.bai.map(b => b.goc))].map(g => S.bai.filter(b => b.goc === g)).filter(a => boDau(a[0].ten).includes(t) && !(l && a.some(b => b.lop.includes(l)))).reverse();
  return ds.length ? `<ul class="ds">${ds.map(a => { const b = a[0], da = a.filter(x => x.lop.length); return `<li class="khodong"><div><b>${esc(b.ten)}</b><br><small>${cauTrucChu(b.cauTruc)}</small><br><small>${da.length ? 'Đã giao: ' + da.map(x => `<a href="#gv-bai-${x.id}">${x.lop.map(q => esc(Kho.lop(q).ten)).join(', ')}</a> (${ngayNgan(x.giao)})`).join(', ') : 'Chưa giao lớp nào'}</small></div><span class="hangnut">${da.length ? '' : `<button class="nut phu vua xoa" data-a="xoaBai" data-b="${b.id}">Xóa</button>`}<a class="nut phu vua" href="#gv-sua-${b.id}">Xem, sửa</a><button class="nut vua" data-a="giaoLai" data-b="${b.id}">Giao cho lớp</button></span></li>`; }).join('')}</ul>` : '<p class="trong">Không có bài nào phù hợp.</p>';
}
NH.timBai = el => { S.xem.timBai = el.value; $('#dsKho').innerHTML = dsKho(); };
HD.layKho = ({ l }) => { S.xem.khoLop = l; Kho.luu(); location.hash = 'gv-kho'; };
HD.boKhoLop = () => { S.xem.khoLop = null; Kho.luu(); ve(); };
HD.xoaBai = ({ b }) => { b = Kho.bai(b); moHop('Xóa bài khỏi kho?', `<p>Bài "${esc(b.ten)}" chưa giao cho lớp nào và sẽ bị xóa hẳn.</p>`, { nut: 'Xóa bài', luu: () => { S.bai = S.bai.filter(x => x !== b); } }); };
HD.giaoLai = ({ b }) => {
  b = Kho.bai(b); const cung = Kho.cungGoc(b), thieu = thieuDapAn(b);
  if (thieu || !Object.values(b.cauTruc).some(Boolean)) { bao('Bài chưa đủ đáp án. Hãy điền nốt rồi giao.'); location.hash = 'gv-sua-' + b.id; return; }
  const da = new Set(cung.flatMap(x => x.lop));
  moHop('Giao bài cho lớp', `<p><b>${esc(b.ten)}</b><br><small>Dùng lại đề và đáp án trong kho. Điểm của mỗi lớp được thống kê riêng.</small></p>
  <div><span class="nhanO">Lớp</span>${Kho.lopMo().map(l => `<label class="tick"><input type="checkbox" name="lop" value="${l.id}" ${da.has(l.id) ? 'disabled' : l.id === S.xem.khoLop ? 'checked' : ''}>${esc(l.ten)}${da.has(l.id) ? ' <small>đã giao</small>' : ''}</label>`).join('')}</div>
  <div class="luoi hai"><div><label for="rHan">Hạn nộp</label><input class="o" type="datetime-local" id="rHan" name="han" value="${Ngay.iso(Ngay.cong(new Date(), 3))}T21:00" required></div><div><label for="rLan">Số lần được nộp</label><select class="o" id="rLan" name="lan">${[[1, '1 lần'], [2, '2 lần'], [3, '3 lần'], [99, 'Không giới hạn']].map(([v, t]) => `<option value="${v}" ${v === b.soLan ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
  <label class="tick"><input type="checkbox" name="bo" checked>Bỏ qua em đã nhận bài này ở lớp khác</label>`, {
    nut: 'Giao bài', luu(f) {
      const fd = new FormData(f), lop = fd.getAll('lop'), daNhan = fd.get('bo') ? new Set(cung.flatMap(x => Kho.nguoiLam(x).map(h => h.id))) : new Set();
      if (!lop.length) return loiHop('Chưa chọn lớp.');
      if (f.han.value <= Ngay.bayGio()) return loiHop('Hạn nộp phải ở sau thời điểm này.');
      const luot = lop.map(l => { const bo = Kho.siSo(l).map(h => h.id).filter(h => daNhan.has(h)); Kho.siSo(l).forEach(h => fd.get('bo') && daNhan.add(h.id)); return { l, bo }; });
      const trong = luot.find(x => Kho.siSo(x.l).length === x.bo.length); if (trong) return loiHop(`${Kho.lop(trong.l).ten} không còn em nào chưa nhận bài này.`);
      luot.forEach(({ l, bo }) => {
        const moi = { ...JSON.parse(JSON.stringify(b)), lop: [l], bo, giao: Ngay.nay(), han: f.han.value, soLan: +f.lan.value };
        const nhap = S.bai.find(x => x.goc === b.goc && !x.lop.length);
        if (nhap) Object.assign(nhap, moi, { id: nhap.id }); else S.bai.push({ ...moi, id: Kho.id('b') });
      });
      S.xem.khoLop = null; const bo = luot.reduce((s, x) => s + x.bo.length, 0);
      bao(`Đã giao cho ${lop.map(l => Kho.lop(l).ten).join(', ')}${bo ? `, bỏ qua ${bo} em đã nhận` : ''}`); location.hash = 'gv-bai';
    },
  });
};
