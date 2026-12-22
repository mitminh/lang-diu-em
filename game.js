'use strict';
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'); $('#bg').innerHTML = scenery;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuf(a).slice(0, n);
const Cap = s => s[0].toUpperCase() + s.slice(1);

// Ghi nhớ nhẹ trên máy: cài đặt, mức chơi, số bông hoa đã trồng
let S = { u: 'ông bà', voice: true, sound: true, lv: {}, fl: [] };
try { S = { ...S, ...JSON.parse(localStorage.getItem('lang-diu-em') || '{}') }; } catch (e) {}
const save = () => { try { localStorage.setItem('lang-diu-em', JSON.stringify(S)); } catch (e) {} };
const U = s => s.replaceAll('{u}', S.u).replaceAll('{U}', Cap(S.u));

// Mỗi màn có một số riêng; hẹn giờ của màn cũ tự bỏ khi đổi màn
let scene = 0;
const later = (ms, f) => { const id = scene; return setTimeout(() => id === scene && f(), ms); };

// Âm thanh
let ac;
const tone = (f, t = 0, d = .45, type = 'triangle', v = .22) => {
  if (!S.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .015); g.gain.exponentialRampToValueAtTime(.001, at + d);
    o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d);
  } catch (e) {}
};
const good = () => { tone(659); tone(880, .11); }, soft = () => tone(262, 0, .3, 'sine', .16), win = () => [523, 587, 659, 784, 880, 1047].forEach((f, i) => tone(f, i * .12, .6));

// Giọng đọc tiếng Việt có sẵn của máy
const synth = window.speechSynthesis; let vi;
const findVoice = () => { try { vi = synth?.getVoices().find(v => /^vi/i.test(v.lang)); } catch (e) {} };
findVoice(); try { synth?.addEventListener?.('voiceschanged', findVoice); } catch (e) {}
const quiet = () => { try { synth?.cancel(); } catch (e) {} };
const speak = (t, force) => {
  const h = $('.host'); if (h) { h.classList.add('talk'); later(Math.min(6000, t.length * 70), () => h.classList.remove('talk')); }
  if (!S.voice && !force || !vi) return;
  try { synth.cancel(); const m = new SpeechSynthesisUtterance(t); m.voice = vi; m.lang = 'vi-VN'; m.rate = .82; synth.speak(m); } catch (e) {}
};

let line = '';
const say = (t, aloud = true) => { line = U(t); const b = $('#line'); if (b) b.textContent = line; if (aloud) speak(line); };
const show = html => { scene++; quiet(); app.innerHTML = html; app.scrollTop = 0; };
const petals = () => { const r = $('#rain'); r.innerHTML = Array.from({ length: 22 }, () => item(pick(['dao', 'mai', 'sen'], 1)[0]).replace('<svg', `<svg style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 1.4}s"`)).join(''); setTimeout(() => r.innerHTML = '', 5200); };
const joy = () => { const h = $('.host'); if (h) { h.classList.add('joy'); later(1000, () => h.classList.remove('joy')); } };
const anim = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); later(520, () => el.classList.remove(c)); };
const PRAISE = ['Giỏi quá!', 'Đúng rồi ạ!', 'Tuyệt vời!', 'Hay quá!', 'Chính xác!'];
const praise = () => pick(PRAISE, 1)[0];
const cell = (id, label = true, extra = '') => `<button class="cell" data-id="${id}" aria-label="${nameOf(id)}" ${extra}>${item(id)}${label ? `<span>${nameOf(id)}</span>` : ''}</button>`;
const cols = (n, wide = innerWidth > innerHeight) => { const w = innerWidth < 560; if (n <= 4) return w ? 2 : n; if (n <= 6) return wide ? 3 : w ? 2 : 3; if (n <= 8) return wide ? 4 : w ? 2 : 3; if (n <= 9) return 3; if (n <= 12) return wide ? 6 : 3; return wide ? 6 : 4; };
const grid = (cells, c) => `<div class="grid" style="grid-template-columns:repeat(${c || cols(cells.length)},minmax(0,1fr));grid-auto-rows:minmax(0,1fr)">${cells.join('')}</div>`;
const fly = (el, to, then) => {
  const svg = $('svg', el), a = svg.getBoundingClientRect(), b = to.getBoundingClientRect(), f = svg.cloneNode(true), id = scene;
  f.classList.add('fly'); Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.append(f);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  let ended = false; const fin = () => { if (ended) return; ended = true; f.remove(); if (id === scene) then(); };
  try { f.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .5 - 90}px) scale(.8)` }, { transform: `translate(${dx}px,${dy}px) scale(.35)` }], { duration: 560, easing: 'ease-in-out' }).onfinish = fin; } catch (e) {} setTimeout(fin, 700);
};

/* ---------- Làng ---------- */
const GAMES = {
  cho: { t: 'Đi chợ', h: 'vit', d: 'Có 100 nghìn đi chợ, mua xong tính xem còn lại bao nhiêu tiền.', lv: ['2 món, giá chẵn chục', '3 món, giá chẵn 5 nghìn', '3 món, giá lẻ'], ab: 'Tính toán', n: 3 },
  nha: { t: 'Lật hình', h: 'meo', d: 'Tìm hai hình giống nhau trong ngôi nhà ngày xưa.', lv: ['4 cặp', '6 cặp', '8 cặp'], ab: 'Trí nhớ', n: 1 },
  da: { t: 'Ca dao', h: 'nghe', d: 'Nối tiếp câu ca dao, tục ngữ quen thuộc.', lv: ['2 lựa chọn', '3 lựa chọn', '4 lựa chọn'], ab: 'Giao tiếp', n: 5 },
  bep: { t: 'Nấu ăn', h: 'ga', d: 'Chọn đúng nguyên liệu bỏ vào nồi.', lv: ['6 thứ để chọn', '8 thứ để chọn', '12 thứ để chọn'], ab: 'Nhận biết', n: 3 },
  vuon: { t: 'Tưới vườn', h: 'vit', d: 'Tìm bông hoa bị héo và tưới nước cho tươi lại.', lv: ['Tưới mọi hoa héo', 'Chỉ tưới một loại', 'Nhiều hoa hơn'], ab: 'Chú ý', n: 10 },
  dinh: { t: 'Dàn nhạc', h: 'meo', d: 'Nghe các bạn đánh nhạc rồi lặp lại đúng thứ tự.', lv: ['Đến 3 nốt', 'Đến 4 nốt', 'Đến 5 nốt'], ab: 'Trí nhớ', n: 0 }
};
const LV = ['Dễ', 'Vừa', 'Khó'];
function home(first) {
  const h = new Date().getHours(), hi = h < 11 ? 'Chào buổi sáng' : h < 13 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  show(`<section class="scr home"><div class="top"><h1>Làng Dịu Êm</h1><span class="sp"></span><button class="btn sm" id="set">Cài đặt</button></div>
  <div class="hello"><div class="host" style="height:100%;flex:none">${chr('nghe')}</div><p class="bub" id="line"></p></div>
  <div class="vil">${Object.entries(GAMES).map(([k, g]) => `<button class="spot" data-g="${k}">${place(k)}<span class="sign">${g.t}</span></button>`).join('')}</div>
  <div class="gard">${S.fl.slice(-(innerWidth / 46 | 0)).map(f => item(f)).join('')}</div>
  <button class="btn sun staff" id="as">${A && A.i < TASKS.length ? 'Làm tiếp đánh giá đầu vào' : 'Đánh giá đầu vào'} (có nhân viên kèm)</button></section>`);
  say(`${hi} {u}! Cháu là Nghé. Hôm nay {u} muốn chơi ở đâu trong làng?`, !first);
  $$('.spot').forEach(b => b.onclick = () => { tone(523); level(b.dataset.g); });
  $('#set').onclick = settings;
  $('#as').onclick = () => { tone(523); A && A.i < TASKS.length ? runTask() : asIntro(); };
}
function settings() {
  const d = $('#dlg'), sw = (k, t) => `<div class="ln"><span>${t}</span><button class="btn sm ${S[k] ? 'sun' : ''}" data-k="${k}" aria-pressed="${S[k]}">${S[k] ? 'Đang bật' : 'Đang tắt'}</button></div>`;
  d.innerHTML = `<h2>Cài đặt</h2><div class="ln"><span>Cách xưng hô</span>${['ông', 'bà', 'bác', 'ông bà'].map(x => `<button class="btn sm ${S.u === x ? 'sun' : ''}" data-u="${x}" aria-pressed="${S.u === x}">${Cap(x)}</button>`).join('')}</div>${sw('voice', 'Giọng đọc')}${sw('sound', 'Nhạc và tiếng động')}
  ${vi ? '' : '<p class="note" style="margin-top:16px">Máy này chưa có giọng đọc tiếng Việt, nhân viên đọc giúp ạ. Trên iPad có thể tải thêm giọng tiếng Việt trong Cài đặt, phần Trợ năng.</p>'}<div class="ln"><button class="btn go" id="x" style="flex:1">Xong</button></div>`;
  $$('[data-u]', d).forEach(b => b.onclick = () => { S.u = b.dataset.u; save(); settings(); });
  $$('[data-k]', d).forEach(b => b.onclick = () => { S[b.dataset.k] = !S[b.dataset.k]; if (!S.voice) quiet(); save(); settings(); });
  $('#x').onclick = () => { d.close(); home(true); };
  if (!d.open) d.showModal();
}
const frame = (title, host, body, dots = 0, back = 'Về làng') => {
  show(`<section class="scr game"><div class="bar"><button class="btn sm" id="back">${back}</button><h2>${title}</h2><span class="sp"></span><div class="dots">${'<i></i>'.repeat(dots)}</div><button class="btn sm sun" id="again">Nghe lại</button></div>
  <div class="say"><div class="host" style="height:100%;flex:none">${chr(host)}</div><p class="bub" id="line" aria-live="polite"></p></div><div class="stage">${body}</div></section>`);
  $('#back').onclick = () => home(); $('#again').onclick = () => speak(line, true);
};
const dots = n => $$('.dots i').forEach((d, i) => d.classList.toggle('on', i < n));
function level(k) {
  const g = GAMES[k], cur = S.lv[k] ?? 0, ic = ['sen', 'dao', 'hong'];
  frame(g.t, g.h, `<div class="lv">${LV.map((l, i) => `<button class="cell ${i === cur ? 'sel' : ''}" data-l="${i}">${item(ic[i])}<span class="big">${l}</span><small>${g.lv[i]}</small></button>`).join('')}</div>`);
  say(g.d + ' {U} chọn mức dễ, vừa hay khó ạ?');
  $$('[data-l]').forEach(b => b.onclick = () => { const l = +b.dataset.l; S.lv[k] = l; save(); good(); PLAY[k](l); });
}
function finish(k, l, msg) {
  const f = pick(['sen', 'cuc', 'dao', 'mai', 'hong'], 1)[0]; S.fl = [...S.fl, f].slice(-40); save();
  frame(GAMES[k].t, GAMES[k].h, `<div class="board end"><div class="crew">${Object.keys(CH).map(c => chr(c, 'joy')).join('')}</div><div class="row"><span style="width:84px">${item(f)}</span><p class="big" style="font-size:30px;max-width:520px">${U(msg)} {U} được tặng một bông ${nameOf(f).toLowerCase()} cho khu vườn.</p></div><div class="row"><button class="btn go" id="re">Chơi lại</button><button class="btn sun" id="lvl">Đổi mức</button><button class="btn" id="hm">Về làng</button></div></div>`.replace('{U}', Cap(S.u)));
  say('Hoan hô {u}! Cả làng vui quá!'); win(); petals();
  $('#re').onclick = () => PLAY[k](l); $('#lvl').onclick = () => level(k); $('#hm').onclick = () => home();
}

/* ---------- Trò chơi ---------- */
const FOOD = ['carot', 'cachua', 'chuoi', 'duahau', 'ca', 'trung', 'ot', 'hanh', 'gao', 'thit', 'chanh', 'cam', 'dua', 'tom', 'duatuoi'];
const PRICE = { carot: 10, cachua: 15, chuoi: 20, duahau: 30, ca: 40, trung: 25, ot: 5, hanh: 5, gao: 30, thit: 45, chanh: 10, cam: 25, dua: 15, tom: 45, duatuoi: 15 };
const OLD = ['nonla', 'dendau', 'radio', 'quat', 'xedap', 'amtra', 'dongho', 'dienthoai', 'tivi', 'choi'];
const DISH = [['Trứng sốt cà chua', ['trung', 'cachua', 'hanh']], ['Canh chua cá', ['ca', 'cachua', 'dua', 'hanh']], ['Bún thịt', ['bun', 'thit', 'hanh', 'chanh']], ['Bánh chưng', ['gao', 'thit', 'dauxanh', 'ladong']], ['Thịt kho trứng nước dừa', ['thit', 'trung', 'duatuoi']], ['Canh cà rốt nấu tôm', ['carot', 'tom', 'hanh']]];
const CADAO = [
  ['Ăn quả nhớ', 'kẻ trồng cây', 'Nhớ ơn người đã vun trồng cho mình hưởng.'], ['Gần mực thì đen,', 'gần đèn thì sáng', 'Ở gần người tốt thì mình cũng tốt lên.'],
  ['Có công mài sắt,', 'có ngày nên kim', 'Kiên trì rồi sẽ thành công.'], ['Một con ngựa đau,', 'cả tàu bỏ cỏ', 'Thương nhau, một người đau thì cả nhà lo.'],
  ['Uống nước', 'nhớ nguồn', 'Luôn nhớ về cội nguồn.'], ['Lá lành', 'đùm lá rách', 'Người đủ đầy giúp người khó khăn.'], ['Tốt gỗ hơn', 'tốt nước sơn', 'Nết tốt quý hơn vẻ ngoài.'],
  ['Đi một ngày đàng,', 'học một sàng khôn', 'Đi nhiều thì biết nhiều.'], ['Công cha như núi Thái Sơn,', 'nghĩa mẹ như nước trong nguồn chảy ra', 'Công ơn cha mẹ lớn lao vô cùng.'],
  ['Bầu ơi thương lấy bí cùng,', 'tuy rằng khác giống nhưng chung một giàn', 'Người chung một nhà, một nước thì thương nhau.'], ['Nhiễu điều phủ lấy giá gương,', 'người trong một nước phải thương nhau cùng', 'Đồng bào yêu thương, che chở nhau.'],
  ['Anh em như thể', 'chân tay', 'Anh em gắn bó, đỡ đần nhau.'], ['Kiến tha lâu', 'cũng đầy tổ', 'Góp ít lâu ngày thành nhiều.'],
  ['Chuồn chuồn bay thấp thì mưa,', 'bay cao thì nắng, bay vừa thì râm', 'Kinh nghiệm xem thời tiết của ông cha.'], ['Trong đầm gì đẹp bằng sen,', 'lá xanh bông trắng lại chen nhị vàng', 'Khen vẻ đẹp thanh cao của hoa sen.'],
  ['Một cây làm chẳng nên non,', 'ba cây chụm lại nên hòn núi cao', 'Đoàn kết thì làm được việc lớn.'], ['Ai ơi bưng bát cơm đầy,', 'dẻo thơm một hạt đắng cay muôn phần', 'Quý hạt gạo và công người làm ruộng.'],
  ['Bán anh em xa,', 'mua láng giềng gần', 'Hàng xóm gần gũi, giúp nhau hằng ngày.'], ['Nhà sạch thì mát,', 'bát sạch ngon cơm', 'Gọn gàng, sạch sẽ thì sống vui khoẻ.']];
const PLAY = {
  // Đi chợ: có 100.000đ, mua các món trong lời dặn rồi tính tiền còn lại. Giá tính bằng nghìn đồng.
  cho(l) {
    const MONEY = 100, n = l ? 3 : 2, m = l === 2 ? 8 : 6, dong = k => k + '.000đ'; let r = 0;
    const note = (k, w) => `<svg style="width:${w}" viewBox="0 0 220 104" role="img" aria-label="${dong(k)}"><g stroke="${INK}" stroke-width="4"><rect x="4" y="4" width="212" height="96" rx="10" fill="#9fd8a4"/><rect x="16" y="16" width="188" height="72" rx="6" fill="#d8f2d3" stroke-width="2"/></g><text x="110" y="65" font-size="38" font-weight="800" text-anchor="middle" fill="${INK}">${k}.000</text></svg>`;
    const round = () => {
      let goods, want, P, sum;
      do {
        P = {}; goods = pick(FOOD, m); want = goods.slice(0, n);
        goods.forEach(id => { const p = PRICE[id]; P[id] = l === 0 ? Math.max(10, Math.round(p / 10) * 10) : l === 1 ? p : p + pick([-3, -2, -1, 1, 2, 3], 1)[0]; });
        sum = want.reduce((t, id) => t + P[id], 0);
      } while (sum > 90);
      const left = MONEY - sum, names = want.map(nameOf).join(', ').toLowerCase(); let got = 0;
      frame('Đi chợ', 'vit', `<div class="board fill"><div class="stall"></div>${grid(shuf(goods).map(id => cell(id).replace('</button>', `<b class="tag">${dong(P[id])}</b></button>`)))}</div><div class="row">${note(MONEY, 'min(36vw,170px)')}<div class="basket">${'<span class="slot"></span>'.repeat(n)}</div></div>`, 3); dots(r);
      const ask = `Trong túi {u} có 100 nghìn. Mình mua ${names} nhé!`; say(ask);
      $$('.cell').forEach(c => c.onclick = () => {
        const id = c.dataset.id; if (c.classList.contains('gone') || got === n) return;
        if (!want.includes(id)) { soft(); anim(c, 'shake'); say(`Mình chưa mua ${nameOf(id).toLowerCase()} ạ. Mình mua ${names} thôi.`); return; }
        c.classList.add('gone'); good(); const s = $$('.slot')[got++]; fly(c, s, () => { s.innerHTML = item(id, 'pop'); });
        if (got === n) { joy(); say(`Đủ món rồi! Giờ mình tính tiền nhé.`); later(2200, pay); } else say(`${nameOf(id)} giá ${P[id]} nghìn. Còn ${n - got} món nữa.`, true);
      });
      const pay = () => {
        const near = l === 2 ? [left + 10, left - 10, left + 1, left - 1, left + 5, sum] : l === 1 ? [left + 10, left - 10, left + 5, left - 5, sum] : [left + 10, left - 10, left + 20, sum];
        const wrong = pick([...new Set(near)].filter(x => x > 0 && x < MONEY && x !== left), l ? 3 : 2), money = note(MONEY, 'min(40vw,200px)');
        frame('Đi chợ', 'vit', `<div class="board fill" style="flex:none"><div class="bill"><div class="have"><span>Trong túi có</span>${money}</div><div class="list">${want.map(id => `<p>${item(id)}<span>${nameOf(id)}</span><b>${dong(P[id])}</b></p>`).join('')}<p id="sum" hidden><span>Tổng cộng</span><b>${dong(sum)}</b></p></div></div><p class="verse" id="eq">Còn lại bao nhiêu?</p><div class="opts" id="ans" style="grid-template-columns:repeat(${innerWidth < 900 && wrong.length > 2 || innerWidth < 560 ? 2 : wrong.length + 1},minmax(0,1fr))">${shuf([left, ...wrong]).map(x => `<button class="btn" data-x="${x}">${dong(x)}</button>`).join('')}</div></div><div id="nx"><button class="btn sun" id="hint">Tính tổng giúp</button></div>`, 3); dots(r);
        say(`{U} có 100 nghìn, mua ${want.map(id => `${nameOf(id).toLowerCase()} ${P[id]} nghìn`).join(', ')}. Còn lại bao nhiêu tiền ạ?`);
        const help = () => { $('#sum').hidden = false; $('#hint')?.remove(); say(`Tất cả hết ${sum} nghìn. 100 nghìn bớt đi ${sum} nghìn thì còn bao nhiêu ạ?`); };
        $('#hint').onclick = help; let done = false;
        $$('[data-x]').forEach(o => o.onclick = () => {
          if (done) return;
          if (+o.dataset.x !== left) { soft(); anim(o, 'shake'); o.style.opacity = .4; help(); return; }
          done = true; o.classList.add('ok'); good(); joy(); $('#sum').hidden = false; dots(++r);
          $('#eq').innerHTML = `100.000 − ${sum}.000 = <em>${dong(left)}</em>`; say(`${praise()} Còn lại ${left} nghìn.`);
          $('#nx').innerHTML = `<button class="btn go pop" id="nb">${r < 3 ? 'Đi chợ tiếp' : 'Xong rồi!'}</button>`; $('#nb').onclick = () => r < 3 ? round() : finish('cho', l, 'Đi chợ tính tiền khéo quá!');
        });
      };
    }; round();
  },
  nha(l) {
    const n = [4, 6, 8][l], cards = shuf(pick(OLD, n).flatMap(x => [x, x])), wide = innerWidth > innerHeight; let up = [], ok = 0, busy = false;
    frame('Lật hình', 'meo', `<div class="board fill">${grid(cards.map((id, i) => `<button class="card" data-id="${id}" aria-label="Thẻ ${i + 1}"><span><b>${item('sen')}</b><b>${item(id)}${nameOf(id)}</b></span></button>`), n === 6 ? (wide ? 6 : 3) : 4)}</div>`, n);
    say('Chạm vào một thẻ để lật. Tìm hai hình giống nhau ạ!');
    $$('.card').forEach(c => c.onclick = () => {
      if (busy || c.classList.contains('up')) return;
      c.classList.add('up'); tone(440, 0, .2); up.push(c); if (up.length < 2) { say(nameOf(c.dataset.id) + '.'); return; }
      const [a, b] = up; up = []; busy = true;
      if (a.dataset.id === b.dataset.id) later(500, () => { a.classList.add('done'); b.classList.add('done'); good(); joy(); dots(++ok); busy = false; say(`${praise()} Hai ${nameOf(a.dataset.id).toLowerCase().replace(/^(cái|quả|con) /, '')} giống nhau.`); if (ok === n) later(2000, () => finish('nha', l, 'Tìm được hết các đồ vật ngày xưa rồi!')); });
      else { say('Chưa giống nhau, mình nhớ chỗ rồi thử tiếp nhé.'); later([2000, 1700, 1500][l], () => { a.classList.remove('up'); b.classList.remove('up'); busy = false; }); }
    });
  },
  da(l) {
    const qs = pick(CADAO, 5); let r = 0;
    const ask = () => {
      const [a, b, y] = qs[r], long = s => s.length > 22, other = shuf(CADAO.filter(c => c[1] !== b)).sort((p, q) => (long(q[1]) === long(b)) - (long(p[1]) === long(b))).slice(0, l + 1).map(c => c[1]);
      frame('Ca dao', 'nghe', `<div class="board fill" style="flex:none;gap:22px"><p class="verse">${a} <em id="gap">…</em></p><div class="opts">${shuf([b, ...other]).map(o => `<button class="btn" data-o="${o}">… ${o}</button>`).join('')}</div></div><div id="nx"></div>`, 5); dots(r);
      say(`${a} … rồi câu tiếp theo là gì ạ?`);
      let done = false;
      $$('[data-o]').forEach(o => o.onclick = () => {
        if (done) return; if (o.dataset.o !== b) { soft(); anim(o, 'shake'); o.style.opacity = .45; say('Gần đúng rồi, {u} thử câu khác nhé!'); return; }
        done = true; o.classList.add('ok'); good(); joy(); $('#gap').textContent = b; dots(++r); say(`${a} ${b}. ${y}`);
        $('#nx').innerHTML = `<button class="btn go pop" id="nb">${r < 5 ? 'Câu tiếp theo' : 'Xong rồi!'}</button>`; $('#nb').onclick = () => r < 5 ? ask() : finish('da', l, 'Thuộc nhiều ca dao quá!');
      });
    }; ask();
  },
  bep(l) {
    const ds = pick(DISH, 3), m = [6, 8, 12][l]; let r = 0;
    const cook = () => {
      const [name, need] = ds[r], bad = l === 0 ? OLD : l === 1 ? [...pick(OLD, 2), 'chuoi', 'duahau', 'cam', 'xedap', 'dongho'] : ['chuoi', 'duahau', 'cam', ...OLD];
      const all = shuf([...need, ...pick([...new Set(bad)], m - need.length)]); let got = 0;
      frame('Nấu ăn', 'ga', `<svg class="pot" viewBox="0 0 260 150" aria-hidden="true"><g class="steam" fill="#fff"><circle cx="90" cy="26" r="14"/><circle cx="130" cy="14" r="17"/><circle cx="168" cy="28" r="13"/></g><g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M34 66H8V88H36M226 66H252V88H224" fill="#8aa0a8"/><path d="M30 52H230C234 116 214 138 130 138C46 138 26 116 30 52z" fill="#e5533d"/><ellipse cx="130" cy="52" rx="100" ry="17" fill="#ffd98a"/></g><g id="inpot"></g><path d="M200 74C202 104 190 118 168 124" stroke="#ff9c88" stroke-width="9" stroke-linecap="round" fill="none"/></svg>
      <div class="board fill">${grid(all.map(x => cell(x)))}</div>`, 3); dots(r);
      say(`Mình nấu món ${name.toLowerCase()}. Cần ${need.length} nguyên liệu, {u} chọn giúp cháu nhé!`);
      $$('.cell').forEach(c => c.onclick = () => {
        if (c.classList.contains('gone') || got === need.length) return; const id = c.dataset.id;
        if (!need.includes(id)) { soft(); anim(c, 'shake'); say(OLD.includes(id) ? `Ôi, ${nameOf(id).toLowerCase()} thì không nấu được ạ!` : `Món này không cần ${nameOf(id).toLowerCase()} ạ.`); return; }
        c.classList.add('gone'); good(); const k = got++;
        fly(c, $('.pot'), () => { $('#inpot').innerHTML += `<g transform="translate(${46 + k * 42} ${20 + (k % 2) * 6}) scale(.42)" stroke="${INK}" stroke-width="4" stroke-linejoin="round">${ITEMS[id][1]}</g>`; });
        if (got === need.length) { r++; dots(r); joy(); say(`${praise()} ${name} thơm quá, mời cả nhà ăn cơm!`); later(3000, () => r < 3 ? cook() : finish('bep', l, 'Nấu được ba món ngon rồi!')); } else say(`${nameOf(id)}, ${praise().toLowerCase()} Còn ${need.length - got} thứ nữa.`);
      });
    }; cook();
  },
  vuon(l) {
    const kinds = ['dao', 'cuc', 'mai', 'hong'], n = [6, 9, 12][l], only = l ? pick(['dao', 'cuc', 'hong'], 1)[0] : null, need = 10; let ok = 0, last = -1;
    const beds = shuf(Array.from({ length: n }, (_, i) => only ? (i < Math.ceil(n / 3) ? only : pick(kinds.filter(x => x !== only), 1)[0]) : kinds[i % 4]));
    frame('Tưới vườn', 'vit', `<div class="soil fill">${grid(beds.map((f, i) => `<button class="bed" data-i="${i}" data-f="${f}" aria-label="${nameOf(f)}"><svg viewBox="0 0 120 130"><ellipse cx="60" cy="122" rx="44" ry="8" fill="#6b4022"/><path d="M60 122V74" stroke="#2f8a3e" stroke-width="8"/><path d="M60 108C40 108 32 98 30 88C46 88 58 94 60 108zM60 102C80 102 88 92 90 82C74 82 62 88 60 102z" fill="#4faa4b" stroke="${INK}" stroke-width="3"/><g class="hd"><g class="hue" transform="translate(18 0) scale(.84)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">${ITEMS[f][1]}</g></g><g class="drop" fill="#5cc5e8" stroke="${INK}" stroke-width="2"><path d="M40 20q-10 16 0 18q10-2 0-18zM62 8q-10 16 0 18q10-2 0-18zM82 20q-10 16 0 18q10-2 0-18z"/></g></svg></button>`), n === 6 ? 3 : n === 9 ? 3 : (innerWidth > innerHeight ? 6 : 3))}</div>`, need);
    say(only ? `{U} chỉ tưới ${nameOf(only).toLowerCase()} bị héo nhé. Hoa khác để cháu lo!` : 'Hoa nào gục đầu xuống là đang khát nước. {U} chạm vào để tưới nhé!');
    const B = $$('.bed'), wilt = () => {
      const pool = B.filter(b => (!only || b.dataset.f === only) && !b.classList.contains('wilt') && +b.dataset.i !== last), b = pick(pool, 1)[0]; if (b) b.classList.add('wilt');
      if (only && B.filter(x => x.classList.contains('wilt') && x.dataset.f !== only).length < l + 1) pick(B.filter(x => x.dataset.f !== only && !x.classList.contains('wilt')), 1)[0]?.classList.add('wilt');
    };
    later(900, wilt);
    B.forEach(b => b.onclick = () => {
      if (ok >= need) return;
      if (!b.classList.contains('wilt')) { tone(392, 0, .2); anim(b, 'pop'); return; }
      if (only && b.dataset.f !== only) { soft(); anim(b, 'shake'); say(`Đây là ${nameOf(b.dataset.f).toLowerCase()}. Mình tìm ${nameOf(only).toLowerCase()} ạ!`); return; }
      last = +b.dataset.i; b.classList.add('wet'); later(300, () => b.classList.remove('wilt')); later(800, () => b.classList.remove('wet')); good(); dots(++ok);
      if (ok === need) { joy(); say('Cả vườn tươi tốt rồi!'); later(1900, () => finish('vuon', l, 'Khu vườn nở rộ rồi!')); } else { if (ok % 3 === 0) { joy(); say(praise() + ' Hoa tươi lại rồi.'); } later(900, wilt); }
    });
  },
  dinh(l) {
    const who = ['nghe', 'meo', 'ga', 'vit'], f = [294, 392, 494, 587], col = ['#f6c58f', '#ffb3cb', '#a5e0d5', '#ffe58a'], max = 3 + l; let seq = [who.length * Math.random() | 0], pos = 0, busy = true;
    const add = () => { let x; do x = Math.random() * 4 | 0; while (x === seq[seq.length - 1]); seq.push(x); }; add();
    frame('Dàn nhạc', 'meo', `<div class="band">${who.map((w, i) => `<button class="mus" data-i="${i}" style="background:${col[i]}">${chr(w)}<span>${CH[w][0]}</span></button>`).join('')}</div>`, max - 1);
    const M = $$('.mus'), hit = i => { M[i].classList.add('hit'); tone(f[i], 0, .7, 'triangle', .3); later(430, () => M[i].classList.remove('hit')); };
    const play = () => { busy = true; pos = 0; const t = [1000, 900, 780][l]; seq.forEach((x, i) => later(600 + i * t, () => hit(x))); later(600 + seq.length * t, () => { busy = false; say('Đến lượt {u}! Chạm theo đúng thứ tự ạ.', false); }); };
    say('{U} xem ai đánh nhạc trước, ai đánh sau nhé.'); later(2600, play);
    $('#again').onclick = () => { if (!busy) { say('Mình nghe lại nhé.', false); play(); } };
    M.forEach((m, i) => m.onclick = () => {
      if (busy) return; hit(i);
      if (i !== seq[pos]) { busy = true; later(500, soft); say('Mình nghe lại một lần nữa nhé.'); later(2200, play); return; }
      if (++pos < seq.length) return;
      busy = true; dots(seq.length - 1); joy(); 
      if (seq.length >= max) { say('Hay quá! Đúng hết rồi!'); later(2000, () => finish('dinh', l, 'Buổi hoà nhạc thành công rồi!')); } else { add(); say(praise() + ' Thêm một nốt nữa nhé.'); later(2400, play); }
    });
  }
};

/* ---------- Đầu vào: 8 phần, nhân viên ngồi cùng ---------- */
let A = null;
const DOM = { nt: 'Nhận thức', tn: 'Trí nhớ', tt: 'Tính toán', cy: 'Chú ý', gt: 'Giao tiếp', kt: 'Khéo tay' };
const newA = who => ({ who, i: 0, res: {}, sec: {}, mem: shuf([pick(['cachua', 'chuoi', 'carot', 'cam'], 1)[0], pick(['nonla', 'radio', 'xedap', 'amtra'], 1)[0], pick(['meo', 'trau', 'vit', 'buom'], 1)[0], pick(['sen', 'cuc', 'hong'], 1)[0]]) });
const keep = () => { try { window.claude?.hot?.snapshot?.(() => ({ A })); } catch (e) {} };
const put = (d, got, max) => { const r = A.res[d] || (A.res[d] = { g: 0, m: 0 }); r.g += got; r.m += max; };
let t0 = 0;
const next = () => { const id = TASKS[A.i][0]; A.sec[id] = Math.round((Date.now() - t0) / 1000); A.i++; A.i < TASKS.length ? later(500, runTask) : later(500, result); };
function asIntro() {
  frame('Đánh giá đầu vào', 'nghe', `<div class="board fill" style="flex:none"><h2>Dành cho nhân viên</h2><p>Có 8 hoạt động ngắn, nhân viên ngồi cạnh từ đầu đến cuối. Đeo kính, máy trợ thính nếu có. Có thể nghỉ giữa chừng hoặc bỏ qua phần nào cũng được.</p><p>Game không báo đúng hay sai khi đang làm, nên nhân viên đừng nhắc đáp án.</p><label for="who">Tên gọi hoặc mã khách (không bắt buộc)</label><input id="who" autocomplete="off" maxlength="40"><div class="row"><button class="btn go" id="st">Bắt đầu</button></div></div><p class="note">Đây là trò chơi để tham khảo và theo dõi thay đổi, không phải bài kiểm tra y khoa và không dùng để kết luận sa sút trí tuệ. Việc đánh giá do bác sĩ thực hiện.</p>`);
  say('Cháu mời {u} chơi vài trò nhỏ để làm quen nhé. Cứ thong thả ạ!');
  $('#st').onclick = () => { A = newA($('#who').value.trim()); runTask(); };
}
const runTask = () => { keep(); t0 = Date.now(); TASKS[A.i][2](); };
const taskFrame = (body, host = 'nghe') => {
  frame(TASKS[A.i][1], host, body + `<div class="row"><button class="btn sm" id="skip">Bỏ qua phần này</button></div>`, TASKS.length, 'Tạm nghỉ'); dots(A.i);
  $('#skip').onclick = () => { const [id] = TASKS[A.i]; A.sec[id] = 'bỏ qua'; A.i++; A.i < TASKS.length ? runTask() : result(); };
};
// Loạt câu hỏi chọn một đáp án. q: {d, t, html?, o:[{h, ok}]}
const quiz = (qs, host) => {
  let i = 0, got = {}, max = {};
  const ask = () => {
    const q = qs[i], pics = q.o[0].h.includes('<svg');
    taskFrame(`<div class="board fill" ${pics ? '' : 'style="flex:none"'}>${q.html || ''}${pics ? grid(q.o.map((o, k) => `<button class="cell" data-k="${k}">${o.h}</button>`), innerWidth < 560 ? 2 : 4) : `<div class="opts" style="grid-template-columns:repeat(${innerWidth < 560 ? 1 : 2},minmax(0,1fr))">${q.o.map((o, k) => `<button class="btn" data-k="${k}">${o.h}</button>`).join('')}</div>`}</div>`, host);
    say(q.t); let done = false;
    $$('[data-k]').forEach(b => b.onclick = () => { if (done) return; done = true; b.classList.add('sel'); tone(523); max[q.d] = (max[q.d] || 0) + 1; got[q.d] = (got[q.d] || 0) + (q.o[b.dataset.k].ok ? 1 : 0); later(700, () => { if (++i < qs.length) ask(); else { for (const d in max) put(d, got[d], max[d]); say('Cháu cảm ơn {u} ạ!', false); next(); } }); });
  }; ask();
};
const opt = (right, wrong) => shuf([{ h: right, ok: 1 }, ...wrong.map(h => ({ h }))]);
const clock = (h, m) => { const p = (a, r) => `${50 + r * Math.sin(a)} ${50 - r * Math.cos(a)}`, T = Math.PI * 2; return `<svg class="it" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#fff" stroke="${INK}" stroke-width="5"/>${[12, 3, 6, 9].map((n, i) => `<text x="${[50, 85, 50, 15][i]}" y="${[24, 56, 90, 56][i]}" font-size="17" font-weight="800" text-anchor="middle" fill="${INK}">${n}</text>`).join('')}<path d="M50 50L${p((h % 12 + m / 60) / 12 * T, 20)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M50 50L${p(m / 60 * T, 32)}" stroke="#d8432f" stroke-width="4" stroke-linecap="round"/></svg>`; };
const recall = (ids, d, text) => {
  const c = shuf([...ids, ...pick([...FOOD.slice(0, 7), ...OLD, 'ga', 'meo', 'trau', 'dao', 'mai'].filter(x => !ids.includes(x)), 4)]);
  taskFrame(`<div class="board fill">${grid(c.map(x => cell(x)))}</div><button class="btn go" id="ok">Xong ạ</button>`, 'meo'); say(text);
  $$('.cell').forEach(b => b.onclick = () => { const on = b.classList.contains('sel'); if (!on && $$('.cell.sel').length >= 4) { say('Mình chọn đủ 4 hình rồi. Chạm vào hình đã chọn để bỏ ra ạ.'); return; } b.classList.toggle('sel'); tone(on ? 330 : 523, 0, .2); });
  $('#ok').onclick = e => { if (e.currentTarget.disabled) return; e.currentTarget.disabled = true; put(d, $$('.cell.sel').filter(b => ids.includes(b.dataset.id)).length, 4); next(); };
};
const TASKS = [
  ['dh', 'Hôm nay của mình', () => {
    const d = new Date(), D = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'], w = d.getDay(), mo = d.getMonth() + 1, h = d.getHours(), b = h < 11 ? 0 : h < 13 ? 1 : h < 18 ? 2 : 3, B = ['Buổi sáng', 'Buổi trưa', 'Buổi chiều', 'Buổi tối'], y = d.getFullYear();
    const M = k => 'Tháng ' + ((mo - 1 + k) % 12 + 1);
    quiz([{ d: 'nt', t: 'Bây giờ là buổi nào ạ?', o: B.map((x, i) => ({ h: x, ok: i === b })) }, { d: 'nt', t: 'Hôm nay là thứ mấy ạ?', o: opt(D[w], [D[(w + 2) % 7], D[(w + 4) % 7], D[(w + 5) % 7]]) }, { d: 'nt', t: 'Bây giờ là tháng mấy dương lịch ạ?', o: opt(M(0), [M(3), M(6), M(9)]) }, { d: 'nt', t: 'Năm nay là năm bao nhiêu ạ?', o: opt('' + y, ['' + (y - 12), '' + (y - 30), '' + (y + 10)]) }], 'nghe');
  }],
  ['gn', 'Nhớ bốn hình', () => {
    taskFrame(`<div class="board fill">${grid(A.mem.map(x => cell(x).replace('<button', '<div').replace('</button>', '</div>')))}</div><button class="btn go" id="ok">Nhớ rồi ạ</button>`, 'meo');
    say(`{U} nhìn kỹ và nhớ bốn hình này nhé: ${A.mem.map(nameOf).join(', ').toLowerCase()}. Lát nữa cháu sẽ hỏi lại.`);
    $('#ok').onclick = () => recall(A.mem, 'tn', '{U} chọn lại bốn hình vừa xem ạ.');
  }],
  ['tt', 'Tính toán', () => {
    const n = pick([6, 7, 8], 1)[0], a = pick([4, 5, 6], 1)[0], many = (id, k) => `<div class="row" style="gap:6px">${`<span style="width:clamp(58px,10vmin,92px)">${item(id)}</span>`.repeat(k)}</div>`, tr = x => x + '.000 đồng';
    quiz([{ d: 'tt', t: 'Trong sân có bao nhiêu con gà ạ?', html: many('ga', n), o: opt('' + n, ['' + (n - 1), '' + (n + 1), '' + (n + 2)]) },
      { d: 'tt', t: `Có ${a} quả cam, mua thêm 3 quả nữa. Tất cả là mấy quả ạ?`, html: many('cam', a), o: opt('' + (a + 3), ['' + (a + 2), '' + (a + 4), '' + a]) },
      { d: 'tt', t: 'Bó rau giá 15 nghìn. Đưa cô bán hàng 20 nghìn thì được trả lại bao nhiêu ạ?', html: many('hanh', 1), o: opt(tr(5), [tr(10), tr(15), tr(35)]) },
      { d: 'tt', t: 'Mua 2 quả dừa, mỗi quả 12 nghìn. Hết bao nhiêu tiền ạ?', html: many('duatuoi', 2), o: opt(tr(24), [tr(14), tr(12), tr(34)]) }], 'ga');
  }],
  ['cy', 'Tìm hoa sen', () => {
    const c = shuf([...Array(6).fill('sen'), ...Array(18).fill(0).map((_, i) => ['dao', 'hong', 'cuc', 'mai', 'buom'][i % 5])]);
    taskFrame(`<div class="board fill">${grid(c.map(x => cell(x, false)), innerWidth > innerHeight ? 8 : 4)}</div><button class="btn go" id="ok">Tìm hết rồi ạ</button>`, 'vit');
    say('{U} chạm vào tất cả các bông hoa sen giúp cháu ạ. Tìm hết thì bấm nút đỏ.');
    $$('.cell').forEach(b => { b.style.minHeight = '56px'; b.onclick = () => { b.classList.toggle('sel'); tone(523, 0, .2); }; });
    $('#ok').onclick = e => { if (e.currentTarget.disabled) return; e.currentTarget.disabled = true; const s = $$('.cell.sel'), h = s.filter(x => x.dataset.id === 'sen').length; put('cy', Math.max(0, h - (s.length - h)), 6); next(); };
  }],
  ['nb', 'Nhận biết', () => {
    const P = id => item(id) + `<span>${nameOf(id)}</span>`;
    quiz([{ d: 'nt', t: 'Hình nào khác nhóm với ba hình còn lại ạ?', o: opt(P('xedap'), ['cachua', 'chuoi', 'cam'].map(P)) }, { d: 'nt', t: 'Trời nắng ra ngoài thì đội cái gì ạ?', o: opt(P('nonla'), ['dendau', 'choi', 'dienthoai'].map(P)) }, { d: 'nt', t: 'Đồng hồ nào chỉ đúng 3 giờ ạ?', o: opt(clock(3, 0), [clock(12, 15), clock(9, 0), clock(6, 0)]) }, { d: 'nt', t: 'Con nào giúp bác nông dân cày ruộng ạ?', o: opt(P('trau'), ['meo', 'vit', 'buom'].map(P)) }], 'ga');
  }],
  ['gt', 'Trò chuyện', () => {
    const steps = [['trau', 'nonla'], ['ga', 'amtra']]; let i = 0, got = 0;
    const listen = () => {
      const s = steps[i], c = shuf([...s, 'meo', 'dendau', 'hong', 'xedap']); let taps = [];
      taskFrame(`<div class="board fill">${grid(c.map(x => cell(x, false)), 3)}</div>`, 'nghe'); say(`{U} chạm vào ${nameOf(s[0]).toLowerCase()} trước, rồi chạm vào ${nameOf(s[1]).toLowerCase()} ạ.`);
      $$('.cell').forEach(b => b.onclick = () => { if (taps.length > 1 || b.classList.contains('sel')) return; b.classList.add('sel'); tone(523); taps.push(b.dataset.id); if (taps.length === 2) { if (taps[0] === s[0] && taps[1] === s[1]) got++; later(800, () => ++i < 2 ? listen() : talk(0, got)); } });
    };
    const T = [['{U} gọi tên ba thứ này giúp cháu ạ.', `<div class="row">${['dongho', 'ca', 'quat'].map(x => `<span style="width:min(24vw,190px)">${item(x)}</span>`).join('')}</div>`, ['Gọi đúng 0–1 thứ', 'Gọi đúng 2 thứ', 'Gọi đúng cả 3']], ['{U} kể cho cháu nghe trong tranh có những gì ạ?', `<div class="row" style="flex-wrap:nowrap"><span style="width:36vw;max-width:360px">${place('cho')}</span><span style="height:min(26vh,210px)">${chr('ga')}</span><span style="height:min(26vh,210px)">${chr('meo')}</span></div>`, ['Chưa kể được hoặc nói rời rạc', 'Kể vài thứ, câu ngắn', 'Kể rõ ràng, thành câu']]];
    const talk = (k, g) => {
      taskFrame(`<div class="board fill" style="flex:none">${T[k][1]}</div><div class="note"><p style="margin-bottom:10px">Nhân viên nghe và chấm:</p><div class="row">${T[k][2].map((x, p) => `<button class="btn sm" data-p="${p}">${x}</button>`).join('')}</div></div>`, 'nghe'); say(T[k][0]);
      let done = false; $$('[data-p]').forEach(b => b.onclick = () => { if (done) return; done = true; b.classList.add('sel'); g += +b.dataset.p; tone(523); later(400, () => k < 1 ? talk(k + 1, g) : (put('gt', g, 6), next())); });
    };
    listen();
  }],
  ['kt', 'Dẫn bướm về hoa', () => {
    taskFrame(`<div class="board fill"><svg id="trace" viewBox="0 0 900 380"><path id="p0" d="M90 290C190 40 300 40 370 190S540 350 610 190S740 60 810 130" fill="none" stroke="${INK}" stroke-width="78" stroke-linecap="round"/><path d="M90 290C190 40 300 40 370 190S540 350 610 190S740 60 810 130" fill="none" stroke="#cdeef7" stroke-width="68" stroke-linecap="round"/><path id="p1" d="M90 290C190 40 300 40 370 190S540 350 610 190S740 60 810 130" fill="none" stroke="#ffd23f" stroke-width="30" stroke-linecap="round"/><g transform="translate(760 80)">${item('sen').replace('<svg', '<svg width="110" height="110"')}</g><g id="bf"><g transform="translate(-45 -45)">${item('buom').replace('<svg', '<svg width="90" height="90"')}</g></g></svg></div>`, 'vit');
    say('{U} đặt ngón tay lên con bướm, rồi kéo nó đi theo đường về bông hoa ạ.');
    const s = $('#trace'), p = $('#p1'), L = p.getTotalLength(), bf = $('#bf'); let at = 0, inn = 0, out = 0, drag = false, lifts = 0, done = false; p.style.strokeDasharray = L + ' ' + L;
    const draw = () => { const q = p.getPointAtLength(at); bf.setAttribute('transform', `translate(${q.x} ${q.y})`); p.style.strokeDashoffset = L - at; }; draw();
    const pos = e => { const q = s.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(s.getScreenCTM().inverse()); };
    s.onpointerdown = e => { const q = pos(e), b = p.getPointAtLength(at); if (Math.hypot(q.x - b.x, q.y - b.y) < 85) { drag = true; try { s.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); } };
    s.onpointermove = e => {
      if (!drag || done) return; const q = pos(e); let best = 1e9, bl = at; for (let l = at; l <= Math.min(L, at + 90); l += 5) { const b = p.getPointAtLength(l), d = Math.hypot(q.x - b.x, q.y - b.y); if (d < best) { best = d; bl = l; } }
      best <= 36 ? inn++ : out++; if (best < 80) { at = bl; draw(); }
      if (at >= L - 22) { done = true; drag = false; at = L; draw(); good(); joy(); const a = inn / Math.max(1, inn + out); put('kt', (a >= .9 ? 3 : a >= .7 ? 2 : 1) + (lifts <= 1 ? 1 : 0), 4); later(1000, next); }
    };
    s.onpointerup = s.onpointercancel = () => { if (drag && !done) lifts++; drag = false; };
  }],
  ['nl', 'Nhớ lại', () => recall(A.mem, 'tn', 'Lúc đầu cháu cho {u} xem bốn hình. {U} nhớ được những hình nào ạ?')]
];
const pct = d => A.res[d] ? A.res[d].g / A.res[d].m : null;
const sug = p => p == null ? 0 : p >= .85 ? 2 : p >= .55 ? 1 : 0;
function result() {
  keep(); const map = { cho: 'tt', nha: 'tn', da: 'gt', bep: 'nt', vuon: 'cy', dinh: 'tn' }, date = new Date().toLocaleDateString('vi-VN'), sk = TASKS.filter(t => A.sec[t[0]] === 'bỏ qua').map(t => t[1]);
  const val = d => A.res[d] ? `${A.res[d].g}/${A.res[d].m}` : 'Bỏ qua';
  frame('Xong rồi!', 'nghe', `<div class="board fill" style="flex:none"><h2>Kết quả cho nhân viên</h2><p>${A.who ? esc(A.who) + ', ' : ''}ngày ${date}</p><div class="res">${Object.entries(DOM).map(([d, t]) => `<b>${t}</b><div class="tr"><i style="width:${(pct(d) || 0) * 100}%"></i></div><b>${val(d)}</b>`).join('')}</div>${sk.length ? `<p>Đã bỏ qua: ${sk.join(', ')}.</p>` : ''}<p><b>Gợi ý mức chơi:</b> ${Object.entries(map).map(([g, d]) => `${GAMES[g].t} ${LV[sug(pct(d))].toLowerCase()}`).join(', ')}.</p><div class="row"><button class="btn go" id="use">Dùng mức này, vào chơi</button><button class="btn sun" id="cp">Chép kết quả</button><button class="btn" id="re">Làm lượt mới</button></div></div><p class="note">Số điểm chỉ để tham khảo và so với chính người đó ở lần sau. Game chưa được kiểm chứng y khoa. Nếu thấy khác thường hoặc thay đổi nhiều, báo bác sĩ. Kết quả không được lưu lại, nhớ chép ra trước khi thoát.</p>`);
  say('Cháu cảm ơn {u} đã chơi cùng cháu. {U} giỏi lắm ạ!'); win(); petals();
  const txt = `Làng Dịu Êm, ngày ${date}${A.who ? '\nKhách: ' + A.who : ''}\n` + Object.entries(DOM).map(([d, t]) => `${t}: ${val(d)}`).join('\n') + '\n' + TASKS.map(t => `Thời gian ${t[1]}: ${typeof A.sec[t[0]] === 'number' ? A.sec[t[0]] + ' giây' : 'bỏ qua'}`).join('\n') + '\nChỉ để tham khảo, không thay đánh giá của bác sĩ.';
  $('#cp').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(txt); b.textContent = 'Đã chép'; } catch (x) { b.textContent = 'Không chép được, chụp màn hình giúp ạ'; } };
  $('#use').onclick = () => { for (const g in map) S.lv[g] = sug(pct(map[g])); save(); A = null; keep(); home(); }; $('#re').onclick = () => { A = null; asIntro(); };
}
const boot = d => { if (d?.A?.res) A = d.A; home(true); };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
