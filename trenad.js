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
