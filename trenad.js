// 5E: huset och närbilderna följer steget man läser. Tjänstebilderna spelas när de syns.
(function () {
  var hus = document.getElementById('phus'); if (!hus) return;
  var KLAR = 6, lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var text = document.getElementById('hustext'), T = text.dataset.t.split('|'), steg = Array.from(document.querySelectorAll('[data-steg]')), nu = 0, vantar;
  function visaKlar(b) { b.pauseAnimations(); b.setCurrentTime(KLAR); }
  function spela(b) { if (lugn) return; b.setCurrentTime(0); b.unpauseAnimations(); }
  document.querySelectorAll('.scenbild').forEach(visaKlar);
  function kolla() {
    vantar = 0; if (!document.getElementById('home').classList.contains('active')) return;
    var linje = innerHeight * (innerWidth <= 1024 ? .72 : .6), n = 1;
    steg.forEach(function (s, i) { if (s.getBoundingClientRect().top <= linje) n = i + 1; });
    if (steg[0].getBoundingClientRect().top > innerHeight) return;            // inte framme än
    if (n === nu) return;
    steg.forEach(function (s, i) { var b = s.querySelector('svg'); s.classList.toggle('nu', i + 1 === n); if (i + 1 === n) spela(b); else visaKlar(b); });
    if (!nu) { hus.getBoundingClientRect(); hus.classList.remove('start'); }
    nu = n; hus.setAttribute('class', 's' + n); text.textContent = n + '. ' + T[n - 1];
  }
  hus.classList.add('start'); steg[0].classList.add('nu'); kolla();
  addEventListener('scroll', function () { if (!vantar) vantar = setTimeout(kolla, 60); }, { passive:true });
  var io = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) spela(e.target); else visaKlar(e.target); }); }, { threshold:.45 });
  document.querySelectorAll('.tjkort .scenbild').forEach(function (b) { io.observe(b); });
})();

// 7A–7C: undersidornas interaktion. Startsidan sköts av 5e.js, bildvisaren är dagens.
(function () {
  var alla = function (q) { return Array.from(document.querySelectorAll(q)); }, lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function spela(b) { if (!lugn) { b.setCurrentTime(0); b.unpauseAnimations(); } }
  function klar(b) { b.pauseAnimations(); b.setCurrentTime(6); }
  // Byt förslag utan att lämna fliken man tittar på
  alla('#utkast a').forEach(function (a) { a.addEventListener('click', function () { a.href = a.getAttribute('href').split('#')[0] + location.hash; }); });
  alla('[data-hopp]').forEach(function (b) { b.onclick = function () { document.getElementById(b.dataset.hopp).scrollIntoView({ behavior:'smooth' }); }; });
  // B: projektlistan visar bilden man pekar på
  alla('[data-visa]').forEach(function (b) { ['mouseenter', 'focus'].forEach(function (h) { b.addEventListener(h, function () {
    alla('[data-bild]').forEach(function (i) { i.classList.toggle('pa', i.dataset.bild === b.dataset.visa); }); }); }); });
  // C: bildband
  alla('.spar').forEach(function (s) {
    var band = s.querySelector('.band'), k = s.querySelectorAll('[data-dra]');
    function lage() { k[0].disabled = band.scrollLeft < 8; k[1].disabled = band.scrollLeft > band.scrollWidth - band.clientWidth - 8; }
    k.forEach(function (b) { b.onclick = function () { band.scrollBy({ left:b.dataset.dra * band.clientWidth * .8, behavior:'smooth' }); }; });
    band.addEventListener('scroll', lage, { passive:true }); k[0].disabled = true;
  });
  // C: fråga till vänster, svar till höger. I mobilen öppnas svaret under frågan.
  var knappar = alla('[data-fraga]'), scen = document.querySelector('.scenen');
  function valj(n, stang) {
    var smal = innerWidth <= 1024;
    knappar.forEach(function (b) {
      var a = document.querySelector('[data-svar="' + b.dataset.fraga + '"]'), pa = b.dataset.fraga === String(n) && !stang, bild = a.querySelector('.scenbild');
      b.setAttribute('aria-expanded', pa); a.hidden = !pa; klar(bild);
      if (smal) b.after(a); else if (a.parentNode !== scen) scen.appendChild(a);
      if (pa) spela(bild);
    });
  }
  knappar.forEach(function (b) { b.onclick = function () { valj(b.dataset.fraga, innerWidth <= 1024 && b.getAttribute('aria-expanded') === 'true'); }; });
  if (knappar.length) { valj(0); var smal = innerWidth <= 1024; addEventListener('resize', function () { if (smal !== innerWidth <= 1024) { smal = !smal; valj(0); } }); }
  // 7D: tjänsten man trycker på visas i huset
  var hus = document.getElementById('phus'), text = document.getElementById('hustext'), lista = document.querySelector('.tjanster'), vald = null, tid;
  function lage(k) { hus.setAttribute('class', (k === 'lagning' ? 's2' : 's4') + ' v-' + k); text.textContent = lista.querySelector('[data-tj="' + k + '"]').dataset.text; }
  function visa(k) {
    clearTimeout(tid);
    if (k === 'lagning') { hus.setAttribute('class', 's1'); tid = setTimeout(function () { lage(k); }, 550); text.textContent = lista.querySelector('[data-tj="lagning"]').dataset.text; return; }
    if (k === 'allt') { hus.setAttribute('class', 's4 v-noll'); hus.getBoundingClientRect(); }
    lage(k);
  }
  function stall() { hus.setAttribute('class', 's4'); text.textContent = '4. ' + text.dataset.t.split('|')[3]; }
  function valjTj(k) {
    vald = k; alla('.tjanster li').forEach(function (l) { var b = l.firstElementChild, pa = b.dataset.tj === k; l.classList.toggle('oppen', pa); b.setAttribute('aria-expanded', pa); });
    if (k) visa(k); else { clearTimeout(tid); stall(); }
  }
  if (lista) {
    alla('[data-tj]').forEach(function (b) { b.onclick = function () { valjTj(vald === b.dataset.tj ? null : b.dataset.tj); }; });
    var v; addEventListener('scroll', function () { clearTimeout(v); v = setTimeout(function () {
      if (!vald || !document.getElementById('home').classList.contains('active')) return;
      if (lista.getBoundingClientRect().top > innerHeight) { var c = hus.getAttribute('class'), x = text.textContent; valjTj(null); if (c.indexOf('v-') < 0) { hus.setAttribute('class', c); text.textContent = x; } }
      else if (hus.getAttribute('class').indexOf('v-') < 0) lage(vald);
    }, 130); }, { passive:true });
  }
})();


// Integritet och statistik. Inget mäts förrän besökaren svarat ja.
// STATISTIK fylls i med kodraden från statistikverktyget. Är id tomt gäller cookievalet bara kartan och ingen statistik skickas.
// Lokalt: lägg till ?stattest i adressen för att prova statistikdelen utan att något skickas.
(function () {
  var STATISTIK = { skript:'', id:'' };
  var lokalt = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), prov = lokalt && /[?&]stattest\b/.test(location.search), pa = !!STATISTIK.id || prov, NYCKEL = 'trenad-cookieval', AR = 365 * 864e5, minne = null;
  var alla = function (q) { return Array.from(document.querySelectorAll(q)); }, ruta = document.getElementById('samtycke'), ko = [], redo = false, sida = '';
  function val() {
    var v = minne; try { v = JSON.parse(localStorage.getItem(NYCKEL)) || minne; } catch (e) {}
    if (!v || !(Date.now() - v.tid < AR)) return null;      // fråga igen efter 12 månader
    return v;
  }
  function svar() { var v = val(); return v && v.statistik ? 'ja' : 'nej'; }
  function maFraga() { var v = val(); return !v || (pa && typeof v.statistik !== 'boolean'); }   // ny kategori kräver nytt svar
  function skicka(namn, data) {
    if (!pa || svar() !== 'ja') return;
    if (lokalt) { console.info('[statistik]', namn, data || ''); (window.statistikLogg = window.statistikLogg || []).push([namn, data]); return; }
    if (!redo) { ko.push([namn, data]); return; }
    if (namn === 'sidvisning') umami.track(function (p) { return Object.assign({}, p, { url:data.sida, title:data.sida }); });
    else umami.track(namn, data);
  }
  window.trenadMat = skicka;
  function starta() {
    if (!STATISTIK.id || lokalt || document.getElementById('stat-skript')) return;
    var s = document.createElement('script'); s.id = 'stat-skript'; s.defer = true; s.src = STATISTIK.skript;
    s.dataset.websiteId = STATISTIK.id; s.dataset.autoTrack = 'false'; s.dataset.excludeSearch = 'true'; s.dataset.excludeHash = 'true';
    s.onload = function () { redo = true; ko.splice(0).forEach(function (h) { skicka(h[0], h[1]); }); }; document.head.appendChild(s);
  }
  alla('[data-stat]').forEach(function (e) { e.hidden = !pa; });
  var stat = document.getElementById('sam-statistik'), karta = document.getElementById('sam-karta'), visa = document.getElementById('sam-visa'), detaljer = document.getElementById('sam-detaljer');
  function oppnaDetaljer(o) { detaljer.hidden = !o; visa.setAttribute('aria-expanded', o); visa.textContent = o ? 'Spara mina val' : 'Visa detaljer'; }
  function spara(s, k) {
    var fore = svar(); minne = { karta:k, tid:Date.now() }; if (pa) minne.statistik = s;
    try { localStorage.setItem(NYCKEL, JSON.stringify(minne)); } catch (e) {}
    ruta.hidden = true; oppnaDetaljer(false);
    if (pa && s && fore !== 'ja') { starta(); sida = ''; nySida(); }
    if (k) kollaKarta(); else gomKarta();
  }
  alla('[data-val]').forEach(function (b) { b.addEventListener('click', function () { var ja = b.dataset.val === 'ja'; spara(ja, ja); }); });
  visa.addEventListener('click', function () { if (detaljer.hidden) oppnaDetaljer(true); else spara(stat.checked, karta.checked); });
  alla('[data-cookieval]').forEach(function (b) { b.addEventListener('click', function () {
    var v = val() || {}; stat.checked = !!v.statistik; karta.checked = !!v.karta; oppnaDetaljer(true); ruta.hidden = false; document.getElementById('sam-rubrik').focus();
  }); });
  if (svar() === 'ja') starta();
  if (maFraga()) ruta.hidden = false;

  // Vilka sidor som visas
  function nySida() {
    var p = document.querySelector('.page.active'); if (!p || p.id === sida) return; sida = p.id;
    if (sida === 'priskalkyl') pkHamtaPriser();
    kollaKarta();
    skicka('sidvisning', { sida:'/' + (sida === 'home' ? '' : sida === 'blog' ? 'tips' : sida) });
  }
  var ob = new MutationObserver(nySida); alla('.page').forEach(function (p) { ob.observe(p, { attributes:true, attributeFilter:['class'] }); });

  // Vad som används. Aldrig fritext eller kontaktuppgifter, och priset bara som intervall.
  function efter(namn, gor) { var f = window[namn]; window[namn] = function () { var r = f.apply(this, arguments); try { gor.apply(null, arguments); } catch (e) {} return r; }; }
  function spann(kr) { var g = [10000, 25000, 50000, 100000, 200000]; for (var i = 0; i < g.length; i++) if (kr < g[i]) return i ? g[i - 1] / 1000 + '–' + g[i] / 1000 + ' tkr' : 'under 10 tkr'; return 'över 200 tkr'; }
  var typ = function () { return pkType === 'ute' ? 'utvändigt' : 'invändigt'; }, langst = 0;
  efter('pkReset', function () { langst = 0; });
  efter('pkNext', function (steg) {
    if (steg <= langst) return; langst = steg;
    if (steg < 6) skicka('kalkyl steg ' + steg, { typ:typ() });
    else skicka('kalkyl pris visat', { typ:typ(), pris:spann(parseInt(document.getElementById('pk-final').textContent.replace(/\D/g, ''), 10) || 0) });
  });
  efter('pkShowOffert', function () { skicka('kalkyl vill ha offert', { typ:typ() }); });
  efter('openProjectGallery', function (k) { skicka('projekt öppnat', { projekt:galleries[k || 'ekero'].title }); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tj],.ta summary,a[href^="tel:"],a[href^="mailto:"]'); if (!t) return;
    if (t.dataset.tj) { if (t.getAttribute('aria-expanded') === 'true') skicka('tjänst vald', { tjanst:t.textContent.replace(/^[a-z_]+/, '').trim() }); }
    else if (t.tagName === 'SUMMARY') { if (!t.parentNode.open) skicka('fråga öppnad', { fraga:t.textContent }); }
    else skicka(t.href.indexOf('tel:') ? 'mejl klickad' : 'telefon klickad');
  });
  addEventListener('load', function () {
    if (!window.emailjs) return; var f = emailjs.send, INTERN = 'template_3tav39i';
    emailjs.send = function (tj, mall, d) { return f.apply(emailjs, arguments).then(function (r) { if (mall === INTERN && !(d && d.source === 'Mejlad uträkning')) skicka('förfrågan skickad', { fran:d && d.source || 'okänt' }); return r; }); };
  });

  // Kartan hämtas först när besökaren ber om den
  var kartval = document.querySelector('.kartval'), ram = null;
  function visaKarta() {
    if (ram) return; ram = document.createElement('iframe'); ram.src = kartval.dataset.karta; ram.title = 'Karta till Trenad Nordic Måleri'; ram.allowFullscreen = true; ram.referrerPolicy = 'strict-origin-when-cross-origin';
    ram.style.cssText = 'border:0;width:100%;height:100%;filter:grayscale(80%) invert(92%) contrast(83%)'; kartval.replaceWith(ram);
  }
  function gomKarta() { if (ram) { ram.replaceWith(kartval); ram = null; } }
  function kollaKarta() { if ((val() || {}).karta && document.getElementById('contact').classList.contains('active')) visaKarta(); }
  kartval.querySelector('button').onclick = visaKarta;
  var ar = document.getElementById('ar'); if (ar) ar.textContent = new Date().getFullYear();
  nySida();
})();
