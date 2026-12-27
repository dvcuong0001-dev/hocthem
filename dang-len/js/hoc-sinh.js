// Trang của học sinh: bài cần làm, làm bài, xem kết quả
const lamLai = (b, n) => !n || n.lan < b.soLan;
const coTheNop = b => !Kho.hetHan(b) || b.nopTre;
function khungHS(dau, than, vai = 'Học sinh', nav = '') { return `${nav}<header class="dau dai ${nav && 'conav'}"><div class="menu"><a class="ten" href="#${vai === 'Học sinh' ? 'hs' : 'ph'}">Sổ lớp</a></div>${dau}</header><main class="dai">${than}</main>`; }

V.nhaHS = the => {
  const h = Kho.hs(S.xem.hs), lop = Kho.lopCua(h.id), cua = S.bai.filter(b => Kho.duocGiao(b, h.id));
  const can = cua.filter(b => !Kho.nop(b.id, h.id) && coTheNop(b)).sort((a, b) => a.han.localeCompare(b.han));
  const xong = cua.map(b => ({ b, n: Kho.nop(b.id, h.id) })).filter(x => x.n || Kho.hetHan(x.b) && !x.b.nopTre).sort((a, b) => b.b.han.localeCompare(a.b.han));
  const dau = `<div class="tieude"><div><h1>${esc(h.ten)}</h1><p class="nho">${lop.map(l => esc(l.ten)).join(', ')}</p></div></div>`;
  const baiMoi = `<div style="padding-bottom:clamp(20px,3vw,36px)">${can.map(b => { const l = Kho.lop(b.lop.find(x => Kho.ghi(h.id, x))), p = S.nhap[`lam-${h.id}-${b.id}`], d = p && Cham.demLam(b, p); return `<article class="baimoi" style="${mau(l)}"><div><small>${esc(l.ten)}, ${conLai(b)}</small><h2>${esc(b.ten)}</h2><small>${cauTrucChu(b.cauTruc)}. Nộp trước ${gioNgay(b.han)}.</small></div><a class="nut" href="#hs-lam-${b.id}">${d?.lam ? `Làm tiếp (${d.lam}/${d.tong})` : 'Làm bài'}</a></article>`; }).join('') || '<div class="baimoi" style="--mau:#17693b"><h2>Em đã làm hết bài về nhà.</h2></div>'}</div>`;
  const daQua = `<section><div class="dauma"><h2>Bài đã qua</h2></div><ul class="ds">${xong.map(({ b, n }) => {
    const k = n && Kho.kq(n);
    return `<li><div><b>${esc(b.ten)}</b><br><small>${n ? `Nộp ${gioNgay(n.luc)}` : `Hết hạn ${gioNgay(b.han)}`}${n?.loiPhe && !k.choCham ? ', có lời phê' : ''}</small></div>${n ? k.choCham ? `<a class="nut phu vua" href="#hs-kq-${n.id}">Chờ thầy cô chấm</a>` : `<a class="diem" style="padding:8px" href="#hs-kq-${n.id}" aria-label="Điểm ${so(k.tong)}, xem bài">${so(k.tong)}</a>` : '<span class="the do">Không nộp</span>'}</li>`;
  }).join('') || '<li class="trong">Chưa có bài nào.</li>'}</ul></section>`;
  const diem = `<section><div class="dauma"><h2>Điểm của em</h2><span>Trung bình ${so(Kho.tbHS(h.id))}</span></div><div style="padding-top:16px">${bieuDo(Kho.diemHS(h.id))}</div></section>`;
  if (!DT.matches) return khungHS(dau + baiMoi, `<div class="chinhphu">${daQua}${diem}</div>`);
  const nav = navDuoi(the ? 'hs-diem' : 'hs', [['hs', 'bai', 'Bài tập'], ['hs-diem', 'diem', 'Điểm của em']]);
  return the ? khungHS(dau, `${diem}<div class="khoi">${daQua}</div>`, 'Học sinh', nav) : khungHS(dau + baiMoi, daQua, 'Học sinh', nav);
};

const khoaLam = b => `lam-${S.xem.hs}-${b.id}`;
V.lam = id => {
  const b = Kho.bai(id); if (!b) return V.nhaHS();
  const n = Kho.nop(id, S.xem.hs);
  if (!coTheNop(b) || !lamLai(b, n)) return khungHS(`<div class="tieude"><div><a class="lui" href="#hs">‹ Trang của em</a><h1>${esc(b.ten)}</h1></div></div>`, `<div class="hep luoi"><p>${coTheNop(b) ? 'Em đã dùng hết số lần nộp của bài này.' : 'Bài này đã hết hạn nộp.'}</p>${n ? `<div><a class="nut" href="#hs-kq-${n.id}">Xem kết quả</a></div>` : ''}</div>`);
  const tl = S.nhap[khoaLam(b)] ??= n ? JSON.parse(JSON.stringify(n.traLoi)) : phieuTrong(b.cauTruc);
  if (DT.matches) return lamDT(b, tl);
  phieuDang = { tl, sau: () => { Kho.luu(); demLai(b); } };
  return `<div class="lamdau"><a class="lui" href="#hs" aria-label="Về trang của em" style="font-size:26px;min-width:32px;justify-content:center">‹</a><div class="g"><b>${esc(b.ten)}</b><small><span id="dem"></span><span class="dai-chu">, tự lưu trên máy</span>, ${conLai(b)}</small></div><button class="nut" data-a="nopBai" data-b="${id}">Nộp bài</button></div>
  <div class="lam"><div class="trai" style="min-height:0">${deHTML(b)}</div>
  <div class="phai" id="oPhieu">${phieuHTML(b.cauTruc, tl, { diem: b.diem })}${b.cauTruc.tl ? `<h3 style="margin:22px 0 6px">Phần IV. Tự luận</h3><p class="nho">Làm ra giấy, chụp rõ từng trang rồi gửi ở đây.</p><div class="anhs" id="anhs">${anhNho(tl)}</div><div class="hangnut"><label class="nut phu" for="themAnh" style="margin:0;font-size:16px">Chụp hoặc chọn ảnh</label><input class="an" type="file" id="themAnh" data-c="themAnh" accept="image/*" multiple>${b.de ? '<button class="lien" data-a="anhMau">Dùng ảnh mẫu để thử</button>' : ''}</div>` : ''}</div></div>`;
};

/* ---- Làm bài trên điện thoại: đề ở trên, khay trả lời từng câu ở dưới ---- */
const cauDang = {}; let henCau;
function dsCau(b, tl) {
  const c = b.cauTruc, day = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  return [
    ...day(c.tn, i => ({ k: 'tn', i, nhan: `${i + 1}`, phan: 'Trắc nghiệm', tra: tl.tn[i] })),
    ...day(c.ds, i => ({ k: 'ds', i, nhan: `ĐS${i + 1}`, phan: 'Đúng sai', tra: tl.ds[i]?.filter(Boolean).length === 4 ? tl.ds[i].join('') : '' })),
    ...day(c.tln, i => ({ k: 'tln', i, nhan: `TL${i + 1}`, phan: 'Trả lời ngắn', tra: String(tl.tln[i] || '').trim() })),
    ...(c.tl ? [{ k: 'tl', i: 0, nhan: 'Ảnh', phan: 'Làm ra giấy, chụp rõ từng trang', tra: tl.anh.length ? `${tl.anh.length} ảnh` : '' }] : []),
  ];
}
function lamDT(b, tl) {
  phieuDang = { tl, sau(el, v) {
    Kho.luu(); demLai(b); $('#dai').innerHTML = daiCau(b, tl); clearTimeout(henCau);
    // Chọn xong câu trắc nghiệm thì sang câu kế
    if (v && el.dataset.y === '' && cauDang[b.id] < dsCau(b, tl).length - 1) henCau = setTimeout(() => { if (el.isConnected) HD.denCau({ q: cauDang[b.id] + 1 }); }, 450);
  } };
  const ds = dsCau(b, tl); clearTimeout(henCau);
  cauDang[b.id] ??= Math.max(0, ds.findIndex(x => !x.tra));
  return `<div class="lamdau"><a class="lui" href="#hs" aria-label="Về trang của em">‹</a><div class="g"><b>${esc(b.ten)}</b><small><span id="dem"></span>, tự lưu</small></div><button class="nut" data-a="nopBai" data-b="${b.id}">Nộp</button></div>
  <div class="lam">${deHTML(b)}</div>
  <div class="khay" data-b="${b.id}"><button class="kinh" data-a="phongTo">Phóng to</button><div class="daicau" id="dai">${daiCau(b, tl)}</div><div class="motcau" id="oCau">${oCau(b, tl)}</div></div>`;
}
const daiCau = (b, tl) => dsCau(b, tl).map((x, q) => `<button data-a="denCau" data-q="${q}" class="${x.tra ? 'roi' : ''}" ${q === cauDang[b.id] ? 'aria-current="true"' : ''} aria-label="${x.phan}, ${x.nhan}${x.tra ? ', đã làm' : ''}">${x.nhan}${x.tra ? `<b>${x.k === 'tn' ? x.tra : '✓'}</b>` : ''}</button>`).join('');
function oCau(b, tl) {
  const ds = dsCau(b, tl), q = cauDang[b.id], x = ds[q]; if (!x) return '';
  const nut = (v, chon, y, ten) => `<button data-a="chonO" data-i2="${x.i}" data-y="${y}" data-x="${v}" aria-pressed="${chon}" aria-label="${ten} ${v}">${v}</button>`;
  const qua = (d, chu, ten) => `<button class="qua" data-a="denCau" data-q="${q + d}" ${ds[q + d] ? '' : 'disabled'} aria-label="${ten}">${chu}</button>`;
  return `<div class="tencau">${qua(-1, '‹', 'Câu trước')}<div><b>${x.k === 'tl' ? 'Tự luận' : `Câu ${x.i + 1}`}</b><small>${x.phan}${x.k === 'tl' ? '' : `, ${so(b.diem[x.k])} điểm`}</small></div>${qua(1, '›', 'Câu sau')}</div>${{
    tn: () => `<div class="bonnut">${[...'ABCD'].map(v => nut(v, tl.tn[x.i] === v, '', `Câu ${x.i + 1}, đáp án`)).join('')}</div>`,
    ds: () => `<div class="bony">${[0, 1, 2, 3].map(j => `<div><span>${'abcd'[j]}</span>${['Đ', 'S'].map(v => nut(v, tl.ds[x.i]?.[j] === v, j, `Ý ${'abcd'[j]}`)).join('')}</div>`).join('')}</div>`,
    tln: () => `<input class="o" id="tlnDT" data-i="tln" data-i2="${x.i}" value="${esc(tl.tln[x.i] || '')}" autocomplete="off" autocapitalize="none" enterkeyhint="next" placeholder="Nhập kết quả" aria-label="Trả lời ngắn câu ${x.i + 1}">`,
    tl: () => `<div class="anhs" id="anhs">${anhNho(tl)}</div><label class="nut" for="themAnh">${tl.anh.length ? 'Thêm ảnh' : 'Chụp hoặc chọn ảnh'}</label><input class="an" type="file" id="themAnh" data-c="themAnh" accept="image/*" multiple>${b.de ? '<button class="lien" data-a="anhMau">Dùng ảnh mẫu để thử</button>' : ''}`,
  }[x.k]()}`;
}
function cuonDai() { const d = $('#dai'), n = d && $('[aria-current]', d); if (n) d.scrollLeft = n.offsetLeft - d.clientWidth / 2 + n.offsetWidth / 2; }
HD.denCau = ({ q }) => {
  clearTimeout(henCau); if ($('#hop').open) $('#hop').close();
  const k = $('.khay'); if (!k) return;
  const b = Kho.bai(k.dataset.b), tl = phieuDang.tl, go = document.activeElement?.id === 'tlnDT'; cauDang[b.id] = +q;
  $('#dai').innerHTML = daiCau(b, tl); $('#oCau').innerHTML = oCau(b, tl); cuonDai(); ganAnh($('#oCau'));
  if (go) $('#tlnDT')?.focus(); // đang gõ thì giữ bàn phím mở
};
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing || e.target.id !== 'tlnDT') return;
  const q = cauDang[$('.khay').dataset.b] + 1; e.preventDefault(); if ($(`#dai [data-q="${q}"]`)) HD.denCau({ q }); else e.target.blur();
});
// Bàn phím mở thì thu trang lại để không che khay trả lời
function vuaManHinh() {
  const v = window.visualViewport; if (!v || v.scale > 1.01) return;
  const co = DT.matches && !!$('.khay'); document.body.style.height = co ? v.height + 'px' : ''; if (co) scrollTo(0, 0);
}
window.visualViewport?.addEventListener('resize', vuaManHinh);

const anhNho = tl => tl.anh.map((a, i) => `<div class="anhnho">${anhHTML(a)}<button data-a="xoaAnh" data-i2="${i}" aria-label="Bỏ ảnh ${i + 1}">×</button></div>`).join('');
function demLai(b) { const d = Cham.demLam(b, phieuDang.tl); $('#dem').textContent = `Đã làm ${d.lam}/${d.tong}`; }
function veAnhNho() { const o = $('#anhs'); o.innerHTML = anhNho(phieuDang.tl); ganAnh(o); phieuDang.sau(); }
TEP.themAnh = async el => {
  const ds = [...el.files], tl = phieuDang.tl; el.value = '';
  for (const f of ds) { if (tl.anh.length >= 10) { bao('Mỗi bài gửi tối đa 10 ảnh'); break; } try { tl.anh.push({ tep: await Tep.luu(await Tep.nenAnh(f)) }); } catch { bao(`Không đọc được ảnh ${f.name}. Hãy chụp lại hoặc chọn ảnh JPG.`); } }
  if ($('#anhs')) veAnhNho(); else if ($('#dai')) phieuDang.sau(); else Kho.luu();
};
HD.anhMau = () => { phieuDang.tl.anh.push({ mau: Kho.bai(location.hash.split('-')[2]).de, sai: false }); veAnhNho(); };
HD.xoaAnh = ({ i2 }) => { phieuDang.tl.anh.splice(i2, 1); veAnhNho(); };
HD.nopBai = ({ b }) => {
  b = Kho.bai(b); const tl = phieuDang.tl, d = Cham.demLam(b, tl), n = Kho.nop(b.id, S.xem.hs), con = b.soLan - (n?.lan || 0) - 1;
  if (!d.lam) return bao('Em chưa làm câu nào');
  moHop('Nộp bài?', `<p>${d.lam < d.tong ? `Em còn <b>${d.tong - d.lam} câu chưa làm xong</b>.` : 'Em đã làm đủ các câu.'} ${con > 50 ? 'Bài này được nộp lại nhiều lần.' : con > 0 ? `Sau lần này em còn được nộp lại ${con} lần.` : 'Nộp xong sẽ không sửa được nữa.'}</p>${DT.matches ? `<div class="soat">${dsCau(b, tl).map((x, q) => `<button type="button" data-a="denCau" data-q="${q}" class="${x.tra ? '' : 'thieu'}">${x.nhan}<b>${esc(x.tra) || 'Thiếu'}</b></button>`).join('')}</div><p class="nho">Chạm vào câu để quay lại sửa.</p>` : ''}`, {
    nut: 'Nộp bài', huy: 'Làm tiếp', luu(f) {
      if (GG.bat) { GG.nopBai(b, tl, f); return false; }
      if (!coTheNop(b)) { bao('Bài vừa hết hạn nộp'); return; }
      const m = { id: n?.id || Kho.id('n'), bai: b.id, hs: S.xem.hs, luc: Ngay.bayGio(), lan: (n?.lan || 0) + 1, traLoi: JSON.parse(JSON.stringify(tl)), diemTL: Array(b.cauTruc.tl).fill(null), net: {}, loiPhe: '' };
      S.nop = S.nop.filter(x => x !== n); S.nop.push(m); delete S.nhap[khoaLam(b)]; delete cauDang[b.id]; location.hash = 'hs-kq-' + m.id;
    },
  });
};

V.kq = id => {
  const n = S.nop.find(x => x.id === id); if (!n || n.hs !== S.xem.hs) return V.nhaHS();
  const b = Kho.bai(n.bai), k = Kho.kq(n), mo = Kho.xemDapAn(b), c = b.cauTruc;
  return khungHS(`<div class="tieude"><div><a class="lui" href="#hs">‹ Trang của em</a><h1>${esc(b.ten)}</h1><p class="nho">Nộp ${gioNgay(n.luc)}${n.luc > b.han ? ', nộp muộn' : ''}</p></div></div>`,
  `<div class="hep"><div class="ketqua khoi"><div class="vongdiem" aria-label="Điểm">${so(k.choCham ? k.tuDong : k.tong)}</div><div>${k.choCham ? `<b>Điểm phần máy chấm</b><br><small>Phần tự luận (tối đa ${so(c.tl * b.diem.tl)} điểm) đang chờ thầy cô chấm.</small>` : `<b>Trên thang ${so(Cham.toiDa(b))} điểm</b><br><small>${PHAN.filter(([p]) => c[p]).map(([p, t]) => `${t.replace(' (chụp ảnh)', '')} ${so(k.phan[p])}`).join(', ')}</small>`}</div></div>
  ${n.loiPhe && !k.choCham ? `<p class="phe khoi">${esc(n.loiPhe)}</p>` : ''}
  ${mo ? '' : `<div class="panel khoi"><p>${b.hienDapAn === 'khong' ? 'Thầy cô không mở đáp án cho bài này.' : `Đáp án và câu đúng, câu sai hiện ra sau hạn nộp, ${gioNgay(b.han)}.`}</p>${lamLai(b, n) && coTheNop(b) ? `<p style="margin-top:10px"><a class="nut phu" href="#hs-lam-${b.id}">Làm lại${b.soLan < 50 ? `, còn ${b.soLan - n.lan} lần` : ''}</a></p>` : ''}</div>`}
  <section class="khoi">${phieuKQ(b, n, mo)}</section>
  ${c.tl && n.traLoi.anh.length ? `<section class="khoi"><h2 style="margin-bottom:10px">Bài tự luận</h2>${n.traLoi.anh.map((a, i) => `<div class="khunganh">${anhHTML(a, k.choCham ? [] : n.net[i])}</div>`).join('')}</section>` : ''}</div>`);
};
