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
    var tmTitle = document.getElementById('terms-title'), preTpl = document.getElementById('pre-tpl');
    document.querySelectorAll('[data-pre]').forEach(function (b) {
      b.addEventListener('click', function () {
        loaded = null; tm.classList.add('pre'); tmTitle.textContent = 'Before you join Comprehensive';
        tmBody.innerHTML = preTpl.innerHTML; tm.showModal(); tmBody.scrollTop = 0;
      });
    });
    document.querySelectorAll('[data-terms]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = b.getAttribute('data-terms');
        tm.classList.remove('pre'); tmTitle.textContent = 'Terms and Conditions';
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

  // Doctor search
  var dsForm = document.getElementById('ds-form');
  if (dsForm) {
    var dsQ = document.getElementById('ds-q'), dsZip = document.getElementById('ds-zip'), dsOut = document.getElementById('ds-results'), slot = document.getElementById('ds-more-slot');
    var API = 'https://api.unifywellbenefits.com/elasticSearch/quickSearch';
    var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var money = function (n) { return '$' + n.toFixed(2); };
    var seq = 0, timer, showAll = false, last = [];
    function render(list, specs, q) {
      var html = '';
      if (specs.length) html += '<div class="ds-chips"><span style="font-size:13px;color:#5E5E5E">Specialties</span>' + specs.slice(0, 6).map(function (s) {
        return '<button type="button" class="ds-chip" data-spec="' + esc(s) + '" aria-pressed="' + (s.toLowerCase() === q.toLowerCase()) + '">' + esc(s) + '</button>';
      }).join('') + '</div>';
      if (!list.length) {
        html += '<div class="ds-msg">' + (specs.length ? 'Pick a specialty above to see doctors.' : 'No doctors found for "' + esc(q) + '". Try a specialty like Dermatology or Cardiology.') + '</div>';
      } else {
        (showAll ? list : list.slice(0, 4)).forEach(function (d) {
          var price = parseFloat(d.price), name = d.name + (d.credentialCode ? ', ' + d.credentialCode : '');
          var ini = d.name.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase();
          html += '<div class="ds-row"><div class="ds-av" aria-hidden="true">' + esc(ini) + '</div><div style="flex:1;min-width:0"><div style="font-weight:600">' + esc(name) + '</div><div style="font-size:14px;color:#5E5E5E">' + esc(d.specialities || '') + (d.distance && dsZip.value ? ' &middot; ' + esc(d.distance.toLowerCase()) : '') + '</div></div>' +
            (isFinite(price) ? '<div class="ds-price"><b>' + money(price) + '</b><span>You get ' + money(Math.min(price / 2, 150)) + ' back</span></div>' : '') + '</div>';
        });
      }
      dsOut.innerHTML = html;
      slot.innerHTML = list.length > 4 ? '<button type="button" class="ds-more">' + (showAll ? 'Show fewer' : 'Show all ' + list.length) + '</button>' : '';
    }
    function run() {
      var q = dsQ.value.trim(), zip = dsZip.value.trim();
      slot.innerHTML = '';
      if (q.length < 2) { dsOut.innerHTML = ''; return; }
      if (zip && !/^\d{5}$/.test(zip)) { dsOut.innerHTML = '<div class="ds-msg">Enter a 5-digit ZIP code.</div>'; return; }
      var id = ++seq, url = API + '?searchText=' + encodeURIComponent(q) + '&searchField=specialties' + (zip ? '&zipCode=' + zip : '');
      dsOut.innerHTML = '<div class="ds-msg">Searching...</div>';
      fetch(url).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        if (id !== seq) return;
        var data = (j && j.data) || [];
        last = data.filter(function (d) { return d.type === 'Provider'; });
        var specs = data.filter(function (d) { return d.type !== 'Provider'; }).map(function (d) { return d.name; });
        showAll = false; render(last, specs, q);
      }).catch(function () {
        if (id === seq) dsOut.innerHTML = '<div class="ds-msg">Search is not available right now. Call 844-969-4325 and we will look it up for you.</div>';
      });
    }
    dsForm.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); run(); });
    dsQ.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 350); });
    dsZip.addEventListener('input', function () { dsZip.value = dsZip.value.replace(/\D/g, '').slice(0, 5); if (dsZip.value.length === 5 || !dsZip.value) { clearTimeout(timer); timer = setTimeout(run, 350); } });
    dsForm.parentNode.addEventListener('click', function (e) {
      var c = e.target.closest('.ds-chip');
      if (c) { dsQ.value = c.getAttribute('data-spec'); clearTimeout(timer); run(); return; }
      if (e.target.closest('.ds-more')) { showAll = !showAll; var chips = dsOut.querySelectorAll('.ds-chip'); render(last, [].map.call(chips, function (x) { return x.getAttribute('data-spec'); }), dsQ.value.trim()); }
    });
  }
})();
