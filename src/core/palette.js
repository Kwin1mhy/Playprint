// สีเส้นพลาสติกที่มีขายจริง ค่าเฉดเทียบจาก Bambu Lab PLA Basic และ PLA Matte (ค่าโดยประมาณ)
// [รหัส, ชื่อไทย, ชื่อที่ใช้ขาย]
export const BASIC = [['#C12E1F', 'แดง', 'Red'], ['#9D2235', 'แดงเลือดหมู', 'Maroon Red'], ['#FF6A13', 'ส้ม', 'Orange'], ['#FF9016', 'ส้มฟักทอง', 'Pumpkin Orange'], ['#FEC600', 'เหลืองทานตะวัน', 'Sunflower Yellow'], ['#F4EE2A', 'เหลือง', 'Yellow'], ['#BECF00', 'เขียวตองอ่อน', 'Bright Green'], ['#00AE42', 'เขียวสด', 'Bambu Green'], ['#3F8E43', 'เขียวใบไม้', 'Mistletoe Green'], ['#00B1B7', 'เทอร์ควอยซ์', 'Turquoise'], ['#0086D6', 'ฟ้าสด', 'Cyan'], ['#0056B8', 'น้ำเงินโคบอลต์', 'Cobalt Blue'], ['#0A2989', 'น้ำเงินเข้ม', 'Blue'], ['#5B6579', 'เทาอมฟ้า', 'Blue Gray'], ['#5E43B7', 'ม่วง', 'Purple'], ['#482960', 'ม่วงคราม', 'Indigo Purple'], ['#EC008C', 'บานเย็น', 'Magenta'], ['#F5547C', 'ชมพูเข้ม', 'Hot Pink'], ['#F55A74', 'ชมพู', 'Pink'], ['#FFFFFF', 'ขาว', 'Jade White'], ['#F7E6DE', 'เบจ', 'Beige'], ['#E4BD68', 'ทอง', 'Gold'], ['#847D48', 'บรอนซ์', 'Bronze'], ['#9D432C', 'น้ำตาลแดง', 'Brown'], ['#6F5034', 'น้ำตาลโกโก้', 'Cocoa Brown'], ['#D1D3D5', 'เทาอ่อน', 'Light Gray'], ['#A6A9AA', 'เงิน', 'Silver'], ['#8E9089', 'เทา', 'Gray'], ['#545454', 'เทาเข้ม', 'Dark Gray'], ['#000000', 'ดำ', 'Black']];
export const MATTE = [['#E8AFCF', 'ชมพูซากุระ', 'Sakura Pink'], ['#AE96D4', 'ม่วงไลแลก', 'Lilac Purple'], ['#A3D8E1', 'ฟ้าน้ำแข็ง', 'Ice Blue'], ['#56B7E6', 'ฟ้าอ่อน', 'Sky Blue'], ['#0078BF', 'น้ำเงินทะเล', 'Marine Blue'], ['#61C680', 'เขียวหญ้า', 'Grass Green'], ['#C2E189', 'เขียวแอปเปิล', 'Apple Green'], ['#F7D959', 'เหลืองมะนาว', 'Lemon Yellow'], ['#F99963', 'ส้มแมนดาริน', 'Mandarin Orange'], ['#DE4343', 'แดงสการ์เล็ต', 'Scarlet Red'], ['#B15533', 'ดินเผา', 'Terracotta'], ['#AE835B', 'คาราเมล', 'Caramel'], ['#D3B7A7', 'น้ำตาลลาเต้', 'Latte Brown'], ['#E8DBB7', 'ทรายอ่อน', 'Desert Tan']];
export const CLEAR = ['#c9ecff', 'ใส', 'Clear'];
// ชื่อย่อที่โมเดลใช้
export const C = { red: '#C12E1F', orange: '#FF6A13', yellow: '#FEC600', green: '#00AE42', lime: '#BECF00', teal: '#00B1B7', sky: '#0086D6', blue: '#0056B8', purple: '#5E43B7', pink: '#F55A74', hot: '#EC008C', white: '#FFFFFF', cream: '#F7E6DE', grey: '#8E9089', dark: '#545454', black: '#000000', brown: '#6F5034', tan: '#AE835B', gold: '#E4BD68', clear: '#c9ecff' };
// สีจากเว็บรุ่นก่อนที่อาจบันทึกไว้ในเครื่อง ให้กลายเป็นเส้นจริงที่ใกล้ที่สุด
const K = Object.keys(C), OLD = ['f0353f ff8a1f ffcb1f 35b84b 9bd62e 12b5a6 2fb4f5 2563eb 8b46e0 ff6fae f0268a fbfbf8 ffe9c4 9aa3b2 3b4256 23232b 8d5630 d9a066 e2ab2e', 'e58a84 f0a674 f3d08a 93c39b c3d99f 8cc8c0 a3cde6 87a6d8 b5a3da f2b8c6 e298b0 fbf8f3 f5e4cb b9bcc6 6b6e86 393945 a07a60 d9b892 dfba74'];
const MAP = Object.fromEntries(OLD.flatMap(r => r.split(' ').map((h, i) => ['#' + h, C[K[i]]])));
export const modern = h => MAP[String(h).toLowerCase()] || h;
// ตัวช่วยประกาศพารามิเตอร์
export const num = (k, n, min, max, d, step = 1, u = 'มม.') => ({ k, n, min, max, d, step, u });
export const cnt = (k, n, min, max, d, u = '') => ({ k, n, min, max, d, step: 1, u });
export const opt = (k, n, d, ...opts) => ({ k, n, d, opts: opts });
export const txt = (k, n, d, max = 12) => ({ k, n, d, text: true, max });
export const swing = (label, sec = 3) => ({ type: 'swing', label, sec });
export const spin = (label, sec = 4, span = 360) => ({ type: 'spin', label, sec, span });
