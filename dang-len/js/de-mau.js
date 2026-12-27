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
if (typeof module !== 'undefined') module.exports = DE_MAU;
