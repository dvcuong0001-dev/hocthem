// Nối giao diện với máy chủ Google: đăng nhập, tải dữ liệu, tự lưu thay đổi, gửi bài và tệp
const GG = {
  bat: !!CAU_HINH.api, ban: 1, phien: null, tt: '', luc: 0, anh: null, dang: null, hen: 0, thuLai: 0,
  BANG: ['lop', 'hs', 'ghiDanh', 'buoi', 'bai', 'nop', 'thu', 'dieuChinh', 'dinhKy', 'dong'],
  nho: {
    doc(k) { try { return JSON.parse(localStorage.getItem('so-lop-gg-' + k)); } catch { return null; } },
    ghi(k, v) { try { v == null ? localStorage.removeItem('so-lop-gg-' + k) : localStorage.setItem('so-lop-gg-' + k, JSON.stringify(v)); } catch { /* trình duyệt chặn lưu */ } },
  },
  khoa: () => `${GG.phien.vai}-${GG.phien.id}`,

  async goi(viec, d = {}, han = 90000) {
    const dung = new AbortController(), h = setTimeout(() => dung.abort(), han); let r;
    const mang = () => Object.assign(new Error('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'), { ma: 'mang' });
    try { r = await (await fetch(CAU_HINH.api, { method: 'POST', body: JSON.stringify({ ...d, viec, the: GG.phien?.the }), signal: dung.signal })).text(); } catch { throw mang(); } finally { clearTimeout(h); }
    try { r = JSON.parse(r); } catch { throw Object.assign(new Error('Máy chủ Google trả lời không đúng. Kiểm tra lại địa chỉ máy chủ và quyền truy cập "Bất kỳ ai".'), { ma: 'mang' }); }
    if (r.ok) return r.kq;
    const e = Object.assign(new Error(r.loi), { ma: r.ma });
    if (r.ma === 'phien' && GG.phien) GG.hetPhien();
    if (r.ma === 'doiMK' && GG.phien) GG.phaiDoi();
    throw e;
  },

  trangThai(t) { GG.tt = t; const o = $('#ttLuu'); if (o) { o.textContent = t; o.dataset.loi = /^Chưa/.test(t); } },

  /* ---- Tải và so sánh dữ liệu ---- */
  nap({ du, ban }) {
    if (ban) GG.ban = +ban;
    const cu = S && { nhap: S.nhap, xem: S.xem }, nho = GG.nho.doc('rieng-' + GG.khoa()) || {};
    S = { phienBan: 1, ...du, nhap: cu?.nhap || nho.nhap || {}, xem: cu?.xem || nho.xem || {} };
    if (GG.phien.vai !== 'gv') { S.xem.hs = GG.phien.id; S.xem.moPH = GG.phien.id; }
    Kho.donXem(); GG.luc = Date.now(); GG.anh = GG.chup();
  },
  cot: r => Object.fromEntries(Object.entries(r).filter(([k, v]) => k !== 'id' && k !== 'coMK' && k !== 'pinRieng' && v !== undefined).map(([k, v]) => [k, JSON.stringify(v)])),
  chup: () => Object.fromEntries(GG.BANG.map(t => [t, new Map(S[t].map(r => [r.id, GG.cot(r)]))])),
  // Những gì đã đổi so với lần lưu trước
  khac() {
    const ops = [];
    for (const t of GG.BANG) {
      const cu = GG.anh[t], con = new Set();
      for (const r of S[t]) {
        con.add(r.id); const c = GG.cot(r), g = cu.get(r.id) || {}, v = {};
        for (const k in c) if (c[k] !== g[k]) v[k] = JSON.parse(c[k]);
        for (const k in g) if (!(k in c)) v[k] = null;
        if (!cu.has(r.id) || Object.keys(v).length) ops.push({ t, id: r.id, v, ...(t === 'nop' ? { lan: r.lan } : {}) });
      }
      for (const id of cu.keys()) if (!con.has(id)) ops.push({ t, id, xoa: 1 });
    }
    return ops;
  },
  daLuu(ops) {
    for (const o of ops) { const b = GG.anh[o.t]; if (o.xoa) { b.delete(o.id); continue; } const c = b.get(o.id) || {}; for (const k in o.v) { if (o.v[k] === null && !(S[o.t].find(r => r.id === o.id) || {}).hasOwnProperty(k)) delete c[k]; else c[k] = JSON.stringify(o.v[k]); } b.set(o.id, c); }
  },

  /* ---- Tự lưu ---- */
  luu() {
    if (!GG.phien || !S) return;
    GG.nho.ghi('rieng-' + GG.khoa(), { nhap: S.nhap, xem: S.xem });
    if (GG.phien.vai !== 'gv') return;
    clearTimeout(GG.hen); GG.hen = setTimeout(() => GG.dongBo().catch(() => {}), 900);
  },
  // Chỉ một lần gửi chạy tại một thời điểm; lỗi mạng thì giữ lại và tự gửi tiếp
  async dongBo() {
    clearTimeout(GG.hen);
    if (GG.dang) { await GG.dang.catch(() => {}); return GG.dongBo(); }
    const ops = GG.khac(); if (!ops.length) return GG.trangThai('Đã lưu');
    GG.nho.ghi('cho-' + GG.khoa(), ops); GG.trangThai('Đang lưu…');
    GG.dang = GG.goi('ghi', { ops });
    try {
      const { bo } = await GG.dang; GG.dang = null; GG.thuLai = 0; GG.daLuu(ops); GG.nho.ghi('cho-' + GG.khoa(), null);
      if (bo.length) { bao('Học sinh vừa nộp lại bài đang chấm. Đã tải bài mới.'); await GG.taiLai(true); }
      else if (GG.khac().length) GG.luu(); else GG.trangThai('Đã lưu');
    } catch (e) {
      GG.dang = null;
      if (!GG.phien) throw e;
      GG.trangThai('Chưa lưu được');
      if (['mang', 'ban', 'may'].includes(e.ma)) GG.hen = setTimeout(() => GG.dongBo().catch(() => {}), Math.min(60000, 4000 * 2 ** GG.thuLai++)); else bao(e.message);
      throw e;
    }
  },
  async taiLai(boQua) {
    if (!boQua && GG.phien.vai === 'gv') await GG.dongBo();
    const r = await GG.goi('tai');
    if (!boQua && GG.phien.vai === 'gv' && GG.khac().length) return; // vừa có thao tác mới, giữ lại
    GG.nap(r); GG.trangThai('Đã lưu'); if (!$('#hop').open) ve();
  },
  // Quay lại trang sau một lúc thì lấy dữ liệu mới, trừ khi đang làm dở
  lamMoi() {
    if (!GG.phien || !S || canVao() || Date.now() - GG.luc < 90000 || document.hidden || $('#hop').open || /^#(gv-(cham|giao|sua)|hs-lam)/.test(location.hash) || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    GG.luc = Date.now(); GG.taiLai().catch(() => {});
  },

  /* ---- Tệp ---- */
  b64: blob => new Promise((ok, loi) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = loi; r.readAsDataURL(blob); }),
  async taiLen(blob, d) { const { id } = await GG.goi('taiLen', { ...d, b64: await GG.b64(blob) }, 240000); await Tep.giu(id, blob); return id; },
  async taiVe(id) {
    if (!/^g/.test(id)) return;
    try { const { b64, mime } = await GG.goi('taiVe', { id }, 240000); await Tep.giu(id, await (await fetch(`data:${mime};base64,${b64}`)).blob()); } catch (e) { bao(e.message); }
  },

  /* ---- Phiên đăng nhập ---- */
  async vao(phien) {
    GG.phien = phien; GG.nho.ghi('phien', phien); S = null; if (phien.doiMK) return; veCho('Đang tải dữ liệu…');
    // Thay đổi chưa kịp gửi ở lần trước
    const cho = GG.nho.doc('cho-' + GG.khoa());
    if (cho?.length) { await GG.goi('ghi', { ops: cho }); GG.nho.ghi('cho-' + GG.khoa(), null); }
    GG.nap(await GG.goi('tai')); GG.tt = 'Đã lưu';
  },
  hetPhien() { GG.phien = null; S = null; clearTimeout(GG.hen); GG.nho.ghi('phien', null); $('#hop').close(); ve(); },
  // Còn dùng mật khẩu giáo viên cấp: chỉ hiện trang đổi mật khẩu, đổi xong mới tải dữ liệu
  phaiDoi() { GG.phien.doiMK = true; GG.nho.ghi('phien', GG.phien); S = null; $('#hop').close(); ve(); },
  async khoiDong() {
    const p = GG.nho.doc('phien');
    if (p) try { await GG.vao(p); } catch (e) { if (GG.phien && !GG.phien.doiMK) return veCho(e.message, true); }
    ve();
  },
};
// Đề của giáo viên lên Drive ngay khi chọn; bản bấm thử giữ trong trình duyệt
Tep.luuDe = f => GG.bat ? GG.taiLen(f, { ten: f.name }) : Tep.luu(f);

function veCho(chu, loi) {
  document.body.classList.remove('toan'); $('#thu').innerHTML = '';
  $('#app').innerHTML = khungHS(`<div class="tieude"><h1>${loi ? 'Chưa mở được' : 'Sổ lớp'}</h1></div>`, `<div class="hep luoi"><p role="status">${esc(chu)}</p>${loi ? '<div class="hangnut"><button class="nut" data-a="thuLaiGG">Thử lại</button><button class="nut phu" data-a="thoatGG">Đăng nhập lại</button></div>' : ''}</div>`);
}
HD.thuLaiGG = () => GG.khoiDong();

/* ---- Trang đăng nhập ---- */
const phTuLink = () => (location.hash.match(/^#ph-([a-z0-9]+)$/) || [])[1];
// Đang đăng nhập vai khác mà mở trang học sinh hoặc phụ huynh thì hiện ô đăng nhập của trang đó, phiên cũ giữ tới khi vào được
const vaiKhac = () => { const v = (location.hash.match(/^#(hs|ph)(-|$)/) || [])[1]; return !!v && v !== GG.phien.vai; };
const canVao = () => !GG.phien || vaiKhac() || !!phTuLink() && GG.phien.taiKhoan !== phTuLink();
V.dangNhap = () => {
  const tk = phTuLink(), ph = !!tk || location.hash === '#ph';
  return khungHS(`<div class="tieude"><h1>${ph ? 'Tra cứu dành cho phụ huynh' : 'Đăng nhập'}</h1></div>`, `<form class="luoi" style="max-width:400px" data-vao="${ph ? 'ph' : ''}">
    <div><label for="vTk">${ph ? 'Mã học sinh' : 'Tài khoản'}</label><input class="o" id="vTk" name="taiKhoan" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(tk || '')}" required></div>
    <div><label for="vMk">${ph ? 'Mã PIN' : 'Mật khẩu'}</label><input class="o ${ph ? 'pin' : ''}" id="vMk" name="matKhau" type="${ph ? 'text' : 'password'}" ${ph ? 'inputmode="numeric" maxlength="6" autocomplete="off"' : 'autocomplete="current-password"'} required></div>
    <p id="loiVao" role="alert" style="color:var(--do);font-weight:600"></p><div><button class="nut">${ph ? 'Xem kết quả' : 'Đăng nhập'}</button></div>
    <p>${ph ? 'Mã học sinh và mã PIN nằm trong tin nhắn giáo viên đã gửi. <a href="#hs">Giáo viên, học sinh đăng nhập ở đây</a>' : 'Quên mật khẩu thì nhờ giáo viên cấp lại. <a href="#ph">Phụ huynh tra cứu ở đây</a>'}</p>
    ${GG.phien ? `<p>Máy này đang đăng nhập: ${esc(GG.phien.ten)}${GG.phien.vai === 'ph' ? ' (phụ huynh)' : ''}. <a href="#${GG.phien.vai}">Quay lại trang đó</a></p>` : ''}</form>`, ph ? 'Phụ huynh' : 'Học sinh');
};
document.addEventListener('submit', async e => {
  if (!e.target.matches('[data-vao]')) return;
  e.preventDefault(); const f = e.target, nut = $('.nut', f); $('#loiVao').textContent = ''; nut.disabled = true; nut.textContent = 'Đang kiểm tra…';
  try {
    const p = await GG.goi('dangNhap', { vai: f.dataset.vao, taiKhoan: f.taiKhoan.value, matKhau: f.matKhau.value });
    if (GG.phien) { // đổi tài khoản: gửi nốt thay đổi của giáo viên rồi dọn tệp của phiên cũ
      if (S && GG.phien.vai === 'gv') try { await GG.dongBo(); } catch { throw new Error('Tài khoản giáo viên còn thay đổi chưa lưu lên Google. Kiểm tra mạng rồi thử lại.'); }
      Tep.xoaHet();
    }
    history.replaceState(null, '', '#' + p.vai);
    try { await GG.vao(p); } catch (x) { if (GG.phien && !GG.phien.doiMK) return veCho(x.message, true); }
    ve();
  } catch (x) { nut.disabled = false; nut.textContent = f.dataset.vao ? 'Xem kết quả' : 'Đăng nhập'; $('#loiVao').textContent = x.message; }
});
/* ---- Đổi mật khẩu, mã PIN ---- */
const tenMK = () => GG.phien.vai === 'ph' ? 'mã PIN' : 'mật khẩu';
const oMK = (id, name, nhan, tuDien) => `<div><label for="${id}">${nhan}</label><input class="o ${GG.phien.vai === 'ph' ? 'pin' : ''}" id="${id}" name="${name}" ${GG.phien.vai === 'ph' ? 'type="text" inputmode="numeric" pattern="[0-9]{6}" title="6 chữ số" maxlength="6" autocomplete="off"' : `type="password" autocomplete="${tuDien}-password" ${tuDien === 'new' ? `minlength="${GG.phien.vai === 'gv' ? 8 : 6}"` : ''}`} required></div>`;
const oMoi = () => oMK('mkMoi', 'moi', `${GG.phien.vai === 'ph' ? 'Mã PIN mới (6 số)' : `Mật khẩu mới (ít nhất ${GG.phien.vai === 'gv' ? 8 : 6} ký tự)`}`, 'new') + oMK('mkLai', 'lai', `Nhập lại ${tenMK()} mới`, 'new');
const lechMK = f => f.moi.value.trim() !== f.lai.value.trim() && `Hai lần nhập ${tenMK()} mới chưa giống nhau.`;
V.doiLanDau = () => { const ph = GG.phien.vai === 'ph'; return khungHS(`<div class="tieude"><h1>Đổi ${tenMK()} lần đầu</h1></div>`, `<form class="luoi" style="max-width:400px" data-doi>
    <p>${ph ? `Phụ huynh em ${esc(GG.phien.ten)} đang dùng mã PIN giáo viên cấp. Hãy đặt mã PIN riêng để xem kết quả của em.` : `Chào ${esc(GG.phien.ten)}, em đang dùng mật khẩu giáo viên cấp. Hãy đặt mật khẩu riêng để vào lớp.`}</p>
    <input type="text" name="username" autocomplete="username" value="${esc(GG.phien.taiKhoan)}" hidden>${oMoi()}
    <p id="loiDoi" role="alert" style="color:var(--do);font-weight:600"></p><div><button class="nut">Lưu và tiếp tục</button></div>
    <p>Từ lần sau, đăng nhập bằng ${tenMK()} mới. Nếu quên thì nhờ giáo viên cấp lại.</p></form>`, ph ? 'Phụ huynh' : 'Học sinh'); };
document.addEventListener('submit', async e => {
  if (!e.target.matches('[data-doi]')) return;
  e.preventDefault(); const f = e.target, nut = $('.nut', f), lech = lechMK(f); $('#loiDoi').textContent = lech || ''; if (lech) return f.lai.focus();
  nut.disabled = true; nut.textContent = 'Đang lưu…';
  let p; try { p = await GG.goi('doiMK', { moi: f.moi.value }); } catch (x) { nut.disabled = false; nut.textContent = 'Lưu và tiếp tục'; const o = $('#loiDoi'); if (o) o.textContent = x.message; return; }
  try { await GG.vao(p); } catch (x) { if (GG.phien && !GG.phien.doiMK) return veCho(x.message, true); }
  ve(); if (S) bao(`Đã đổi ${tenMK()}`);
});
const thanhGG = () => !GG.phien ? '' : GG.phien.doiMK ? `<span class="chu">${esc(GG.phien.ten)}</span><button class="cuoi" data-a="thoatGG">Thoát</button>` : `<span class="chu">${esc(GG.phien.ten)}</span>${GG.phien.vai === 'gv' ? `<span id="ttLuu" role="status" data-loi="${/^Chưa/.test(GG.tt)}">${GG.tt}</span>` : ''}<button data-a="taiLaiGG">Tải lại</button>${GG.phien.vai === 'ph' && !('doiMK' in GG.phien) ? '' : `<button data-a="doiMK">Đổi ${tenMK()}</button>`}<button class="cuoi" data-a="thoatGG">Thoát</button>`;
HD.taiLaiGG = async () => { try { await GG.taiLai(); bao('Đã lấy dữ liệu mới nhất'); } catch (e) { bao(e.message); } };
HD.thoatGG = async () => {
  if (S && GG.phien?.vai === 'gv') try { await GG.dongBo(); } catch { return bao('Còn thay đổi chưa lưu lên Google. Kiểm tra mạng rồi thoát lại.'); }
  Tep.xoaHet(); const vai = GG.phien?.vai; GG.hetPhien(); location.hash = vai === 'ph' ? 'ph' : 'hs';
};
HD.doiMK = () => moHop(`Đổi ${tenMK()}`, oMK('mkCu', 'cu', GG.phien.vai === 'ph' ? 'Mã PIN hiện tại' : 'Mật khẩu hiện tại', 'current') + oMoi(), {
  nut: `Đổi ${tenMK()}`, luu(f) {
    const lech = lechMK(f); if (lech) return loiHop(lech);
    GG.goi('doiMK', { cu: f.cu.value, moi: f.moi.value }).then(p => { GG.phien = p; GG.nho.ghi('phien', p); $('#hop').close(); bao(`Đã đổi ${tenMK()}`); }, e => loiHop(e.message)); return false;
  },
});

/* ---- Cấp mật khẩu học sinh ---- */
HD.capMK = async ({ l, h }) => {
  const ds = h ? [Kho.hs(h)] : Kho.siSo(l).filter(x => !x.coMK);
  if (!ds.length) return bao('Các em trong lớp đều đã có mật khẩu. Vào trang từng em để cấp lại.');
  moHop(h ? `Cấp lại mật khẩu cho ${esc(ds[0].ten)}?` : `Cấp mật khẩu cho ${ds.length} em?`, `<p>${h ? 'Mật khẩu cũ (nếu có) sẽ hết tác dụng.' : 'Chỉ cấp cho các em chưa có mật khẩu.'} Mật khẩu mới chỉ hiện một lần, hãy chép lại để gửi cho học sinh.</p>`, {
    nut: 'Cấp mật khẩu', luu(f) {
      $('.nut:not(.phu)', f).disabled = true;
      GG.dongBo().then(() => GG.goi('capMK', { hs: ds.map(x => x.id) })).then(({ ds: ra }) => {
        ra.forEach(x => { Kho.hs(x.id).coMK = true; }); $('#hop').close(); ve();
        hopTinNhan('Tài khoản học sinh', ra.map(x => `${Kho.hs(x.id).ten}\nTài khoản: ${Kho.hs(x.id).taiKhoan}\nMật khẩu: ${x.mk}`).join('\n\n') + '\n\nLần đầu đăng nhập, em sẽ được yêu cầu đổi sang mật khẩu riêng.');
      }).catch(e => { loiHop(e.message); $('.nut:not(.phu)', f).disabled = false; });
      return false;
    },
  });
};

/* ---- Học sinh nộp bài: gửi từng ảnh rồi gửi phiếu ---- */
GG.nopBai = async (b, tl, f) => {
  const nut = $$('.nut,.soat button', f), chu = t => { const o = $('#loiHop'); o.style.color = 'inherit'; o.textContent = t; };
  nut.forEach(n => { n.disabled = true; });
  try {
    tl.ma ??= Kho.id('m') + Math.random().toString(36).slice(2);
    const anh = tl.anh || [], can = anh.filter(a => a.tep && !/^g/.test(a.tep));
    for (let i = 0; i < can.length; i++) {
      chu(`Đang gửi ảnh ${i + 1}/${can.length}…`); const blob = await Tep.doc(can[i].tep);
      if (!blob) throw new Error('Một ảnh không còn trên máy. Hãy bỏ ảnh đó và chụp lại.');
      can[i].tep = await GG.taiLen(blob, { bai: b.id }); GG.luu();
    }
    chu('Đang nộp bài…');
    const r = await GG.goi('nopBai', { bai: b.id, ma: tl.ma, traLoi: { tn: tl.tn, ds: tl.ds, tln: tl.tln, anh } });
    delete S.nhap[khoaLam(b)]; delete cauDang[b.id]; GG.nap(r); GG.luu(); $('#hop').close(); bao('Đã nộp bài');
    location.hash = 'hs-kq-' + Kho.nop(b.id, S.xem.hs).id;
  } catch (e) { if (GG.phien) { loiHop(e.message); $('#loiHop').style.color = ''; nut.forEach(n => { n.disabled = false; }); } }
};

if (GG.bat) {
  document.addEventListener('visibilitychange', () => { if (document.hidden && GG.phien?.vai === 'gv' && S) GG.dongBo().catch(() => {}); else GG.lamMoi(); });
  addEventListener('hashchange', () => GG.lamMoi()); addEventListener('focus', () => GG.lamMoi());
  addEventListener('beforeunload', e => { if (GG.phien?.vai === 'gv' && S && GG.khac().length) e.preventDefault(); });
}
