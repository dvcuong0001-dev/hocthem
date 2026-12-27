// Gộp các file dùng chung và máy chủ thành một file Code.gs để dán vào Apps Script.
// và tạo thư mục dang-len/ chứa trang web để đưa lên mạng.
// Chạy: node google/dong-goi.js
const fs = require('fs'), path = require('path'), goc = path.join(__dirname, '..');
const doc = f => fs.readFileSync(path.join(goc, f), 'utf8').replace(/^if \(typeof module.*$/gm, '').trim();
const dau = `// SỔ LỚP - MÁY CHỦ GOOGLE. File này được tạo tự động, đừng sửa trực tiếp.
// Lần đầu: chọn hàm caiDat ở thanh trên rồi bấm Chạy (Run).
function caiDat() { caiDat_(); }
`;
const ra = [dau, ...['js/cham.js', 'js/de-mau.js', 'js/du-lieu.js', 'js/nghiep-vu.js', 'google/may-chu.js'].map(doc)].join('\n\n') + '\n';
if (/\?\?=|\|\|=|&&=|\.at\(|replaceAll/.test(ra)) throw new Error('Có cú pháp Apps Script có thể chưa hỗ trợ');
fs.writeFileSync(path.join(__dirname, 'Code.gs'), ra);
console.log(`Đã tạo google/Code.gs, ${Math.round(ra.length / 1024)} KB`);

// Trang web thật: chỉ gồm giao diện, không kèm mã máy chủ hay phần kiểm thử
const cau = fs.readFileSync(path.join(goc, 'js/cau-hinh.js'), 'utf8'), co = /api: 'https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec'/.test(cau), noi = path.join(goc, 'dang-len');
if (!co) console.log('Chưa tạo dang-len/: js/cau-hinh.js chưa có địa chỉ máy chủ.');
else {
  for (const d of ['css', 'js']) fs.cpSync(path.join(goc, d), path.join(noi, d), { recursive: true });
  const html = fs.readFileSync(path.join(goc, 'index.html'), 'utf8').replace(/<title>.*?<\/title>/, '<title>Sổ lớp</title>\n<meta name="robots" content="noindex">').replace(/<meta name="claude:[^>]*>\n?/g, '');
  fs.writeFileSync(path.join(noi, 'index.html'), html);
  console.log('Đã tạo dang-len/, kéo cả thư mục này lên nơi đặt web.');
}
