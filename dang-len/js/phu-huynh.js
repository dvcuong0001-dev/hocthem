// Trang phụ huynh: vào bằng link riêng và mã PIN, chỉ xem
V.ph = the => {
  const h = Kho.hs(S.xem.hs), th = Ngay.thang();
  if (S.xem.moPH !== h.id) return khungHS(`<div class="tieude"><h1>Tra cứu dành cho phụ huynh</h1></div>`, `<form class="hep luoi" data-pin><p>Phụ huynh nhập mã PIN mà giáo viên đã gửi.</p><div><label for="pin">Mã PIN</label><input class="o pin" id="pin" name="pin" inputmode="numeric" maxlength="6" autocomplete="off" required></div><p id="loiPin" role="alert" style="color:var(--do);font-weight:600"></p><div><button class="nut">Xem kết quả</button></div><p class="nho">Bản bấm thử: mã PIN của em đang chọn là ${h.pin}.</p></form>`, 'Phụ huynh');
  const lop = Kho.lopCua(h.id), p = Kho.phi(h.id, th), no = Kho.noTruoc(h.id, th), can = p.con + no, du = Kho.soPhi(h.id).du, nhan = S.dong.filter(d => d.hs === h.id).sort((a, b) => b.ngay.localeCompare(a.ngay)).slice(0, 3), c = Kho.chuyenCan(h.id);
  const nk = Kho.lopTung(h.id).flatMap(l => { const ds = Kho.buoiCua(l.id); return ds.map((b, i) => ({ l, b, sau: ds[i + 1]?.ngay || '9999' })); }).filter(x => x.b.diemDanh[h.id]).sort((a, b) => b.b.ngay.localeCompare(a.b.ngay)).slice(0, 10);
  const btvn = ({ l, b, sau }) => S.bai.filter(x => x.lop.includes(l.id) && Kho.duocGiao(x, h.id) && x.giao >= b.ngay && x.giao < sau).map(x => { const n = Kho.nop(x.id, h.id), k = n && Kho.kq(n); return `<div>Bài về nhà: ${esc(x.ten)}, ${n ? k.choCham ? 'đã nộp, chờ chấm' : `<span class="diem">${so(k.tong)}</span>` : Kho.hetHan(x) ? '<span class="the do">không nộp</span>' : `chưa nộp, ${conLai(x)}`}</div>`; }).join('');
  const MAU = { co: 'dung', muon: 'cho', phep: '', vang: 'do' };
  const dau = `<div class="tieude"><div><h1>${esc(h.ten)}</h1><p class="nho">${lop.map(l => `${esc(l.ten)} (${lichChu(l)})`).join('; ')}</p></div>${DT.matches && GG.bat ? '' : '<button class="nut trang vua" data-a="khoaPH">Thoát</button>'}</div>`;
  const diem = `<section class="khoi"><div class="dauma"><h2>Điểm bài về nhà</h2><span>Trung bình ${so(Kho.tbHS(h.id))}</span></div><div style="padding-top:16px">${bieuDo(Kho.diemHS(h.id))}</div></section>`;
  const nhatKy = `<section class="khoi"><div class="dauma"><h2>Nhật ký học tập</h2></div><ol class="nhatky">${nk.map(x => `<li><time datetime="${x.b.ngay}">${ngayNgan(x.b.ngay)}<small>${Ngay.THU[Ngay.tu(x.b.ngay).getDay()]}</small></time><div><span class="the ${MAU[x.b.diemDanh[h.id]]}">${{ co: 'Có mặt', muon: 'Đi muộn', phep: 'Nghỉ phép', vang: 'Vắng không phép' }[x.b.diemDanh[h.id]]}</span> <b>${esc(x.l.ten)}</b>${x.b.noiDung ? `<div>${esc(x.b.noiDung)}</div>` : ''}${btvn(x)}${x.b.nhanXet[h.id] ? `<div class="phe">${esc(x.b.nhanXet[h.id])}</div>` : ''}</div></li>`).join('') || '<li class="trong">Chưa có buổi học nào.</li>'}</ol></section>`;
  const ckhoan = `HP ${+th.slice(5)} ${boDau(h.ten).toUpperCase()}`;
  const hocPhi = `<section class="khoi"><div class="dauma"><h2>Học phí ${tenThang(th).toLowerCase()}</h2>${thePhi(h.id, th)}</div><ul class="ds">${Kho.khoan(h.id, th).map(k => `<li><div>${esc(Kho.lop(k.lop).ten)}${k.lyDo ? `<br><small>${esc(k.lyDo)}</small>` : ''}</div><span class="so">${tien(k.soTien)}</span></li>`).join('')}${Kho.dc(h.id, th).map(k => `<li><div>${esc(k.ten)}</div><span class="so">${cong(k.soTien)}</span></li>`).join('')}${no ? `<li><div>Tháng trước còn thiếu</div><span class="so">${tien(no)}</span></li>` : ''}${p.dong ? `<li><div>Đã đóng</div><span class="so">−${tien(p.dong)}</span></li>` : ''}<li><b>Cần đóng</b><b class="so" style="font-size:20px">${tien(can)}</b></li>${du ? `<li><div>Đóng trước còn dư<br><small>${duChu(h.id, du)}</small></div><span class="so">${tien(du)}</span></li>` : ''}</ul>
    ${can ? `<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-top:16px">${GG.bat ? '' : qrMau()}<div style="flex:1 1 150px"><p>${GG.bat ? 'Khi chuyển khoản, phụ huynh ghi đúng nội dung dưới đây để giáo viên dễ đối chiếu.' : 'Quét mã bằng ứng dụng ngân hàng, số tiền và nội dung được điền sẵn.'}</p><p class="nho" style="margin-top:6px">Nội dung: ${esc(ckhoan)}</p>${DT.matches ? `<button class="nut phu" style="margin-top:10px" data-a="chepCK" data-t="${esc(ckhoan)}">Chép nội dung</button>` : ''}</div></div>` : ''}
    ${nhan.length ? `<h3 style="margin-top:20px">Các lần đã nộp</h3><ul class="ds">${nhan.map(d => `<li><div>${ngayNgan(d.ngay)}/${d.ngay.slice(0, 4)}, ${d.cach.toLowerCase()}</div><span class="so">${tien(d.soTien)}</span></li>`).join('')}</ul>` : ''}</section>`;
  const cc = `<section class="khoi">${khoiCC(h.id)}</section>`;
  if (!DT.matches) return khungHS(dau, `<div class="chinhphu"><div>${diem}${nhatKy}</div><div>${hocPhi}${cc}</div></div>`, 'Phụ huynh');
  // Điện thoại: việc cần biết ngay ở thẻ đầu, chi tiết ở hai thẻ sau. Địa chỉ có hai gạch để không lẫn với link #ph-<mã học sinh>.
  const cuoi = Kho.diemHS(h.id).slice(-1)[0], buoi = nk[0], mo = S.bai.filter(b => Kho.duocGiao(b, h.id) && !Kho.hetHan(b) && !Kho.nop(b.id, h.id)).sort((a, b) => a.han.localeCompare(b.han));
  const o = (den, nho, lon, them, kieu = '') => `<a class="otin ${kieu}" href="#ph--${den}"><small>${nho}</small><b>${lon}</b>${them ? `<small>${them}</small>` : ''}</a>`;
  const tongQuan = `<div class="cactin">${o('hp', `Học phí ${tenThang(th).toLowerCase()}`, can ? `Cần đóng ${tien(can)}` : p.phai ? 'Đã đóng đủ' : 'Chưa có khoản thu', du ? `Đóng trước còn dư ${tien(du)}` : '', can ? 'no' : '')}
    ${buoi ? o('ht', `Buổi gần nhất, ${ngayNgan(buoi.b.ngay)}`, TT[buoi.b.diemDanh[h.id]], `${esc(buoi.l.ten)}${buoi.b.noiDung ? `: ${esc(buoi.b.noiDung)}` : ''}`) : ''}
    ${cuoi ? o('ht', `Bài mới chấm, ${esc(cuoi.b.ten)}`, `${so(cuoi.k.tong)} điểm`, `Trung bình ${so(Kho.tbHS(h.id))}`) : ''}
    ${o('ht', 'Bài về nhà đang mở', mo.length ? `Còn ${mo.length} bài chưa nộp` : 'Không còn bài nào', mo.length ? `${esc(mo[0].ten)}, hạn ${gioNgay(mo[0].han)}` : '')}</div>`;
  const nav = navDuoi({ ht: 'ph--ht', hp: 'ph--hp' }[the] || 'ph', [['ph', 'nha', 'Tổng quan'], ['ph--ht', 'diem', 'Học tập'], ['ph--hp', 'tien', 'Học phí']]);
  return khungHS(dau, { ht: diem + nhatKy + cc, hp: hocPhi }[the] || tongQuan, 'Phụ huynh', nav);
};
HD.chepCK = async ({ t }) => { try { await navigator.clipboard.writeText(t); bao('Đã chép nội dung chuyển khoản'); } catch { bao('Máy chặn chép tự động. Hãy nhấn giữ dòng nội dung để chép.'); } };
HD.khoaPH = () => { if (GG.bat) return HD.thoatGG(); S.xem.moPH = false; Kho.luu(); ve(); };
document.addEventListener('submit', e => {
  if (!e.target.matches('[data-pin]')) return;
  e.preventDefault();
  if (e.target.pin.value === Kho.hs(S.xem.hs).pin) { S.xem.moPH = S.xem.hs; Kho.luu(); ve(); scrollTo(0, 0); } else { $('#loiPin').textContent = 'Mã PIN chưa đúng. Vui lòng kiểm tra lại tin nhắn của giáo viên.'; e.target.pin.select(); }
});
