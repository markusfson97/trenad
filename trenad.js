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


// Mejlen från hemsidan: ett lugnt till kunden, ett snabbläst till Trenad.
// Byggda med tabeller och inline-stil så att de ser rätt ut i Outlook, Gmail och telefonen. Ersätter de gamla mallarna i index.html.
(function () {
  // Typsnittet sätts en gång ytterst (ärvs) och i <style> för Outlook, så att stora jobb ryms i EmailJS gräns på cirka 50 kB.
  var F = '', FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;", M = '#14181d', G = '#5b6470', L = '#e6e9ed', O = '#f39200';
  var TEL = '076-228 45 24', TELL = 'tel:+46762284524', POST = 'info@trenad.se', BAS = location.origin + location.pathname.replace(/[^/]*$/, '');
  var esc = _emailEsc, finns = function (v) { return v && String(v).trim() && v !== 'Ej angett' && v !== '(inget meddelande)'; };
  var kr = function (n) { return Math.round(n).toLocaleString('sv-SE').replace(/\s/g, '&nbsp;') + '&nbsp;kr'; };
  var tel = function (t) { return 'tel:' + String(t).replace(/[^+\d]/g, ''); };
  var tabell = function (inre, stil) { return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="' + (stil || '') + '">' + inre + '</table>'; };
  var rubrik = function (t) { return '<div style="' + F + 'color:' + M + ';font-size:18px;font-weight:700;line-height:1.3;margin:0 0 10px;">' + t + '</div>'; };
  var text = function (t, stil) { return '<div style="' + F + 'color:' + M + ';font-size:16px;line-height:1.55;' + (stil || '') + '">' + t + '</div>'; };
  var del = function (inre) { return tabell('<tr><td style="padding:26px 0 0;"><div style="border-top:1px solid ' + L + ';font-size:0;line-height:0;">&nbsp;</div></td></tr><tr><td style="padding:22px 0 0;">' + inre + '</td></tr>'); };
  function knapp(href, t, fylld) {
    return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 8px 0;"><tr><td bgcolor="' + (fylld ? O : '#ffffff') + '" style="border-radius:10px;border:1px solid ' + (fylld ? O : '#c5cbd3') + ';"><a href="' + href + '" style="' + F + 'display:inline-block;padding:12px 20px;color:' + (fylld ? '#120a00' : M) + ';font-size:16px;font-weight:700;text-decoration:none;">' + t + '</a></td></tr></table>';
  }
  function rad(a, b, s) {
    s = s || {}; var st = F + 'padding:' + (s.pad || '7px 0') + ';font-size:' + (s.stor || 15) + 'px;line-height:1.4;vertical-align:top;' + (s.linje ? 'border-top:1px solid ' + L + ';' : '');
    return '<tr><td style="' + st + 'color:' + (s.farg || s.a || G) + ';font-weight:' + (s.av || 400) + ';">' + a + '</td><td align="right" style="' + st + 'padding-left:14px;color:' + (s.farg || M) + ';font-weight:' + (s.bv || 600) + ';' + (s.bryt ? '' : 'white-space:nowrap;') + '">' + b + '</td></tr>';
  }
  function skal(o) {
    return ('<!DOCTYPE html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>' + o.titel + '</title><style>td,div,a,span{' + FONT + '}@media(max-width:480px){.m{padding-left:20px!important;padding-right:20px!important}.y{padding:0!important}}</style></head>'
      + '<body style="' + FONT + 'margin:0;padding:0;background:#eef0f3;-webkit-text-size-adjust:100%;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;">' + o.forhand + '</div>'
      + tabell('<tr><td class="y" align="center" style="' + FONT + 'padding:28px 12px;">' + '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;">'
        + '<tr><td class="m" bgcolor="#050608" style="padding:' + (o.intern ? '14px' : '20px') + ' 32px;border-bottom:4px solid ' + O + ';">' + tabell('<tr><td><img src="' + BAS + 'mejl-logo.png" width="' + (o.intern ? 104 : 136) + '" alt="Trenad Nordic Måleri" style="display:block;border:0;' + F + 'color:#ffffff;font-size:18px;font-weight:700;"></td>' + (o.hoger ? '<td align="right" style="' + F + 'color:#cfd4db;font-size:14px;line-height:1.4;">' + o.hoger + '</td>' : '') + '</tr>') + '</td></tr>'
        + '<tr><td class="m" style="padding:30px 32px 34px;">' + o.inre + '</td></tr>'
        + '<tr><td class="m" bgcolor="#f6f7f9" style="' + F + 'padding:18px 32px;color:' + G + ';font-size:13px;line-height:1.6;">' + (o.fot || 'Trenad Nordic Måleri AB, org.nr 556864-1707<br>Hemvärnsgatan 17, 171 54 Solna') + '</td></tr></table>' + '</td></tr>', 'background:#eef0f3;') + '</body></html>').replace(/\n\s*/g, '');
  }
  var topp = function (h, t) { return '<div style="' + F + 'color:' + M + ';font-size:26px;font-weight:800;line-height:1.2;letter-spacing:-.4px;">' + h + '</div>' + (t ? text(t, 'margin-top:10px;color:#39424d;') : ''); };

  // ---------- uträkningen, samma belopp som kunden ser i kalkylen (inkl. moms) ----------
  function data() {
    try { pkCalc(); } catch (e) {}
    var r = { inne:pkType === 'inne', grupper:[], tapet:false }, sum = 0, tim = 0, skick = { bra:'Fräscha upp', slitet:'Slitet' };
    function grupp(namn, rum, ytor) {
      var g = { namn:namn, rader:[] };
      ytor.forEach(function (s) {
        var d = surfaceData[s]; if (!d) return; var k = rum ? rum + '-' + s : s, antal = pkValues[k] != null ? pkValues[k] : d.defaultVal, c = pkGetSurfCond(rum, s);
        var p = pkComputeSurface(s, antal, c, rum); if (!p) return; var kost = p.laborCost || p.cost, h = hoursPerUnit[s] || 0, extra = 0;
        if (rum && s === 'tapetsering' && d.tapetHours) { h = d.tapetHours[pkRoomTapetType[rum] || 'easyup'] || h; extra = PRISREGLER.tapetFastTimmar; r.tapet = true; }
        sum += kost; tim += h * antal * (condTimeMult[c] || 1) + extra;
        g.rader.push({ namn:p.label.replace(/ \((in|ut)vändigt\)/, ''), antal:antal + '&nbsp;' + d.unit, skick:skick[c] || 'Normal', kr:pkInkl(kost), moment:(p.moments || []).map(function (m) { return m.name; }) });
      });
      g.kr = g.rader.reduce(function (a, b) { return a + b.kr; }, 0); if (g.rader.length) r.grupper.push(g);
    }
    if (r.inne) pkRooms.forEach(function (x) { grupp((roomMeta[x] || { label:x }).label, x, pkRoomSurfaces[x] || []); }); else grupp('Utvändigt', null, pkSurfaces);
    var et = sum > 0 ? (tim > PRISREGLER.etableringGrans ? PRISREGLER.etableringStor : PRISREGLER.etablering) : 0;
    r.arbeteEx = Math.round(sum + et); r.materialEx = Math.round(r.arbeteEx * PRISREGLER.material);
    r.arbete = pkInkl(r.arbeteEx); r.total = pkInkl(r.arbeteEx + r.materialEx); r.material = r.total - r.arbete;
    r.etablering = r.arbete - r.grupper.reduce(function (a, g) { return a + g.kr; }, 0);
    r.medRot = !!(document.getElementById('pk-rot') || {}).checked; r.rot = r.medRot ? Math.min(Math.round(r.arbete * PRISREGLER.rot), PRISREGLER.rotMax) : 0; r.slut = r.total - r.rot;
    var dag = Math.max(1, Math.ceil(tim / PRISREGLER.timmarPerDag)); r.dagar = tim > 0 ? dag + '–' + (dag + 1) + ' dagar' : '';
    r.typ = r.inne ? 'Invändig målning' : 'Utvändig målning'; r.fasad = !r.inne && pkFacade ? { tra:'Träfasad', puts:'Putsad fasad' }[pkFacade] || 'Tegelfasad' : '';
    return r;
  }
  function summa(r) {
    return tabell(rad('Arbete', kr(r.arbete)) + rad('Material', kr(r.material)) + rad('Totalt före ROT', kr(r.total), { linje:1, a:M, av:600, bv:700 }) + (r.medRot ? rad('ROT-avdrag', '−' + kr(r.rot), { farg:'#137a43' }) : '') + rad(r.medRot ? 'Pris efter ROT' : 'Uppskattat pris', kr(r.slut), { linje:1, a:M, av:700, bv:800, stor:18, pad:'11px 0 0' }));
  }
  function prisruta(r) {
    return tabell('<tr><td bgcolor="#fff4e2" style="border-left:4px solid ' + O + ';padding:18px 20px;"><div style="' + F + 'color:' + G + ';font-size:15px;line-height:1.4;">Uppskattat pris' + (r.medRot ? ' efter ROT-avdrag' : '') + '</div><div style="' + F + 'color:' + M + ';font-size:34px;font-weight:800;line-height:1.15;letter-spacing:-.8px;">' + kr(r.slut) + '</div><div style="' + F + 'color:' + G + ';font-size:14px;line-height:1.4;margin-top:3px;">Inklusive moms</div></td></tr>');
  }

  // Kundens uträkning
  window.buildCalcMailHtml = function () {
    var r = data(); if (!r.grupper.length) return '';
    return rubrik('Din uträkning') + prisruta(r) + tabell('<tr><td style="padding:16px 0 0;">' + tabell(r.grupper.map(function (g, i) {
        return '<tr><td colspan="2" style="' + F + 'padding:' + (i ? 16 : 4) + 'px 0 2px;color:' + M + ';font-size:16px;font-weight:700;">' + g.namn + (r.fasad ? ', ' + r.fasad.toLowerCase() : '') + '</td></tr>' + g.rader.map(function (x) { return rad(x.namn, x.antal + ', ' + x.skick.toLowerCase(), { bv:400, pad:'4px 0', bryt:1 }); }).join('');
      }).join('')) + '</td></tr><tr><td style="padding:16px 0 0;">' + summa(r) + '</td></tr>')
      + text('Det här är en uppskattning och inget bindande pris. Priset kan ändras när vi sett ytorna.' + (r.tapet ? ' Tapet ingår inte.' : ''), 'font-size:14px;color:' + G + ';margin-top:14px;');
  };
  var kontakt = del(rubrik('Har du frågor?') + text('Ring eller mejla oss så hjälper vi dig.', 'margin-bottom:14px;') + knapp(TELL, 'Ring ' + TEL, true) + knapp('mailto:' + POST, 'Mejla oss'));
  var halsning = text('Vänliga hälsningar<br><strong>Trenad Nordic Måleri</strong>', 'margin-top:22px;');
  function steg(lista) {
    return tabell(lista.map(function (t, i) { return '<tr><td width="40" style="padding:6px 0;vertical-align:top;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="28" height="28" align="center" bgcolor="' + O + '" style="' + F + 'border-radius:14px;color:#120a00;font-size:15px;font-weight:800;line-height:28px;">' + (i + 1) + '</td></tr></table></td><td style="' + F + 'padding:8px 0;color:' + M + ';font-size:16px;line-height:1.5;">' + t + '</td></tr>'; }).join(''));
  }
  window.buildCustomerEmailHtml = function (d) {
    var fraga = d.source === 'Kontaktformulär', namn = finns(d.name) ? esc(String(d.name).trim().split(/\s+/)[0]) : '';
    var s = ['Vi går igenom ' + (fraga ? 'ditt meddelande' : 'din förfrågan') + ' och kontaktar dig inom <strong>24 timmar</strong>.'];
    if (d.hembesok === 'Ja') s.push('Vi bokar en tid för ditt kostnadsfria hembesök.');
    if (!fraga) s.push('Du får en skriftlig offert med fast pris när vi pratats vid.');
    return skal({ titel:'Tack för din förfrågan', forhand:'Vi kontaktar dig inom 24 timmar.', inre:
      topp('Tack' + (namn ? ', ' + namn : '') + '!', fraga ? 'Vi har fått ditt meddelande.' : d.source === 'Priskalkyl' ? 'Vi har fått din förfrågan och din uträkning från priskalkylen.' : 'Vi har fått din offertförfrågan.')
      + del(s.length > 1 ? rubrik('Det här händer nu') + steg(s) : text(s[0]))
      + (d.calcHtml ? del(d.calcHtml) : '') + (finns(d.message) ? del(rubrik('Ditt meddelande') + text(esc(d.message), 'color:#39424d;')) : '') + kontakt + halsning });
  };
  // Mejlad uträkning, utan förfrågan
  window.trenadMejladUtrakning = function () {
    return skal({ titel:'Din uträkning', forhand:'Spara den och hör av dig när du vill.', inre:
      topp('Här är din uträkning', 'Du bad om den på vår hemsida. Du har inte förbundit dig till något. Vi hör av oss om några dagar för att se om du har frågor.')
      + del(buildCalcMailHtml()) + del(rubrik('Vill du ha ett fast pris?') + text('Vi kommer gärna förbi och tittar på jobbet. Hembesöket är kostnadsfritt.', 'margin-bottom:14px;') + knapp(BAS + '#offert', 'Boka hembesök', true) + knapp(TELL, 'Ring ' + TEL)) + halsning,
      fot:'Vill du inte att vi hör av oss? Mejla <a href="mailto:' + POST + '?subject=Nej%20tack" style="color:' + G + ';">' + POST + '</a> och skriv nej tack, så kontaktar vi dig inte mer.<br><br>Trenad Nordic Måleri AB, org.nr 556864-1707<br>Hemvärnsgatan 17, 171 54 Solna' });
  };

  // ---------- mejlet till Trenad: vem, vad, hur mycket och knappar först ----------
  window.buildInternalCalcHtml = function (kort) {
    var r = data();
    return rubrik('Uträkning') + text([r.typ, r.fasad, r.dagar && 'cirka ' + r.dagar, r.medRot ? 'med ROT' : 'utan ROT'].filter(Boolean).join(', '), 'font-size:15px;color:' + G + ';margin-top:-6px;')
      + r.grupper.map(function (g) {
        return tabell(rad(g.namn, kr(g.kr), { a:M, av:700, bv:700, stor:16, pad:'16px 0 6px' }) + g.rader.map(function (x) {
          return rad('<span style="color:' + M + ';font-weight:600;">' + x.namn + '</span>, ' + x.antal + ', ' + (x.skick === 'Slitet' ? '<strong style="color:#a84300;">slitet</strong>' : x.skick.toLowerCase()) + (!kort && x.moment.length ? '<br><span style="font-size:13px;">' + x.moment.join(', ') + '</span>' : ''), kr(x.kr), { linje:1, bv:400 });
        }).join(''));
      }).join('') + tabell(rad('Etablering, transport och städning', kr(r.etablering), { a:M, av:700, bv:700, pad:'16px 0', bryt:0 })) + summa(r)
      + tabell('<tr><td style="padding:14px 0 0;"><div style="' + F + 'background:#eef0f3;padding:11px 14px;color:' + M + ';font-size:14px;line-height:1.5;">Alla belopp ovan är <strong>inklusive moms</strong>.<br>Exklusive moms: arbete ' + kr(r.arbeteEx) + ', material ' + kr(r.materialEx) + '.</div></td></tr>');
  };
  window.buildInternalEmailHtml = function (d) {
    var mejlad = d.source === 'Mejlad uträkning', fran = { 'Priskalkyl':'Priskalkylen', 'Offertformulär':'Offertformuläret', 'Kontaktformulär':'Kontaktformuläret', 'Mejlad uträkning':'Priskalkylen' }[d.source] || 'Hemsidan';
    var namn = finns(d.name) ? esc(d.name) : '', harTel = finns(d.phone), harPost = finns(d.email), harAdr = finns(d.address);
    var amne = mejlad ? 'Din uträkning från Trenad' : 'Svar på din förfrågan till Trenad', titel = mejlad ? 'Kund som mejlat sig uträkningen' : d.source === 'Kontaktformulär' ? 'Nytt meddelande' : 'Ny offertförfrågan';
    var faktum = function (a, b) { return '<tr><td width="96" style="' + F + 'padding:7px 12px 7px 0;color:' + G + ';font-size:15px;line-height:1.4;vertical-align:top;">' + a + '</td><td style="' + F + 'padding:7px 0;color:' + M + ';font-size:16px;font-weight:600;line-height:1.4;word-break:break-word;">' + b + '</td></tr>'; };
    var lank = function (h, t) { return '<a href="' + h + '" style="color:' + M + ';">' + t + '</a>'; }, karta = 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(d.address || '');
    var svar = 'mailto:' + esc(d.email) + '?subject=' + encodeURIComponent(amne) + '&amp;body=' + encodeURIComponent('Hej' + (namn ? ' ' + String(d.name).trim().split(/\s+/)[0] : '') + '!\n\n');
    var inre = '<div style="' + F + 'color:' + G + ';font-size:15px;line-height:1.4;">' + titel + '</div>' + tabell('<tr><td style="' + F + 'color:' + M + ';font-size:26px;font-weight:800;line-height:1.2;letter-spacing:-.4px;vertical-align:bottom;word-break:break-word;">' + (namn || (harPost ? esc(d.email) : 'Namn saknas')) + '</td>' + (d.finalPrice ? '<td align="right" style="' + F + 'color:' + M + ';font-size:26px;font-weight:800;line-height:1.2;letter-spacing:-.4px;white-space:nowrap;padding-left:14px;vertical-align:bottom;">' + esc(d.finalPrice).replace(/\s/g, '&nbsp;') + '</td>' : '') + '</tr>')
      + (d.hembesok === 'Ja' ? tabell('<tr><td style="padding:14px 0 0;"><div style="' + F + 'background:#e3f4fd;border-left:4px solid #009fe3;padding:11px 14px;color:' + M + ';font-size:16px;font-weight:700;">Vill ha hembesök</div></td></tr>') : '')
      + '<div style="padding:18px 0 6px;">' + (harTel ? knapp(tel(d.phone), 'Ring', true) : '') + (harPost ? knapp(svar, 'Svara', !harTel) : '') + (harAdr ? knapp(karta, 'Karta') : '') + '</div>'
      + tabell((harTel ? faktum('Telefon', lank(tel(d.phone), esc(d.phone))) : faktum('Telefon', '<span style="font-weight:400;color:' + G + ';">Ej angett</span>')) + (harPost ? faktum('E-post', lank('mailto:' + esc(d.email), esc(d.email))) : '') + (harAdr ? faktum('Adress', lank(karta, esc(d.address))) : ''))
      + (finns(d.message) ? del(rubrik(mejlad ? 'Att tänka på' : 'Kundens meddelande') + text(esc(d.message))) : '');
    var kalk = d.calcHtml ? del(d.calcHtml.length > 26000 ? buildInternalCalcHtml(true) : d.calcHtml) : ''   // mycket stora jobb: utan arbetsmoment
     , bilder = d.images || [], uppe = bilder.filter(function (b) { return b.url; }), kvar = bilder.filter(function (b) { return !b.url && b.data; });
    var fit = kvar.length ? pkFitImagesForEmail(kvar, inre.length + kalk.length + 9000) : { images:[], droppedCount:0 }, visa = uppe.concat(fit.images), rader = '';
    for (var i = 0; i < visa.length; i += 2) rader += '<tr>' + [visa[i], visa[i + 1]].map(function (b, n) { return '<td width="50%" style="padding:0 ' + (n ? '0 10px 5px' : '5px 10px 0') + ';vertical-align:top;">' + (b ? '<a href="' + esc(b.url || b.data) + '"><img src="' + esc(b.url || b.data) + '" width="263" alt="' + esc(b.name || 'Bild från kunden') + '" style="display:block;width:100%;height:auto;border:0;"></a>' : '&nbsp;') + '</td>'; }).join('') + '</tr>';
    var bildDel = bilder.length ? del(rubrik('Bilder från kunden (' + bilder.length + ')') + (rader ? text('Tryck på en bild för att se den större. Spara dem du behöver, de raderas efter 180 dagar.', 'font-size:14px;color:' + G + ';margin:-6px 0 12px;') + tabell(rader) : '') + (fit.droppedCount ? text(fit.droppedCount + (fit.droppedCount > 1 ? ' bilder' : ' bild') + ' kunde inte skickas med. Be kunden mejla ' + (fit.droppedCount > 1 ? 'dem.' : 'den.'), 'font-size:15px;color:#a84300;') : '')) : '';
    return skal({ intern:true, titel:titel, forhand:[d.finalPrice && esc(d.finalPrice), harTel && esc(d.phone), harAdr && esc(d.address)].filter(Boolean).join(', ') || 'Från hemsidan', hoger:fran + '<br>' + new Date().toLocaleString('sv-SE', { day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' }), inre:inre + bildDel + kalk, fot:'Skickat från formuläret på hemsidan.' });
  };
})();


// Mobilen: menyn stängs när man trycker utanför och kalkylen börjar alltid överst i nästa steg.
(function () {
  var smal = matchMedia('(max-width:768px)'), meny = document.getElementById('mobileMenu'), kalkyl = document.getElementById('priskalkyl');
  var knapp = document.querySelector('header button[onclick="toggleMobileMenu()"].lg\\:hidden'), ikon = knapp.querySelector('span');
  function menylage() {
    var o = meny.classList.contains('open'); ikon.textContent = o ? 'close' : 'menu'; knapp.setAttribute('aria-expanded', o); knapp.setAttribute('aria-label', o ? 'Stäng menyn' : 'Öppna menyn');
    document.documentElement.classList.toggle('meny-oppen', o);
  }
  new MutationObserver(menylage).observe(meny, { attributes:true, attributeFilter:['class'] });
  document.querySelectorAll('.page').forEach(function (p) { new MutationObserver(function () { if (p.classList.contains('active') && smal.matches) scrollTo({ top:0, behavior:'instant' }); }).observe(p, { attributes:true, attributeFilter:['class'] }); });
  document.addEventListener('click', function (e) { if (meny.classList.contains('open') && !meny.contains(e.target) && !knapp.contains(e.target)) toggleMobileMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && meny.classList.contains('open')) { toggleMobileMenu(); knapp.focus(); } });
  kalkyl.dataset.steg = 1;
  var nasta = window.pkNext; window.pkNext = function (steg) {
    var r = nasta.apply(this, arguments); kalkyl.dataset.steg = steg;
    if (smal.matches) scrollTo({ top:0, behavior:'instant' });
    return r;
  };
  var om = window.pkReset; window.pkReset = function () { kalkyl.dataset.steg = 1; return om.apply(this, arguments); };
  menylage();
})();
