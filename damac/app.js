// Company details. Fill these in and the contact section and form start using them.
const COMPANY = { phone: '', email: '', address: '' };

// Social pages. Paste each full address between the quotes and its icon becomes a link.
const SOCIAL = { Facebook: '', Instagram: '', YouTube: '', LinkedIn: '', TikTok: '' };

const PROJECTS = [
  { id:'flats', type:'homes', kind:'Homes', name:'Brick terraces', img:'flats', w:1440, h:1080, pos:'50% 25%',
    text:'Balconies shift sideways on alternate floors, so each one has two storeys of air above it and room for real plants. Deep brick piers shade the glass.',
    facts:[['Height','Ground and 10 floors'],['Balconies','2 metres deep'],['Ground floor','Lobby and screened parking'],['Roof','Planted terrace']] },
  { id:'office', type:'offices', kind:'Offices', name:'Stacked offices', img:'office', w:1440, h:1080, pos:'40% 12%',
    text:'Two blocks of offices with a planted open floor between them. The upper block slides forward to shade the plaza, and terracotta fins cut the low sun.',
    facts:[['Lower block','5 floors'],['Garden floor','Shared by all tenants'],['Upper block','7 floors'],['Facade','Terracotta fins']] },
  { id:'houses', type:'homes', kind:'Homes', name:'Courtyard houses', img:'houses', w:1680, h:1050, pos:'50% 60%',
    text:'A pair of houses around one pool and garden. The bedrooms sit in a brick box that reaches out over the living room and keeps it in shade.',
    facts:[['Houses','2'],['Height','2 floors each'],['Shared','Pool and garden'],['Roof','Planted']] },
  { id:'tower', type:'mixed', kind:'Mixed use', name:'River tower', img:'tower', w:2080, h:1170, pos:'70% 50%',
    text:'Two brass-edged blades hold a taller glass spine, the same outline as the company mark. Shops and lobbies fill a three-storey podium facing the embankment.',
    facts:[['Podium','3 floors'],['Blades','28 floors each'],['Spine','40 floors, then the crown'],['Outside','Riverside walk and trees']] }
];

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const scene = (p, lazy) => `<span class="scene" style="--pos:${p.pos}">
  <img class="day" src="./assets/${p.img}-day.webp" alt="${p.name} in daylight" width="${p.w}" height="${p.h}"${lazy ? ' loading="lazy"' : ''}>
  <img class="night" src="./assets/${p.img}-night.webp" alt="${p.name} at night" width="${p.w}" height="${p.h}"${lazy ? ' loading="lazy"' : ''}></span>`;

/* Day and night */
function setLight(v, save) {
  root.dataset.light = v;
  $$('[role=switch]').forEach(b => b.setAttribute('aria-checked', String(v === 'night')));
  $('meta[name=theme-color]').content = v === 'night' ? '#0d1424' : '#eff1f2';
  if (save) try { localStorage.setItem('dh-light', v); } catch (e) {}
}
setLight(root.dataset.light);
document.addEventListener('click', e => {
  if (e.target.closest('[role=switch]')) setLight(root.dataset.light === 'night' ? 'day' : 'night', true);
});

/* Menu drawer */
const drawer = $('#drawer');
$('.menu').addEventListener('click', () => { drawer.classList.remove('out'); drawer.showModal(); });
function shut() {
  if (!drawer.open || drawer.classList.contains('out')) return;
  drawer.classList.add('out');
  setTimeout(() => { drawer.close(); drawer.classList.remove('out'); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 280);
}
drawer.addEventListener('cancel', e => { e.preventDefault(); shut(); });
drawer.addEventListener('click', e => {
  if (e.target === drawer || e.target.closest('.shut')) return shut();
  const a = e.target.closest('a[href^="#"]'), hit = e.target.closest('[data-hit]');
  if (a) { e.preventDefault(); shut(); if (a.dataset.go) setFilter(a.dataset.go); setTimeout(() => { location.hash = ''; location.hash = a.hash; }, 300); }
  if (hit) { drawer.close(); openProject(hit.dataset.hit); }
});
$('#q').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase(), box = $('#found');
  const r = PROJECTS.filter(p => (p.name + ' ' + p.kind + ' ' + p.text).toLowerCase().includes(q));
  box.hidden = !q;
  box.innerHTML = r.length ? r.map(p => `<li><button type="button" data-hit="${p.id}"><img src="./assets/${p.img}-day.webp" alt="" width="72" height="48">${p.name}</button></li>`).join('') : '<li>No project matches. Try homes, offices or tower.</li>';
});

/* Social icons */
const ICON = {
  Facebook: '<path d="M14 21v-7.5h2.6l.4-3H14V8.6c0-.9.3-1.5 1.6-1.5H17V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.3-3.8 3.800v2.400H8.500v3H11V21"/>',
  Instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.7"/><path d="M16.6 7.400h.01"/>',
  YouTube: '<rect x="3" y="6" width="18" height="12" rx="3.5"/><path d="m10.5 9.5 4 2.5-4 2.500z"/>',
  LinkedIn: '<path d="M6 10v8M6 6.500v.01M10.5 18v-8M10.5 13.500c0-2 1.2-3.3 3-3.300s3 1.2 3 3.300V18"/>',
  TikTok: '<path d="M13 4v10.800a3.2 3.2 0 1 1-3.2-3.200M13 4c.3 2.6 2 4.3 4.5 4.5"/>'
};
$$('.social').forEach(u => u.innerHTML = Object.entries(SOCIAL).map(([n, url]) => {
  const svg = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${ICON[n]}</svg>`;
  return `<li>${url ? `<a href="${url}" target="_blank" rel="noopener" aria-label="${n}">${svg}</a>` : `<span title="${n} link to be added"><span class="vh">${n}, link to be added</span>${svg}</span>`}</li>`;
}).join(''));

/* Moving pictures */
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const src = n => `./assets/film/${n}.mp4`;
function play(v) { if (!v.src) v.src = src(v.dataset.clip || 'tower-' + v.dataset.hero); const p = v.play(); if (p) p.catch(() => {}); }
const heroes = $$('[data-hero]');
heroes.forEach(v => v.addEventListener('playing', () => v.classList.add('on'), { once: true }));
let heroSeen = true;
function runHero() { if (still) return; heroes.forEach(v => v.dataset.hero === root.dataset.light && heroSeen ? play(v) : v.pause()); }
new IntersectionObserver(e => { heroSeen = e[0].isIntersecting; runHero(); }).observe($('.hero'));
new MutationObserver(runHero).observe(root, { attributeFilter: ['data-light'] });

const clips = $$('[data-clip]'), pause = $('#pause');
let now = 0, held = still, seen = false;
clips.forEach(v => v.poster = `./assets/film/${v.dataset.clip}.webp`);
function show(i) {
  now = (i + clips.length) % clips.length;
  clips.forEach((v, k) => { v.classList.toggle('on', k === now); if (k !== now) v.pause(); });
  $$('#reel button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.show === clips[now].dataset.clip)));
  run();
}
function run() {
  const v = clips[now]; pause.textContent = held ? 'Play' : 'Pause';
  if (seen && !held) play(v); else v.pause();
}
clips.forEach((v, k) => {
  v.addEventListener('ended', () => { v.currentTime = 0; show(k + 1); });
  v.addEventListener('timeupdate', () => k === now && v.duration && $(`[data-show=${v.dataset.clip}]`).style.setProperty('--p', v.currentTime / v.duration));
});
$('#reel').addEventListener('click', e => { const b = e.target.closest('[data-show]'); if (!b) return; const i = clips.findIndex(v => v.dataset.clip === b.dataset.show); clips[i].currentTime = 0; held = false; show(i); });
pause.addEventListener('click', () => { held = !held; run(); });
new IntersectionObserver(e => { seen = e[0].isIntersecting; run(); }, { threshold: .25 }).observe($('#stage'));
show(0);

/* Projects */
$('#grid').innerHTML = PROJECTS.map(p => `<article class="card ${p.id}" data-type="${p.type}">
  <button type="button" data-open="${p.id}" aria-haspopup="dialog">${scene(p, true)}<span class="cap"><strong>${p.name}</strong><span>${p.kind}</span></span></button></article>`).join('');
$('.filter').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setFilter(b.dataset.f); });
function setFilter(f) {
  $$('.filter button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.f === f)));
  $('#grid').classList.toggle('filtered', f !== 'all');
  $$('.card').forEach(c => c.hidden = f !== 'all' && c.dataset.type !== f);
}
const sheet = $('#sheet');
$('#grid').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openProject(b.dataset.open); });
function openProject(id) {
  const p = PROJECTS.find(x => x.id === id);
  sheet.innerHTML = `<div class="sheet-bar"><button class="light" type="button" role="switch" aria-label="Night view"><span>Day</span><i aria-hidden="true"></i><span>Night</span></button><button type="button" class="close">Close</button></div>
    ${scene(p)}<div class="sheet-body"><div><h2 id="sheet-t">${p.name}</h2><p>${p.text}</p><a class="btn" href="#contact" data-topic="buy" data-project="${p.name}">Ask about this project</a></div>
    <dl>${p.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}<div><dt>Status</dt><dd>Concept design</dd></div></dl></div>`;
  setLight(root.dataset.light); sheet.showModal(); sheet.scrollTop = 0;
}
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.close')) sheet.close(); });

/* Contact */
$('#details').innerHTML = [['Phone', COMPANY.phone, 'tel:'], ['Email', COMPANY.email, 'mailto:'], ['Office', COMPANY.address, '']]
  .map(([k, v, h]) => `<div><dt>${k}</dt><dd>${v ? (h ? `<a href="${h}${v.replace(/\s/g, '')}">${v}</a>` : v) : '<span class="tba">To be added</span>'}</dd></div>`).join('');
const form = $('#form'), status = $('#status');
form.project.insertAdjacentHTML('beforeend', PROJECTS.map(p => `<option>${p.name}</option>`).join(''));
function setTopic(t) {
  $(`[name=topic][value=${t}]`).checked = true;
  $$('[data-for]').forEach(d => d.hidden = d.dataset.for !== t);
}
form.addEventListener('change', e => e.target.name === 'topic' && setTopic(e.target.value));
document.addEventListener('click', e => {
  const a = e.target.closest('[data-topic]'); if (!a) return;
  setTopic(a.dataset.topic); if (a.dataset.project) form.project.value = a.dataset.project;
  if (sheet.open) sheet.close();
});
form.katha.addEventListener('input', () => {
  const k = parseFloat(form.katha.value);
  $('#sft').textContent = k > 0 ? `${(k * 720).toLocaleString('en')} sq ft` : '1 katha is 720 sq ft';
});
form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); status.textContent = ''; });
form.addEventListener('submit', e => {
  e.preventDefault();
  [form.elements.name, form.elements.phone].forEach(f => f.value.trim() ? f.removeAttribute('aria-invalid') : f.setAttribute('aria-invalid', 'true'));
  const first = $('[aria-invalid]', form);
  if (first) { status.textContent = 'Add your name and phone number so we can reply.'; first.focus(); return; }
  if (!COMPANY.email) { status.textContent = 'This preview form is not connected yet, so nothing was sent.'; return; }
  const d = new FormData(form), land = d.get('topic') === 'land';
  const lines = [`Name: ${d.get('name')}`, `Phone: ${d.get('phone')}`, land ? `Plot: ${d.get('location')}, ${d.get('katha')} katha` : `Project: ${d.get('project')}`, '', d.get('message')];
  location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent(land ? 'Land for joint development' : 'Project enquiry')}&body=${encodeURIComponent(lines.join('\n'))}`;
  status.textContent = 'Your email app should open with the enquiry ready to send.';
});
$('#year').textContent = new Date().getFullYear();
