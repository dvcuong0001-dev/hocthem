// Trang của học sinh: bài cần làm, làm bài, xem kết quả
const lamLai = (b, n) => !n || n.lan < b.soLan;
const coTheNop = b => !Kho.hetHan(b) || b.nopTre;
function khungHS(dau, than, vai = 'Học sinh') { return `<header class="dau dai"><div class="menu"><a class="ten" href="#${vai === 'Học sinh' ? 'hs' : 'ph'}">Sổ lớp</a></div>${dau}</header><main class="dai">${than}</main>`; }

V.nhaHS = () => {
  const h = Kho.hs(S.xem.hs), lop = Kho.lopCua(h.id), cua = S.bai.filter(b => Kho.duocGiao(b, h.id));
  const can = cua.filter(b => !Kho.nop(b.id, h.id) && coTheNop(b)).sort((a, b) => a.han.localeCompare(b.han));
  const xong = cua.map(b => ({ b, n: Kho.nop(b.id, h.id) })).filter(x => x.n || Kho.hetHan(x.b) && !x.b.nopTre).sort((a, b) => b.b.han.localeCompare(a.b.han));
  return khungHS(`<div class="tieude"><div><h1>${esc(h.ten)}</h1><p class="nho">${lop.map(l => esc(l.ten)).join(', ')}</p></div></div>
    <div style="padding-bottom:clamp(20px,3vw,36px)">${can.map(b => { const l = Kho.lop(b.lop.find(x => Kho.ghi(h.id, x))), p = S.nhap[`lam-${h.id}-${b.id}`], d = p && Cham.demLam(b, p); return `<article class="baimoi" style="${mau(l)}"><div><small>${esc(l.ten)}, ${conLai(b)}</small><h2>${esc(b.ten)}</h2><small>${cauTrucChu(b.cauTruc)}. Nộp trước ${gioNgay(b.han)}.</small></div><a class="nut" href="#hs-lam-${b.id}">${d?.lam ? `Làm tiếp (${d.lam}/${d.tong})` : 'Làm bài'}</a></article>`; }).join('') || '<div class="baimoi" style="--mau:#17693b"><h2>Em đã làm hết bài về nhà.</h2></div>'}</div>`,
  `<div class="chinhphu"><section><div class="dauma"><h2>Bài đã qua</h2></div><ul class="ds">${xong.map(({ b, n }) => {
    const k = n && Kho.kq(n);
    return `<li><div><b>${esc(b.ten)}</b><br><small>${n ? `Nộp ${gioNgay(n.luc)}` : `Hết hạn ${gioNgay(b.han)}`}${n?.loiPhe && !k.choCham ? ', có lời phê' : ''}</small></div>${n ? k.choCham ? `<a class="nut phu vua" href="#hs-kq-${n.id}">Chờ thầy cô chấm</a>` : `<a class="diem" style="padding:8px" href="#hs-kq-${n.id}" aria-label="Điểm ${so(k.tong)}, xem bài">${so(k.tong)}</a>` : '<span class="the do">Không nộp</span>'}</li>`;
  }).join('') || '<li class="trong">Chưa có bài nào.</li>'}</ul></section>
  <section><div class="dauma"><h2>Điểm của em</h2><span>Trung bình ${so(Kho.tbHS(h.id))}</span></div><div style="padding-top:16px">${bieuDo(Kho.diemHS(h.id))}</div></section></div>`);
};

const khoaLam = b => `lam-${S.xem.hs}-${b.id}`;
V.lam = id => {
  const b = Kho.bai(id); if (!b) return V.nhaHS();
  const n = Kho.nop(id, S.xem.hs);
  if (!coTheNop(b) || !lamLai(b, n)) return khungHS(`<div class="tieude"><div><a class="lui" href="#hs">‹ Trang của em</a><h1>${esc(b.ten)}</h1></div></div>`, `<div class="hep luoi"><p>${coTheNop(b) ? 'Em đã dùng hết số lần nộp của bài này.' : 'Bài này đã hết hạn nộp.'}</p>${n ? `<div><a class="nut" href="#hs-kq-${n.id}">Xem kết quả</a></div>` : ''}</div>`);
  const tl = S.nhap[khoaLam(b)] ??= n ? JSON.parse(JSON.stringify(n.traLoi)) : phieuTrong(b.cauTruc);
  phieuDang = { tl, sau: () => { Kho.luu(); demLai(b); } };
  return `<div class="lamdau"><a class="lui" href="#hs" aria-label="Về trang của em" style="font-size:26px;min-width:32px;justify-content:center">‹</a><div class="g"><b>${esc(b.ten)}</b><small><span id="dem"></span><span class="dai-chu">, tự lưu trên máy</span>, ${conLai(b)}</small></div><button class="nut" data-a="nopBai" data-b="${id}">Nộp bài</button></div>
  <div class="chedo" role="group" aria-label="Cách hiển thị">${[['de', 'Đề'], ['doi', 'Chia đôi'], ['phieu', 'Phiếu']].map(([k, t]) => `<button data-a="cheDo" data-k="${k}" aria-pressed="${k === (S.xem.che || 'doi')}">${t}</button>`).join('')}</div>
  <div class="lam" data-che="${S.xem.che || 'doi'}" style="--chia:${S.xem.chia || 46}%"><div class="trai" style="min-height:0">${deHTML(b)}</div><button class="keo" data-keo aria-label="Kéo để đổi độ cao đề và phiếu"></button>
  <div class="phai" id="oPhieu">${phieuHTML(b.cauTruc, tl, { diem: b.diem })}${b.cauTruc.tl ? `<h3 style="margin:22px 0 6px">Phần IV. Tự luận</h3><p class="nho">Làm ra giấy, chụp rõ từng trang rồi gửi ở đây.</p><div class="anhs" id="anhs">${anhNho(tl)}</div><div class="hangnut"><label class="nut phu" for="themAnh" style="margin:0;font-size:16px">Chụp hoặc chọn ảnh</label><input class="an" type="file" id="themAnh" data-c="themAnh" accept="image/*" multiple>${b.de ? '<button class="lien" data-a="anhMau">Dùng ảnh mẫu để thử</button>' : ''}</div>` : ''}</div></div>`;
};
const anhNho = tl => tl.anh.map((a, i) => `<div class="anhnho">${anhHTML(a)}<button data-a="xoaAnh" data-i2="${i}" aria-label="Bỏ ảnh ${i + 1}">×</button></div>`).join('');
function demLai(b) { const d = Cham.demLam(b, phieuDang.tl); $('#dem').textContent = `Đã làm ${d.lam}/${d.tong}`; }
function veAnhNho() { const o = $('#anhs'); o.innerHTML = anhNho(phieuDang.tl); ganAnh(o); phieuDang.sau(); }
TEP.themAnh = async el => {
  const ds = [...el.files], tl = phieuDang.tl; el.value = '';
  for (const f of ds) { if (tl.anh.length >= 10) { bao('Mỗi bài gửi tối đa 10 ảnh'); break; } try { tl.anh.push({ tep: await Tep.luu(await Tep.nenAnh(f)) }); } catch { bao(`Không đọc được ảnh ${f.name}. Hãy chụp lại hoặc chọn ảnh JPG.`); } }
  if ($('#anhs')) veAnhNho(); else Kho.luu();
};
HD.anhMau = () => { phieuDang.tl.anh.push({ mau: Kho.bai(location.hash.split('-')[2]).de, sai: false }); veAnhNho(); };
HD.xoaAnh = ({ i2 }) => { phieuDang.tl.anh.splice(i2, 1); veAnhNho(); };
HD.cheDo = ({ k }) => { S.xem.che = k; Kho.luu(); $('.lam').dataset.che = k; $$('[data-a=cheDo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
document.addEventListener('pointerdown', e => {
  const k = e.target.closest?.('[data-keo]'); if (!k) return;
  const l = k.parentElement, r = l.getBoundingClientRect(); k.setPointerCapture(e.pointerId);
  k.onpointermove = v => { S.xem.chia = Math.round(Math.min(80, Math.max(15, (v.clientY - r.top) / r.height * 100))); l.style.setProperty('--chia', S.xem.chia + '%'); };
  k.onpointerup = k.onpointercancel = () => { k.onpointermove = null; Kho.luu(); };
});
HD.nopBai = ({ b }) => {
  b = Kho.bai(b); const tl = phieuDang.tl, d = Cham.demLam(b, tl), n = Kho.nop(b.id, S.xem.hs), con = b.soLan - (n?.lan || 0) - 1;
  if (!d.lam) return bao('Em chưa làm câu nào');
  moHop('Nộp bài?', `<p>${d.lam < d.tong ? `Em còn <b>${d.tong - d.lam} câu chưa làm xong</b>.` : 'Em đã làm đủ các câu.'} ${con > 50 ? 'Bài này được nộp lại nhiều lần.' : con > 0 ? `Sau lần này em còn được nộp lại ${con} lần.` : 'Nộp xong sẽ không sửa được nữa.'}</p>`, {
    nut: 'Nộp bài', huy: 'Làm tiếp', luu(f) {
      if (GG.bat) { GG.nopBai(b, tl, f); return false; }
      if (!coTheNop(b)) { bao('Bài vừa hết hạn nộp'); return; }
      const m = { id: n?.id || Kho.id('n'), bai: b.id, hs: S.xem.hs, luc: Ngay.bayGio(), lan: (n?.lan || 0) + 1, traLoi: JSON.parse(JSON.stringify(tl)), diemTL: Array(b.cauTruc.tl).fill(null), net: {}, loiPhe: '' };
      S.nop = S.nop.filter(x => x !== n); S.nop.push(m); delete S.nhap[khoaLam(b)]; location.hash = 'hs-kq-' + m.id;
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
