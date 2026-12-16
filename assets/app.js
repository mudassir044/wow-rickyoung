(function () {
  var data = window.WOW_DATA;
  var state = { persona: 0, tier: 0 };

  function bind(name, text) {
    document.querySelectorAll('[data-bind="' + name + '"]').forEach(function (el) { el.textContent = text; });
  }

  // Coverage start date: by the 25th, the 1st of next month; after, the 1st of the month after.
  var now = new Date();
  var start = new Date(now.getFullYear(), now.getMonth() + (now.getDate() <= 25 ? 1 : 2), 1);
  bind('startDate', start.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }));

  // Who's this for
  var pHost = document.querySelector('[data-render="personas"]');
  function renderPersona() {
    var p = data.personas[state.persona];
    ['pain', 'fit', 'why', 'scenario', 'cta'].forEach(function (k) { bind(k, p[k]); });
    pHost.querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-selected', String(i === state.persona)); });
  }
  data.personas.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pill'; b.setAttribute('role', 'tab'); b.textContent = p.label;
    b.addEventListener('click', function () { state.persona = i; renderPersona(); });
    pHost.appendChild(b);
  });
  renderPersona();

  // Plan prices
  var tHost = document.querySelector('[data-render="tiers"]');
  function renderTier() {
    var t = data.tiers[state.tier];
    bind('plusPrice', t.plus);
    bind('plusSuffix', '/month');
    bind('compPrice', t.comp);
    bind('compTotal', t.compTotal);
    var cl = document.querySelector('[data-comp-link]');
    if (cl) cl.href = 'https://www.mywowhealth.com/healthshare-selection?membershipType=COMPREHENSIVE_CARE_H2U_MEMBERSHIP&frequency=MONTHLY&planType=' + t.planType + '&noOfChild=' + t.kids + '&preventive=1';
    tHost.querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === state.tier)); });
  }
  data.tiers.forEach(function (t, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pill'; b.textContent = t.label;
    b.addEventListener('click', function () { state.tier = i; renderTier(); });
    tHost.appendChild(b);
  });
  renderTier();

  // FAQ accordion
  var fHost = document.querySelector('[data-render="faqs"]');
  data.faqs.forEach(function (f, i) {
    var wrap = document.createElement('div');
    wrap.style.borderBottom = '1px solid #E6E6E6';
    var q = document.createElement('button');
    q.type = 'button'; q.className = 'faq-q'; q.id = 'faq-q-' + i;
    q.setAttribute('aria-controls', 'faq-a-' + i);
    var label = document.createElement('span'); label.textContent = f.q;
    var sign = document.createElement('span'); sign.setAttribute('aria-hidden', 'true');
    sign.style.fontSize = '22px'; sign.style.fontWeight = '400';
    q.appendChild(label); q.appendChild(sign);
    var a = document.createElement('p');
    a.id = 'faq-a-' + i; a.textContent = f.a;
    a.style.cssText = 'margin: 0 0 20px; color: #3D3D3D; max-width: 620px';
    function set(open) { q.setAttribute('aria-expanded', String(open)); a.hidden = !open; sign.textContent = open ? '−' : '+'; }
    set(i === 0);
    q.addEventListener('click', function () { set(q.getAttribute('aria-expanded') !== 'true'); });
    wrap.appendChild(q); wrap.appendChild(a);
    fHost.appendChild(wrap);
  });

  // Preventive "i" tooltip: tap to toggle on touch screens
  document.querySelectorAll('.tip').forEach(function (t) {
    t.addEventListener('click', function () { t.classList.toggle('open'); });
  });


  // Explainer video: load YouTube only when clicked
  document.querySelectorAll('a[href*="youtube.com/watch?v="]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = new URL(a.href).searchParams.get('v');
      if (!id) return;
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      f.title = 'How WoW Health works';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen = true;
      f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
      var box = document.createElement('div');
      box.setAttribute('style', a.getAttribute('style'));
      box.style.background = '#000';
      box.appendChild(f);
      a.replaceWith(box);
    });
  });

  // Terms and privacy popup (same content as mywowhealth.com footer)
  var tm = document.getElementById('terms-modal');
  if (tm && tm.showModal) {
    var tmBody = tm.querySelector('.tm-body'), loaded = null;
    function load() {
      if (!loaded) loaded = fetch('assets/terms.html').then(function (r) { if (!r.ok) throw 0; return r.text(); })
        .then(function (h) { tmBody.innerHTML = h; })
        .catch(function () { loaded = null; tmBody.innerHTML = '<p>Could not load. Please read it at <a href="https://www.mywowhealth.com" target="_blank" rel="noopener">mywowhealth.com</a>.</p>'; });
      return loaded;
    }
    document.querySelectorAll('[data-terms]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = b.getAttribute('data-terms');
        tm.showModal(); tmBody.scrollTop = 0;
        load().then(function () {
          var el = target !== 'top' && document.getElementById(target);
          tmBody.scrollTop = el ? el.getBoundingClientRect().top - tmBody.getBoundingClientRect().top + tmBody.scrollTop - 16 : 0;
        });
      });
    });
    tm.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { tm.close(); }); });
    tm.addEventListener('click', function (e) { if (e.target === tm) tm.close(); });
  }
})();
