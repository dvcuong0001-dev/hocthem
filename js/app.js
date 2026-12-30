// Điều hướng theo #địa-chỉ và gắn sự kiện chung
let truoc = null;
function thanhThu(vai) {
  return `<span class="chu">Bản bấm thử, dữ liệu giả</span><div class="vai" role="group" aria-label="Xem với vai">${[['gv', 'Giáo viên'], ['hs', 'Học sinh'], ['ph', 'Phụ huynh']].map(([k, t]) => `<button data-a="doiVai" data-k="${k}" aria-pressed="${k === vai}">${t}</button>`).join('')}</div>
  ${vai === 'gv' ? '' : `<select id="chonHS" data-i="chonHS" aria-label="Xem trang của em">${S.lop.map(l => `<optgroup label="${esc(l.ten)}">${Kho.siSo(l.id).filter(h => Kho.lopCua(h.id)[0] === l).map(h => `<option value="${h.id}" ${h.id === S.xem.hs ? 'selected' : ''}>${esc(h.ten)}</option>`).join('')}</optgroup>`).join('')}</select>`}<button class="cuoi" data-a="datLai">Đặt lại<span class="rong"> dữ liệu</span></button>`;
}
function ve() {
  if (GG.bat && canVao()) { truoc = null; document.body.classList.remove('toan'); $('#thu').innerHTML = ''; $('#app').innerHTML = V.dangNhap(); return; }
  if (GG.bat && GG.phien.doiMK) { truoc = null; document.body.classList.remove('toan'); $('#thu').innerHTML = thanhGG(); $('#app').innerHTML = V.doiLanDau(); return; }
  if (!S) return;
  let h = location.hash.slice(1) || 'gv';
  // Đã đăng nhập vai nào thì chỉ xem trang của vai đó
  if (GG.bat && h.split('-')[0] !== GG.phien.vai) h = GG.phien.vai;
  const p = h.split('-'), vai = ['hs', 'ph'].includes(p[0]) ? p[0] : 'gv', con = p.slice(2).join('-');
  let html, toan = false;
  if (vai === 'hs') { html = p[1] === 'lam' ? V.lam(p[2]) : p[1] === 'kq' ? V.kq(p[2]) : V.nhaHS(p[1] === 'diem'); toan = html.startsWith('<div class="lamdau"'); }
  else if (vai === 'ph') html = V.ph(p[2]);
  else {
    const T = { lop: () => ['gv-lop', p[2] ? V.lop(p[2], p[3]) : V.cacLop()], hs: () => ['gv-hs', p[2] ? V.hs(p[2]) : V.cacHS()], bai: () => ['gv-bai', p[2] ? V.bai(p[2]) : V.cacBai()], giao: () => ['gv-bai', V.giao()], kho: () => ['gv-bai', V.kho()], sua: () => ['gv-bai', V.giao(p[2])], cham: () => ['gv-bai', V.cham(p[2])], phi: () => ['gv-phi', V.phi(con || undefined)] };
    html = khungGV(...(T[p[1]] || (() => ['gv', V.tongQuan()]))());
  }
  const cu = document.activeElement?.id, y = scrollY, trong = $$('.buois,.scroll,.tab').map(e => e.scrollLeft);
  doBD.disconnect(); document.body.classList.toggle('toan', toan);
  $('#thu').innerHTML = GG.bat ? thanhGG() : thanhThu(vai); $('#app').innerHTML = html;
  nhanBang(); ganDe($('#app')); ganAnh($('#app')); $$('.bieudo').forEach(e => doBD.observe(e));
  if (toan) { demLai(Kho.bai(p[2])); cuonDai(); } vuaManHinh();
  if ($('#tongDiem')) capNhatGiao();
  if (truoc === h) { scrollTo(0, y); $$('.buois,.scroll,.tab').forEach((e, i) => { e.scrollLeft = trong[i] || 0; }); if (cu) document.getElementById(cu)?.focus({ preventScroll: true }); }
  else { scrollTo(0, 0); $('.buois [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); const t = $('.tuan'), n = $('.ngay.nay'); if (t && n) t.scrollLeft = n.offsetLeft - t.offsetLeft; $('.tab [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  truoc = h;
}
// Ghi nhãn cột vào từng ô để bảng xếp dọc được trên điện thoại
function nhanBang() { $$('.stack').forEach(t => { const n = $$('thead th', t).map(x => x.textContent); $$('tbody tr', t).forEach(r => [...r.cells].forEach((c, i) => { c.dataset.l = n[i] || ''; })); }); }

HD.doiVai = ({ k }) => { location.hash = k; };
HD.datLai = () => moHop('Đặt lại dữ liệu mẫu?', '<p>Mọi thứ bạn đã bấm thử trên máy này sẽ mất và dữ liệu giả ban đầu được nạp lại.</p>', { nut: 'Đặt lại', luu() { Kho.datLai(); truoc = null; } });
NH.chonHS = el => { S.xem.hs = el.value; Kho.luu(); if (location.hash.startsWith('#hs-')) location.hash = 'hs'; else ve(); };

document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el && !el.disabled) HD[el.dataset.a]?.(el.dataset, el, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-i]'); if (el) NH[el.dataset.i]?.(el); });
document.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (el) TEP[el.dataset.c]?.(el); });
DT.addEventListener('change', () => ve()); // xoay máy hoặc đổi cỡ cửa sổ
addEventListener('hashchange', () => { $('#hop').close(); ve(); });

if (GG.bat) GG.khoiDong();
else { Kho.nap(); Kho.chuanBi(); Kho.luu(); ve(); }
