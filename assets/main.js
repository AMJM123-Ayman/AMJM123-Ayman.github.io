(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- Nav: background after scroll, active link, mobile menu ---- */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const menuBtn = $('#menu-btn'), links = $('#nav-links');
  menuBtn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false');
  }));

  const sections = $$('main section[id]');
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      $$('a', links).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => navObs.observe(s));

  /* ---- Scroll reveal ---- */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(el => revObs.observe(el));

  /* ---- Code window flattens as you scroll ---- */
  const win = $('#window');
  if (win && !reduce) {
    const flatten = () => win.classList.toggle('flat', window.scrollY > 60);
    window.addEventListener('scroll', flatten, { passive: true });
  }

  /* ---- Rotating stack word ---- */
  const rot = $('#rotator');
  if (rot && !reduce) {
    const words = rot.dataset.words.split('|');
    let i = 0;
    setInterval(() => {
      rot.classList.add('out');
      setTimeout(() => {
        i = (i + 1) % words.length;
        rot.textContent = words[i];
        rot.classList.remove('out');
        rot.classList.add('in-start');
        void rot.offsetWidth;
        rot.classList.remove('in-start');
      }, 260);
    }, 2400);
  }

  /* ---- Card spotlight follows the cursor ---- */
  $$('.card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---- Code tabs with typing ---- */
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // Each sample is a list of [class, text] tokens; '' = plain.
  const samples = {
    cs: { status: 'C# 15 · ASP.NET Core', tokens: [
      ['c', '// Minimal API — results, auth, validation\n'],
      ['k', 'var '], ['', 'orders = app.'], ['f', 'MapGroup'], ['', '('], ['s', '"/api/orders"'], ['', ')\n'],
      ['', '    .'], ['f', 'RequireAuthorization'], ['', '();\n\n'],
      ['', 'orders.'], ['f', 'MapPost'], ['', '('], ['s', '"/"'], ['', ', '], ['k', 'async '], ['', '(\n'],
      ['', '    '], ['t', 'CreateOrder '], ['', 'cmd, '], ['t', 'IOrderService '], ['', 'svc) =>\n'],
      ['', '    '], ['k', 'await '], ['', 'svc.'], ['f', 'PlaceAsync'], ['', '(cmd) '], ['k', 'switch\n'],
      ['', '    {\n'],
      ['', '        '], ['t', 'Order '], ['', 'o      => '], ['t', 'Results'], ['', '.'], ['f', 'Created'], ['', '($'], ['s', '"/orders/{o.Id}"'], ['', ', o),\n'],
      ['', '        '], ['t', 'OutOfStock '], ['', 'e => '], ['t', 'Results'], ['', '.'], ['f', 'Conflict'], ['', '(e),\n'],
      ['', '        '], ['t', 'Invalid '], ['', 'v    => '], ['t', 'Results'], ['', '.'], ['f', 'ValidationProblem'], ['', '(v.Errors),\n'],
      ['', '    });\n'],
    ]},
    php: { status: 'PHP 8 · Laravel', tokens: [
      ['c', '// Laravel — form request validation + queued job\n'],
      ['k', 'class '], ['t', 'OrderController '], ['k', 'extends '], ['t', 'Controller\n'],
      ['', '{\n'],
      ['', '    '], ['k', 'public function '], ['f', 'store'], ['', '('], ['t', 'StoreOrderRequest '], ['n', '$request'], ['', ')\n'],
      ['', '    {\n'],
      ['', '        '], ['n', '$order '], ['', '= '], ['t', 'DB'], ['', '::'], ['f', 'transaction'], ['', '(\n'],
      ['', '            '], ['k', 'fn '], ['', '() => '], ['n', '$this'], ['', '->orders->'], ['f', 'place'], ['', '('], ['n', '$request'], ['', '->'], ['f', 'validated'], ['', '())\n'],
      ['', '        );\n\n'],
      ['', '        '], ['t', 'SendInvoice'], ['', '::'], ['f', 'dispatch'], ['', '('], ['n', '$order'], ['', ');\n\n'],
      ['', '        '], ['k', 'return new '], ['t', 'OrderResource'], ['', '('], ['n', '$order'], ['', ');\n'],
      ['', '    }\n'],
      ['', '}\n'],
    ]},
    ts: { status: 'TypeScript · NestJS', tokens: [
      ['c', '// NestJS — guarded controller with DTO validation\n'],
      ['', '@'], ['f', 'Controller'], ['', '('], ['s', "'orders'"], ['', ')\n'],
      ['', '@'], ['f', 'UseGuards'], ['', '('], ['t', 'JwtAuthGuard'], ['', ')\n'],
      ['k', 'export class '], ['t', 'OrdersController '], ['', '{\n'],
      ['', '  '], ['k', 'constructor'], ['', '('], ['k', 'private readonly '], ['', 'orders: '], ['t', 'OrdersService'], ['', ') {}\n\n'],
      ['', '  @'], ['f', 'Post'], ['', '()\n'],
      ['', '  '], ['k', 'async '], ['f', 'create'], ['', '(@'], ['f', 'Body'], ['', '() dto: '], ['t', 'CreateOrderDto'], ['', ') {\n'],
      ['', '    '], ['k', 'const '], ['', 'order = '], ['k', 'await this'], ['', '.orders.'], ['f', 'place'], ['', '(dto);\n'],
      ['', '    '], ['k', 'return '], ['', '{ id: order.id, status: order.status };\n'],
      ['', '  }\n'],
      ['', '}\n'],
    ]},
  };

  const code = $('#code'), statusLang = $('#status-lang'), statusPos = $('#status-pos');
  let typingTimer = null;

  const render = (tokens, upto) => {
    let out = '', left = upto;
    for (const [cls, text] of tokens) {
      if (left <= 0) break;
      const part = text.slice(0, left);
      left -= part.length;
      out += cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part);
    }
    return out;
  };

  const show = key => {
    const { tokens, status } = samples[key];
    statusLang.textContent = status;
    clearTimeout(typingTimer);
    const total = tokens.reduce((n, [, t]) => n + t.length, 0);
    const lines = tokens.map(t => t[1]).join('').split('\n').length - 1;
    if (reduce) { code.innerHTML = render(tokens, total); statusPos.textContent = `Ln ${lines}`; return; }
    let n = 0;
    const step = () => {
      n = Math.min(total, n + 3);
      code.innerHTML = render(tokens, n) + '<span class="caret"></span>';
      statusPos.textContent = `${n}/${total} chars`;
      if (n < total) typingTimer = setTimeout(step, 14);
      else statusPos.textContent = `Ln ${lines} · ready`;
    };
    step();
  };

  const tabs = $$('.tab');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
    show(tab.dataset.tab);
  }));
  $('.tabs').addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const i = tabs.indexOf(document.activeElement);
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    next.focus(); next.click();
  });
  setTimeout(() => show('cs'), reduce ? 0 : 500);

  /* ---- Approach steps progress bars ---- */
  const steps = $('#steps');
  if (steps) new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting) { steps.classList.add('in'); o.disconnect(); }
  }, { threshold: 0.3 }).observe(steps);

  /* ---- Copy email ---- */
  const copyBtn = $('#copy-btn');
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#email-text').textContent);
      copyBtn.textContent = 'Copied';
    } catch { copyBtn.textContent = 'Press Ctrl+C'; }
    setTimeout(() => (copyBtn.textContent = 'Copy'), 1500);
  });

  /* ---- Contact form → mailto ---- */
  const form = $('#contact-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = ['name', 'subject', 'message'].map(id => $('#' + id));
    let ok = true;
    fields.forEach(f => {
      const bad = !f.value.trim();
      f.style.borderColor = bad ? '#F2555A' : '';
      f.setAttribute('aria-invalid', String(bad));
      if (bad) ok = false;
    });
    if (!ok) { fields.find(f => !f.value.trim()).focus(); return; }
    const [name, subject, message] = fields.map(f => f.value.trim());
    const body = `Hi Ayman,\n\n${message}\n\n— ${name}`;
    window.location.href = `mailto:albatiha123@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  $('#year').textContent = new Date().getFullYear();
})();
