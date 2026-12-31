(() => {
'use strict';

// ===== 設定 =====
const SUPABASE_URL = 'https://onptnjqmpfkkfotkucpc.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ucHRuanFtcGZra2ZvdGt1Y3BjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyNjE4MDEsImV4cCI6MjExMzgzNzgwMX0.dzKROKmF4nCiizsz91o_XEMHvlzhT-6ZNKGnSAhA2Go';
const NAMES = ['宇廷', '凡皜', '小琪', '宥憲', '如如', '姐', 'RAY'];
const TRIP_START = [2027, 0, 13]; // 2027-01-13
const TRIP_DAYS = 5;
const GROUP_A = ['宇廷', '凡皜']; // A 組搭 BR211，其他人是 B 組搭 BR201
const myGroup = () => me ? (GROUP_A.includes(me) ? 'A' : 'B') : null;
const groupOf = text => { if ((text || '').includes('全員')) return null; const m = /^([AB]) ?組/.exec(text || ''); return m ? m[1] : null; };
const ADMIN = '宇廷'; // 只有這個人可以新增、修改、刪除集合時間

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const map = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hide');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hide'), 2600);
}

let sb = null;
try { sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); } catch (e) { console.error(e); }

// ===== 行程資料 =====
// [時間, 名稱, 說明, 地圖查詢(可省略), 重點?, 早餐選項?]
const DAYS = [
  { d: 'Day 1', date: '1/13（三）', title: '抵達＋河濱夜市', imgs: ['b1'], items: [
    ['06:10', 'A 組 桃園機場 T2 集合', '08:25 BR211 起飛，11:30 抵達', 'Taoyuan International Airport Terminal 2'],
    ['07:15', 'B 組 桃園機場 T2 集合', '09:45 BR201 起飛，12:50 抵達', 'Taoyuan International Airport Terminal 2'],
    ['11:30', 'A 組抵達素萬那普機場', '領行李、換錢、在機場吃午餐等 B 組', 'Suvarnabhumi Airport'],
    ['13:45', 'B 組領完行李，全員會合', 'B 組換錢', 'Suvarnabhumi Airport'],
    ['14:00', '包車前往飯店', 'Royal View Resort Rang Nam，入住或寄放行李', 'Royal View Resort Rang Nam Bangkok', 1],
    ['16:00', 'Here Hai 蟹肉炒飯', '蟹肉炒飯、蟹肉煎蛋、蒜香瀨尿蝦。17:30 打烊，早點出發', 'Here Hai Bangkok'],
    ['18:15', 'Asiatique 河濱夜市', '摩天輪、逛街、河邊拍照', 'Asiatique The Riverfront'],
    ['21:00', 'Tichuca 高空酒吧', '或回飯店休息，自由選擇', 'Tichuca Rooftop Bar Bangkok']]},
  { d: 'Day 2', date: '1/14（四）', title: '大城包車＋人妖秀', imgs: ['b2'], items: [
    ['08:00', '包車出發往大城', '飯店大廳集合，車程約 1.5 小時', 'Royal View Resort Rang Nam Bangkok', 1],
    ['09:30', '大城獅子動物園', '看獅子、大象表演、餵長頸鹿', 'Sriayuthaya Lion Park'],
    ['13:00', '大城泰國蝦午餐', '6 個人以上一起點最划算', 'river prawn restaurant Ayutthaya'],
    ['14:30', '河邊咖啡廳', '吹冷氣休息、拍照', 'riverside cafe Ayutthaya'],
    ['16:00', '長尾船夕陽遊河', '坐在船上看古蹟和夕陽', 'Ayutthaya longtail boat tour'],
    ['18:00', '包車直接送到 Asiatique', '不回飯店', 'Asiatique The Riverfront'],
    ['19:30', 'Asiatique 吃晚餐', '', 'Asiatique The Riverfront'],
    ['21:00', 'Calypso 人妖秀', '約 50 分鐘，結束後叫 Grab 回飯店', 'Calypso Cabaret Asiatique', 1]]},
  { d: 'Day 3', date: '1/15（五）', title: 'ICONSIAM＋鄭王廟＋中國城＋高空酒吧', imgs: ['b3'], items: [
    ['上午', '睡飽，各自吃早餐', '飯店附近推薦：', '', 0, [
      ['Double U Coffee', 'Double U Coffee and Bakery Rang Nam'],
      ['Ban King 泰式早餐', 'Ban King Breakfast Ratchawithi'],
      ['Doux Cafe', 'Doux Cafe & Restaurant Rang Nam'],
      ['Oasis Coffee 24h', 'Oasis Coffee Rangnam']]],
    ['11:00', 'ICONSIAM 集合', 'SookSiam 室內水上市場吃東西、逛街', 'ICONSIAM', 1],
    ['14:30', '坐船到鄭王廟', '換泰服拍照，一路拍到夕陽', 'Wat Arun'],
    ['17:30', 'Tungchae Oyster Bar', '中國城生蠔，17:00 開門', 'Tungchae Oyster bar Yaowarat'],
    ['19:00', '耀華力路掃街', '邊走邊吃', 'Yaowarat Road Bangkok'],
    ['21:00', 'Aether BKK 44 樓', 'smart casual，不能穿拖鞋，帶護照', 'AETHER BKK Dusit Central Park'],
    ['22:00', '叫 Grab 回飯店', '', '']]},
  { d: 'Day 4', date: '1/16（六）', title: '水上市場包車＋考山路', imgs: ['b4'], items: [
    ['08:30', '包車出發', '飯店大廳集合，車程約 1.5 小時', 'Royal View Resort Rang Nam Bangkok', 1],
    ['10:00', '丹嫩莎朵水上市場', '坐船逛、吃船麵', 'Damnoen Saduak Floating Market'],
    ['12:00', '美功鐵道市場＋午餐', '看火車穿過市場', 'Maeklong Railway Market'],
    ['15:00', '邦貢寺', '被樹根包住的廟，16:30 關門', 'Wat Bang Kung'],
    ['16:00', '安帕瓦水上市場', '河邊烤海鮮、吃甜點', 'Amphawa Floating Market'],
    ['18:30', '螢火蟲遊船', '1 月螢火蟲比較少，夜市本身也好逛', 'Amphawa Floating Market'],
    ['19:30', '回曼谷', '約 21:00 到飯店', 'Royal View Resort Rang Nam Bangkok'],
    ['21:30', '考山路', '喝酒、吃宵夜', 'Khao San Road']]},
  { d: 'Day 5', date: '1/17（日）', title: '購物日＋回程', imgs: ['b5'], items: [
    ['10:00', '退房，行李寄放飯店', '', 'Royal View Resort Rang Nam Bangkok', 1],
    ['10:30', '恰圖恰週末市集', '紀念品、衣服、小物', 'Chatuchak Weekend Market'],
    ['14:00', 'Tofu Skin Care', '美妝掃貨，對面是水門市場', 'Tofu Skincare Semi Emporium Bangkok'],
    ['16:00', 'TopKart 卡丁車', '最後飆一場', 'TopKart Bangkok'],
    ['17:30', 'Big C 買零食伴手禮', '', 'Big C Supercenter Ratchadamri'],
    ['19:00', '晚餐＋按摩淋浴', '洗乾淨再上飛機', ''],
    ['21:30', '回飯店拿行李，包車去機場', '', 'Royal View Resort Rang Nam Bangkok', 1],
    ['23:00', '抵達素萬那普機場', '1/18（一）02:15 BR206 起飛，06:50 抵達桃園', 'Suvarnabhumi Airport', 1]]}
];


const PACK = ['護照（效期 6 個月以上）', 'TDAC 入境卡 QR Code', '泰銖現金', '信用卡', 'eSIM 或網卡', '手機充電線', '行動電源（放隨身行李）', '防曬', '防蚊液', '太陽眼鏡', '帽子', '拖鞋（水上市場用）', '薄外套（冷氣很強）', '高空酒吧的衣服＋包鞋', '換洗衣物', '個人藥品', '牙刷、盥洗用品', '折疊傘', '伴手禮的行李空間'];
const EAT = ['泰奶', '芒果糯米飯', '船麵', '打拋豬飯', '冬蔭功', '蟹肉炒飯', '泰式炒河粉', '烤豬肉串', '青木瓜沙拉', '綠咖哩', '泰國蝦', '生蠔', '椰子冰淇淋', '烤海鮮'];
const THAI = [
  ['你好', 'สวัสดี', 'sa-wat-dee'],
  ['謝謝', 'ขอบคุณ', 'khop-khun'],
  ['多少錢？', 'เท่าไหร่', 'tao-rai'],
  ['可以便宜一點嗎？', 'ลดได้ไหม', 'lot dai mai'],
  ['不要辣', 'ไม่เผ็ด', 'mai pet'],
  ['一點點辣', 'เผ็ดนิดหน่อย', 'pet nit noi'],
  ['不要冰', 'ไม่ใส่น้ำแข็ง', 'mai sai nam-khaeng'],
  ['好吃', 'อร่อย', 'a-roi'],
  ['買單', 'เช็คบิล', 'check bin'],
  ['廁所在哪？', 'ห้องน้ำอยู่ไหน', 'hong-nam yu nai'],
  ['沒關係', 'ไม่เป็นไร', 'mai pen rai']
];

// ===== 日期工具 =====
const tripDate = i => new Date(TRIP_START[0], TRIP_START[1], TRIP_START[2] + i);
function today0() { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
function tripIndex() { return Math.round((today0() - tripDate(0)) / 86400000); }
function nowMin() { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
const toMin = t => /^\d\d:\d\d$/.test(t) ? (+t.slice(0, 2)) * 60 + (+t.slice(3)) : null;

// ===== 登入 =====
let me = store.get('trip-me', null);
function showLogin() {
  $('#nameBtns').innerHTML = NAMES.map(n => `<button type="button" data-n="${esc(n)}">${esc(n)}</button>`).join('');
  $('#login').classList.remove('hide');
}
$('#nameBtns').addEventListener('click', e => {
  const b = e.target.closest('button[data-n]'); if (!b) return;
  me = b.dataset.n; store.set('trip-me', me);
  $('#login').classList.add('hide'); renderMe(); route();
});
$('#meBtn').addEventListener('click', showLogin);
function renderMe() { $('#meBtn').textContent = me ? `我是 ${me}・切換` : '選擇身分'; }

// ===== 路由 =====
const VIEWS = ['home', 'plan', 'meet', 'money', 'list', 'memo', 'photos', 'info', 'more', 'vote', 'driver', 'rooms'];
function route() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  $$('[data-view]').forEach(s => s.classList.toggle('hide', s.dataset.view !== v));
  const navKey = ['meet', 'list', 'memo', 'info', 'vote', 'driver', 'rooms'].includes(v) ? 'more' : v;
  $$('nav.bottom a').forEach(a => { if (a.dataset.nav === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  window.scrollTo(0, 0);
  if (v === 'home') renderHome();
  if (v === 'meet') { initMeet(); resetMeetForm(); }
  if (v === 'money') initMoney();
  if (v === 'memo') initMemo();
  if (v === 'photos') initPhotos();
  if (v === 'list') renderList();
  if (v === 'vote') initPolls();
  if (v === 'driver') renderDriverList();
  if (v === 'rooms') { initRooms(); }
}
addEventListener('hashchange', route);

// ===== 首頁：下次集合 =====
function renderNextMeet() {
  const el = $('#meetCard'); if (!el) return;
  if (!meets.length) { el.innerHTML = '<div class="sticker" style="background:#fff">下次集合</div><p class="muted" style="margin:8px 0 0">' + (meetReady ? '還沒有集合時間，點這裡新增' : '載入中…') + '</p>'; return; }
  const now = new Date();
  const at = x => { const d = tripDate(x.day_index); d.setHours(+x.time.slice(0, 2), +x.time.slice(3, 5), 0, 0); return d; };
  const next = meets.filter(x => !groupOf(x.place) || !myGroup() || groupOf(x.place) === myGroup()).map(x => ({ x, t: at(x) })).filter(o => o.t > now).sort((a, b) => a.t - b.t)[0];
  if (!next) { el.innerHTML = '<div class="sticker" style="background:#fff">下次集合</div><p style="margin:8px 0 0;font-weight:700">集合都結束了，辛苦大家 🎉</p>'; return; }
  const mins = Math.round((next.t - now) / 60000);
  const left = mins >= 1440 ? `還有 ${Math.floor(mins / 1440)} 天 ${Math.floor(mins % 1440 / 60)} 小時` : mins >= 60 ? `還有 ${Math.floor(mins / 60)} 小時 ${mins % 60} 分鐘` : `還有 ${mins} 分鐘`;
  el.href = map(next.x.map_query || next.x.place); el.target = '_blank'; el.rel = 'noopener';
  el.innerHTML = `<div class="sticker" style="background:#fff">下次集合</div><div class="row" style="justify-content:space-between;align-items:flex-end;margin-top:8px"><div class="tm">${esc(next.x.time)}</div><div class="left">${esc(left)}</div></div><div style="font-weight:900;font-size:19px">${esc(DAYS[next.x.day_index].date)} ${esc(next.x.place)} 📍</div>${next.x.note ? `<div class="small">${esc(next.x.note)}</div>` : ''}<div class="small muted" style="margin-top:4px">點一下打開地圖</div>`;
}
setInterval(() => { if (location.hash === '' || location.hash === '#home') renderNextMeet(); }, 60000);

// ===== 首頁：天氣 =====
const WX_PLACES = [['曼谷', 13.7563, 100.5018], ['大城', 14.3532, 100.5689]];
let wxLoaded = false;
async function loadWeather() {
  if (wxLoaded) return; wxLoaded = true;
  const i = tripIndex();
  const target = i >= 0 && i < TRIP_DAYS ? tripDate(i) : (i < 0 && -i <= 15 ? tripDate(0) : today0());
  const ymd = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;
  const label = i >= 0 && i < TRIP_DAYS ? `今天天氣（${DAYS[i].date}）` : (i < 0 && -i <= 15 ? '出發日 1/13 天氣預報' : '曼谷今天天氣');
  $('#wxTitle').textContent = label;
  try {
    const res = await Promise.all(WX_PLACES.map(([, la, lo]) => fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=Asia%2FBangkok&forecast_days=16`).then(r => r.json())));
    let maxRain = 0; const cells = [];
    res.forEach((j, k) => {
      const idx = j.daily.time.indexOf(ymd); const n = idx < 0 ? 0 : idx;
      const hi = Math.round(j.daily.temperature_2m_max[n]), lo = Math.round(j.daily.temperature_2m_min[n]), rain = j.daily.precipitation_probability_max[n] ?? 0;
      maxRain = Math.max(maxRain, rain);
      cells.push(`<div><b>${esc(WX_PLACES[k][0])}</b><span class="t">${hi}°</span> <span class="muted">/ ${lo}°C</span><div class="small">下雨機率 ${rain}%</div></div>`);
    });
    $('#wxBox').innerHTML = cells.join('');
    if (i < 0 && -i > 15) $('#wxTip').textContent = '出發前 15 天內會改顯示出發日的預報。';
    else $('#wxTip').textContent = maxRain >= 40 ? '☔ 下雨機率偏高，記得帶傘！' : '☀️ 應該不太會下雨，記得防曬、多喝水。';
  } catch (e) { $('#wxBox').innerHTML = '<p class="muted">天氣暫時讀不到，晚點再看。</p>'; wxLoaded = false; }
}

// ===== 首頁：匯率計算機 =====
function renderCalcRate() { const el = $('#calcRate'); if (el) el.textContent = `1 台幣 ≈ ${rate.toFixed(3)} 泰銖（${rateSrc}）`; }
$('#cTHB').addEventListener('input', () => { const v = +$('#cTHB').value; $('#cTWD').value = $('#cTHB').value === '' ? '' : Math.round(v / rate * 10) / 10; });
$('#cTWD').addEventListener('input', () => { const v = +$('#cTWD').value; $('#cTHB').value = $('#cTWD').value === '' ? '' : Math.round(v * rate * 10) / 10; });

// ===== 首頁 =====
function renderHome() {
  renderNextMeet(); renderOwe(); loadWeather(); renderCalcRate(); renderMyRoom();
  const i = tripIndex();
  const c = $('#countCard');
  if (i < 0) c.innerHTML = `<div class="sticker">出發倒數</div><div class="big" style="margin-top:10px">${-i}</div><div style="font-weight:900;font-size:20px">天</div><p class="muted small" style="margin:6px 0 0">2027 年 1 月 13 日（三）出發</p>`;
  else if (i < TRIP_DAYS) c.innerHTML = `<div class="sticker">旅行中</div><div class="big" style="margin-top:10px">Day ${i + 1}</div><div style="font-weight:900;font-size:20px">${esc(DAYS[i].date)} ${esc(DAYS[i].title)}</div>`;
  else c.innerHTML = `<div class="sticker">完美落幕</div><div style="font-weight:900;font-size:24px;margin-top:10px">下次見，曼谷 👋</div><p style="margin:8px 0 0"><a class="btn sm" href="#photos">看回憶照片</a></p>`;

  const n = $('#nowCard');
  const di = Math.min(Math.max(i, 0), TRIP_DAYS - 1);
  const day = DAYS[di];
  let next = null;
  if (i >= 0 && i < TRIP_DAYS) { const m = nowMin(); next = day.items.find(it => toMin(it[0]) != null && toMin(it[0]) >= m - 15); }
  else if (i < 0) next = day.items[0];
  const head = i >= 0 && i < TRIP_DAYS ? '今天的下一站' : (i < 0 ? '第一站' : '');
  if (!next && i < TRIP_DAYS) { n.innerHTML = `<h3>今天的行程都走完了 🎉</h3><p class="muted" style="margin:6px 0 0">好好休息，明天見。</p>`; return; }
  if (i >= TRIP_DAYS) { n.classList.add('hide'); return; }
  n.classList.remove('hide');
  n.innerHTML = `<div class="sticker">${esc(head)}</div><div class="now" style="margin-top:12px"><div style="font-size:28px;font-weight:900;color:var(--pink)">${esc(next[0])}</div>${placeHTML(next)}${next[2] ? `<span class="muted" style="display:block">${esc(next[2])}</span>` : ''}</div><p style="margin:12px 0 0"><a class="btn sm ghost" href="#plan">看 ${esc(day.d)} 完整行程</a></p>`;
}
function placeHTML(it) {
  return it[3] ? `<a class="place" style="font-weight:900;font-size:18px" href="${map(it[3])}" target="_blank" rel="noopener">${esc(it[1])} 📍</a>` : `<b style="font-size:18px">${esc(it[1])}</b>`;
}

// ===== 行程 =====
let curDay = Math.min(Math.max(tripIndex(), 0), TRIP_DAYS - 1);
function renderDayTabs() {
  $('#dayTabs').innerHTML = DAYS.map((d, i) => `<button type="button" role="tab" data-i="${i}" aria-selected="${i === curDay}">${esc(d.d)} ${esc(d.date.slice(0, d.date.indexOf('（')))}</button>`).join('');
}
function renderDay() {
  const d = DAYS[curDay];
  const isToday = tripIndex() === curDay; const m = nowMin();
  $('#dayBody').innerHTML = d.imgs.map(k => `<img class="dayimg" src="img/${k}.jpg" alt="${esc(d.d)} 行程圖" loading="lazy" data-full="img/${k}.jpg">`).join('') +
    `<div class="dayhead"><div class="sticker">${esc(d.d)}・${esc(d.date)}</div><h2 style="margin-top:8px">${esc(d.title)}</h2></div>
    <ol class="tl">${d.items.map(it => {
      const past = isToday && toMin(it[0]) != null && toMin(it[0]) < m - 60;
      const g = groupOf(it[1]); const other = g && myGroup() && g !== myGroup();
      return `<li class="${it[4] || (g && g === myGroup()) ? 'hi' : ''}" style="${past || other ? 'opacity:.5' : ''}"><div class="t">${esc(it[0])}</div><div>${it[3] ? `<a class="place" href="${map(it[3])}" target="_blank" rel="noopener">${esc(it[1])}</a>` : `<b>${esc(it[1])}</b>`}${it[2] ? `<span class="note">${esc(it[2])}</span>` : ''}${placeByQuery(it[3]) ? `<button type="button" class="btn sm ghost" style="margin-top:6px" data-drvq="${esc(it[3])}">🚕 給司機看</button>` : ''}${it[5] ? `<div class="opts">${it[5].map(o => `<a href="${map(o[1])}" target="_blank" rel="noopener">${esc(o[0])} 📍</a>`).join('')}<span class="small muted" style="align-self:center">或飯店早餐</span></div>` : ''}</div></li>`;
    }).join('')}</ol>`;
}
$('#dayTabs').addEventListener('click', e => {
  const b = e.target.closest('button[data-i]'); if (!b) return;
  curDay = +b.dataset.i; renderDayTabs(); renderDay();
});
$('#dayBody').addEventListener('click', e => {
  const img = e.target.closest('img.dayimg'); if (img) window.open(img.dataset.full, '_blank');
  const dq = e.target.closest('[data-drvq]'); if (dq) { const p = placeByQuery(dq.dataset.drvq); if (p) openDriver(p); }
});

// ===== 集合（共用，可新增修改） =====
let meets = []; let meetReady = false; let mtEdit = null;
$('#mtDay').innerHTML = DAYS.map((d, i) => `<option value="${i}">${esc(d.d)}・${esc(d.date)}</option>`).join('');
function initMeet() {
  if (meetReady) return renderMeet(); meetReady = true;
  if (!sb) { $('#meetList').innerHTML = '<li class="err">連不上資料庫。</li>'; return; }
  loadMeets();
  sb.channel('meet').on('postgres_changes', { event: '*', schema: 'public', table: 'meets' }, loadMeets).subscribe();
}
async function loadMeets() {
  const { data, error } = await sb.from('meets').select('*').order('day_index').order('time');
  if (error) { $('#meetList').innerHTML = '<li class="err">讀取失敗，請重新整理。</li>'; return; }
  meets = data || []; renderMeet(); renderNextMeet();
}
function renderMeet() {
  $('#mtCard').classList.toggle('hide', me !== ADMIN);
  $('#mtAdminNote').textContent = me === ADMIN ? '' : `集合時間由 ${ADMIN} 統一管理，要改請找 ${ADMIN}。`;
  if (!meets.length) { $('#meetList').innerHTML = '<li class="muted">還沒有集合時間，從下面新增。</li>'; return; }
  const i = tripIndex(), m = nowMin();
  $('#meetList').innerHTML = meets.map(x => {
    const past = x.day_index < i || (x.day_index === i && toMin(x.time) < m - 30);
    const g = groupOf(x.place); const other = g && myGroup() && g !== myGroup();
    return `<li class="${past || other ? 'past' : ''}"><div><div class="d">${esc(DAYS[x.day_index].date)}</div><div class="tm">${esc(x.time)}</div></div><div style="align-self:center"><a class="place" style="font-weight:900;font-size:17px;text-decoration:none;border-bottom:2px dashed var(--pink)" href="${map(x.map_query || x.place)}" target="_blank" rel="noopener">${esc(x.place)} 📍</a>${groupOf(x.place) && groupOf(x.place) === myGroup() ? ' <span class="sticker" style="font-size:12px">你的組</span>' : ''}${x.note ? `<span class="muted small" style="display:block">${esc(x.note)}</span>` : ''}${me === ADMIN ? `<div class="row" style="margin-top:6px"><button type="button" class="btn sm ghost" data-mtedit="${esc(x.id)}">修改</button><button type="button" class="btn sm ghost" data-mtdel="${esc(x.id)}">刪除</button></div>` : ''}</div></li>`;
  }).join('');
}
function resetMeetForm() {
  mtEdit = null; $('#mtForm').reset(); $('#mtDay').value = String(Math.min(Math.max(tripIndex(), 0), TRIP_DAYS - 1));
  $('#mtTitle').textContent = '新增集合時間'; $('#mtSubmit').textContent = '新增'; $('#mtCancel').classList.add('hide'); $('#mtErr').textContent = '';
}
$('#mtCancel').addEventListener('click', resetMeetForm);
$('#mtForm').addEventListener('submit', async e => {
  e.preventDefault(); if (me !== ADMIN) return; $('#mtErr').textContent = '';
  const row = { day_index: +$('#mtDay').value, time: $('#mtTime').value.slice(0, 5), place: $('#mtPlace').value.trim(), map_query: $('#mtMap').value.trim() || null, note: $('#mtNote').value.trim() || null, created_by: me, updated_at: new Date().toISOString() };
  if (!/^\d\d:\d\d$/.test(row.time)) return $('#mtErr').textContent = '請選時間';
  if (!row.place) return $('#mtErr').textContent = '請填集合地點';
  $('#mtSubmit').disabled = true;
  const res = mtEdit ? await sb.from('meets').update(row).eq('id', mtEdit) : await sb.from('meets').insert(row);
  $('#mtSubmit').disabled = false;
  if (res.error) return $('#mtErr').textContent = '儲存失敗：' + res.error.message;
  toast(mtEdit ? '已修改集合時間' : '已新增集合時間'); resetMeetForm(); loadMeets();
});
$('#meetList').addEventListener('click', async e => {
  const ed = e.target.closest('[data-mtedit]'), dl = e.target.closest('[data-mtdel]');
  if (ed) {
    const x = meets.find(r => r.id === ed.dataset.mtedit); if (!x) return;
    mtEdit = x.id; $('#mtDay').value = String(x.day_index); $('#mtTime').value = x.time; $('#mtPlace').value = x.place; $('#mtMap').value = x.map_query || ''; $('#mtNote').value = x.note || '';
    $('#mtTitle').textContent = '修改集合時間'; $('#mtSubmit').textContent = '儲存修改'; $('#mtCancel').classList.remove('hide');
    $('#mtForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (dl) {
    const x = meets.find(r => r.id === dl.dataset.mtdel); if (!x) return;
    if (!await confirmBox(`確定刪除「${DAYS[x.day_index].date} ${x.time} ${x.place}」嗎？`)) return;
    const { error } = await sb.from('meets').delete().eq('id', x.id);
    if (error) return toast('刪除失敗'); toast('已刪除'); loadMeets();
  }
});

// ===== 清單 =====
let listKind = 'pack';
function listKey() { return `trip-${listKind}-${me || 'guest'}`; }
function renderList() {
  const base = listKind === 'pack' ? PACK : EAT;
  const st = store.get(listKey(), { done: {}, extra: [] });
  const all = [...base.map(t => ({ t, custom: false })), ...st.extra.map(t => ({ t, custom: true }))];
  $('#chkList').innerHTML = all.map((x, i) => `<li><label><input type="checkbox" data-t="${esc(x.t)}" ${st.done[x.t] ? 'checked' : ''}><span>${esc(x.t)}</span></label>${x.custom ? `<button type="button" class="x" data-del="${esc(x.t)}" aria-label="刪除 ${esc(x.t)}">✕</button>` : ''}</li>`).join('');
  const done = all.filter(x => st.done[x.t]).length;
  $('#listProg').style.width = (all.length ? done / all.length * 100 : 0) + '%';
  $('#listCount').textContent = `${listKind === 'pack' ? '已準備' : '已吃到'} ${done} / ${all.length}`;
}
$$('[data-list]').forEach(b => b.addEventListener('click', () => {
  listKind = b.dataset.list;
  $$('[data-list]').forEach(x => x.setAttribute('aria-selected', x === b));
  renderList();
}));
$('#chkList').addEventListener('change', e => {
  const t = e.target.dataset.t; if (t == null) return;
  const st = store.get(listKey(), { done: {}, extra: [] }); st.done[t] = e.target.checked; store.set(listKey(), st); renderList();
});
$('#chkList').addEventListener('click', e => {
  const d = e.target.closest('[data-del]'); if (!d) return;
  const st = store.get(listKey(), { done: {}, extra: [] }); st.extra = st.extra.filter(x => x !== d.dataset.del); delete st.done[d.dataset.del]; store.set(listKey(), st); renderList();
});
$('#addItem').addEventListener('submit', e => {
  e.preventDefault(); const v = $('#newItem').value.trim(); if (!v) return;
  const st = store.get(listKey(), { done: {}, extra: [] }); if (!st.extra.includes(v)) st.extra.push(v); store.set(listKey(), st);
  $('#newItem').value = ''; renderList();
});

// ===== 匯率 =====
let rate = 1.03; let rateSrc = '預設';
async function loadRate() {
  try {
    if (sb) { const { data } = await sb.from('settings').select('value').eq('key', 'twd_to_thb').maybeSingle(); if (data && +data.value > 0) { rate = +data.value; rateSrc = '共用設定'; } }
  } catch (e) {}
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/TWD');
    const j = await r.json();
    if (j && j.rates && j.rates.THB > 0) { rate = j.rates.THB; rateSrc = '即時匯率'; }
  } catch (e) {}
  renderRate(); renderSettle();
}
function renderRate() { $('#rateLine').textContent = `匯率：1 台幣 ≈ ${rate.toFixed(3)} 泰銖（${rateSrc}）`; renderCalcRate(); renderOwe(); }
const toTHB = (amt, cur) => cur === 'TWD' ? amt * rate : amt;

// ===== 分帳 =====
let expenses = []; let moneyReady = false; let dispCur = store.get('trip-cur', 'THB');
let editId = null; let mode = 'equal';
function fmt(thb) {
  const v = dispCur === 'TWD' ? thb / rate : thb;
  return (dispCur === 'TWD' ? 'NT$' : '฿') + Math.round(v).toLocaleString('en-US');
}
function fmtCur(v, cur) { return (cur === 'TWD' ? 'NT$' : '฿') + (+v).toLocaleString('en-US', { maximumFractionDigits: 2 }); }

let settlements = []; let moneyLoaded = false;
function initMoney() {
  renderMoneyForm();
  $$('[data-cur]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cur === dispCur));
  startMoneyData(); renderSettle(); renderExpenses(); renderSettlements();
}
function startMoneyData() {
  if (moneyReady) return; moneyReady = true; loadRate();
  if (!sb) { $('#expList').innerHTML = '<li class="err">連不上資料庫，請檢查網路後重新整理。</li>'; return; }
  loadExpenses(); loadSettlements();
  sb.channel('exp').on('postgres_changes', { event: '*', schema: 'public', table: 'expenses' }, loadExpenses).subscribe();
  sb.channel('set').on('postgres_changes', { event: '*', schema: 'public', table: 'settlements' }, loadSettlements).subscribe();
}
async function loadExpenses() {
  const { data, error } = await sb.from('expenses').select('*').order('created_at', { ascending: false });
  if (error) { $('#expList').innerHTML = '<li class="err">讀取失敗，請重新整理。</li>'; return; }
  expenses = data || []; moneyLoaded = true; renderExpenses(); renderSettle(); renderOwe();
}
async function loadSettlements() {
  const { data, error } = await sb.from('settlements').select('*').order('created_at', { ascending: false });
  if (error) return;
  settlements = data || []; renderSettlements(); renderSettle(); renderOwe();
}
// 計算每人差額（已扣掉已付款紀錄）與最少轉帳
function computeMoney() {
  const bal = Object.fromEntries(NAMES.map(n => [n, 0])); const paid = Object.fromEntries(NAMES.map(n => [n, 0]));
  let total = 0;
  for (const x of expenses) {
    const a = toTHB(+x.amount, x.currency); total += a;
    if (bal[x.payer] != null) { bal[x.payer] += a; paid[x.payer] += a; }
    for (const [n, v] of Object.entries(x.shares || {})) if (bal[n] != null) bal[n] -= toTHB(+v, x.currency);
  }
  for (const s of settlements) { const a = toTHB(+s.amount, s.currency); if (bal[s.from_name] != null) bal[s.from_name] += a; if (bal[s.to_name] != null) bal[s.to_name] -= a; }
  const cred = NAMES.filter(n => bal[n] > 0.5).map(n => ({ n, v: bal[n] })).sort((a, b) => b.v - a.v);
  const debt = NAMES.filter(n => bal[n] < -0.5).map(n => ({ n, v: -bal[n] })).sort((a, b) => b.v - a.v);
  const tx = []; let i = 0, j = 0;
  while (i < debt.length && j < cred.length) {
    const v = Math.min(debt[i].v, cred[j].v);
    if (v > 0.5) tx.push([debt[i].n, cred[j].n, v]);
    debt[i].v -= v; cred[j].v -= v;
    if (debt[i].v < 0.5) i++; if (cred[j].v < 0.5) j++;
  }
  return { bal, paid, total, tx };
}
function renderOwe() {
  const el = $('#oweCard'); if (!el) return;
  if (!moneyLoaded) return;
  const { tx } = computeMoney();
  const mine = tx.filter(([a, b]) => a === me || b === me);
  el.innerHTML = `<div class="row" style="justify-content:space-between"><h3>我的分帳</h3><a class="btn sm ghost" href="#money">看全部</a></div>` +
    (!expenses.length ? '<p class="muted" style="margin:6px 0 0">還沒有帳目。</p>' :
      mine.length ? `<ul class="owe">${mine.map(([a, b, v]) => a === me ? `<li class="pay"><span>要付給 ${esc(b)}</span><b>${fmt(v)}</b></li>` : `<li class="get"><span>${esc(a)} 要付你</span><b>${fmt(v)}</b></li>`).join('')}</ul>` : '<p style="margin:6px 0 0;font-weight:700">你目前不欠錢，也沒人欠你 🎉</p>');
}
function renderSettlements() {
  const el = $('#setList'); if (!el) return;
  if (!settlements.length) { el.innerHTML = '<li class="muted">還沒有付款紀錄。</li>'; return; }
  el.innerHTML = settlements.map(s => { const t = new Date(s.created_at); return `<li><div class="top"><b>${esc(s.from_name)} → ${esc(s.to_name)}</b><span class="amt">${esc(fmtCur(s.amount, s.currency))}</span></div><div class="row" style="justify-content:space-between;margin-top:6px"><span class="meta">${t.getMonth() + 1}/${t.getDate()} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}${s.created_by ? `・${esc(s.created_by)} 按的` : ''}${s.note ? `・${esc(s.note)}` : ''}</span><span class="row"><button type="button" class="btn sm ghost" data-sedit="${esc(s.id)}">修改</button><button type="button" class="btn sm ghost" data-sdel="${esc(s.id)}">刪除</button></span></div></li>`; }).join('');
}
// 金額輸入框
function amountBox(msg, value, cur) {
  return new Promise(res => {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:80;background:rgba(20,8,24,.55);display:flex;align-items:center;justify-content:center;padding:16px';
    d.innerHTML = `<form class="card" style="max-width:360px;width:100%;margin:0"><p style="margin:0 0 10px;font-weight:700"></p><div class="row"><input type="number" inputmode="decimal" step="0.01" min="0" style="flex:2 1 140px"><select style="flex:1 1 90px"><option value="THB">泰銖</option><option value="TWD">台幣</option></select></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button type="button" class="btn ghost" data-a="0">取消</button><button type="submit" class="btn">確定</button></div></form>`;
    d.querySelector('p').textContent = msg; const inp = d.querySelector('input'); const sel = d.querySelector('select');
    inp.value = value; sel.value = cur;
    const done = v => { d.remove(); res(v); };
    d.querySelector('[data-a]').addEventListener('click', () => done(null));
    d.addEventListener('click', e => { if (e.target === d) done(null); });
    d.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const v = +(+inp.value).toFixed(2); if (v > 0) done({ amount: v, currency: sel.value }); });
    document.body.appendChild(d); inp.focus(); inp.select();
  });
}
$('#settle').addEventListener('click', async e => {
  const b = e.target.closest('[data-pay]'); if (!b) return;
  const [from, to, v] = b.dataset.pay.split('|'); const thb = Math.round(+v);
  const r = await amountBox(`${from} 已經付給 ${to} 多少？（可改成實際付的金額）`, dispCur === 'TWD' ? Math.round(thb / rate) : thb, dispCur);
  if (!r) return;
  const { error } = await sb.from('settlements').insert({ from_name: from, to_name: to, amount: r.amount, currency: r.currency, created_by: me });
  if (error) return toast('記錄失敗：' + error.message);
  toast(`已記下：${from} 付給 ${to}`); loadSettlements();
});
$('#setList').addEventListener('click', async e => {
  const ed = e.target.closest('[data-sedit]'), dl = e.target.closest('[data-sdel]');
  if (ed) {
    const s = settlements.find(x => x.id === ed.dataset.sedit); if (!s) return;
    const r = await amountBox(`修改 ${s.from_name} 付給 ${s.to_name} 的金額`, s.amount, s.currency); if (!r) return;
    const { error } = await sb.from('settlements').update({ ...r, updated_at: new Date().toISOString() }).eq('id', s.id);
    if (error) return toast('修改失敗'); toast('已修改'); loadSettlements();
  }
  if (dl) {
    const s = settlements.find(x => x.id === dl.dataset.sdel); if (!s) return;
    if (!await confirmBox(`確定刪除「${s.from_name} 付給 ${s.to_name}」這筆付款紀錄嗎？`)) return;
    const { error } = await sb.from('settlements').delete().eq('id', s.id);
    if (error) return toast('刪除失敗'); toast('已刪除'); loadSettlements();
  }
});
function renderMoneyForm() {
  if ($('#ePayer').options.length) return;
  $('#ePayer').innerHTML = NAMES.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
  $('#eWho').innerHTML = NAMES.map(n => `<label><input type="checkbox" value="${esc(n)}" checked>${esc(n)}</label>`).join('');
  resetForm();
}
function resetForm() {
  editId = null; $('#expForm').reset(); $('#ePayer').value = me || NAMES[0];
  $$('#eWho input').forEach(c => c.checked = true); setMode('equal');
  $('#formTitle').textContent = '新增一筆'; $('#eSubmit').textContent = '記一筆'; $('#cancelEdit').classList.add('hide'); $('#eErr').textContent = '';
  updateHint();
}
function who() { return $$('#eWho input').filter(c => c.checked).map(c => c.value); }
function setMode(m) {
  mode = m; $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  $('#eCustom').classList.toggle('hide', m !== 'custom'); buildCustom(); updateHint();
}
function buildCustom(prev = {}) {
  const keep = {}; $$('#eCustom input').forEach(i => keep[i.dataset.n] = i.value);
  $('#eCustom').innerHTML = who().map(n => `<div class="c"><span>${esc(n)}</span><input type="number" inputmode="decimal" min="0" step="0.01" data-n="${esc(n)}" value="${esc(prev[n] ?? keep[n] ?? '')}" placeholder="0"></div>`).join('');
}
function updateHint() {
  const amt = +$('#eAmount').value || 0; const ps = who(); const cur = $('#eCur').value;
  if (mode === 'equal') $('#splitHint').textContent = ps.length ? `${ps.length} 人平分，每人 ${fmtCur((amt / ps.length).toFixed(2), cur)}` : '';
  else {
    const sum = $$('#eCustom input').reduce((s, i) => s + (+i.value || 0), 0);
    const diff = +(amt - sum).toFixed(2);
    $('#splitHint').textContent = `已填 ${fmtCur(sum.toFixed(2), cur)}，${diff === 0 ? '剛好 ✅' : diff > 0 ? `還差 ${fmtCur(diff, cur)}` : `多了 ${fmtCur(-diff, cur)}`}`;
  }
}
$$('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
$$('[data-cur]').forEach(b => b.addEventListener('click', () => { dispCur = b.dataset.cur; store.set('trip-cur', dispCur); $$('[data-cur]').forEach(x => x.setAttribute('aria-pressed', x === b)); renderSettle(); renderExpenses(); }));
$('#eWho').addEventListener('change', () => { buildCustom(); updateHint(); });
$('#eAmount').addEventListener('input', updateHint);
$('#eCur').addEventListener('change', updateHint);
$('#eCustom').addEventListener('input', updateHint);
$('#allIn').addEventListener('click', () => { $$('#eWho input').forEach(c => c.checked = true); buildCustom(); updateHint(); });
$('#noneIn').addEventListener('click', () => { $$('#eWho input').forEach(c => c.checked = false); buildCustom(); updateHint(); });
$('#cancelEdit').addEventListener('click', resetForm);

$('#expForm').addEventListener('submit', async e => {
  e.preventDefault(); $('#eErr').textContent = '';
  const title = $('#eTitle').value.trim(); const amount = +(+$('#eAmount').value).toFixed(2); const currency = $('#eCur').value; const payer = $('#ePayer').value; const ps = who();
  if (!title) return $('#eErr').textContent = '請填項目名稱';
  if (!(amount > 0)) return $('#eErr').textContent = '請填正確的金額';
  if (!ps.length) return $('#eErr').textContent = '至少要勾一個人';
  let shares = {};
  if (mode === 'equal') {
    const each = Math.floor(amount / ps.length * 100) / 100; let rest = +(amount - each * ps.length).toFixed(2);
    ps.forEach((n, i) => { shares[n] = i === 0 ? +(each + rest).toFixed(2) : each; });
  } else {
    let sum = 0; for (const n of ps) { const v = +(+($(`#eCustom input[data-n="${CSS.escape(n)}"]`)?.value || 0)).toFixed(2); if (v < 0) return $('#eErr').textContent = '金額不能是負的'; shares[n] = v; sum += v; }
    if (Math.abs(sum - amount) > 0.01) return $('#eErr').textContent = `每人金額加起來 ${fmtCur(sum.toFixed(2), currency)}，跟總金額 ${fmtCur(amount, currency)} 不一樣`;
  }
  const row = { title, amount, currency, payer, split_mode: mode, shares, created_by: me, updated_at: new Date().toISOString() };
  $('#eSubmit').disabled = true;
  const res = editId ? await sb.from('expenses').update(row).eq('id', editId) : await sb.from('expenses').insert(row);
  $('#eSubmit').disabled = false;
  if (res.error) { $('#eErr').textContent = '儲存失敗：' + res.error.message; return; }
  toast(editId ? '已修改' : '已記下一筆'); resetForm(); loadExpenses();
});

function renderExpenses() {
  if (!expenses.length) { $('#expList').innerHTML = '<li class="muted">還沒有帳目，從上面新增第一筆吧。</li>'; return; }
  $('#expList').innerHTML = expenses.map(x => {
    const names = Object.keys(x.shares || {});
    const t = new Date(x.created_at);
    return `<li><div class="top"><b>${esc(x.title)}</b><span class="amt">${esc(fmtCur(x.amount, x.currency))}</span></div>
      <div class="meta">${esc(x.payer)} 付｜${x.split_mode === 'equal' ? `${names.length} 人平分` : '各自填金額'}：${names.map(n => `${esc(n)} ${esc(fmtCur(x.shares[n], x.currency))}`).join('、')}</div>
      <div class="row" style="justify-content:space-between;margin-top:6px"><span class="meta">${t.getMonth() + 1}/${t.getDate()} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}${x.created_by ? `・${esc(x.created_by)} 記` : ''}</span><span class="row"><button type="button" class="btn sm ghost" data-edit="${esc(x.id)}">修改</button><button type="button" class="btn sm ghost" data-delx="${esc(x.id)}">刪除</button></span></div></li>`;
  }).join('');
}
$('#expList').addEventListener('click', async e => {
  const ed = e.target.closest('[data-edit]'); const dl = e.target.closest('[data-delx]');
  if (ed) {
    const x = expenses.find(r => r.id === ed.dataset.edit); if (!x) return;
    editId = x.id; $('#eTitle').value = x.title; $('#eAmount').value = x.amount; $('#eCur').value = x.currency; $('#ePayer').value = x.payer;
    $$('#eWho input').forEach(c => c.checked = x.shares[c.value] != null);
    mode = x.split_mode; $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    $('#eCustom').classList.toggle('hide', mode !== 'custom'); buildCustom(x.shares); updateHint();
    $('#formTitle').textContent = '修改這一筆'; $('#eSubmit').textContent = '儲存修改'; $('#cancelEdit').classList.remove('hide');
    $('#expForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (dl) {
    const x = expenses.find(r => r.id === dl.dataset.delx); if (!x) return;
    if (!await confirmBox(`確定刪除「${x.title}」這一筆嗎？`)) return;
    const { error } = await sb.from('expenses').delete().eq('id', x.id);
    if (error) return toast('刪除失敗'); toast('已刪除'); loadExpenses();
  }
});

function renderSettle() {
  if (!$('#settle')) return;
  if (!expenses.length) { $('#settle').innerHTML = '<p class="muted">還沒有帳目。</p>'; return; }
  const { bal, paid, total, tx } = computeMoney();
  const maxAbs = Math.max(1, ...Object.values(bal).map(Math.abs));
  $('#settle').innerHTML = `<p style="margin:4px 0">總花費 <b>${fmt(total)}</b>・共 ${expenses.length} 筆</p>
    <div class="bal">${NAMES.map(n => { const v = bal[n]; const w = Math.abs(v) / maxAbs * 50; return `<div class="r"><b>${esc(n)}</b><div class="bar" title="付了 ${fmt(paid[n])}"><i class="${v >= 0 ? 'p' : 'n'}" style="width:${w}%"></i></div><span class="v" style="color:${v > 0.5 ? 'var(--green)' : v < -0.5 ? 'var(--red)' : 'var(--mute)'}">${v > 0.5 ? '收 ' : v < -0.5 ? '付 ' : ''}${fmt(Math.abs(v))}</span></div>`; }).join('')}</div>
    <h3 style="margin-top:16px">怎麼轉帳最快</h3>
    ${tx.length ? `<ul class="xfer">${tx.map(([a, b, v]) => `<li><span>${esc(a)} → ${esc(b)}</span><span class="r2"><b>${fmt(v)}</b><button type="button" class="btn sm yel" data-pay="${esc(a)}|${esc(b)}|${v}">已付款</button></span></li>`).join('')}</ul>` : '<p class="muted">目前大家都結清了 🎉</p>'}
    <p class="small muted" style="margin-top:8px">綠色是要收錢，紅色是要付錢，已經扣掉「已付款紀錄」。台幣帳目用上方匯率換算，金額四捨五入到整數。</p>`;
}

// ===== 確認框 =====
function confirmBox(msg) {
  return new Promise(res => {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:80;background:rgba(20,8,24,.55);display:flex;align-items:center;justify-content:center;padding:16px';
    d.innerHTML = `<div class="card" style="max-width:360px;width:100%;margin:0"><p style="margin:0 0 14px;font-weight:700"></p><div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" data-a="0">取消</button><button type="button" class="btn" data-a="1">確定</button></div></div>`;
    d.querySelector('p').textContent = msg;
    d.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b || e.target === d) { d.remove(); res(b?.dataset.a === '1'); } });
    document.body.appendChild(d); d.querySelector('[data-a="1"]').focus();
  });
}

// ===== 備忘錄 =====
let memos = []; let memoReady = false; let memoEdit = null;
function initMemo() {
  if (memoReady) return renderMemos(); memoReady = true;
  if (!sb) { $('#memoList').innerHTML = '<li class="err">連不上資料庫。</li>'; return; }
  loadMemos();
  sb.channel('memo').on('postgres_changes', { event: '*', schema: 'public', table: 'memos' }, loadMemos).subscribe();
}
async function loadMemos() {
  const { data, error } = await sb.from('memos').select('*').order('pinned', { ascending: false }).order('created_at', { ascending: false });
  if (error) { $('#memoList').innerHTML = '<li class="err">讀取失敗，請重新整理。</li>'; return; }
  memos = data || []; renderMemos();
}
function renderMemos() {
  if (!memos.length) { $('#memoList').innerHTML = '<li class="muted" style="background:#fff">還沒有備忘，寫第一則吧。</li>'; return; }
  $('#memoList').innerHTML = memos.map(m => { const t = new Date(m.updated_at || m.created_at); return `<li class="${m.pinned ? 'pin' : ''}"><div class="txt"></div><div class="meta">${m.pinned ? '📌 置頂・' : ''}${esc(m.author || '')}・${t.getMonth() + 1}/${t.getDate()} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}</div><div class="row" style="margin-top:8px"><button type="button" class="btn sm ghost" data-pin="${esc(m.id)}">${m.pinned ? '取消置頂' : '置頂'}</button><button type="button" class="btn sm ghost" data-medit="${esc(m.id)}">修改</button><button type="button" class="btn sm ghost" data-mdel="${esc(m.id)}">刪除</button></div></li>`; }).join('');
  $$('#memoList .txt').forEach((el, i) => el.textContent = memos[i].content);
}
$('#memoForm').addEventListener('submit', async e => {
  e.preventDefault(); const content = $('#memoText').value.trim(); if (!content || !sb) return;
  $('#memoSubmit').disabled = true;
  const res = memoEdit ? await sb.from('memos').update({ content, author: me, updated_at: new Date().toISOString() }).eq('id', memoEdit) : await sb.from('memos').insert({ content, author: me });
  $('#memoSubmit').disabled = false;
  if (res.error) return toast('儲存失敗');
  memoEdit = null; $('#memoText').value = ''; $('#memoSubmit').textContent = '貼上去'; $('#memoCancel').classList.add('hide'); toast('已儲存'); loadMemos();
});
$('#memoCancel').addEventListener('click', () => { memoEdit = null; $('#memoText').value = ''; $('#memoSubmit').textContent = '貼上去'; $('#memoCancel').classList.add('hide'); });
$('#memoList').addEventListener('click', async e => {
  const p = e.target.closest('[data-pin]'), ed = e.target.closest('[data-medit]'), dl = e.target.closest('[data-mdel]');
  if (p) { const m = memos.find(x => x.id === p.dataset.pin); await sb.from('memos').update({ pinned: !m.pinned }).eq('id', m.id); loadMemos(); }
  if (ed) { const m = memos.find(x => x.id === ed.dataset.medit); memoEdit = m.id; $('#memoText').value = m.content; $('#memoSubmit').textContent = '儲存修改'; $('#memoCancel').classList.remove('hide'); $('#memoText').focus(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  if (dl) { if (!await confirmBox('確定刪除這則備忘嗎？')) return; await sb.from('memos').delete().eq('id', dl.dataset.mdel); toast('已刪除'); loadMemos(); }
});

// ===== 回憶照片 =====
let photos = []; let phReady = false; let selecting = false; const sel = new Set(); let lbItem = null; let phDay = 'all';
$('#lbDay').innerHTML = DAYS.map((d, i) => `<option value="${i}">${esc(d.d)}・${esc(d.date)}</option>`).join('') + '<option value="">其他日期</option>';
const phShown = () => photos.filter(p => phDay === 'all' || (phDay === 'other' ? p.day_index == null : p.day_index === phDay));
const pubUrl = path => sb.storage.from('photos').getPublicUrl(path).data.publicUrl;
function initPhotos() {
  if (phReady) return renderPhotos(); phReady = true;
  if (!sb) { $('#phStatus').textContent = '連不上資料庫。'; return; }
  loadPhotos();
  sb.channel('ph').on('postgres_changes', { event: '*', schema: 'public', table: 'photos' }, loadPhotos).subscribe();
}
async function loadPhotos() {
  const { data, error } = await sb.from('photos').select('*').order('created_at', { ascending: false });
  if (error) { $('#phStatus').textContent = '讀取失敗，請重新整理。'; return; }
  photos = data || []; renderPhotos();
}
function renderPhotos() {
  const cnt = k => photos.filter(p => k === 'all' || (k === 'other' ? p.day_index == null : p.day_index === k)).length;
  const tabs = [['all', '全部'], ...DAYS.map((d, i) => [i, d.d]), ['other', '其他']].filter(([k]) => k === 'all' || cnt(k) > 0 || typeof k === 'number');
  $('#phTabs').innerHTML = tabs.map(([k, l]) => `<button type="button" role="tab" data-phd="${k}" aria-selected="${phDay === k}">${esc(l)} ${cnt(k)}</button>`).join('');
  const shown = phShown();
  $('#phEmpty').classList.toggle('hide', shown.length > 0);
  $('#phEmpty').textContent = photos.length ? '這一天還沒有照片。' : '還沒有照片，旅行時記得上傳！';
  $('#phGrid').classList.toggle('selecting', selecting);
  $('#phGrid').innerHTML = shown.map(p => `<button type="button" class="ph ${sel.has(p.id) ? 'on' : ''}" data-id="${esc(p.id)}" aria-label="照片，${esc(p.uploader || '')} 上傳"><img src="${esc(pubUrl(p.path))}" loading="lazy" alt=""><span class="tick">✓</span><small>${p.day_index != null ? esc(DAYS[p.day_index].d) + '・' : ''}${esc(p.uploader || '')}</small></button>`).join('');
  $('#dlBtn').textContent = `下載 (${sel.size})`;
  if (!selecting && photos.length) $('#phStatus').textContent = `共 ${photos.length} 張，上傳時會照拍攝日期自動分到 Day 1–5`;
}
$('#selBtn').addEventListener('click', () => {
  selecting = !selecting; if (!selecting) sel.clear();
  $('#selBtn').textContent = selecting ? '完成' : '選取';
  $('#dlBtn').classList.toggle('hide', !selecting); $('#allBtn').classList.toggle('hide', !selecting);
  $('#phStatus').textContent = selecting ? '點照片來選取，可以選多張' : `共 ${photos.length} 張`;
  renderPhotos();
});
$('#allBtn').addEventListener('click', () => { const shown = phShown(); if (shown.every(p => sel.has(p.id))) shown.forEach(p => sel.delete(p.id)); else shown.forEach(p => sel.add(p.id)); renderPhotos(); });
$('#phTabs').addEventListener('click', e => { const b = e.target.closest('[data-phd]'); if (!b) return; const k = b.dataset.phd; phDay = k === 'all' || k === 'other' ? k : +k; renderPhotos(); });
$('#lbDay').addEventListener('change', async () => { if (!lbItem) return; const v = $('#lbDay').value; const day_index = v === '' ? null : +v; const { error } = await sb.from('photos').update({ day_index }).eq('id', lbItem.id); if (error) return toast('修改失敗'); lbItem.day_index = day_index; toast('已移到 ' + (day_index == null ? '其他日期' : DAYS[day_index].d)); loadPhotos(); });
$('#phGrid').addEventListener('click', e => {
  const b = e.target.closest('.ph'); if (!b) return; const id = b.dataset.id;
  if (selecting) { sel.has(id) ? sel.delete(id) : sel.add(id); renderPhotos(); return; }
  lbItem = photos.find(p => p.id === id); if (!lbItem) return;
  $('#lbImg').src = pubUrl(lbItem.path); $('#lbMeta').textContent = `${lbItem.uploader || ''} 上傳${lbItem.taken_at ? '・拍攝於 ' + (new Date(lbItem.taken_at).getMonth() + 1) + '/' + new Date(lbItem.taken_at).getDate() : ''}`; $('#lbDay').value = lbItem.day_index == null ? '' : String(lbItem.day_index); $('#lightbox').classList.remove('hide');
});
$('#lbClose').addEventListener('click', () => $('#lightbox').classList.add('hide'));
$('#lightbox').addEventListener('click', e => { if (e.target.id === 'lightbox') $('#lightbox').classList.add('hide'); });
addEventListener('keydown', e => { if (e.key === 'Escape') $('#lightbox').classList.add('hide'); });
$('#lbDl').addEventListener('click', () => lbItem && downloadPhotos([lbItem]));
$('#lbDel').addEventListener('click', async () => {
  if (!lbItem || !await confirmBox('確定刪除這張照片嗎？大家都會看不到。')) return;
  await sb.storage.from('photos').remove([lbItem.path]); await sb.from('photos').delete().eq('id', lbItem.id);
  $('#lightbox').classList.add('hide'); toast('已刪除'); loadPhotos();
});
$('#dlBtn').addEventListener('click', () => { const list = photos.filter(p => sel.has(p.id)); if (!list.length) return toast('先點選照片'); downloadPhotos(list); });

function saveBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function downloadPhotos(list) {
  try {
    if (list.length === 1) { $('#phStatus').textContent = '下載中…'; const r = await fetch(pubUrl(list[0].path)); saveBlob(await r.blob(), `bkk-${list[0].id.slice(0, 8)}.jpg`); $('#phStatus').textContent = '已下載'; return; }
    if (!window.JSZip) return toast('下載元件沒載入，請重新整理');
    const zip = new JSZip(); let n = 0;
    for (const p of list) { const r = await fetch(pubUrl(p.path)); zip.file(`${p.day_index != null ? DAYS[p.day_index].d.replace(' ', '') + '/' : ''}bkk-${String(++n).padStart(3, '0')}-${p.uploader || ''}.jpg`, await r.blob()); $('#phStatus').textContent = `打包中 ${n} / ${list.length}…`; }
    saveBlob(await zip.generateAsync({ type: 'blob' }), `泰素交麻妓-${list.length}張.zip`);
    $('#phStatus').textContent = `已下載 ${list.length} 張（zip 檔）`;
  } catch (e) { console.error(e); toast('下載失敗，請再試一次'); }
}

function compress(file) {
  return new Promise(resolve => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const max = 2560; let { width: w, height: h } = img; const s = Math.min(1, max / Math.max(w, h)); w = Math.round(w * s); h = Math.round(h * s);
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
      c.toBlob(b => { URL.revokeObjectURL(url); resolve(b && b.size < file.size ? b : file); }, 'image/jpeg', 0.86);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}
$('#upInput').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length || !sb) return;
  let ok = 0, fail = 0;
  for (const [i, f] of files.entries()) {
    $('#phStatus').textContent = `上傳中 ${i + 1} / ${files.length}…`;
    try {
      const taken = await photoDate(f);
      const blob = await compress(f);
      const ext = blob.type === 'image/jpeg' ? 'jpg' : (f.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const up = await sb.storage.from('photos').upload(path, blob, { contentType: blob.type || 'image/jpeg' });
      if (up.error) throw up.error;
      const ins = await sb.from('photos').insert({ path, uploader: me, taken_at: taken.toISOString(), day_index: dayOfDate(taken) });
      if (ins.error) throw ins.error;
      ok++;
    } catch (err) { console.error(err); fail++; }
  }
  $('#phStatus').textContent = `上傳完成 ${ok} 張${fail ? `，${fail} 張失敗` : ''}`;
  loadPhotos();
});

// ===== 房間分配 =====
let rooms = [], roomReady = false, rmEdit = null;
$('#rmWho').innerHTML = NAMES.map(n => `<label><input type="checkbox" value="${esc(n)}">${esc(n)}</label>`).join('');
function initRooms() {
  if (roomReady) return renderRooms(); roomReady = true;
  if (!sb) { $('#rmList').innerHTML = '<p class="err">連不上資料庫。</p>'; return; }
  loadRooms();
  sb.channel('room').on('postgres_changes', { event: '*', schema: 'public', table: 'rooms' }, loadRooms).subscribe();
}
async function loadRooms() {
  const { data, error } = await sb.from('rooms').select('*').order('sort').order('created_at');
  if (error) { $('#rmList').innerHTML = '<p class="err">讀取失敗，請重新整理。</p>'; return; }
  rooms = data || []; renderRooms(); renderMyRoom();
}
function renderRooms() {
  const admin = me === ADMIN;
  $('#rmCard').classList.toggle('hide', !admin);
  $('#rmNote').textContent = admin ? '' : `房間由 ${ADMIN} 統一安排，要換房請找 ${ADMIN}。`;
  $('#rmList').innerHTML = rooms.length ? rooms.map(r => `<div class="room"><div class="row" style="justify-content:space-between"><h3>${r.room_no ? `${esc(r.room_no)} 號房` : '房號未定'}</h3>${admin ? `<span class="row"><button type="button" class="btn sm ghost" data-rmedit="${esc(r.id)}">修改</button><button type="button" class="btn sm ghost" data-rmdel="${esc(r.id)}">刪除</button></span>` : ''}</div><div class="chips">${(r.members || []).map(n => `<span class="${n === me ? 'me' : ''}">${esc(n)}</span>`).join('') || '<span class="muted">還沒有人</span>'}</div>${r.note ? `<p class="small muted" style="margin:6px 0 0">${esc(r.note)}</p>` : ''}</div>`).join('') : '<p class="muted">還沒有分配房間。</p>';
  const used = new Set(rooms.flatMap(r => r.members || []));
  const left = NAMES.filter(n => !used.has(n));
  $('#rmLeft').textContent = rooms.length ? (left.length ? `還沒分到房間：${left.join('、')}` : '7 個人都分好了 ✅') : '';
}
function renderMyRoom() {
  const el = $('#roomCard'); if (!el) return;
  const r = rooms.find(x => (x.members || []).includes(me));
  el.innerHTML = r ? `<h3>我的房間</h3><div class="row" style="justify-content:space-between;margin-top:6px"><span style="font-size:28px;font-weight:900;color:var(--pink)">${r.room_no ? esc(r.room_no) + ' 號房' : '房號未定'}</span><span class="small muted">點看全部</span></div><div class="small" style="margin-top:4px">室友：${(r.members || []).filter(n => n !== me).map(esc).join('、') || '自己一間'}</div>` : `<h3>我的房間</h3><p class="muted" style="margin:6px 0 0">${rooms.length ? '你還沒被分到房間' : '房間還沒分配'}</p>`;
}
function resetRoomForm() { rmEdit = null; $('#rmForm').reset(); $('#rmTitle').textContent = '新增房間'; $('#rmSubmit').textContent = '新增'; $('#rmCancel').classList.add('hide'); $('#rmErr').textContent = ''; }
$('#rmCancel').addEventListener('click', resetRoomForm);
$('#rmForm').addEventListener('submit', async e => {
  e.preventDefault(); if (me !== ADMIN) return; $('#rmErr').textContent = '';
  const members = $$('#rmWho input').filter(c => c.checked).map(c => c.value);
  if (!members.length) return $('#rmErr').textContent = '至少勾一個人';
  const clash = members.filter(n => rooms.some(r => r.id !== rmEdit && (r.members || []).includes(n)));
  if (clash.length) return $('#rmErr').textContent = `${clash.join('、')} 已經在別的房間了，先從那間移掉`;
  const row = { room_no: $('#rmNo').value.trim() || null, members, note: $('#rmMemo').value.trim() || null, updated_at: new Date().toISOString() };
  if (!rmEdit) row.sort = rooms.length;
  $('#rmSubmit').disabled = true;
  const res = rmEdit ? await sb.from('rooms').update(row).eq('id', rmEdit) : await sb.from('rooms').insert(row);
  $('#rmSubmit').disabled = false;
  if (res.error) return $('#rmErr').textContent = '儲存失敗：' + res.error.message;
  toast(rmEdit ? '已修改房間' : '已新增房間'); resetRoomForm(); loadRooms();
});
$('#rmList').addEventListener('click', async e => {
  const ed = e.target.closest('[data-rmedit]'), dl = e.target.closest('[data-rmdel]');
  if (ed) { const r = rooms.find(x => x.id === ed.dataset.rmedit); if (!r) return; rmEdit = r.id; $('#rmNo').value = r.room_no || ''; $('#rmMemo').value = r.note || ''; $$('#rmWho input').forEach(c => c.checked = (r.members || []).includes(c.value)); $('#rmTitle').textContent = '修改房間'; $('#rmSubmit').textContent = '儲存修改'; $('#rmCancel').classList.remove('hide'); $('#rmForm').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  if (dl) { const r = rooms.find(x => x.id === dl.dataset.rmdel); if (!r || !await confirmBox(`確定刪除${r.room_no ? ' ' + r.room_no + ' 號房' : '這間房'}嗎？`)) return; await sb.from('rooms').delete().eq('id', r.id); toast('已刪除'); loadRooms(); }
});

// ===== 照片拍攝日期（讀 EXIF） =====
async function photoDate(file) {
  try {
    const buf = await file.slice(0, 256 * 1024).arrayBuffer(); const v = new DataView(buf);
    if (v.getUint16(0) !== 0xFFD8) throw 0;
    let o = 2;
    while (o < v.byteLength - 4) {
      const mk = v.getUint16(o), len = v.getUint16(o + 2);
      if (mk === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) {
        const t = o + 10, le = v.getUint16(t) === 0x4949;
        const u16 = x => v.getUint16(x, le), u32 = x => v.getUint32(x, le);
        const readStr = (off, n) => { let r = ''; for (let i = 0; i < n - 1; i++) r += String.fromCharCode(v.getUint8(t + off + i)); return r; };
        const scan = (ifd, tags) => { const n = u16(t + ifd); const out = {}; for (let i = 0; i < n; i++) { const e = t + ifd + 2 + i * 12; const tag = u16(e); if (tags.includes(tag)) out[tag] = tag === 0x8769 ? u32(e + 8) : readStr(u32(e + 8), u32(e + 4)); } return out; };
        const ifd0 = scan(u32(t + 4), [0x8769, 0x0132]);
        let ds = null;
        if (ifd0[0x8769]) ds = scan(ifd0[0x8769], [0x9003])[0x9003];
        ds = ds || ifd0[0x0132];
        const m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(ds || '');
        if (m) return new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
        break;
      }
      o += 2 + len;
    }
  } catch (e) {}
  return file.lastModified ? new Date(file.lastModified) : new Date();
}
function dayOfDate(d) {
  const day0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const i = Math.round((day0 - tripDate(0)) / 86400000);
  if (i >= 0 && i < TRIP_DAYS) return i;
  if (i === TRIP_DAYS && d.getHours() < 8) return TRIP_DAYS - 1; // 1/18 凌晨算 Day 5
  return null;
}

// ===== 給司機看 =====
// [中文名, 泰文名, 泰文地址或區域, 英文名, 地圖查詢]
const PLACES = [
  ['飯店 Royal View Resort', 'รอยัล วิว รีสอร์ท รางน้ำ', '27/3 ซอยราชวิถี 3 ถนนรางน้ำ แขวงถนนพญาไท เขตราชเทวี กรุงเทพฯ 10400', 'Royal View Resort Rang Nam, 27/3 Soi Rajawithi 3, Rangnam Rd', 'Royal View Resort Rang Nam Bangkok'],
  ['素萬那普機場', 'ท่าอากาศยานสุวรรณภูมิ', 'สนามบินสุวรรณภูมิ', 'Suvarnabhumi Airport (BKK)', 'Suvarnabhumi Airport'],
  ['Here Hai 蟹肉炒飯', 'ร้านเฮียให้', 'ถนนเอกมัย', 'Here Hai, Ekkamai', 'Here Hai Bangkok'],
  ['Asiatique 河濱夜市', 'เอเชียทีค เดอะ ริเวอร์ฟร้อนท์', 'ถนนเจริญกรุง', 'Asiatique The Riverfront', 'Asiatique The Riverfront'],
  ['Calypso 人妖秀', 'คาลิปโซ่ คาบาเร่ต์ ที่เอเชียทีค', 'เอเชียทีค เดอะ ริเวอร์ฟร้อนท์', 'Calypso Cabaret, Asiatique', 'Calypso Cabaret Asiatique'],
  ['ICONSIAM', 'ไอคอนสยาม', 'ถนนเจริญนคร คลองสาน', 'ICONSIAM', 'ICONSIAM'],
  ['鄭王廟', 'วัดอรุณราชวราราม', 'วัดอรุณ', 'Wat Arun', 'Wat Arun'],
  ['Tungchae Oyster Bar', 'ตุ้งแช่ ออยสเตอร์บาร์', '28 ถนนแปลงนาม สัมพันธวงศ์', 'Tungchae Oyster Bar, 28 Plang Nam Rd', 'Tungchae Oyster bar Yaowarat'],
  ['耀華力路（中國城）', 'ถนนเยาวราช', 'ไชน่าทาวน์', 'Yaowarat Road (Chinatown)', 'Yaowarat Road Bangkok'],
  ['Aether BKK（Dusit Central Park）', 'ดุสิต เซ็นทรัล พาร์ค', 'ถนนพระราม 4 สีลม', 'AETHER BKK, Dusit Central Park', 'AETHER BKK Dusit Central Park'],
  ['考山路', 'ถนนข้าวสาร', 'บางลำพู', 'Khao San Road', 'Khao San Road'],
  ['恰圖恰週末市集', 'ตลาดนัดจตุจักร', 'จตุจักร', 'Chatuchak Weekend Market', 'Chatuchak Weekend Market'],
  ['Tofu Skin Care', 'ร้าน Tofu Skincare', 'ถนนเพชรบุรี ราชเทวี', 'Tofu Skincare, Phetchaburi Rd', 'Tofu Skincare Semi Emporium Bangkok'],
  ['TopKart 卡丁車', 'ท็อปคาร์ท โกคาร์ท', 'ถนนเพชรบุรี มักกะสัน', 'TopKart Bangkok, Makkasan', 'TopKart Bangkok'],
  ['Big C 拉差當悅', 'บิ๊กซี ราชดำริ', 'ถนนราชดำริ', 'Big C Ratchadamri', 'Big C Supercenter Ratchadamri']
];
function renderDriverList() {
  $('#drvList').innerHTML = PLACES.map((p, i) => `<li><span><b>${esc(p[0])}</b><br><span class="small muted">${esc(p[1])}</span></span><button type="button" class="btn sm yel" data-drv="${i}">放大給司機看</button></li>`).join('');
}
function openDriver(p) {
  $('#drvTh').textContent = p[1]; $('#drvAddr').textContent = p[2]; $('#drvEn').textContent = p[3]; $('#drvMap').href = map(p[4]);
  $('#drvCard').classList.remove('hide');
}
$('#drvList').addEventListener('click', e => { const b = e.target.closest('[data-drv]'); if (b) openDriver(PLACES[+b.dataset.drv]); });
$('#drvClose').addEventListener('click', () => $('#drvCard').classList.add('hide'));
const placeByQuery = q => PLACES.find(p => p[4] === q);

// ===== 投票 =====
let polls = [], votes = [], pollReady = false;
function optRow(v = '') { const d = document.createElement('input'); d.type = 'text'; d.maxLength = 40; d.placeholder = '選項'; d.value = v; return d; }
function resetPollForm() { $('#pollForm').reset(); $('#pOpts').innerHTML = ''; $('#pOpts').append(optRow(), optRow()); $('#pErr').textContent = ''; }
function initPolls() {
  if (!$('#pOpts').children.length) resetPollForm();
  if (pollReady) return renderPolls(); pollReady = true;
  if (!sb) { $('#pollList').innerHTML = '<p class="err">連不上資料庫。</p>'; return; }
  loadPolls();
  sb.channel('poll').on('postgres_changes', { event: '*', schema: 'public', table: 'polls' }, loadPolls).subscribe();
  sb.channel('vote').on('postgres_changes', { event: '*', schema: 'public', table: 'votes' }, loadPolls).subscribe();
}
async function loadPolls() {
  const [p, v] = await Promise.all([sb.from('polls').select('*').order('created_at', { ascending: false }), sb.from('votes').select('*')]);
  if (p.error || v.error) { $('#pollList').innerHTML = '<p class="err">讀取失敗，請重新整理。</p>'; return; }
  polls = p.data || []; votes = v.data || []; renderPolls();
}
function renderPolls() {
  if (!polls.length) { $('#pollList').innerHTML = '<p class="muted" style="text-align:center">還沒有投票，發起第一個吧！</p>'; return; }
  $('#pollList').innerHTML = polls.map(p => {
    const vs = votes.filter(v => v.poll_id === p.id); const my = vs.find(v => v.voter === me);
    const counts = p.options.map((_, k) => vs.filter(v => v.option_index === k));
    const top = Math.max(0, ...counts.map(c => c.length));
    return `<div class="card poll"><div class="row" style="justify-content:space-between"><h3>${esc(p.question)}</h3>${p.closed ? '<span class="sticker">已結束</span>' : ''}</div>
      <p class="small muted" style="margin:4px 0 0">${esc(p.created_by || '')} 發起・${vs.length} / ${NAMES.length} 人投了${my ? '' : '・你還沒投'}</p>
      ${p.options.map((o, k) => { const n = counts[k].length; const pct = vs.length ? n / vs.length * 100 : 0; return `<button type="button" class="opt ${my && my.option_index === k ? 'mine' : ''}" data-vote="${esc(p.id)}|${k}" ${p.closed ? 'disabled' : ''}><i style="width:${pct}%"></i><span><span>${n === top && n > 0 ? '👑 ' : ''}${esc(o)}</span><span>${n} 票</span></span>${n ? `<small>${counts[k].map(v => esc(v.voter)).join('、')}</small>` : ''}</button>`; }).join('')}
      <div class="row" style="margin-top:10px"><button type="button" class="btn sm ghost" data-pclose="${esc(p.id)}">${p.closed ? '重新開放' : '結束投票'}</button><button type="button" class="btn sm ghost" data-pdel="${esc(p.id)}">刪除</button></div></div>`;
  }).join('');
}
$('#pAdd').addEventListener('click', () => { if ($('#pOpts').children.length < 8) $('#pOpts').append(optRow()); });
$('#pollForm').addEventListener('submit', async e => {
  e.preventDefault(); $('#pErr').textContent = '';
  const question = $('#pQ').value.trim(); const options = $$('#pOpts input').map(i => i.value.trim()).filter(Boolean);
  if (!question) return $('#pErr').textContent = '請填問題';
  if (options.length < 2) return $('#pErr').textContent = '至少要 2 個選項';
  $('#pSubmit').disabled = true;
  const { error } = await sb.from('polls').insert({ question, options, created_by: me });
  $('#pSubmit').disabled = false;
  if (error) return $('#pErr').textContent = '發起失敗：' + error.message;
  toast('投票已發起'); resetPollForm(); loadPolls();
});
$('#pollList').addEventListener('click', async e => {
  const v = e.target.closest('[data-vote]'), c = e.target.closest('[data-pclose]'), d = e.target.closest('[data-pdel]');
  if (v) {
    if (!me) return showLogin();
    const [id, k] = v.dataset.vote.split('|'); const mine = votes.find(x => x.poll_id === id && x.voter === me);
    const res = mine && mine.option_index === +k ? await sb.from('votes').delete().eq('poll_id', id).eq('voter', me) : await sb.from('votes').upsert({ poll_id: id, voter: me, option_index: +k });
    if (res.error) return toast('投票失敗'); loadPolls();
  }
  if (c) { const p = polls.find(x => x.id === c.dataset.pclose); await sb.from('polls').update({ closed: !p.closed }).eq('id', p.id); loadPolls(); }
  if (d) { const p = polls.find(x => x.id === d.dataset.pdel); if (!await confirmBox(`確定刪除投票「${p.question}」嗎？`)) return; await sb.from('polls').delete().eq('id', p.id); toast('已刪除'); loadPolls(); }
});

// ===== 資訊 =====
$('#thaiTbl').innerHTML = THAI.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td class="muted">${esc(r[2])}</td></tr>`).join('');
$('#copyAddr').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#addrTh').textContent); toast('已複製泰文地址'); } catch (e) { toast('複製失敗，請長按地址複製'); }
});

// ===== 啟動 =====
renderDayTabs(); renderDay(); renderMe();
if (me && !NAMES.includes(me)) { me = null; store.set('trip-me', null); }
if (!me) showLogin();
startMoneyData(); initMeet(); initRooms();
route();
})();
