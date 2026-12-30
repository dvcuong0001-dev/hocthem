// SỔ LỚP - MÁY CHỦ GOOGLE. File này được tạo tự động, đừng sửa trực tiếp.
// Lần đầu: chọn hàm caiDat ở thanh trên rồi bấm Chạy (Run).
function caiDat() { caiDat_(); }


// Chấm điểm và đọc đáp án dán nhanh. Không đụng tới giao diện, dùng lại được khi nối Google.
const Cham = {
  THANG: {
    bo: { ten: 'Thang của Bộ (0,1 / 0,25 / 0,5 / 1)', tile: [0, 0.1, 0.25, 0.5, 1] },
    deu: { ten: 'Chia đều, mỗi ý 1/4 điểm', tile: [0, 0.25, 0.5, 0.75, 1] },
  },

  tron: x => Math.round((x + 1e-9) * 100) / 100,

  // "0,5", "0.50", ".5" đều thành "0.5"
  chuanHoa(s) {
    s = String(s ?? '').trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.').toLowerCase();
    return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? String(Number(s)) : s;
  },

  // Nhiều đáp án đúng cách nhau bằng dấu |
  dungTLN(traLoi, dapAn) {
    const t = Cham.chuanHoa(traLoi);
    return t !== '' && String(dapAn).split('|').some(d => Cham.chuanHoa(d) === t);
  },

  toiDa(bai) {
    const c = bai.cauTruc, d = bai.diem;
    return Cham.tron(c.tn * d.tn + c.ds * d.ds + c.tln * d.tln + c.tl * d.tl);
  },

  // diemTL: mảng điểm giáo viên cho từng câu tự luận, null là chưa chấm
  cham(bai, traLoi, diemTL = []) {
    const c = bai.cauTruc, d = bai.diem, k = bai.dapAn, tile = Cham.THANG[bai.thang || 'bo'].tile;
    const day = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const tn = day(c.tn, i => !!traLoi.tn?.[i] && traLoi.tn[i] === k.tn[i]);
    const ds = day(c.ds, i => day(4, j => !!traLoi.ds?.[i]?.[j] && traLoi.ds[i][j] === k.ds[i][j]));
    const tln = day(c.tln, i => Cham.dungTLN(traLoi.tln?.[i], k.tln[i]));
    const dem = a => a.filter(Boolean).length;
    const phan = {
      tn: Cham.tron(dem(tn) * d.tn),
      ds: Cham.tron(ds.reduce((s, y) => s + tile[dem(y)] * d.ds, 0)),
      tln: Cham.tron(dem(tln) * d.tln),
      tl: Cham.tron(day(c.tl, i => diemTL[i] ?? 0).reduce((s, x) => s + x, 0)),
    };
    const choCham = c.tl > 0 && day(c.tl, i => diemTL[i]).some(x => x == null);
    const tuDong = Cham.tron(phan.tn + phan.ds + phan.tln);
    return { tn, ds, tln, phan, tuDong, choCham, tong: Cham.tron(tuDong + phan.tl) };
  },

  // "1A 2C 3B", "1.A 2.C" hoặc "ACB"
  docTN(s, n) {
    const kq = Array(n).fill(''); s = s.toUpperCase();
    const m = [...s.matchAll(/(\d+)\s*[.:)\-]?\s*([ABCD])(?![A-Z])/g)];
    if (m.length) m.forEach(([, i, c]) => { if (i >= 1 && i <= n) kq[i - 1] = c; });
    else [...s.replace(/[^ABCD]/g, '')].slice(0, n).forEach((c, i) => { kq[i] = c; });
    return kq;
  },

  // "1: ĐSSĐ 2: ĐĐSĐ" (gõ D thay Đ cũng được)
  docDS(s, n) {
    const kq = Array.from({ length: n }, () => ['', '', '', '']);
    s = s.normalize('NFC').toUpperCase().replace(/D/g, 'Đ');
    const m = [...s.matchAll(/(?:(\d+)\s*[.:)\-]?\s*)?([ĐS](?:[\s,]*[ĐS]){3})/g)];
    m.forEach(([, i, y], t) => {
      const vt = i ? i - 1 : t;
      if (vt >= 0 && vt < n) kq[vt] = [...y.replace(/[^ĐS]/g, '')];
    });
    return kq;
  },

  // "1: 4; 2: 2; 3: 1,5" hoặc "4; 2; 1,5"
  docTLN(s, n) {
    const kq = Array(n).fill('');
    s.split(/[;\n]+/).map(x => x.trim()).filter(Boolean).forEach((x, t) => {
      const m = x.match(/^(\d+)\s*(?:[:)]|\.\s)\s*(.+)$/);
      const vt = m ? m[1] - 1 : t;
      if (vt >= 0 && vt < n) kq[vt] = (m ? m[2] : x).trim();
    });
    return kq;
  },

  demLam(bai, tl) {
    const c = bai.cauTruc;
    const tn = (tl.tn || []).slice(0, c.tn).filter(Boolean).length;
    const ds = (tl.ds || []).slice(0, c.ds).filter(y => y && y.filter(Boolean).length === 4).length;
    const tln = (tl.tln || []).slice(0, c.tln).filter(x => String(x || '').trim()).length;
    const anh = c.tl > 0 && (tl.anh || []).length > 0 ? 1 : 0;
    return { lam: tn + ds + tln + anh, tong: c.tn + c.ds + c.tln + (c.tl > 0 ? 1 : 0) };
  },
};

// Ba đề mẫu có nội dung thật để làm thử. Đáp án khớp với đề.
const PS = (t, m) => `<span class="ps"><i>${t}</i><i>${m}</i></span>`;
const TN = (i, hoi, a) => `<p><b>Câu ${i}.</b> ${hoi}</p><ol class="pa">${a.map((x, j) => `<li><b>${'ABCD'[j]}.</b> ${x}</li>`).join('')}</ol>`;
const DS = (i, hoi, y) => `<p><b>Câu ${i}.</b> ${hoi}</p><ol class="y">${y.map((x, j) => `<li><b>${'abcd'[j]})</b> ${x}</li>`).join('')}</ol>`;
const CAU = (i, hoi) => `<p><b>Câu ${i}.</b> ${hoi}</p>`;

const DE_MAU = {
  d12: {
    ten: 'Đơn điệu và cực trị của hàm số', file: 'BTVN_don-dieu-cuc-tri.pdf',
    cauTruc: { tn: 6, ds: 2, tln: 3, tl: 1 }, diem: { tn: 0.5, ds: 1, tln: 1, tl: 2 },
    dapAn: { tn: [...'BDCADB'], ds: [[...'ĐSĐS'], [...'ĐĐSĐ']], tln: ['4', '2', '1,5'] },
    trang: [
      `<h4>Phần I. Trắc nghiệm nhiều lựa chọn</h4>
      ${TN(1, 'Hàm số y = x³ − 3x nghịch biến trên khoảng nào?', ['(−∞; −1)', '(−1; 1)', '(1; +∞)', '(0; 2)'])}
      ${TN(2, 'Số điểm cực trị của hàm số y = x⁴ − 2x² + 3 là', ['0', '1', '2', '3'])}
      ${TN(3, 'Giá trị lớn nhất của hàm số y = x³ − 3x + 1 trên đoạn [0; 2] bằng', ['1', '−1', '3', '5'])}
      ${TN(4, `Đồ thị hàm số y = ${PS('2x + 1', 'x − 1')} có tiệm cận ngang là`, ['y = 2', 'x = 1', 'y = −1', 'x = 2'])}
      ${TN(5, `Hàm số y = ${PS('x − 2', 'x + 1')} đồng biến trên khoảng nào?`, ['(−2; 0)', '(−∞; 2)', '(−3; 1)', '(−1; +∞)'])}
      ${TN(6, 'Điểm cực tiểu của hàm số y = x³ − 3x² + 2 là', ['x = 0', 'x = 2', 'x = −2', 'x = 1'])}`,
      `<h4>Phần II. Trắc nghiệm đúng sai</h4>
      ${DS(1, 'Cho hàm số f(x) = x³ − 3x² + 4.', ['f′(x) = 3x² − 6x.', 'Hàm số đồng biến trên khoảng (0; 2).', 'Giá trị cực đại của hàm số bằng 4.', 'Đồ thị hàm số cắt trục hoành tại 3 điểm phân biệt.'])}
      ${DS(2, `Cho hàm số y = ${PS('x² + x + 1', 'x + 1')}.`, ['Đồ thị có tiệm cận đứng x = −1.', 'Đồ thị có tiệm cận xiên y = x.', 'Hàm số đồng biến trên khoảng (−1; +∞).', 'Giá trị cực tiểu của hàm số bằng 1.'])}
      <h4>Phần III. Trả lời ngắn</h4>
      ${CAU(1, `Tìm giá trị nhỏ nhất của hàm số f(x) = x + ${PS('4', 'x')} trên khoảng (0; +∞).`)}
      ${CAU(2, 'Từ tấm bìa vuông cạnh 12 cm, cắt ở bốn góc bốn hình vuông cạnh x (cm) rồi gấp thành hộp không nắp. Thể tích hộp lớn nhất khi x bằng bao nhiêu?')}
      ${CAU(3, 'Hàm số y = −x² + 3x + 1 đạt giá trị lớn nhất tại x bằng bao nhiêu?')}
      <h4>Phần IV. Tự luận</h4>
      ${CAU(1, 'Bác Tư có 80 m lưới để rào một khu đất hình chữ nhật, một cạnh giáp bờ sông không cần rào. Tìm kích thước khu đất để diện tích lớn nhất.')}`,
    ],
    loiGiai: ['Gọi chiều rộng là x (m), 0 < x < 40.', 'Chiều dài: 80 − 2x (m).', 'S(x) = x(80 − 2x) = 80x − 2x²', "S'(x) = 80 − 4x = 0 ⇔ x = 20", 'Vậy khu đất rộng 20 m, dài 40 m,', 'diện tích lớn nhất 800 m².'],
    loiGiaiSai: ['Gọi hai cạnh là x và y (m).', 'Chu vi: 2(x + y) = 80 ⇒ y = 40 − x', 'S = x(40 − x) = 40x − x²', "S' = 40 − 2x = 0 ⇔ x = 20", 'Vậy khu đất là hình vuông cạnh 20 m,', 'S = 400 m².'],
  },
  d11: {
    ten: 'Cấp số cộng, cấp số nhân', file: 'BTVN_cap-so.pdf',
    cauTruc: { tn: 4, ds: 1, tln: 2, tl: 1 }, diem: { tn: 1, ds: 1, tln: 1.5, tl: 2 },
    dapAn: { tn: [...'BCBA'], ds: [[...'ĐĐĐS']], tln: ['0,5', '680'] },
    trang: [
      `<h4>Phần I. Trắc nghiệm nhiều lựa chọn</h4>
      ${TN(1, 'Cấp số cộng có u₁ = 3, công sai d = 4. Số hạng u₅ bằng', ['15', '19', '23', '16'])}
      ${TN(2, 'Cấp số nhân có u₁ = 2, công bội q = 3. Số hạng u₄ bằng', ['18', '162', '54', '24'])}
      ${TN(3, 'Dãy số nào sau đây là cấp số cộng?', ['1; 2; 4; 8', '2; 5; 8; 11', '1; 4; 9; 16', '3; −3; 3; −3'])}
      ${TN(4, 'Cấp số nhân có u₁ = 1, q = 2. Tổng 5 số hạng đầu bằng', ['31', '32', '15', '63'])}
      <h4>Phần II. Trắc nghiệm đúng sai</h4>
      ${DS(1, 'Cho cấp số cộng có u₁ = 5, công sai d = −2.', ['u₂ = 3.', 'u₁₀ = −13.', 'Tổng 10 số hạng đầu bằng −40.', 'Số −20 là một số hạng của dãy.'])}`,
      `<h4>Phần III. Trả lời ngắn</h4>
      ${CAU(1, `Cấp số nhân có u₁ = 16, q = ${PS('1', '2')}. Tính u₆.`)}
      ${CAU(2, 'Một rạp hát có 20 hàng ghế, hàng đầu 15 ghế, mỗi hàng sau nhiều hơn hàng trước 2 ghế. Rạp có tất cả bao nhiêu ghế?')}
      <h4>Phần IV. Tự luận</h4>
      ${CAU(1, 'Người ta trồng 465 cây theo hình tam giác: hàng thứ nhất 1 cây, hàng thứ hai 2 cây, hàng thứ ba 3 cây, cứ thế đến hết. Hỏi có bao nhiêu hàng cây?')}`,
    ],
    loiGiai: ['Số cây mỗi hàng là cấp số cộng', 'u₁ = 1, d = 1.', 'S = n(n + 1) : 2 = 465', '⇔ n² + n − 930 = 0', '⇔ n = 30 hoặc n = −31 (loại)', 'Vậy có 30 hàng cây.'],
    loiGiaiSai: ['Số cây là cấp số cộng u₁ = 1, d = 1', 'S = n(n + 1) = 465', '⇔ n² + n − 465 = 0', 'n ≈ 21,07', 'Vậy có 21 hàng cây.'],
  },
  d9: {
    ten: 'Hệ phương trình bậc nhất hai ẩn', file: 'BTVN_he-phuong-trinh.pdf',
    cauTruc: { tn: 4, ds: 1, tln: 2, tl: 1 }, diem: { tn: 1, ds: 1, tln: 1.5, tl: 2 },
    dapAn: { tn: [...'BCAD'], ds: [[...'ĐĐSĐ']], tln: ['19', '1,5'] },
    trang: [
      `<h4>Phần I. Trắc nghiệm nhiều lựa chọn</h4>
      ${TN(1, 'Cặp số nào là nghiệm của hệ x + y = 5 và x − y = 1?', ['(2; 3)', '(3; 2)', '(4; 1)', '(1; 4)'])}
      ${TN(2, 'Phương trình nào là phương trình bậc nhất hai ẩn?', ['x² + y = 1', 'xy = 2', '2x − 3y = 5', `${PS('1', 'x')} + y = 3`])}
      ${TN(3, 'Hệ 2x + y = 7 và x − y = 2 có nghiệm là', ['(3; 1)', '(1; 5)', '(2; 3)', '(4; −1)'])}
      ${TN(4, 'Đường thẳng 2x − y = 3 đi qua điểm nào?', ['(0; 3)', '(1; 1)', '(2; −1)', '(2; 1)'])}
      <h4>Phần II. Trắc nghiệm đúng sai</h4>
      ${DS(1, 'Cho hệ phương trình x + 2y = 8 và 3x − 2y = 0.', ['Cặp số (2; 3) là nghiệm của hệ.', 'Cộng từng vế hai phương trình được 4x = 8.', 'Hệ có vô số nghiệm.', 'Nghiệm của hệ thỏa mãn x + y = 5.'])}`,
      `<h4>Phần III. Trả lời ngắn</h4>
      ${CAU(1, 'Hai số có tổng bằng 30 và hiệu bằng 8. Tìm số lớn.')}
      ${CAU(2, 'Hệ 2x + y = 4 và x − y = 0,5 có nghiệm (x; y). Tìm x.')}
      <h4>Phần IV. Tự luận</h4>
      ${CAU(1, 'Mua 5 quyển vở và 3 cây bút hết 68 nghìn đồng; mua 3 quyển vở và 2 cây bút cùng loại hết 42 nghìn đồng. Tính giá mỗi quyển vở, mỗi cây bút.')}`,
    ],
    loiGiai: ['Gọi giá vở là x, giá bút là y', '(nghìn đồng), x, y > 0.', '5x + 3y = 68  và  3x + 2y = 42', '⇔ 10x + 6y = 136  và  9x + 6y = 126', '⇔ x = 10, y = 6 (nhận)', 'Vở 10 nghìn, bút 6 nghìn.'],
    loiGiaiSai: ['Gọi giá vở là x, giá bút là y.', '5x + 3y = 68', '3x + 2y = 42', 'Trừ hai vế: 2x + y = 26', 'x = 9, y = 8', 'Vở 9 nghìn, bút 8 nghìn.'],
  },
};

// Dữ liệu giả. Mỗi mảng tương ứng một trang tính trong Google Sheets sau này.
const Ngay = {
  iso: d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
  tu: s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); },
  cong: (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n),
  nay: () => Ngay.iso(new Date()),
  bayGio: () => { const d = new Date(); return `${Ngay.iso(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; },
  thang: (lui = 0) => { const d = new Date(); return Ngay.iso(new Date(d.getFullYear(), d.getMonth() + lui, 1)).slice(0, 7); },
  themThang: (t, n) => { const [y, m] = t.split('-').map(Number); return Ngay.iso(new Date(y, m - 1 + n, 1)).slice(0, 7); },
  THU: ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'],
  NGAN: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
};

function taoDuLieu() {
  let hat = 20261;
  const r = () => { hat = (hat + 0x6D2B79F5) | 0; let t = Math.imul(hat ^ (hat >>> 15), 1 | hat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const chon = a => a[Math.floor(r() * a.length)];
  const homNay = Ngay.tu(Ngay.nay());

  const lop = [
    { id: 'l9', ten: 'Toán 9A', lich: [{ thu: 2, gio: '18:00', den: '19:30' }, { thu: 4, gio: '18:00', den: '19:30' }], hocPhi: 500000, mau: 1 },
    { id: 'l11', ten: 'Toán 11B', lich: [{ thu: 1, gio: '19:30', den: '21:00' }, { thu: 5, gio: '19:30', den: '21:00' }], hocPhi: 600000, mau: 2 },
    { id: 'l12', ten: 'Toán 12A', lich: [{ thu: 3, gio: '19:00', den: '21:00' }, { thu: 6, gio: '17:30', den: '19:30' }], hocPhi: 700000, mau: 0 },
    { id: 'ld', ten: 'Luyện đề 12', lich: [{ thu: 0, gio: '08:30', den: '10:30' }], hocPhi: 400000, mau: 3 },
  ];

  const ten = {
    l9: ['Bùi Gia Hân', 'Đặng Quốc Bảo', 'Đỗ Khánh Vy', 'Hoàng Đức Anh', 'Lê Bảo Ngọc', 'Lương Tuấn Kiệt', 'Mai Phương Linh', 'Ngô Hải Đăng', 'Nguyễn Hà My', 'Nguyễn Tiến Đạt', 'Phạm Thảo Nhi', 'Trần Minh Quân', 'Trịnh Ngọc Diệp', 'Vũ Hoàng Long'],
    l11: ['Cao Thanh Tùng', 'Dương Mỹ Duyên', 'Đinh Công Thành', 'Hồ Ngọc Trâm', 'Huỳnh Nhật Minh', 'Lê Hoàng Yến', 'Lý Gia Bảo', 'Nguyễn Anh Thư', 'Nguyễn Phúc Khang', 'Phan Đình Nam', 'Tạ Kim Ngân', 'Trần Quỳnh Chi', 'Võ Thành Đạt'],
    l12: ['Châu Bảo Trân', 'Đoàn Việt Hoàng', 'Hà Minh Tuệ', 'Lâm Tường Vy', 'Lê Quang Huy', 'Lưu Hồng Nhung', 'Nguyễn Minh Khôi', 'Nguyễn Thu Trang', 'Phạm Đăng Khoa', 'Phùng Lan Anh', 'Quách Trung Hiếu', 'Tô Yến Nhi', 'Trần Hữu Phước', 'Trương Ngọc Mai', 'Vương Quốc Hưng'],
  };
  const truong = { l9: ['THCS Hoa Sen', 'THCS Ban Mai'], l11: ['THPT Bình Minh', 'THPT Hướng Dương'], l12: ['THPT Bình Minh', 'THPT Hướng Dương'] };
  const hs = [], ghiDanh = [], sucHoc = {};
  let so = 0;
  for (const l of ['l9', 'l11', 'l12']) for (const t of ten[l]) {
    so++;
    const id = 'h' + so;
    hs.push({ id, ten: t, truong: chon(truong[l]), taiKhoan: taoTaiKhoan(t, hs), sdtPH: `0900 555 ${String(so).padStart(3, '0')}`, pin: String(100000 + Math.floor(r() * 900000)), ghiChu: '' });
    sucHoc[id] = 0.5 + r() * 0.45;
    ghiDanh.push({ hs: id, lop: l, mucRieng: null, lyDoMuc: '' });
    if (l === 'l12' && (so - 27) % 3 !== 2) ghiDanh.push({ hs: id, lop: 'ld', mucRieng: null, lyDoMuc: '' });
  }
  const cua = l => ghiDanh.filter(g => g.lop === l).map(g => g.hs);
  const khoi = hs.find(h => h.ten === 'Nguyễn Minh Khôi');
  khoi.pin = '246810'; sucHoc[khoi.id] = 0.8;
  if (!ghiDanh.some(g => g.hs === khoi.id && g.lop === 'ld')) ghiDanh.push({ hs: khoi.id, lop: 'ld', mucRieng: null, lyDoMuc: '' });
  khoi.ghiChu = 'Tính toán nhanh, hay sót điều kiện xác định. Cần nhắc trình bày đủ bước.';
  const giam = (t, l, m, ly) => { const h = hs.find(x => x.ten === t); Object.assign(ghiDanh.find(g => g.hs === h.id && g.lop === l), { mucRieng: m, lyDoMuc: ly }); };
  giam('Nguyễn Hà My', 'l9', 400000, 'Anh em ruột cùng học');
  giam('Nguyễn Tiến Đạt', 'l9', 400000, 'Anh em ruột cùng học');
  giam('Trần Hữu Phước', 'l12', 350000, 'Hoàn cảnh khó khăn, giảm 50%');

  // Buổi học: 8 tuần trước tới hết tuần sau
  const noiDung = {
    l9: ['Căn bậc hai', 'Rút gọn biểu thức', 'Hàm số bậc nhất', 'Đường tròn', 'Góc với đường tròn', 'Phương trình bậc nhất hai ẩn', 'Hệ phương trình bậc nhất hai ẩn'],
    l11: ['Hàm số lượng giác', 'Phương trình lượng giác', 'Dãy số', 'Ôn tập dãy số', 'Cấp số cộng', 'Cấp số nhân'],
    l12: ['Vectơ trong không gian', 'Tọa độ của vectơ', 'Tính đơn điệu', 'Cực trị', 'Giá trị lớn nhất, nhỏ nhất', 'Đơn điệu, cực trị và bài toán tối ưu'],
    ld: ['Chữa đề số 1', 'Chữa đề số 2', 'Chữa đề số 3', 'Chữa đề số 4', 'Chữa đề số 5'],
  };
  const loiNhan = ['Hăng hái phát biểu.', 'Tiếp thu tốt, làm bài cẩn thận.', 'Cần tập trung hơn khi chữa bài.', 'Quên vở bài tập.', 'Tính toán còn nhầm dấu.', 'Tiến bộ rõ so với tuần trước.'];
  const buoi = [], dem = {};
  const dauTuan = Ngay.cong(homNay, -((homNay.getDay() + 6) % 7));
  for (let i = -56; i < 14; i++) {
    const d = Ngay.cong(dauTuan, i), ngay = Ngay.iso(d);
    for (const l of lop) for (const g of l.lich) if (g.thu === d.getDay()) {
      const n = dem[l.id] = (dem[l.id] ?? -1) + 1;
      const b = { id: `${l.id}-${ngay.replace(/-/g, '')}`, lop: l.id, ngay, gio: g.gio, den: g.den, noiDung: '', diemDanh: {}, nhanXet: {} };
      if (d < homNay) {
                for (const h of cua(l.id)) {
          const x = r();
          b.diemDanh[h] = x < 0.88 ? 'co' : x < 0.93 ? 'muon' : x < 0.98 ? 'phep' : 'vang';
          if (r() < 0.12) b.nhanXet[h] = chon(loiNhan);
        }
      }
      buoi.push(b);
    }
  }
  // Hai buổi mỗi chủ đề, buổi gần nhất trùng với bài về nhà đang mở
  for (const l of lop) {
    const nd = noiDung[l.id], qua = buoi.filter(b => b.lop === l.id && b.ngay < Ngay.iso(homNay)).reverse(), moi = l.lich.length;
    qua.forEach((b, i) => { b.noiDung = nd[(nd.length * 9 - 1 - Math.floor(i / moi)) % nd.length]; });
  }
  const cuoiKhoi = buoi.filter(b => b.lop === 'l12' && b.diemDanh[khoi.id]).slice(-3);
  if (cuoiKhoi[2]) { cuoiKhoi[2].diemDanh[khoi.id] = 'co'; cuoiKhoi[2].nhanXet[khoi.id] = 'Làm tốt bài tối ưu, nhớ đặt điều kiện cho ẩn.'; }
  if (cuoiKhoi[1]) cuoiKhoi[1].diemDanh[khoi.id] = 'phep';

  // Bài tập: mỗi lớp 4 bài đã xong, 3 lớp có bài đang mở
  const bai = [], nop = [];
  const lamThu = (b, h, tat) => {
    const p = kho => r() < Math.min(0.97, Math.max(0.12, sucHoc[h] + 0.12 - kho));
    const c = b.cauTruc, k = b.dapAn, day = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    return {
      tn: day(c.tn, i => p(i * 0.02) ? k.tn[i] : chon([...'ABCD'].filter(x => x !== k.tn[i]))),
      ds: day(c.ds, i => day(4, j => p(j * 0.08) ? k.ds[i][j] : (k.ds[i][j] === 'Đ' ? 'S' : 'Đ'))),
      tln: day(c.tln, i => p(0.12 + i * 0.05) ? k.tln[i] : String(Math.floor(r() * 9) + 11)),
      anh: c.tl ? [{ mau: b.de, sai: !p(0.1) }] : [],
    };
  };
  const cu = {
    l9: ['Căn thức bậc hai', 'Hàm số bậc nhất', 'Góc với đường tròn', 'Phương trình bậc nhất hai ẩn'],
    l11: ['Hàm số lượng giác', 'Phương trình lượng giác', 'Dãy số', 'Cấp số cộng cơ bản'],
    l12: ['Tính đơn điệu', 'Cực trị cơ bản', 'Giá trị lớn nhất, nhỏ nhất', 'Đường tiệm cận'],
    ld: ['Đề luyện số 1', 'Đề luyện số 2', 'Đề luyện số 3', 'Đề luyện số 4'],
  };
  let sb = 0, sn = 0;
  for (const l of lop) cu[l.id].forEach((t, i) => {
    const c = { tn: 12, ds: 2, tln: 4, tl: 0 };
    const giao = Ngay.cong(homNay, -(4 - i) * 9 - 3), han = Ngay.iso(Ngay.cong(giao, 5));
    const b = {
      id: 'b' + (++sb), ten: t, lop: [l.id], de: null, file: `BTVN_${sb}.pdf`, cauTruc: c, diem: { tn: 0.35, ds: 1, tln: 0.95, tl: 0 }, thang: 'bo',
      dapAn: { tn: Array.from({ length: 12 }, () => chon([...'ABCD'])), ds: [0, 1].map(() => Array.from({ length: 4 }, () => chon(['Đ', 'S']))), tln: Array.from({ length: 4 }, () => String(Math.floor(r() * 40) / (r() < 0.3 ? 2 : 1)).replace('.', ',')) },
      giao: Ngay.iso(giao), han: han + 'T21:00', soLan: 1, hienDapAn: 'sauhan', nopTre: false,
    };
    bai.push(b);
    for (const h of cua(l.id)) if (h === khoi.id || r() < 0.9) nop.push({ id: 'n' + (++sn), bai: b.id, hs: h, luc: Ngay.iso(Ngay.cong(giao, 1 + Math.floor(r() * 4))) + `T${19 + Math.floor(r() * 3)}:${10 + Math.floor(r() * 49)}`, lan: 1, traLoi: lamThu(b, h), diemTL: [], net: {}, loiPhe: '' });
  });
  for (const [l, de, conLai, tile] of [['l12', 'd12', 2, 0.65], ['l11', 'd11', 1, 0.7], ['l9', 'd9', 3, 0.4]]) {
    const m = DE_MAU[de];
    const b = { id: 'b' + (++sb), ten: m.ten, lop: [l], de, file: m.file, cauTruc: m.cauTruc, diem: m.diem, thang: 'bo', dapAn: m.dapAn, giao: Ngay.iso(Ngay.cong(homNay, -2)), han: Ngay.iso(Ngay.cong(homNay, conLai)) + 'T21:00', soLan: 2, hienDapAn: 'sauhan', nopTre: false };
    bai.push(b);
    let i = 0;
    for (const h of cua(l)) if (h !== khoi.id && r() < tile) {
      const n = { id: 'n' + (++sn), bai: b.id, hs: h, luc: Ngay.iso(Ngay.cong(homNay, -1)) + `T${17 + Math.floor(r() * 5)}:${10 + Math.floor(r() * 49)}`, lan: 1, traLoi: lamThu(b, h), diemTL: [null], net: {}, loiPhe: '' };
      if (i++ % 2) { const sai = n.traLoi.anh[0].sai; n.diemTL = [sai ? 0.75 : 2]; n.loiPhe = sai ? 'Đọc kỹ đề, xem lại bước lập phương trình.' : 'Trình bày rõ ràng, đủ điều kiện.'; }
      nop.push(n);
    }
  }

  // Học phí: một khoản cho mỗi học sinh, mỗi lớp, mỗi tháng
  const thu = [];
  for (const lui of [-2, -1, 0]) for (const g of ghiDanh) {
    const th = Ngay.thang(lui), goc = g.mucRieng ?? lop.find(l => l.id === g.lop).hocPhi;
    thu.push({ id: `${th}-${g.hs}-${g.lop}`, thang: th, hs: g.hs, lop: g.lop, goc, soTien: goc, lyDo: '' });
  }
  const sua = (t, l, lui, tien, ly) => { const h = hs.find(x => x.ten === t).id; Object.assign(thu.find(k => k.hs === h && k.lop === l && k.thang === Ngay.thang(lui)), { soTien: tien, lyDo: ly }); };
  sua('Lê Bảo Ngọc', 'l9', 0, 375000, 'Nghỉ ốm 2 buổi');
  sua('Phan Đình Nam', 'l11', 0, 450000, 'Vào học giữa tháng');
  // Thu thêm và giảm trừ
  const idHS = t => hs.find(x => x.ten === t).id, dieuChinh = [], dinhKy = [];
  cua('l12').forEach((h, i) => dieuChinh.push({ id: 'c' + i, hs: h, thang: Ngay.thang(), ten: 'Tài liệu', soTien: 50000, dot: 'dot1', lop: 'l12' }));
  dieuChinh.push({ id: 'cg', hs: idHS('Trương Ngọc Mai'), thang: Ngay.thang(), ten: 'Giảm trừ', soTien: -100000 });
  dinhKy.push({ id: 'k1', hs: idHS('Cao Thanh Tùng'), ten: 'Miễn giảm hằng tháng', soTien: -100000, tu: Ngay.thang(-2) });
  for (const lui of [-2, -1, 0]) dieuChinh.push({ id: 'ck' + lui, hs: idHS('Cao Thanh Tùng'), thang: Ngay.thang(lui), ten: 'Miễn giảm hằng tháng', soTien: -100000, dk: 'k1' });
  // Đóng một lần 3 tháng, và đóng trước một khoản tròn
  const dongTruoc = { [idHS('Đặng Quốc Bảo')]: 1500000, [idHS('Huỳnh Nhật Minh')]: 1000000 };
  const dong = [];
  let sd = 0;
  for (const lui of [-2, -1, 0]) for (const h of hs) {
    const th = Ngay.thang(lui), tong = [...thu, ...dieuChinh].filter(k => k.hs === h.id && k.thang === th).reduce((s, k) => s + k.soTien, 0);
    const x = r(), ngayDong = `${th}-${String(3 + Math.floor(r() * 9)).padStart(2, '0')}`;
    const dongDu = lui < -1 ? true : lui === -1 ? x < 0.96 : x < 0.74;
    if (lui === 0 && dongTruoc[h.id]) { dong.push({ id: 'd' + (++sd), hs: h.id, ngay: `${th}-01`, soTien: dongTruoc[h.id], cach: 'Chuyển khoản' }); continue; }
    if (ngayDong > Ngay.nay() || h.id === khoi.id && lui === 0) continue;
    if (dongDu) dong.push({ id: 'd' + (++sd), hs: h.id, ngay: ngayDong, soTien: tong, cach: r() < 0.7 ? 'Chuyển khoản' : 'Tiền mặt' });
    else if (lui === 0 && x < 0.82) dong.push({ id: 'd' + (++sd), hs: h.id, ngay: ngayDong, soTien: 300000, cach: 'Tiền mặt' });
  }

  bai.forEach(b => { b.goc = b.id; });
  ghiDanh.forEach(g => { g.id = `${g.hs}-${g.lop}`; });
  return { phienBan: 1, lop, hs, ghiDanh, buoi, bai, nop, thu, dieuChinh, dinhKy, dong, nhap: {}, xem: { hs: khoi.id, moPH: false } };
}

function boDau(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
// Nguyễn Minh Khôi -> khoinm, trùng thì thêm số
function taoTaiKhoan(ten, ds) {
  const t = boDau(ten).replace(/[^a-z ]/g, '').trim().split(/\s+/), goc = t[t.length - 1] + t.slice(0, -1).map(x => x[0]).join('');
  let k = goc, i = 2;
  while (ds.some(h => h.taiKhoan === k)) k = goc + i++;
  return k;
}

// Quy tắc của lớp học: ai được giao bài, điểm, chuyên cần, học phí.
// Dùng chung cho trình duyệt và máy chủ Google, nên không đụng tới giao diện hay nơi lưu.
let S = null;
const tenCuoi = t => t.trim().split(/\s+/).slice(-1)[0];
const sapTen = a => a.sort((x, y) => tenCuoi(x.ten).localeCompare(tenCuoi(y.ten), 'vi') || x.ten.localeCompare(y.ten, 'vi'));

const Kho = {
  id: p => p + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),

  lop: id => S.lop.find(l => l.id === id),
  hs: id => S.hs.find(h => h.id === id),
  bai: id => S.bai.find(b => b.id === id),
  // Nghỉ học: lớp, học sinh, hoặc một em ở một lớp có ngày học cuối (nghi). Dữ liệu cũ giữ nguyên, chỉ thôi phát sinh mới
  ngayNghi: g => [g.nghi, (Kho.hs(g.hs) || {}).nghi, (Kho.lop(g.lop) || {}).nghi].filter(Boolean).sort()[0] || '',
  conHoc: g => !Kho.ngayNghi(g),
  lopMo: () => S.lop.filter(l => !l.nghi),
  // Đang học trong lớp (lớp đã nghỉ thì là các em học tới cuối), và tất cả từng học
  siSo: l => sapTen(S.ghiDanh.filter(g => g.lop === l && !g.nghi && !Kho.hs(g.hs).nghi).map(g => Kho.hs(g.hs))),
  siSoCa: l => sapTen(S.ghiDanh.filter(g => g.lop === l).map(g => Kho.hs(g.hs))),
  // Danh sách của một buổi: em còn học ngày đó, hoặc đã có tên trong buổi
  siSoBuoi: b => sapTen(S.ghiDanh.filter(g => { const n = Kho.ngayNghi(g); return g.lop === b.lop && (!n || b.ngay <= n || b.diemDanh[g.hs]); }).map(g => Kho.hs(g.hs))),
  lopCua: h => S.ghiDanh.filter(g => g.hs === h && Kho.conHoc(g)).map(g => Kho.lop(g.lop)),
  lopTung: h => S.ghiDanh.filter(g => g.hs === h).map(g => Kho.lop(g.lop)),
  ghi: (h, l) => S.ghiDanh.find(g => g.hs === h && g.lop === l),
  buoiCua: l => S.buoi.filter(b => b.lop === l).sort((a, b) => a.ngay.localeCompare(b.ngay)),
  baiCua: l => S.bai.filter(b => b.lop.includes(l)).sort((a, b) => b.han.localeCompare(a.han)),
  // Em đã nghỉ chỉ còn thấy bài đến hạn trước ngày nghỉ hoặc bài đã nộp
  duocGiao: (b, h) => !b.bo?.includes(h) && b.lop.some(l => { const g = Kho.ghi(h, l), n = g && Kho.ngayNghi(g); return g && (!n || b.han.slice(0, 10) <= n || !!Kho.nop(b.id, h)); }),
  nguoiLam: b => sapTen([...new Set(b.lop.flatMap(l => Kho.siSoCa(l)))].filter(h => Kho.duocGiao(b, h.id))),
  // Các lượt giao của cùng một bài trong kho
  cungGoc: b => S.bai.filter(x => x.goc === b.goc),
  nop: (b, h) => S.nop.find(n => n.bai === b && n.hs === h),
  // Học sinh nhận kết quả máy chủ đã chấm sẵn (n.kq), không nhận đáp án
  kq: n => n.kq || Cham.cham(Kho.bai(n.bai), n.traLoi, n.diemTL),
  hetHan: b => b.han < Ngay.bayGio(),
  xemDapAn: b => b.mo != null ? b.mo : b.hienDapAn === 'ngay' || (b.hienDapAn === 'sauhan' && Kho.hetHan(b)),
  choCham: () => S.nop.filter(n => Kho.bai(n.bai) && Kho.kq(n).choCham).sort((a, b) => a.luc.localeCompare(b.luc)),

  // Bài đã có điểm đầy đủ, cũ trước mới sau
  diemHS(h, l) {
    return S.bai.filter(b => (!l || b.lop.includes(l))).map(b => ({ b, n: Kho.nop(b.id, h) })).filter(x => x.n)
      .map(x => ({ ...x, k: Kho.kq(x.n) })).filter(x => !x.k.choCham).sort((a, b) => a.b.han.localeCompare(b.b.han));
  },
  tb(a) { return a.length ? Cham.tron(a.reduce((s, x) => s + x, 0) / a.length) : null; },
  tbHS: (h, l) => Kho.tb(Kho.diemHS(h, l).map(x => x.k.tong / Cham.toiDa(x.b) * 10)),
  chuyenCan(h, l, thang) {
    const a = S.buoi.filter(b => (!l || b.lop === l) && b.diemDanh[h] && (!thang || b.ngay.startsWith(thang))).sort((x, y) => x.ngay.localeCompare(y.ngay));
    const d = t => a.filter(b => b.diemDanh[h] === t).length;
    return { ds: a, tong: a.length, co: d('co') + d('muon'), muon: d('muon'), phep: d('phep'), vang: d('vang') };
  },

  // Học phí
  khoan: (h, th) => S.thu.filter(k => k.hs === h && k.thang === th),
  dc: (h, th) => S.dieuChinh.filter(d => d.hs === h && d.thang === th),
  coPhi: (h, th) => Kho.khoan(h, th).length + Kho.dc(h, th).length > 0,
  // Sổ của một em: tiền nộp trừ dần từ tháng cũ tới tháng mới, còn lại là số dư đóng trước
  soPhi(h) {
    let du = S.dong.filter(d => d.hs === h).reduce((s, d) => s + d.soTien, 0);
    const thang = {};
    for (const t of Kho.cacThang()) {
      const phai = Math.max(0, [...Kho.khoan(h, t), ...Kho.dc(h, t)].reduce((s, k) => s + k.soTien, 0)), dong = Math.min(du, phai);
      du -= dong; thang[t] = { phai, dong, con: phai - dong };
    }
    return { thang, du, thieu: Object.values(thang).reduce((s, p) => s + p.con, 0) };
  },
  phi: (h, th) => Kho.soPhi(h).thang[th] || { phai: 0, dong: 0, con: 0 },
  // Dự tính cho tháng chưa tạo khoản thu
  uocThang: (h, th) => !Kho.lopCua(h).length ? 0 : Math.max(0, S.ghiDanh.filter(g => g.hs === h && Kho.conHoc(g)).reduce((s, g) => s + Kho.mucCua(g), 0) + S.dinhKy.filter(d => d.hs === h && d.tu <= th).reduce((s, d) => s + d.soTien, 0)),
  // Số dư đủ trả tới hết tháng nào
  duDen(h, du) {
    let cuoi = '', t = Ngay.themThang(Kho.cacThang().slice(-1)[0], 1);
    for (let i = 0; i < 24; i++, t = Ngay.themThang(t, 1)) { const u = Kho.uocThang(h, t); if (!u || du < u) break; du -= u; cuoi = t; }
    return cuoi;
  },
  cacThang: () => [...new Set(S.thu.concat(S.dieuChinh).map(k => k.thang))].sort(),
  noTruoc: (h, th) => Object.entries(Kho.soPhi(h).thang).reduce((s, [t, p]) => t < th ? s + p.con : s, 0),
  mucCua: g => g.mucRieng ?? Kho.lop(g.lop).hocPhi,
  taoKhoan(g, th) {
    if (!Kho.conHoc(g) || S.thu.some(k => k.thang === th && k.hs === g.hs && k.lop === g.lop)) return;
    S.thu.push({ id: `${th}-${g.hs}-${g.lop}`, thang: th, hs: g.hs, lop: g.lop, goc: Kho.mucCua(g), soTien: Kho.mucCua(g), lyDo: '' });
  },
  taoThang(th) {
    S.ghiDanh.forEach(g => Kho.taoKhoan(g, th));
    S.dinhKy.forEach(d => { if (d.tu <= th && Kho.khoan(d.hs, th).length && !S.dieuChinh.some(x => x.dk === d.id && x.thang === th)) S.dieuChinh.push({ id: `${d.id}-${th}`, hs: d.hs, thang: th, ten: d.ten, soTien: d.soTien, dk: d.id }); });
  },
  // soTien dương là thu thêm, âm là giảm trừ
  themDC(h, th, ten, soTien, hangThang) {
    if (!hangThang) return void S.dieuChinh.push({ id: Kho.id('c'), hs: h, thang: th, ten, soTien });
    const d = { id: Kho.id('k'), hs: h, ten, soTien, tu: th }; S.dinhKy.push(d);
    Kho.cacThang().filter(t => t >= th).forEach(t => S.dieuChinh.push({ id: Kho.id('c'), hs: h, thang: t, ten, soTien, dk: d.id }));
  },
  thuTien(h, soTien, cach, ngay) { S.dong.push({ id: Kho.id('d'), hs: h, ngay, soTien, cach }); },

  pinMoi: () => String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000),
  themHS(ten, sdtPH, truong, lop) {
    const h = { id: Kho.id('h'), ten, truong, taiKhoan: taoTaiKhoan(ten, S.hs), sdtPH, pin: Kho.pinMoi(), ghiChu: '' };
    S.hs.push(h);
    if (lop) Kho.vaoLop(h.id, lop);
    return h;
  },
  // Tháng này, và các tháng sau nếu đã tạo sớm
  taoTuNay: g => [...new Set([Ngay.thang(), ...Kho.cacThang().filter(t => t > Ngay.thang())])].forEach(t => Kho.taoKhoan(g, t)),
  vaoLop(h, l) {
    let g = Kho.ghi(h, l);
    if (g) g.nghi = ''; else S.ghiDanh.push(g = { id: `${h}-${l}`, hs: h, lop: l, mucRieng: null, lyDoMuc: '' });
    Kho.taoTuNay(g);
  },
  // Việc đầu tháng và hằng ngày: đủ khoản thu tháng này, đủ lịch học 2 tuần tới
  chuanBi() {
    const th = Ngay.thang();
    if (!S.thu.some(k => k.thang === th)) Kho.taoThang(th);
    S.lop.forEach(l => Kho.taoBuoi(l, Ngay.tu(Ngay.nay()), 15));
  },
  // Cho nghỉ: { hs }, { lop } hoặc cả hai. ngay là ngày học cuối
  choNghi({ hs, lop }, ngay) {
    const dung = x => (!hs || x.hs === hs) && (!lop || x.lop === lop), th = ngay.slice(0, 7);
    if (hs && lop) Kho.ghi(hs, lop).nghi = ngay; else if (lop) Kho.lop(lop).nghi = ngay; else Kho.hs(hs).nghi = ngay;
    // Khoản thu của các tháng sau, nếu đã tạo sớm, thì bỏ; tháng nghỉ và trước đó giữ nguyên
    S.thu = S.thu.filter(k => !(k.thang > th && dung(k)));
    S.dieuChinh = S.dieuChinh.filter(d => !(d.thang > th && (dung(d) || d.dk && !Kho.khoan(d.hs, d.thang).length)));
    if (lop && !hs) S.buoi = S.buoi.filter(b => !(b.lop === lop && b.ngay > ngay && !b.noiDung && !Object.keys(b.diemDanh).length && !Object.keys(b.nhanXet).length));
  },
  hocLai({ hs, lop }) {
    if (hs && lop) Kho.ghi(hs, lop).nghi = ''; else if (lop) Kho.lop(lop).nghi = ''; else Kho.hs(hs).nghi = '';
    S.ghiDanh.filter(g => (!hs || g.hs === hs) && (!lop || g.lop === lop)).forEach(Kho.taoTuNay);
    if (lop && !hs) Kho.taoBuoi(Kho.lop(lop), Ngay.tu(Ngay.nay()), 15);
  },
  // Đổi lịch: bỏ các buổi sắp tới còn trống rồi xếp lại 2 tuần. Buổi học bù có mã riêng nên giữ nguyên
  xepLaiLich(l) {
    const nay = Ngay.nay();
    S.buoi = S.buoi.filter(b => !(b.lop === l.id && b.ngay >= nay && b.id === `${l.id}-${b.ngay.replace(/-/g, '')}` && !b.noiDung && !Object.keys(b.diemDanh).length && !Object.keys(b.nhanXet).length));
    Kho.taoBuoi(l, Ngay.tu(nay), 15);
  },
  // Đổi mức cả tháng đã tạo, trừ em có mức riêng hoặc đã sửa tay
  doiMucThang(l, th) {
    S.thu.forEach(k => { const g = Kho.ghi(k.hs, l.id); if (k.lop === l.id && k.thang === th && k.soTien === k.goc && (!g || g.mucRieng == null)) k.goc = k.soTien = l.hocPhi; });
  },
  // Bài nộp chỉ còn thuộc lớp này: mất theo nếu xóa lớp
  nopCuaLop(l) {
    return S.nop.filter(n => { const b = Kho.bai(n.bai); return b && b.lop.includes(l) && (b.lop.length === 1 || Kho.ghi(n.hs, l) && !b.lop.some(x => x !== l && Kho.ghi(n.hs, x))); });
  },
  xoaLop(l, giuPhi) {
    const ten = Kho.lop(l).ten, bo = Kho.nopCuaLop(l);
    // Giữ học phí: đổi thành khoản ghi tên lớp, để số nợ và số dư của từng em không đổi
    if (giuPhi) S.thu.filter(k => k.lop === l && k.soTien).forEach(k => S.dieuChinh.push({ id: 'x' + k.id, hs: k.hs, thang: k.thang, ten: `Học phí ${ten}${k.lyDo ? `, ${k.lyDo}` : ''}`, soTien: k.soTien }));
    S.dieuChinh = giuPhi ? S.dieuChinh : S.dieuChinh.filter(d => d.lop !== l);
    S.dieuChinh.forEach(d => { if (d.lop === l) { d.lop = ''; d.dot = ''; } });
    S.nop = S.nop.filter(n => !bo.includes(n));
    S.bai.forEach(b => { if (b.lop.includes(l)) b.lop = b.lop.filter(x => x !== l); });
    ['thu', 'buoi', 'ghiDanh'].forEach(t => { S[t] = S[t].filter(x => x.lop !== l); });
    S.lop = S.lop.filter(x => x.id !== l); Kho.donXem();
  },
  xoaHS(h) {
    ['nop', 'thu', 'dieuChinh', 'dinhKy', 'dong', 'ghiDanh'].forEach(t => { S[t] = S[t].filter(x => x.hs !== h); });
    S.buoi.forEach(b => { delete b.diemDanh[h]; delete b.nhanXet[h]; });
    S.bai.forEach(b => { if (b.bo && b.bo.includes(h)) b.bo = b.bo.filter(x => x !== h); });
    S.hs = S.hs.filter(x => x.id !== h); Kho.donXem();
  },
  // Bộ lọc và bản nháp đang trỏ tới lớp, học sinh đã xóa
  donXem() {
    if (!S.xem) return;
    ['locLop', 'locPhi', 'locBai', 'khoLop'].forEach(k => { if (S.xem[k] && !Kho.lop(S.xem[k]) && S.xem[k].startsWith('l')) S.xem[k] = ''; });
    const g = S.nhap && S.nhap.giao; if (g && g.lop) g.lop = g.lop.filter(Kho.lop);
    if (S.xem.hs && !Kho.hs(S.xem.hs) && S.hs.length) S.xem.hs = (S.hs.find(h => Kho.lopCua(h.id).length) || S.hs[0]).id;
  },
  taoBuoi(lop, tu, soNgay) {
    if (lop.nghi) return;
    for (let i = 0; i < soNgay; i++) {
      const d = Ngay.cong(tu, i), ngay = Ngay.iso(d);
      const id = `${lop.id}-${ngay.replace(/-/g, '')}`;
      for (const g of lop.lich) if (g.thu === d.getDay() && !S.buoi.some(b => b.id === id)) S.buoi.push({ id, lop: lop.id, ngay, gio: g.gio, den: g.den, noiDung: '', diemDanh: {}, nhanXet: {} });
    }
  },
};

// ===== Máy chủ Sổ lớp, chạy trong tài khoản Google của trung tâm =====
// Hàm có dấu _ ở cuối là hàm nội bộ. Các hàm bạn được chạy tay: caiDat, datLaiMatKhauGiaoVien, xoaDuLieuGia.
const MUI_GIO = 'Asia/Ho_Chi_Minh', PHIEN_BAN = '1.3';

// Giờ luôn theo Việt Nam, không phụ thuộc cài đặt tài khoản
Ngay.bayGio = () => Utilities.formatDate(new Date(), MUI_GIO, "yyyy-MM-dd'T'HH:mm");
Ngay.nay = () => Ngay.bayGio().slice(0, 10);
Ngay.thang = (lui = 0) => Ngay.themThang(Ngay.nay().slice(0, 7), lui);

// Kiểu cột: s chữ, n số, b có/không, j dữ liệu gộp, x chỉ để xem (máy tự ghi, không đọc lại)
const BANG = {
  lop: ['Lop', { id: 's', ten: 's', lich: 'j', hocPhi: 'n', mau: 'n', nghi: 's' }],
  hs: ['HocSinh', { id: 's', ten: 's', truong: 's', taiKhoan: 's', sdtPH: 's', pin: 's', ghiChu: 's', nghi: 's' }],
  ghiDanh: ['GhiDanh', { id: 's', hs: 's', lop: 's', mucRieng: 'n', lyDoMuc: 's', tenHS: 'x', tenLop: 'x', nghi: 's' }],
  buoi: ['BuoiHoc', { id: 's', lop: 's', ngay: 's', gio: 's', den: 's', noiDung: 's', diemDanh: 'j', nhanXet: 'j', tenLop: 'x' }],
  bai: ['BaiTap', { id: 's', ten: 's', lop: 'j', bo: 'j', de: 's', tep: 's', loai: 's', file: 's', cauTruc: 'j', diem: 'j', thang: 's', dapAn: 'j', giao: 's', han: 's', soLan: 'n', hienDapAn: 's', nopTre: 'b', goc: 's' }],
  nop: ['BaiNop', { id: 's', bai: 's', hs: 's', luc: 's', lan: 'n', traLoi: 'j', diemTL: 'j', net: 'j', loiPhe: 's', ma: 's', tenHS: 'x' }],
  thu: ['KhoanThu', { id: 's', thang: 's', hs: 's', lop: 's', goc: 'n', soTien: 'n', lyDo: 's', tenHS: 'x', tenLop: 'x' }],
  dieuChinh: ['ThuThemGiamTru', { id: 's', thang: 's', hs: 's', ten: 's', soTien: 'n', dk: 's', dot: 's', lop: 's', tenHS: 'x' }],
  dinhKy: ['HangThang', { id: 's', hs: 's', ten: 's', soTien: 'n', tu: 's', tenHS: 'x' }],
  dong: ['DaDong', { id: 's', hs: 's', ngay: 's', soTien: 'n', cach: 's', tenHS: 'x' }],
  tk: ['TaiKhoan', { id: 's', vai: 's', ten: 's', taiKhoan: 's', muoi: 's', bam: 's', tuDoi: 's' }],
  tep: ['Tep', { id: 's', loai: 's', hs: 's', bai: 's', drive: 's', ten: 's', mime: 's', luc: 's' }],
};
const CHINH = ['lop', 'hs', 'ghiDanh', 'buoi', 'bai', 'nop', 'thu', 'dieuChinh', 'dinhKy', 'dong'];

class Loi_ { constructor(chu, ma) { this.chu = chu; this.ma = ma || 'loi'; } }
const tuChoi_ = (chu, ma) => { throw new Loi_(chu, ma); };

/* ---------- Đọc, ghi Sheets ---------- */
let NHO_ = {}, SS_ = null;
const cai_ = () => PropertiesService.getScriptProperties();
function ss_() { if (!SS_) { const id = cai_().getProperty('SHEET'); if (!id) tuChoi_('Máy chủ chưa cài đặt. Hãy chạy hàm caiDat trước.'); SS_ = SpreadsheetApp.openById(id); } return SS_; }
const trang_ = t => ss_().getSheetByName(BANG[t][0]);

function vaoO_(v, k) {
  if (k === 'n') return v == null || v === '' ? '' : Number(v);
  if (k === 'b') return v ? 'co' : '';
  let s = v == null ? '' : k === 'j' ? JSON.stringify(v) : String(v);
  if (s.length > 49000) tuChoi_('Một mục có quá nhiều dữ liệu để lưu vào Google Sheets. Hãy xóa bớt nét bút hoặc rút ngắn nội dung.', 'daiQua');
  return /^[=+\-@']/.test(s) ? '\u200B' + s : s; // không để Sheets hiểu nhầm là công thức
}
function raO_(v, k, cot) {
  if (Object.prototype.toString.call(v) === '[object Date]') v = Utilities.formatDate(v, MUI_GIO, /^(thang|tu)$/.test(cot) ? 'yyyy-MM' : /^(gio|den)$/.test(cot) ? 'HH:mm' : /^(han|luc)$/.test(cot) ? "yyyy-MM-dd'T'HH:mm" : 'yyyy-MM-dd');
  if (k === 'n') return v === '' || v == null ? null : Number(v);
  if (k === 'b') return v === 'co' || v === true;
  const s = String(v == null ? '' : v).replace(/^\u200B/, '');
  return k === 'j' ? (s ? JSON.parse(s) : null) : s;
}
// Trả về { ds, hang }: các dòng và số thứ tự dòng trong trang tính
function doc_(t) {
  if (NHO_[t]) return NHO_[t];
  const cot = Object.entries(BANG[t][1]), v = trang_(t).getDataRange().getValues(), ds = [], hang = {};
  for (let i = 1; i < v.length; i++) {
    if (v[i][0] === '') continue;
    const o = {}; cot.forEach(([c, k], j) => { if (k !== 'x') o[c] = raO_(v[i][j], k, c); });
    ds.push(o); hang[o.id] = i + 1;
  }
  return (NHO_[t] = { ds, hang });
}
const tim_ = (t, id) => doc_(t).ds.find(x => x.id === id);
const thanhHang_ = (t, o) => Object.entries(BANG[t][1]).map(([c, k]) => {
  if (k !== 'x') return vaoO_(o[c], k);
  const x = c === 'tenHS' ? tim_('hs', o.hs) : tim_('lop', o.lop); return vaoO_(x ? x.ten : '', 's');
});
const dinhDang_ = t => Object.values(BANG[t][1]).map(k => k === 'n' ? '#,##0' : '@');
function ghiVung_(t, hang, ds) {
  const sh = trang_(t), het = hang + ds.length - 1;
  if (het > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), het - sh.getMaxRows() + 200);
  // Bảng tạo từ bản cũ còn thiếu cột mới: bổ sung tiêu đề
  if (sh.getLastColumn() < Object.keys(BANG[t][1]).length) sh.getRange(1, 1, 1, Object.keys(BANG[t][1]).length).setValues([Object.keys(BANG[t][1])]);
  const o = ds.map(x => thanhHang_(t, x)), dd = dinhDang_(t), v = sh.getRange(hang, 1, ds.length, dd.length);
  v.setNumberFormats(ds.map(() => dd)); v.setValues(o);
}
// sua: các dòng thêm hoặc đổi; xoa: các id cần bỏ
function ghi_(t, sua, xoa) {
  const d = doc_(t), moi = []; xoa = xoa || [];
  // Nhiều dòng một lúc: ghi lại cả trang cho nhanh, thay vì từng dòng
  if (xoa.length + sua.filter(o => d.hang[o.id]).length > 8) {
    const bo = {}, thay = {}, sh = trang_(t), cu = sh.getLastRow(); xoa.forEach(id => { bo[id] = true; }); sua.forEach(o => { thay[o.id] = o; });
    const ds = d.ds.filter(o => !bo[o.id]).map(o => thay[o.id] || o).concat(sua.filter(o => !d.hang[o.id]));
    if (ds.length) ghiVung_(t, 2, ds);
    if (cu > ds.length + 1) sh.getRange(ds.length + 2, 1, cu - ds.length - 1, sh.getLastColumn()).clearContent();
    delete NHO_[t]; return;
  }
  sua.forEach(o => { if (d.hang[o.id]) ghiVung_(t, d.hang[o.id], [o]); else moi.push(o); });
  if (moi.length) ghiVung_(t, trang_(t).getLastRow() + 1, moi);
  xoa.map(id => d.hang[id]).filter(Boolean).sort((a, b) => b - a).forEach(h => trang_(t).deleteRow(h));
  delete NHO_[t];
}
function napS_(ten) { S = { nop: [], thu: [], dieuChinh: [], dinhKy: [], dong: [], buoi: [] }; ten.forEach(t => { S[t] = doc_(t).ds; }); }
// Mọi việc ghi xếp hàng, tránh hai người ghi đè nhau
function khoa_(f) {
  const k = LockService.getScriptLock();
  if (!k.tryLock(25000)) tuChoi_('Máy chủ đang bận, vui lòng thử lại.', 'ban');
  try { NHO_ = {}; const r = f(); SpreadsheetApp.flush(); return r; } finally { k.releaseLock(); }
}

/* ---------- Mật khẩu và phiên đăng nhập ---------- */
const KY_TU = 'abcdefghjkmnpqrstuvwxyz23456789';
function ngauNhien_(n) {
  let s = '';
  while (s.length < n) Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid()).forEach(b => { b &= 255; if (b < 248 && s.length < n) s += KY_TU[b % 31]; });
  return s;
}
function bam_(mk, muoi) { let x = muoi + mk; for (let i = 0; i < 200; i++) x = Utilities.base64Encode(Utilities.computeHmacSha256Signature(x, muoi)); return x; }
const ky_ = s => Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, cai_().getProperty('BI_MAT')));
function datMK_(id, vai, ten, taiKhoan, mk) { const muoi = ngauNhien_(16); return { id, vai, ten, taiKhoan, muoi, bam: bam_(mk, muoi) }; }
// Mã PIN phụ huynh tự đặt nằm ở bảng TaiKhoan, đã băm; cột pin của học sinh luôn là mã giáo viên cấp
const maTK_ = (vai, id) => vai === 'ph' ? 'ph-' + id : id;
// Cột tuDoi ghi lúc người dùng tự đổi. Còn trống nghĩa là vẫn dùng mật khẩu giáo viên cấp
const phaiDoi_ = (vai, id) => { if (vai === 'gv') return false; const t = tim_('tk', maTK_(vai, id)); return !t || !t.tuDoi; };
// Đổi mật khẩu hoặc mã PIN là mọi phiên cũ hết hiệu lực
function vanTay_(vai, id) {
  if (vai === 'ph') { const h = tim_('hs', id), r = h && tim_('tk', maTK_('ph', id)); if (r) return ky_(r.bam).slice(0, 12); return h && h.pin ? ky_('pin' + h.pin).slice(0, 12) : ''; }
  const t = doc_('tk').ds.find(x => x.id === id && x.vai === vai); return t ? ky_(t.bam).slice(0, 12) : '';
}
function taoPhien_(vai, id, ten, taiKhoan) {
  const p = Utilities.base64EncodeWebSafe(JSON.stringify({ vai, id, v: vanTay_(vai, id), het: Date.now() + (vai === 'gv' ? 7 : 60) * 864e5 }));
  return { the: p + '.' + ky_(p), vai, id, ten, taiKhoan, doiMK: phaiDoi_(vai, id) };
}
function xemPhien_(the) {
  const sai = () => tuChoi_('Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.', 'phien'), [p, k] = String(the || '').split('.');
  if (!p || !k || ky_(p) !== k) sai();
  const d = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p)).getDataAsString());
  const v = vanTay_(d.vai, d.id);
  if (d.het < Date.now() || !v || v !== d.v) sai();
  return d;
}
// Sai 5 lần thì khóa 15 phút
function demSai_(khoa) { const c = CacheService.getScriptCache(), n = Number(c.get(khoa) || 0); if (n >= 5) tuChoi_('Nhập sai quá 5 lần. Vui lòng thử lại sau 15 phút.', 'khoa'); return () => c.put(khoa, String(n + 1), 900); }

/* ---------- Các việc giao diện gọi tới ---------- */
const VIEC = {
  dangNhap(d) {
    const ten = String(d.taiKhoan || '').trim().toLowerCase(), mk = String(d.matKhau || '').trim(), ph = d.vai === 'ph';
    const sai = demSai_('sai:' + (ph ? 'ph:' : '') + ten.slice(0, 60));
    if (ph) {
      const h = doc_('hs').ds.find(x => x.taiKhoan === ten);
      const r = h && tim_('tk', maTK_('ph', h.id));
      if (!h || (r ? bam_(mk, r.muoi) !== r.bam : !h.pin || h.pin !== mk)) { sai(); tuChoi_('Mã học sinh hoặc mã PIN chưa đúng.', 'sai'); }
      return taoPhien_('ph', h.id, h.ten, ten);
    }
    const t = doc_('tk').ds.find(x => x.taiKhoan === ten && x.vai !== 'ph');
    if (!t || bam_(mk, t.muoi) !== t.bam) { sai(); tuChoi_('Tài khoản hoặc mật khẩu chưa đúng.', 'sai'); }
    return taoPhien_(t.vai, t.id, t.ten, ten);
  },

  tai(d, p) { return p.vai === 'gv' ? goiGV_() : goiNha_(p.id, p.vai === 'ph'); },

  // Giáo viên lưu thay đổi: mỗi thao tác là { t: bảng, id, v: các cột đổi } hoặc { t, id, xoa: 1 }
  ghi(d, p) {
    chiGV_(p);
    return khoa_(() => {
      const bo = [];
      CHINH.forEach(t => {
        const cua = (d.ops || []).filter(o => o.t === t && o.id); if (!cua.length) return;
        const cot = BANG[t][1], sua = [], xoa = [], pinMoi = [];
        cua.forEach(o => {
          const cu = tim_(t, o.id);
          if (o.xoa) { if (cu) xoa.push(o.id); return; }
          // Bài nộp: giáo viên chỉ được chấm, và chỉ chấm đúng lần nộp đang xem
          if (t === 'nop' && (!cu || cu.lan !== o.lan)) return void bo.push(o.id);
          const x = Object.assign({ id: o.id }, cu);
          Object.keys(o.v || {}).forEach(c => { if (cot[c] && cot[c] !== 'x' && c !== 'id' && (t !== 'nop' || ['diemTL', 'net', 'loiPhe'].includes(c))) x[c] = o.v[c]; });
          if (t === 'hs' && cu && cu.pin !== x.pin) pinMoi.push(x.id);
          sua.push(x);
        });
        ghi_(t, sua, xoa);
        if (t === 'hs') dongBoTK_(sua, xoa, pinMoi);
      });
      // Bài vừa nộp trong lúc giáo viên xóa học sinh
      const hsXoa = (d.ops || []).filter(o => o.t === 'hs' && o.xoa).map(o => o.id);
      if (hsXoa.length) ghi_('nop', [], doc_('nop').ds.filter(n => hsXoa.includes(n.hs)).map(n => n.id));
      return { bo };
    });
  },

  nopBai(d, p) {
    if (p.vai !== 'hs') tuChoi_('Chỉ học sinh được nộp bài.');
    return khoa_(() => {
      napS_(['lop', 'hs', 'ghiDanh', 'bai', 'nop']);
      const b = duocLam_(d.bai, p.id), cu = Kho.nop(b.id, p.id);
      if (cu && d.ma && cu.ma === d.ma) return goiNha_(p.id, false); // gửi lại do mạng chập chờn
      if (cu && cu.lan >= b.soLan) tuChoi_('Em đã dùng hết số lần nộp của bài này.');
      const n = { id: cu ? cu.id : Kho.id('n'), bai: b.id, hs: p.id, luc: Ngay.bayGio(), lan: cu ? cu.lan + 1 : 1, traLoi: sachTraLoi_(d.traLoi || {}, b, p.id), diemTL: Array(b.cauTruc.tl).fill(null), net: {}, loiPhe: '', ma: String(d.ma || '').slice(0, 40) };
      ghi_('nop', [n]);
      return Object.assign(goiNha_(p.id, false), { moi: n.id });
    });
  },

  // Tải tệp lên Drive. Giáo viên: đề. Học sinh: ảnh bài làm.
  taiLen(d, p) {
    if (p.vai === 'ph') tuChoi_('Phụ huynh chỉ xem.');
    const by = Utilities.base64Decode(String(d.b64 || '')), mime = kieuTep_(by), gv = p.vai === 'gv';
    if (!mime || (!gv && mime === 'application/pdf')) tuChoi_(gv ? 'Chỉ nhận file PDF hoặc ảnh JPG, PNG.' : 'Chỉ nhận ảnh JPG hoặc PNG.');
    if (by.length > (gv ? 15e6 : 5e6)) tuChoi_('Tệp quá lớn.');
    let ten = String(d.ten || 'de').replace(/[\\/:*?"<>|\n]/g, ' ').slice(0, 100), noi = ['Đề bài'], bai = '';
    if (!gv) {
      napS_(['lop', 'hs', 'ghiDanh', 'bai', 'nop']);
      const b = duocLam_(d.bai, p.id), lop = b.lop.find(l => Kho.ghi(p.id, l));
      if (doc_('tep').ds.filter(x => x.hs === p.id && x.bai === b.id).length >= 40) tuChoi_('Em đã gửi quá nhiều ảnh cho bài này. Hãy báo giáo viên.');
      bai = b.id; noi = ['Bài làm', Kho.lop(lop).ten, b.ten + ' (' + b.id + ')']; ten = Kho.hs(p.id).ten + ' - ' + Ngay.bayGio().replace(/[T:]/g, ' ') + (mime === 'image/png' ? '.png' : '.jpg');
    }
    return khoa_(() => {
      const f = thuMuc_(noi).createFile(Utilities.newBlob(by, mime, ten)), id = 'g' + ngauNhien_(20);
      ghi_('tep', [{ id, loai: gv ? 'de' : 'anh', hs: gv ? '' : p.id, bai, drive: f.getId(), ten, mime, luc: Ngay.bayGio() }]);
      return { id };
    });
  },

  taiVe(d, p) {
    const t = tim_('tep', String(d.id || '')), cam = () => tuChoi_('Không tìm thấy tệp này.');
    if (!t) cam();
    if (p.vai !== 'gv') {
      if (t.loai === 'anh') { if (t.hs !== p.id) cam(); }
      else { napS_(['lop', 'hs', 'ghiDanh', 'bai', 'nop']); if (!S.bai.some(b => b.tep === t.id && Kho.duocGiao(b, p.id))) cam(); }
    }
    return { b64: Utilities.base64Encode(DriveApp.getFileById(t.drive).getBlob().getBytes()), mime: t.mime };
  },

  // Cấp mật khẩu mới cho học sinh; chỉ hiện một lần cho giáo viên
  capMK(d, p) {
    chiGV_(p);
    return khoa_(() => {
      const ra = [], sua = [];
      [...new Set(d.hs || [])].forEach(id => { const h = tim_('hs', id); if (!h) return; const mk = ngauNhien_(6); sua.push(datMK_(id, 'hs', h.ten, h.taiKhoan, mk)); ra.push({ id, mk }); });
      ghi_('tk', sua); return { ds: ra };
    });
  },

  doiMK(d, p) {
    const ph = p.vai === 'ph', moi = String(d.moi || '').trim(), it = p.vai === 'gv' ? 8 : 6;
    if (ph && !/^\d{6}$/.test(moi)) tuChoi_('Mã PIN mới phải đủ 6 số.');
    if (ph && (/^(\d)\1{5}$/.test(moi) || ['123456', '654321'].includes(moi))) tuChoi_('Mã PIN này quá dễ đoán. Hãy chọn mã khác.');
    if (moi.length < it) tuChoi_('Mật khẩu mới cần ít nhất ' + it + ' ký tự.');
    return khoa_(() => {
      xemPhien_(d.the); // vừa chờ xếp hàng, mật khẩu có thể đã được cấp lại
      const id = maTK_(p.vai, p.id), h = p.vai === 'gv' ? null : tim_('hs', p.id), t = tim_('tk', id) || { id, vai: 'ph', ten: h.ten, taiKhoan: h.taiKhoan };
      const la = mk => t.bam ? bam_(mk, t.muoi) === t.bam : h.pin === mk;
      // Lần đầu vừa đăng nhập bằng mật khẩu được cấp nên không hỏi lại
      if (!phaiDoi_(p.vai, p.id)) { const sai = demSai_('doi:' + id); if (!la(String(d.cu || '').trim())) { sai(); tuChoi_(ph ? 'Mã PIN hiện tại chưa đúng.' : 'Mật khẩu hiện tại chưa đúng.', 'sai'); } }
      if (la(moi) || (ph && h.pin === moi)) tuChoi_(ph ? 'Mã PIN mới phải khác mã giáo viên cấp và mã đang dùng.' : 'Mật khẩu mới phải khác mật khẩu đang dùng.');
      ghi_('tk', [Object.assign(datMK_(id, p.vai, t.ten, t.taiKhoan, moi), { tuDoi: Ngay.bayGio() })]);
      return taoPhien_(p.vai, p.id, t.ten, t.taiKhoan);
    });
  },
};
// Tài khoản đăng nhập đi theo học sinh: đổi tên, đổi tài khoản, xóa. Giáo viên cấp PIN mới thì bỏ PIN phụ huynh tự đặt
function dongBoTK_(sua, xoa, pinMoi) {
  const tk = doc_('tk').ds.filter(t => t.vai !== 'gv'), doi = [], boPH = xoa.concat(pinMoi).map(id => maTK_('ph', id));
  sua.forEach(h => tk.forEach(t => { if ((t.id === h.id || t.id === maTK_('ph', h.id)) && !boPH.includes(t.id) && (t.ten !== h.ten || t.taiKhoan !== h.taiKhoan)) doi.push(Object.assign({}, t, { ten: h.ten, taiKhoan: h.taiKhoan })); }));
  const bo = tk.filter(t => xoa.includes(t.id) || boPH.includes(t.id)).map(t => t.id);
  if (doi.length || bo.length) ghi_('tk', doi, bo);
}
const chiGV_ = p => { if (p.vai !== 'gv') tuChoi_('Bạn không có quyền làm việc này.', 'quyen'); };

// Bài đang mở và đúng là giao cho em này
function duocLam_(id, hs) {
  const b = S.bai.find(x => x.id === id);
  if (!b || !Kho.duocGiao(b, hs)) tuChoi_('Bài này không giao cho em.');
  if (Kho.hetHan(b) && !b.nopTre) tuChoi_('Bài đã hết hạn nộp.', 'hetHan');
  return b;
}
// Chỉ giữ đúng những ô có trong phiếu
function sachTraLoi_(t, b, hs) {
  const c = b.cauTruc, day = (n, f) => Array.from({ length: n }, (_, i) => f(i)), o = (a, i) => Array.isArray(a) ? a[i] : undefined, mot = (v, ds) => ds.includes(v) ? v : '';
  const anh = c.tl && Array.isArray(t.anh) ? t.anh.slice(0, 10).map(a => {
    if (a && a.mau && a.mau === b.de) return { mau: b.de, sai: false };
    const x = a && tim_('tep', String(a.tep)); return x && x.loai === 'anh' && x.hs === hs && x.bai === b.id ? { tep: x.id } : null;
  }).filter(Boolean) : [];
  return { tn: day(c.tn, i => mot(o(t.tn, i), ['A', 'B', 'C', 'D'])), ds: day(c.ds, i => day(4, j => mot(o(o(t.ds, i), j), ['Đ', 'S']))), tln: day(c.tln, i => String(o(t.tln, i) || '').slice(0, 40)), anh };
}
// Nhìn vào nội dung tệp, không tin phần mở rộng
function kieuTep_(b) {
  const h = b.slice(0, 5).map(x => (x & 255).toString(16).padStart(2, '0')).join('');
  return h.startsWith('ffd8ff') ? 'image/jpeg' : h.startsWith('89504e47') ? 'image/png' : h === '255044462d' ? 'application/pdf' : '';
}

function goiGV_() {
  const r = {}; CHINH.forEach(t => { r[t] = doc_(t).ds; });
  const co = {}; doc_('tk').ds.forEach(t => { co[t.id] = true; });
  r.hs = r.hs.map(h => Object.assign({}, h, { coMK: !!co[h.id], pinRieng: !!co[maTK_('ph', h.id)] }));
  return { du: r, ban: PHIEN_BAN };
}
// Gói dữ liệu của riêng một em. Học sinh không nhận đáp án khi chưa được phép; phụ huynh nhận thêm chuyên cần và học phí.
function goiNha_(hs, ph) {
  napS_(['lop', 'hs', 'ghiDanh', 'bai', 'nop'].concat(ph ? ['buoi', 'thu', 'dieuChinh', 'dinhKy', 'dong'] : []));
  const h = Kho.hs(hs), ghi = S.ghiDanh.filter(g => g.hs === hs), lopCo = ghi.map(g => g.lop), cua = a => a.filter(x => x.hs === hs);
  // Khoản thu cũ có thể thuộc lớp em đã nghỉ, vẫn cần tên lớp
  const lopXem = ph ? lopCo.concat(cua(S.thu).map(k => k.lop)) : lopCo;
  const nop = cua(S.nop).filter(n => Kho.bai(n.bai)), daNop = {};
  nop.forEach(n => { daNop[n.bai] = true; });
  const bai = S.bai.filter(b => Kho.duocGiao(b, hs)).map(b => {
    const mo = !ph && !!daNop[b.id] && Kho.xemDapAn(b), c = b.cauTruc, trong = n => Array(n).fill('');
    return Object.assign({}, b, { bo: null, goc: '', mo, lop: b.lop.filter(l => lopCo.includes(l)), dapAn: mo ? b.dapAn : { tn: trong(c.tn), ds: trong(c.ds).map(() => trong(4)), tln: trong(c.tln) } });
  });
  const duoc = {}; bai.forEach(b => { duoc[b.id] = b; });
  const nopRa = nop.filter(n => duoc[n.bai]).map(n => {
    const k = Cham.cham(Kho.bai(n.bai), n.traLoi, n.diemTL || []), mo = duoc[n.bai].mo;
    if (!mo) { k.tn = []; k.ds = []; k.tln = []; }
    return { id: n.id, bai: n.bai, hs, luc: n.luc, lan: n.lan, traLoi: ph ? {} : n.traLoi, diemTL: [], net: k.choCham || ph ? {} : n.net || {}, loiPhe: k.choCham ? '' : n.loiPhe, kq: k };
  });
  const mot = m => m && m[hs] ? { [hs]: m[hs] } : {};
  return { du: {
    lop: S.lop.filter(l => lopXem.includes(l.id)).map(l => Object.assign({}, l, ph ? {} : { hocPhi: 0 })),
    hs: [{ id: h.id, ten: h.ten, truong: h.truong, taiKhoan: h.taiKhoan, nghi: h.nghi }],
    ghiDanh: ghi.map(g => ph ? g : { id: g.id, hs: g.hs, lop: g.lop, mucRieng: null, lyDoMuc: '', nghi: g.nghi }),
    buoi: ph ? S.buoi.filter(b => lopXem.includes(b.lop)).map(b => Object.assign({}, b, { diemDanh: mot(b.diemDanh), nhanXet: mot(b.nhanXet) })) : [],
    bai, nop: nopRa, thu: ph ? cua(S.thu) : [], dieuChinh: ph ? cua(S.dieuChinh) : [], dinhKy: ph ? cua(S.dinhKy) : [], dong: ph ? cua(S.dong) : [],
  } };
}

/* ---------- Drive ---------- */
function thuMuc_(ten) {
  const nho = cai_(), khoa = 'TM:' + ten.join('/').slice(-200), id = nho.getProperty(khoa);
  if (id) try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* thư mục đã bị xóa: tạo lại */ }
  let f = DriveApp.getFolderById(nho.getProperty('THU_MUC'));
  ten.forEach(t => { const co = f.getFoldersByName(t); f = co.hasNext() ? co.next() : f.createFolder(t); });
  nho.setProperty(khoa, f.getId()); return f;
}

/* ---------- Cửa vào ---------- */
function doPost(e) {
  let r; NHO_ = {}; S = null;
  try {
    const d = JSON.parse(e.postData.contents), f = Object.prototype.hasOwnProperty.call(VIEC, d.viec) && VIEC[d.viec];
    if (!f) tuChoi_('Không có việc này.');
    const p = d.viec === 'dangNhap' ? null : xemPhien_(d.the);
    if (p && d.viec !== 'doiMK' && phaiDoi_(p.vai, p.id)) tuChoi_('Cần đổi ' + (p.vai === 'ph' ? 'mã PIN' : 'mật khẩu') + ' được cấp trước khi dùng tiếp. Hãy tải lại trang.', 'doiMK');
    r = { ok: true, kq: f(d, p) };
  } catch (x) {
    if (!(x instanceof Loi_)) console.error(x && x.stack || x);
    r = { ok: false, loi: x instanceof Loi_ ? x.chu : 'Máy chủ gặp lỗi. Vui lòng thử lại.', ma: x instanceof Loi_ ? x.ma : 'may' };
  }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('Máy chủ Sổ lớp đang chạy, bản ' + PHIEN_BAN + '.'); }

/* ---------- Cài đặt, chạy tay ---------- */
function caiDat_() {
  const p = cai_();
  if (p.getProperty('SHEET')) { Logger.log('Đã cài đặt từ trước, không làm gì thêm. Bảng dữ liệu: ' + ss_().getUrl()); return; }
  const tm = DriveApp.createFolder('Sổ lớp'), ss = SpreadsheetApp.create('Sổ lớp - Dữ liệu');
  DriveApp.getFileById(ss.getId()).moveTo(tm); ss.setSpreadsheetTimeZone(MUI_GIO);
  Object.keys(BANG).forEach(t => {
    const [ten, cot] = BANG[t], k = Object.keys(cot), sh = ss.insertSheet(ten);
    sh.getRange(1, 1, sh.getMaxRows(), k.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, k.length).setValues([k]).setFontWeight('bold'); sh.setFrozenRows(1);
    sh.protect().setDescription('Web tự ghi vào đây. Sửa tay có thể làm hỏng dữ liệu.').setWarningOnly(true);
  });
  ss.getSheets().filter(s => !Object.values(BANG).some(b => b[0] === s.getName())).forEach(s => ss.deleteSheet(s));
  p.setProperties({ THU_MUC: tm.getId(), BI_MAT: ngauNhien_(48), SHEET: ss.getId() });
  SS_ = ss; NHO_ = {};
  const mk = ngauNhien_(10), mkHS = ngauNhien_(6), d = taoDuLieu(), khoi = d.hs.find(h => h.taiKhoan === 'khoinm');
  khoi.pin = String(100000 + parseInt(Utilities.getUuid().slice(0, 7), 16) % 900000);
  CHINH.forEach(t => ghi_(t, d[t]));
  ghi_('tk', [datMK_('gv1', 'gv', 'Giáo viên', 'giaovien', mk), datMK_(khoi.id, 'hs', khoi.ten, khoi.taiKhoan, mkHS)]);
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('moiNgay').timeBased().everyDays(1).atHour(1).inTimezone(MUI_GIO).create();
  Logger.log(['CÀI ĐẶT XONG. Ghi lại các dòng dưới đây:', 'Giáo viên: giaovien / ' + mk, 'Học sinh mẫu: khoinm / ' + mkHS, 'Phụ huynh mẫu: khoinm / PIN ' + khoi.pin, 'Bảng dữ liệu: ' + ss.getUrl()].join('\n'));
}
function datLaiMatKhauGiaoVien() {
  const mk = ngauNhien_(10); khoa_(() => ghi_('tk', [datMK_('gv1', 'gv', 'Giáo viên', 'giaovien', mk)]));
  Logger.log('Mật khẩu mới của giaovien: ' + mk);
}
// Khi bắt đầu dùng thật: sao lưu rồi xóa mọi lớp, học sinh, bài, học phí. Giữ tài khoản giáo viên.
function xoaDuLieuGia() {
  const ten = saoLuu_('truoc-khi-xoa');
  khoa_(() => { CHINH.concat('tk', 'tep').forEach(t => { const giu = t === 'tk' ? doc_(t).ds.filter(x => x.vai === 'gv') : [], sh = trang_(t), n = sh.getLastRow(); if (n > 1) sh.getRange(2, 1, n - 1, sh.getLastColumn()).clearContent(); delete NHO_[t]; if (giu.length) ghi_(t, giu); }); });
  Logger.log('Đã xóa dữ liệu giả. Bản sao lưu: ' + ten + ' trong thư mục Sổ lớp / Sao lưu.');
}
// Tự chạy lúc 1 giờ sáng: tạo khoản thu đầu tháng, lịch học 2 tuần tới, sao lưu
function moiNgay() {
  saoLuu_('');
  khoa_(() => {
    napS_(CHINH); const can = ['thu', 'dieuChinh', 'buoi'], cu = can.map(t => S[t].length);
    can.forEach(t => { S[t] = S[t].slice(); }); Kho.chuanBi();
    can.forEach((t, i) => ghi_(t, S[t].slice(cu[i])));
  });
}
function saoLuu_(them) {
  const tm = thuMuc_(['Sao lưu']), ten = 'Sổ lớp ' + Ngay.bayGio().replace(/[T:]/g, '-') + (them ? ' ' + them : '');
  DriveApp.getFileById(cai_().getProperty('SHEET')).makeCopy(ten, tm);
  const ds = [], it = tm.getFiles(); while (it.hasNext()) ds.push(it.next());
  // Giữ 30 bản hằng ngày gần nhất; bản "trước khi xóa" giữ mãi
  ds.filter(f => /^Sổ lớp [\d-]+$/.test(f.getName())).sort((a, b) => a.getName() < b.getName() ? 1 : -1).slice(30).forEach(f => f.setTrashed(true));
  return ten;
}
