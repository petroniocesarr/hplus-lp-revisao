/* Hplus Hotelaria · LP Diagnóstico gratuito
   Efeitos ligados por atributos data-* (padrão do Kit_Site_Premium do Studio):
   data-split · data-words · data-fade · data-stagger · data-count · data-img-reveal
   data-parallax · data-marquee · data-magnetic · data-marks · data-steps · data-carousel */
(function () {
  'use strict';

  var html = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var cfg = window.HPLUS || {};
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var animate = hasGsap && !reduced;
  var lenis = null;
  window.dataLayer = window.dataLayer || [];

  function track(event, data) {
    var o = { event: event };
    for (var k in data) o[k] = data[k];
    window.dataLayer.push(o);
  }

  /* ---------- UTMs: as da visita; sem elas, as padrão da página ---------- */
  var UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  var utms = (function () {
    var q = new URLSearchParams(location.search), o = {}, n = 0;
    UTM.forEach(function (k) { var v = q.get(k); if (v) { o[k] = v; n++; } });
    try {
      if (n) sessionStorage.setItem('hplus_utm', JSON.stringify(o));
      else o = JSON.parse(sessionStorage.getItem('hplus_utm')) || {};
    } catch (e) {}
    return Object.keys(o).length ? o : (cfg.utmPadrao || {});
  })();

  /* ---------- WhatsApp ---------- */
  var waUrl = 'https://wa.me/' + (cfg.whatsapp || '') + '?text=' + encodeURIComponent(cfg.mensagem || '') +
    UTM.map(function (k) { return utms[k] ? '&' + k + '=' + encodeURIComponent(utms[k]) : ''; }).join('');
  $$('[data-whatsapp]').forEach(function (a) {
    a.href = waUrl;
    a.addEventListener('click', function () { track('whatsapp_click', { origem: a.dataset.origem || '' }); });
  });

  /* ---------- vídeo do topo: arquivo leve no celular ---------- */
  var heroVideo = $('[data-hero-video]');
  if (heroVideo) {
    var small = window.matchMedia('(max-width: 760px)').matches;
    heroVideo.src = small ? heroVideo.dataset.srcMobile : heroVideo.dataset.srcDesktop;
    var p = heroVideo.play();
    if (p && p.catch) p.catch(function () {});
  }
  /* vídeos de fundo só tocam quando estão na tela */
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else v.pause();
      });
    }, { rootMargin: '200px 0px' });
    $$('[data-autoplay]').forEach(function (v) { vio.observe(v); });
  }

  /* ---------- marcadores de canto ---------- */
  $$('[data-marks]').forEach(function (el) {
    ['tl', 'tr', 'bl', 'br'].forEach(function (c) {
      var i = document.createElement('i'); i.className = 'mk mk--' + c; i.setAttribute('aria-hidden', 'true'); el.appendChild(i);
    });
  });

  /* ---------- torre dos 4 passos (SVG isométrico) ---------- */
  var tower = $('[data-tower]');
  var floors = [];
  if (tower) {
    var NS = 'http://www.w3.org/2000/svg';
    var mk = function (tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      parent.appendChild(n); return n;
    };
    var cx = 200, hw = 150, hh = 50, th = 36, stepY = 128, base = 470;
    for (var n = 1; n <= 4; n++) {
      var y = base - (n - 1) * stepY;
      var g = mk('g', { 'class': 'floor' }, tower);
      mk('polygon', { points: [cx - hw, y, cx, y + hh, cx, y + hh + th, cx - hw, y + th].join(' ') }, g);
      mk('polygon', { points: [cx + hw, y, cx, y + hh, cx, y + hh + th, cx + hw, y + th].join(' ') }, g);
      for (var k = 1; k < 12; k++) {
        var lx = cx - hw + hw * k / 12, ly = y + hh * k / 12;
        mk('line', { x1: lx, y1: ly, x2: lx, y2: ly + th }, g);
        var rx = cx + hw - hw * k / 12;
        mk('line', { x1: rx, y1: ly, x2: rx, y2: ly + th }, g);
      }
      mk('polygon', { 'class': 'floor__top', points: [cx, y - hh, cx + hw, y, cx, y + hh, cx - hw, y].join(' ') }, g);
      var t = mk('text', { x: cx, y: y + 6, 'text-anchor': 'middle' }, g);
      t.textContent = '0' + n;
      floors.push(g);
    }
  }
  var steps = $$('[data-step]');
  var stepNow = $('[data-step-now]');
  function setStep(i) {
    steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    floors.forEach(function (f, k) { f.classList.toggle('is-on', k <= i); f.classList.toggle('is-now', k === i); });
    if (stepNow) stepNow.textContent = '0' + (i + 1);
  }
  setStep(0);

  /* ---------- popup do formulário ---------- */
  var modal = $('[data-modal]');
  var box = $('[data-modal-box]');
  var form = $('[data-lead-form]');
  var lastFocus = null;

  function showStep(name) {
    $$('[data-form-step]', modal).forEach(function (el) { el.hidden = el.dataset.formStep !== name; });
  }
  function openForm(origem) {
    if (!modal || !modal.hidden) return;
    lastFocus = document.activeElement;
    var o = $('[data-form-origem]', modal); if (o) o.value = origem || '';
    showStep('form');
    modal.hidden = false;
    html.classList.add('is-locked');
    if (lenis) lenis.stop();
    track('form_open', { origem: origem || '' });
    if (animate) {
      gsap.fromTo('.modal__veil', { opacity: 0 }, { opacity: 1, duration: .45, ease: 'power2.out' });
      gsap.fromTo(box, { opacity: 0, y: 46, scale: .97 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: 'expo.out' });
      gsap.fromTo($$('.modal__main .eyebrow, .modal__main h2, .modal__sub, .field, .form .btn, .form__note', modal),
        { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out', stagger: .05, delay: .12 });
      gsap.fromTo('.modal__side img', { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'expo.out' });
    }
    setTimeout(function () { var f = $('input[name="nome"]', modal); if (f && window.matchMedia('(min-width: 901px)').matches) f.focus(); else box.focus && box.setAttribute('tabindex', '-1'); }, 380);
  }
  function closeForm() {
    if (!modal || modal.hidden) return;
    var done = function () {
      modal.hidden = true; html.classList.remove('is-locked');
      if (lenis) lenis.start();
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    if (animate) {
      gsap.to(box, { opacity: 0, y: 30, duration: .3, ease: 'power2.in' });
      gsap.to('.modal__veil', { opacity: 0, duration: .35, ease: 'power2.in', onComplete: done });
    } else done();
  }
  $$('[data-open-form]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); openForm(b.dataset.origem); });
  });
  $$('[data-close-form]').forEach(function (b) { b.addEventListener('click', closeForm); });
  document.addEventListener('keydown', function (e) {
    if (!modal || modal.hidden) return;
    if (e.key === 'Escape') closeForm();
    if (e.key === 'Tab') {
      var f = $$('button, [href], input, select, textarea', box).filter(function (el) { return el.offsetParent !== null && !el.disabled; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* máscara do WhatsApp: (00) 00000-0000 */
  var phone = $('[data-phone]');
  if (phone) phone.addEventListener('input', function () {
    var d = phone.value.replace(/\D/g, '').slice(0, 11), out = '';
    if (d.length > 0) out = '(' + d.slice(0, 2);
    if (d.length >= 3) out += ') ' + (d.length > 10 ? d.slice(2, 7) : d.slice(2, 6));
    if (d.length >= 7) out += '-' + (d.length > 10 ? d.slice(7) : d.slice(6));
    phone.value = out;
  });

  if (form) {
    form.addEventListener('invalid', function () { form.classList.add('was-sent'); }, true);
    var sending = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      sending = true;
      track('lead_form_submit', {
        origem: (form.elements.origem || {}).value || '',
        perfil: (form.elements.perfil || {}).value || ''
      });
      var btn = $('[type="submit"]', form), label = $('.btn__label', btn), text = label.textContent;
      btn.disabled = true; label.textContent = 'Enviando...';

      saveLead().then(function (ok) {
        if (!ok) track('lead_form_error', {});
        sending = false; btn.disabled = false; label.textContent = text;
        form.reset(); form.classList.remove('was-sent');
        showStep('done');
        if (animate) gsap.fromTo($$('.modal__done > *'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .5, stagger: .06, ease: 'power3.out' });
        track('whatsapp_redirect', { origem: 'pos-formulario' });
        setTimeout(function () { location.href = waUrl; }, 1200);
      });
    });
  }

  /* grava o lead na planilha (Apps Script). Se der erro, tenta de novo; o mesmo id evita linha repetida.
     Espera no máximo 4 s: passado isso o envio já saiu (keepalive) e o WhatsApp abre de qualquer forma. */
  function saveLead() {
    if (!cfg.leads) { if (window.console) console.warn('[Hplus LP] cfg.leads vazio: lead não gravado'); return Promise.resolve(false); }
    var data = new URLSearchParams(new FormData(form));
    UTM.forEach(function (k) { if (utms[k]) data.set(k, utms[k]); });
    data.set('id', Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
    function attempt() {
      return Promise.race([
        fetch(cfg.leads, { method: 'POST', body: data, keepalive: true }).then(function (r) { return r.json(); }).then(function (r) { return !!r.ok; }),
        new Promise(function (res) { setTimeout(function () { res(true); }, 4000); })
      ]).catch(function () { return false; });
    }
    return attempt().then(function (ok) { return ok || attempt(); });
  }

  /* ---------- carrossel de hotéis ---------- */
  $$('[data-carousel]').forEach(function (car) {
    var trk = $('[data-car-track]', car);
    var cards = $$('.hotel', trk);
    var dotsBox = $('[data-car-dots]', car);
    var prev = $('[data-car-prev]'), next = $('[data-car-next]');
    var dots = [], hover = false, drag = null, inView = false;

    function step() { return cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : trk.clientWidth; }
    function maxScroll() { return trk.scrollWidth - trk.clientWidth; }
    function pages() { return Math.max(1, Math.round(maxScroll() / step()) + 1); }
    function index() { return Math.round(trk.scrollLeft / step()); }
    function go(i) { trk.scrollTo({ left: Math.max(0, Math.min(maxScroll(), i * step())), behavior: reduced ? 'auto' : 'smooth' }); }
    function buildDots() {
      dotsBox.innerHTML = ''; dots = [];
      for (var i = 0; i < pages(); i++) { var d = document.createElement('i'); dotsBox.appendChild(d); dots.push(d); }
      update();
    }
    function update() {
      var i = Math.min(index(), dots.length - 1);
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
      if (prev) prev.disabled = trk.scrollLeft < 4;
      if (next) next.disabled = trk.scrollLeft > maxScroll() - 4;
    }
    trk.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
    if (prev) prev.addEventListener('click', function () { go(index() - 1); });
    if (next) next.addEventListener('click', function () { go(index() + 1); });
    window.addEventListener('resize', buildDots);
    buildDots();

    /* arrastar com o mouse */
    trk.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, left: trk.scrollLeft, moved: false };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; trk.classList.add('is-drag'); }
      if (drag.moved) trk.scrollLeft = drag.left - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!drag) return;
      var moved = drag.moved; drag = null;
      if (!moved) return;
      go(index());
      setTimeout(function () { trk.classList.remove('is-drag'); }, 450);
    });
    car.addEventListener('mouseenter', function () { hover = true; });
    car.addEventListener('mouseleave', function () { hover = false; });

    /* avanço automático */
    if (!reduced && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }, { threshold: .4 }).observe(car);
      setInterval(function () {
        if (!inView || hover || drag || document.hidden || (modal && !modal.hidden)) return;
        go(trk.scrollLeft > maxScroll() - 4 ? 0 : index() + 1);
      }, 4200);
    }
  });

  /* ---------- sem GSAP ou com movimento reduzido: tudo visível ---------- */
  if (!animate) {
    html.classList.add('anim-off');
    var hd = $('[data-header]'), wa = $('.wa-float'), dk = $('[data-dock]');
    if (wa) wa.classList.add('is-in');
    if (dk) dk.classList.add('is-in');
    window.addEventListener('scroll', function () { if (hd) hd.classList.toggle('is-solid', window.scrollY > 60); }, { passive: true });
    return;
  }

  /* =========================================================
     Animações (GSAP + ScrollTrigger + SplitText + Lenis)
     ========================================================= */
  try {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    gsap.defaults({ ease: 'power3.out' });

    /* rolagem suave */
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    $$('a[href^="#"]').forEach(function (a) {
      var id = a.getAttribute('href');
      if (id.length < 2 || a.hasAttribute('data-whatsapp')) return;
      a.addEventListener('click', function (e) {
        var target = $(id); if (!target) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: id === '#topo' ? 0 : -40, duration: 1.4 });
        else target.scrollIntoView({ behavior: 'smooth' });
      });
    });

    /* barra de progresso */
    gsap.to('[data-progress]', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

    /* cabeçalho: vidro ao rolar, some ao descer e volta ao subir */
    var header = $('[data-header]');
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        var y = self.scroll();
        header.classList.toggle('is-solid', y > 60);
        header.classList.toggle('is-hidden', self.direction === 1 && y > 700);
      }
    });

    /* contadores */
    function countUp(el, delay) {
      var end = parseFloat(el.dataset.count), o = { v: 0 };
      el.textContent = '0';
      return gsap.to(o, { v: end, duration: 1.8, delay: delay || 0, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString('pt-BR'); } });
    }

    /* títulos revelados linha a linha e palavras que acendem */
    function initText() {
      if (!window.SplitText) { gsap.set('[data-split],[data-hero-title]', { visibility: 'visible' }); return runHero(null); }

      $$('[data-split]').forEach(function (el) {
        var s = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
        gsap.set(el, { visibility: 'visible' });
        gsap.from(s.lines, {
          yPercent: 112, duration: 1.15, ease: 'expo.out', stagger: .09,
          scrollTrigger: { trigger: el, start: 'top 86%', once: true }
        });
      });
      $$('[data-words]').forEach(function (el) {
        var s = SplitText.create(el, { type: 'words' });
        gsap.fromTo(s.words, { opacity: .14 }, {
          opacity: 1, ease: 'none', stagger: .1,
          scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true }
        });
      });
      var ht = $('[data-hero-title]');
      runHero(ht ? SplitText.create(ht, { type: 'lines', mask: 'lines' }) : null);
      ScrollTrigger.refresh();
    }

    /* abertura + topo */
    function runHero(split) {
      var intro = $('[data-intro]');
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      if (intro) {
        intro.style.animation = 'none';
        tl.to(intro, { yPercent: -100, duration: 1.05, ease: 'expo.inOut', delay: .55 })
          .set(intro, { display: 'none' });
      }
      tl.fromTo('[data-hero-media]', { scale: 1.22 }, { scale: 1, duration: 2.6 }, intro ? '-=.95' : 0);
      gsap.set('[data-hero-title]', { visibility: 'visible' });
      if (split) tl.from(split.lines, { yPercent: 115, duration: 1.3, stagger: .1 }, '-=2.15');
      tl.to('[data-hero-in]', { opacity: 1, y: 0, duration: 1.1, stagger: .1 }, '-=1.55')
        .to('[data-hero-stats] > li', { opacity: 1, y: 0, duration: 1, stagger: .09 }, '-=1.1')
        .add(function () { $$('[data-hero-stats] [data-count]').forEach(function (el, i) { countUp(el, i * .09); }); }, '-=1.1');

      /* parallax do topo */
      gsap.to('[data-hero-media]', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__body', { yPercent: -10, opacity: .25, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: '35% top', end: 'bottom top', scrub: true } });
    }

    var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    var started = false;
    var start = function () { if (started) return; started = true; initText(); };
    fontsReady.then(start);
    setTimeout(start, 1800);

    /* entradas */
    $$('[data-fade]').forEach(function (el) {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.1, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    $$('[data-stagger]').forEach(function (el) {
      gsap.to(el.children, { opacity: 1, y: 0, duration: 1, stagger: .11, scrollTrigger: { trigger: el, start: 'top 84%', once: true } });
    });
    $$('[data-count]').forEach(function (el) {
      if (el.closest('[data-hero-stats]')) return;
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { countUp(el); } });
    });
    $$('.proof__nums li').forEach(function (li, i) {
      gsap.from(li, { opacity: 0, y: 50, duration: 1.2, delay: i * .12, scrollTrigger: { trigger: '.proof__nums', start: 'top 84%', once: true } });
    });

    /* imagens: revelação por máscara + parallax */
    $$('[data-img-reveal]').forEach(function (el) {
      var img = $('img', el);
      var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
      tl.to(el, { clipPath: 'inset(0 0 0% 0)', duration: 1.5, ease: 'expo.inOut' });
      if (img) tl.fromTo(img, { scale: 1.28 }, { scale: 1, duration: 2, ease: 'expo.out' }, 0);
    });
    $$('[data-parallax]').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.to('[data-glow]', { yPercent: 38, xPercent: -18, scale: 1.15, ease: 'none', scrollTrigger: { trigger: '.proof', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* faixa que reage à velocidade da rolagem */
    $$('[data-marquee]').forEach(function (mq) {
      var trk = $('.marquee__track', mq);
      trk.innerHTML += trk.innerHTML;
      $$('span', trk).slice(trk.children.length / 2).forEach(function (s) { s.setAttribute('aria-hidden', 'true'); });
      var x = 0, vel = 0, half = 0;
      var measure = function () { half = trk.scrollWidth / 2; };
      measure(); window.addEventListener('resize', measure); setTimeout(measure, 2000);
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (self) { vel = Math.min(Math.abs(self.getVelocity()) / 260, 9); } });
      gsap.ticker.add(function (t, dt) {
        vel *= .92;
        x -= (0.055 + vel * 0.05) * dt;
        if (half && -x >= half) x += half;
        trk.style.transform = 'translate3d(' + x + 'px,0,0)';
      });
    });

    /* botão magnético */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      $$('[data-magnetic]').forEach(function (b) {
        var qx = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3.out' });
        var qy = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3.out' });
        b.addEventListener('pointermove', function (e) {
          var r = b.getBoundingClientRect();
          qx((e.clientX - r.left - r.width / 2) * .22); qy((e.clientY - r.top - r.height / 2) * .32);
        });
        b.addEventListener('pointerleave', function () { gsap.to(b, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.45)' }); });
      });
    }

    /* 4 passos: o andar da torre acende conforme o passo entra na tela */
    steps.forEach(function (s, i) {
      ScrollTrigger.create({
        trigger: s.querySelector('.step__txt') || s, start: 'top 58%', end: 'bottom 58%',
        onToggle: function (self) { if (self.isActive) setStep(i); }
      });
    });
    if (floors.length) {
      gsap.from(floors, { opacity: 0, duration: 1.2, stagger: .16, ease: 'power2.out', clearProps: 'opacity', scrollTrigger: { trigger: '[data-steps]', start: 'top 78%', once: true } });
    }

    /* WhatsApp flutuante e barra do celular aparecem depois do topo */
    ScrollTrigger.create({
      trigger: '[data-hero]', start: 'bottom 75%',
      onEnter: function () { var d = $('[data-dock]'); if (d) d.classList.add('is-in'); },
      onLeaveBack: function () { var d = $('[data-dock]'); if (d) d.classList.remove('is-in'); }
    });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  } catch (err) {
    /* se algo falhar, a página continua legível */
    html.classList.add('anim-off');
    if (window.console) console.error('[Hplus LP] animações desligadas:', err);
  }
})();
