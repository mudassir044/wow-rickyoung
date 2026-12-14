(function () {
  var data = window.WOW_DATA;
  var state = { persona: 0, tier: 0 };

  function bind(name, text) {
    document.querySelectorAll('[data-bind="' + name + '"]').forEach(function (el) { el.textContent = text; });
  }

  // Agent attribution: ?agent=ID (or ?agent_id=ID) is kept for the visit and sent with the form.
  var params = new URLSearchParams(location.search);
  var agent = params.get('agent') || params.get('agent_id') || '';
  try {
    if (agent) sessionStorage.setItem('wow_agent', agent);
    else agent = sessionStorage.getItem('wow_agent') || '';
  } catch (e) {}
  var agentField = document.getElementById('agent-id');
  if (agentField) agentField.value = agent;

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

  // Quote form
  var form = document.getElementById('quote-form');
  if (form) {
    var msg = document.createElement('p');
    msg.className = 'form-msg'; msg.setAttribute('role', 'status');
    form.appendChild(msg);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { msg.style.color = '#B42318'; msg.textContent = 'Please fill in your name, mobile phone and ZIP code.'; form.reportValidity(); return; }
      var endpoint = form.getAttribute('data-endpoint');
      var body = Object.fromEntries(new FormData(form).entries());
      body.page = location.href;
      if (!endpoint) { msg.style.color = '#B42318'; msg.textContent = 'Form endpoint not set yet. Please call 844-969-4325.'; return; }
      msg.style.color = '#3D3D3D'; msg.textContent = 'Sending...';
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); if (agentField) agentField.value = agent; msg.style.color = '#067647'; msg.textContent = 'Thanks! A licensed agent will reach out with your price during business hours (Mon to Fri, 9am to 5pm ET).'; })
        .catch(function () { msg.style.color = '#B42318'; msg.textContent = 'Something went wrong. Please call 844-969-4325.'; });
    });
  }
})();
