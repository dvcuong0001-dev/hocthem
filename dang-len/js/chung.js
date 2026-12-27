// Đồ dùng chung: định dạng, hộp thoại, phiếu trả lời, khung xem đề, ảnh bài làm, biểu đồ
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const so = x => x == null ? '–' : String(Cham.tron(x)).replace('.', ',');
const tien = x => x.toLocaleString('vi-VN') + '\u00a0đ';
const docTien = s => Number(String(s).replace(/\D/g, '')) || 0;
const ngayNgan = s => `${+s.slice(8, 10)}/${+s.slice(5, 7)}`;
const gioNgay = s => `${s.slice(11, 16)} ngày ${ngayNgan(s)}`;
const tenThang = t => `Tháng ${+t.slice(5)}/${t.slice(0, 4)}`;
const cachNgay = s => Math.round((Ngay.tu(s) - Ngay.tu(Ngay.nay())) / 864e5);
function conLai(b) {
  if (Kho.hetHan(b)) return 'đã hết hạn';
  const n = cachNgay(b.han);
  return n === 0 ? 'hết hạn hôm nay' : n === 1 ? 'còn đến ngày mai' : `còn ${n} ngày`;
}
const lichChu = l => l.lich.length ? l.lich.map(g => `${Ngay.NGAN[g.thu]} ${g.gio}`).join(', ') : 'Chưa có lịch';
const mau = l => `--mau:var(--mau${l.mau})`;
const cauTrucChu = c => [c.tn && `${c.tn} trắc nghiệm`, c.ds && `${c.ds} chùm đúng sai`, c.tln && `${c.tln} trả lời ngắn`, c.tl && `${c.tl} tự luận`].filter(Boolean).join(', ') || 'chưa có câu nào';

const ICON = {
  nha: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', lop: '<path d="M6 3h13v18H6zM6 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2M10 8h5"/>',
  nguoi: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', bai: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>', tien: '<path d="M3 6h18v12H3z"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9v6M18 9v6"/>', diem: '<path d="M4 20V11M10 20V4M16 20v-7M2 20h19"/>',
};
// Điện thoại dùng màn hình riêng: thẻ ở cuối trang và khay trả lời từng câu
const DT = matchMedia('(max-width:760px)');
const navDuoi = (dang, ds) => `<nav class="navduoi" aria-label="Các phần">${ds.map(([h, i, t]) => `<a href="#${h}" ${h === dang ? 'aria-current="page"' : ''}>${icon(i)}<span>${t}</span></a>`).join('')}</nav>`;
const icon = t => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg>`;

let hen;
function bao(t) { const b = $('#bao'); b.textContent = t; b.classList.add('hien'); clearTimeout(hen); hen = setTimeout(() => b.classList.remove('hien'), 3200); }

// Hộp thoại. luu(form) trả về false thì giữ nguyên hộp.
function moHop(tieuDe, than, { nut = 'Lưu', luu, huy = 'Hủy' } = {}) {
  const h = $('#hop');
  h.innerHTML = `<form method="dialog"><h2>${tieuDe}</h2>${than}<p id="loiHop" role="alert"></p><div class="hangnut"><button type="button" class="nut phu" data-a="dongHop">${luu ? huy : 'Đóng'}</button>${luu ? `<button class="nut">${nut}</button>` : ''}</div></form>`;
  h.onsubmit = e => { e.preventDefault(); if (luu && luu(e.target) !== false) { h.close(); Kho.luu(); ve(); } };
  h.showModal();
}
// Báo lỗi ngay trong hộp thoại và giữ hộp mở
function loiHop(t) { $('#loiHop').textContent = t; return false; }
async function chepChu(o) {
  try { await navigator.clipboard.writeText(o.value); bao('Đã chép. Dán vào Zalo để gửi.'); } catch { o.focus(); o.select(); bao('Trình duyệt chặn chép tự động. Nhấn Ctrl+C để chép.'); }
}
function hopTinNhan(tieuDe, chu) {
  moHop(tieuDe, `<textarea class="o" id="tinNhan" rows="9" aria-label="Nội dung tin nhắn">${esc(chu)}</textarea><div><button type="button" class="nut" data-a="chepTin">Chép tin nhắn</button></div>`);
}

// HD: xử lý bấm (data-a). NH: xử lý gõ/chọn (data-i).
const HD = {
  dongHop: () => $('#hop').close(),
  chepTin: () => chepChu($('#tinNhan')),
  zoom({ k }, el) {
    const t = $('.trangs', el.closest('.de')), z = Math.min(300, Math.max(50, (+t.dataset.z || 100) + +k));
    t.dataset.z = z; t.style.width = z + '%';
  },
  // Điện thoại: một chạm để phóng to, giữ nguyên chỗ đang đọc
  phongTo(_, el) {
    const o = $('.de .cu'), t = $('.trangs', o), to = t.dataset.z !== '170', cu = o.scrollTop / t.offsetHeight;
    t.dataset.z = to ? 170 : 100; t.style.width = t.dataset.z + '%'; el.textContent = to ? 'Vừa khổ' : 'Phóng to';
    o.scrollTop = cu * t.offsetHeight; o.scrollLeft = 0;
  },
};
const NH = {};

/* ---- Phiếu trả lời: dùng cho giáo viên nhập đáp án và học sinh làm bài ---- */
let phieuDang = null; // { tl, sau }: đối tượng đang điền và việc cần làm sau mỗi lần điền
function phieuHTML(c, tl, { diem } = {}) {
  const o = (i, x, tr, chon, y = '') => `<button type="button" class="tron" data-a="chonO" data-i2="${i}" data-y="${y}" data-x="${x}" aria-pressed="${chon}" aria-label="${tr} ${x}"><i>${x}</i></button>`;
  const d = k => diem ? `<span>${so(diem[k])} điểm/câu</span>` : '';
  return `<div class="phieu">
  ${c.tn ? `<h3>Phần I. Trắc nghiệm ${d('tn')}</h3><div class="tnluoi">${lap(c.tn, i => `<div class="cau"><b>${i + 1}</b>${[...'ABCD'].map(x => o(i, x, `Câu ${i + 1}, đáp án`, tl.tn[i] === x)).join('')}</div>`)}</div>` : ''}
  ${c.ds ? `<h3>Phần II. Đúng sai ${d('ds')}</h3>${lap(c.ds, i => `<div class="chum"><b>Câu ${i + 1}</b><div class="y">${[0, 1, 2, 3].map(j => `<div><span>${'abcd'[j]}</span>${['Đ', 'S'].map(x => o(i, x, `Câu ${i + 1} ý ${'abcd'[j]}`, tl.ds[i]?.[j] === x, j)).join('')}</div>`).join('')}</div></div>`)}` : ''}
  ${c.tln ? `<h3>Phần III. Trả lời ngắn ${d('tln')}</h3>${lap(c.tln, i => `<div class="cau"><b>${i + 1}</b><input class="o tln" id="tln${i}" data-i="tln" data-i2="${i}" value="${esc(tl.tln[i] || '')}" autocomplete="off" aria-label="Trả lời ngắn câu ${i + 1}"></div>`)}` : ''}
  </div>`;
}
const lap = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const phieuTrong = c => ({ tn: Array(c.tn).fill(''), ds: Array.from({ length: c.ds }, () => ['', '', '', '']), tln: Array(c.tln).fill(''), anh: [] });
HD.chonO = ({ i2, y, x }, el) => {
  const { tl, sau } = phieuDang;
  if (y === '') tl.tn[i2] = tl.tn[i2] === x ? '' : x; else { tl.ds[i2] ??= ['', '', '', '']; tl.ds[i2][y] = tl.ds[i2][y] === x ? '' : x; }
  const v = y === '' ? tl.tn[i2] : tl.ds[i2][y];
  $$('[data-a=chonO]', el.parentElement).forEach(b => b.setAttribute('aria-pressed', b.dataset.x === v));
  sau(el, v);
};
NH.tln = el => { phieuDang.tl.tln[el.dataset.i2] = el.value; phieuDang.sau(); };

// Phiếu đã chấm: chỉ tô đúng/sai khi được phép xem đáp án
function phieuKQ(b, n, mo) {
  const c = b.cauTruc, k = b.dapAn, q = Kho.kq(n), t = n.traLoi;
  const dh = ok => mo ? `<span class="dau-hieu ${ok ? 'ok' : 'ko'}">${ok ? 'Đúng' : 'Sai'}</span>` : '';
  const o = (x, chon, dung) => `<span class="tron ${mo ? dung ? 'dap' : chon ? 'sai' : '' : ''}" ${chon ? 'aria-pressed="true"' : ''}><i>${x}</i></span>`;
  return `<div class="phieu kq">
  ${c.tn ? `<h3>Phần I. Trắc nghiệm <span>${so(q.phan.tn)} / ${so(c.tn * b.diem.tn)} điểm</span></h3><div class="tnluoi">${lap(c.tn, i => `<div class="cau"><b>${i + 1}</b>${[...'ABCD'].map(x => o(x, t.tn[i] === x, k.tn[i] === x)).join('')}${dh(q.tn[i])}</div>`)}</div>` : ''}
  ${c.ds ? `<h3>Phần II. Đúng sai <span>${so(q.phan.ds)} / ${so(c.ds * b.diem.ds)} điểm</span></h3>${lap(c.ds, i => `<div class="chum"><div class="cau" style="border:0"><span>Câu ${i + 1}</span>${mo ? `<span class="dau-hieu ${q.ds[i].every(Boolean) ? 'ok' : 'ko'}">Đúng ${q.ds[i].filter(Boolean).length}/4 ý</span>` : ''}</div><div class="y">${[0, 1, 2, 3].map(j => `<div><span>${'abcd'[j]}</span>${['Đ', 'S'].map(x => o(x, t.ds[i]?.[j] === x, k.ds[i][j] === x)).join('')}</div>`).join('')}</div></div>`)}` : ''}
  ${c.tln ? `<h3>Phần III. Trả lời ngắn <span>${so(q.phan.tln)} / ${so(c.tln * b.diem.tln)} điểm</span></h3>${lap(c.tln, i => `<div class="cau" style="min-height:44px"><b>${i + 1}</b><span>${esc(t.tln[i]) || '<span class="nho">bỏ trống</span>'}</span>${mo && !q.tln[i] ? `<small>Đáp án: ${esc(k.tln[i].split('|')[0])}</small>` : ''}${dh(q.tln[i])}</div>`)}` : ''}
  </div>`;
}

/* ---- Khung xem đề ---- */
function deHTML(b) {
  return `<div class="de"><div class="congcu"><span>${esc(b.file || 'Chưa có đề')}</span><button type="button" data-a="zoom" data-k="-25" aria-label="Thu nhỏ đề">−</button><button type="button" data-a="zoom" data-k="25" aria-label="Phóng to đề">+</button></div>
  <div class="cu" tabindex="0" aria-label="Nội dung đề"><div class="trangs" data-tep-de="${esc(b.tep || '')}" data-loai="${esc(b.loai || '')}">${b.tep ? '<div class="giay"><div>Đang mở đề…</div></div>' : trangMau(b)}</div></div></div>`;
}
function trangMau(b) {
  const dauDe = i => `<div class="dd-de"><b>BÀI TẬP VỀ NHÀ</b><span>Trang ${i}</span></div>`;
  if (b.de) return DE_MAU[b.de].trang.map((t, i) => `<div class="giay"><div>${dauDe(i + 1)}${i ? '' : `<p style="text-align:center"><b>${esc(b.ten)}</b></p>`}${t}</div></div>`).join('');
  return `<div class="giay"><div>${dauDe(1)}<p style="text-align:center"><b>${esc(b.ten)}</b></p><p>Đây là bài cũ trong dữ liệu giả nên không có nội dung đề. Ba bài đang mở của Toán 9A, Toán 11B và Toán 12A có đề đầy đủ để làm thử.</p></div></div>`;
}
// Tỉ lệ lề trắng trái, phải của một trang PDF. Trang scan nền xám thì coi như không có lề.
function leTrang(cv) {
  const w = 500, h = Math.round(w * cv.height / cv.width), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(cv, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data; let t = w, p = -1;
  for (let y = 0; y < h; y++) for (let x = 0, i = y * w * 4; x < w; x++, i += 4) if (d[i] + d[i + 1] + d[i + 2] < 690) { if (x < t) t = x; if (x > p) p = x; }
  return p < 0 ? null : [t / w, 1 - (p + 1) / w];
}
let pdfjs;
const taiPDFjs = () => pdfjs ??= new Promise((ok, loi) => {
  const g = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/', s = document.createElement('script');
  s.src = g + 'pdf.min.js'; s.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = g + 'pdf.worker.min.js'; ok(pdfjsLib); };
  s.onerror = () => { pdfjs = null; loi(new Error('mang')); }; document.head.append(s);
});
async function ganDe(goc) {
  for (const t of $$('[data-tep-de]', goc)) {
    const id = t.dataset.tepDe; if (!id) continue;
    const loi = m => { t.innerHTML = `<div class="giay"><div><p>${m}</p></div></div>`; };
    const blob = await Tep.doc(id);
    if (!blob) { loi('Không còn file đề này trên máy. Hãy vào phần sửa bài và chọn lại file.'); continue; }
    if (t.dataset.loai === 'anh') { t.innerHTML = `<div class="giay"><img src="${await Tep.link(id)}" alt="Đề bài"></div>`; continue; }
    try {
      const lib = await taiPDFjs(), pdf = await lib.getDocument({ data: await blob.arrayBuffer(), isEvalSupported: false }).promise;
      t.innerHTML = lap(pdf.numPages, i => `<div class="giay" style="aspect-ratio:210/297"><canvas aria-label="Đề, trang ${i + 1}"></canvas></div>`);
      const cv = $$('canvas', t), cat = DT.matches && t.closest('.lam'); let le = [0.2, 0.2];
      for (let i = 0; i < cv.length && t.isConnected; i++) {
        const p = await pdf.getPage(i + 1), v = p.getViewport({ scale: 1500 / p.getViewport({ scale: 1 }).width });
        cv[i].width = v.width; cv[i].height = v.height;
        await p.render({ canvasContext: cv[i].getContext('2d'), viewport: v }).promise;
        cv[i].parentElement.style.aspectRatio = 'auto';
        // Các trang cắt chung một mức để chữ to bằng nhau
        const l = cat && leTrang(cv[i]);
        if (l) { le = le.map((x, k) => Math.max(0, Math.min(x, l[k] - 0.02))); const k = 1 / (1 - le[0] - le[1]); cv.slice(0, i + 1).forEach(c => { c.style.width = k * 100 + '%'; c.style.marginLeft = -le[0] * k * 100 + '%'; }); }
      }
    } catch (e) { loi(e.message === 'mang' ? 'Không tải được trình đọc PDF. Kiểm tra mạng rồi mở lại bài.' : 'Không đọc được file PDF này. File có thể bị hỏng hoặc đặt mật khẩu.'); }
  }
}

/* ---- Ảnh bài làm và nét bút đỏ ---- */
function anhHTML(a, net = []) {
  const nen = a.mau ? `<div class="vietay">${DE_MAU[a.mau][a.sai ? 'loiGiaiSai' : 'loiGiai'].map(x => `<p>${esc(x)}</p>`).join('')}</div>` : `<img data-tep="${esc(a.tep)}" alt="Ảnh bài làm">`;
  return `<div class="baianh">${nen}<svg class="lop-net" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">${net.filter(n => n.p).map(n => `<polyline points="${n.p.map(q => q.join(',')).join(' ')}"/>`).join('')}</svg>${net.filter(n => n.t).map(n => `<span class="net-chu ${/^[✓✗]$/.test(n.t) ? 'dau2' : ''}" style="left:${n.x * 100}%;top:${n.y * 100}%">${esc(n.t)}</span>`).join('')}</div>`;
}
async function ganAnh(goc) {
  for (const i of $$('img[data-tep]', goc)) { const u = await Tep.link(i.dataset.tep); if (u) i.src = u; else i.alt = 'Ảnh này không còn trên máy'; }
}

/* ---- Biểu đồ đường điểm số ---- */
const doBD = new ResizeObserver(a => a.forEach(e => veBD(e.target)));
const bieuDo = ds => ds.length < 2 ? '<p class="trong">Cần ít nhất 2 bài đã chấm để vẽ biểu đồ.</p>' : `<div class="bieudo" data-ds="${esc(JSON.stringify(ds.map(x => [x.b.ten, x.b.han.slice(0, 10), Cham.tron(x.k.tong / Cham.toiDa(x.b) * 10)])))}"><svg role="img" aria-label="Điểm các bài gần đây: ${ds.map(x => so(x.k.tong)).join(', ')}"></svg><div class="chi"></div></div>`;
function veBD(el) {
  const ds = JSON.parse(el.dataset.ds), s = $('svg', el), W = s.clientWidth, H = 220, t = 14, d = 190, l = 28, p = W - 18;
  if (!W) return;
  const x = i => l + 14 + (p - l - 14) * i / (ds.length - 1), y = v => d - (d - t) * v / 10, buoc = Math.ceil(ds.length * 48 / (p - l)), cuoi = ds.length - 1;
  s.innerHTML = [0, 5, 10].map(v => `<line x1="${l}" x2="${p + 10}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')
    + `<polyline points="${ds.map((q, i) => `${x(i)},${y(q[2])}`).join(' ')}" fill="none" stroke="var(--nut)" stroke-width="2"/>`
    + ds.map((q, i) => `<circle cx="${x(i)}" cy="${y(q[2])}" r="5" fill="var(--nut)" stroke="var(--bg)" stroke-width="2"/>${(cuoi - i) % buoc ? '' : `<text x="${x(i)}" y="${d + 22}" text-anchor="middle">${ngayNgan(q[1])}</text>`}<rect x="${x(i) - 22}" y="0" width="44" height="${d}" fill="transparent" data-k="${i}"/>`).join('')
    + `<text x="${x(cuoi)}" y="${y(ds[cuoi][2]) - 12}" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:15px">${so(ds[cuoi][2])}</text>`;
  const c = $('.chi', el);
  s.onpointermove = s.onpointerdown = e => {
    const k = e.target.dataset?.k; if (k == null) return void (c.style.display = 'none');
    c.textContent = `${ds[k][0]}: ${so(ds[k][2])}`; c.style.display = 'block';
    const nua = c.offsetWidth / 2; c.style.left = Math.min(W - nua, Math.max(nua, x(+k))) + 'px'; c.style.top = y(ds[k][2]) + 'px';
  };
  s.onpointerleave = () => { c.style.display = 'none'; };
}

/* ---- Mã QR minh họa: không quét được, tránh chuyển tiền nhầm ---- */
function qrMau() {
  let h = 7, o = ''; const goc = (x, y) => `<path d="M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}v5h5v-5z M${x + 2} ${y + 2}h3v3h-3z" fill-rule="evenodd"/>`;
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) { h = (h * 73 + 41) % 1009; if (h % 2 && !((x < 8 || x > 16) && y < 8 || x < 8 && y > 16) && !(x > 7 && x < 17 && y > 9 && y < 15)) o += `M${x} ${y}h1v1h-1z`; }
  return `<div class="qr"><svg viewBox="0 0 25 25" role="img" aria-label="Mã QR minh họa, không quét được">${goc(0, 0)}${goc(18, 0)}${goc(0, 18)}<path d="${o}"/><text x="12.5" y="13.6" text-anchor="middle" font-size="3.2" font-weight="700" fill="#c9241a">MẪU</text></svg></div>`;
}
