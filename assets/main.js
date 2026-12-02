import { startHeroGL } from './gl.js';
import { codeSamples, traceData, terminalScript } from './content.js';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = window.matchMedia('(min-width: 901px)');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const { gsap, ScrollTrigger, SplitText, Lenis } = window;
const hasGsap = !!(gsap && ScrollTrigger);
if (!hasGsap) document.documentElement.classList.add('no-gsap');

/* ================= WebGL hero ================= */
const canvas = $('#hero-gl');
if (canvas) startHeroGL(canvas, { reduce });

/* ================= Smooth scroll + scroll-linked bits ================= */
let lenis = null;
if (hasGsap) gsap.registerPlugin(ScrollTrigger, ...(SplitText ? [SplitText] : []));
if (Lenis && !reduce) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  if (hasGsap) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
}
const scrollToTarget = target => {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -72, duration: 1.2 });
  else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
};
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  if (id.length < 2 || !$(id)) return;
  e.preventDefault();
  scrollToTarget(id);
  history.replaceState(null, '', id);
}));

const progress = $('#progress');
const nav = $('#nav');
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  nav.classList.toggle('scrolled', scrollY > 8);
};
onScroll();
addEventListener('scroll', onScroll, { passive: true });

/* ================= Nav ================= */
const menuBtn = $('#menu-btn'), links = $('#nav-links');
menuBtn.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
$$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }));
const navObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('a', links).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => navObs.observe(s));

/* ================= Headline splits ================= */
const heroTitle = $('#hero-title');
if (hasGsap && SplitText && !reduce) {
  const split = new SplitText(heroTitle, { type: 'chars,words', charsClass: 'ch' });
  heroTitle.style.visibility = 'visible';
  gsap.from(split.chars, { yPercent: 110, opacity: 0, rotate: 6, duration: 1.1, ease: 'expo.out', stagger: 0.028, delay: 0.25 });
  $$('.split').forEach(h => {
    const s = new SplitText(h, { type: 'words', wordsClass: 'w' });
    s.words.forEach(w => { w.innerHTML = `<span style="display:inline-block">${w.innerHTML}</span>`; });
    gsap.from(s.words.map(w => w.firstElementChild), {
      yPercent: 105, duration: 0.9, ease: 'expo.out', stagger: 0.05,
      scrollTrigger: { trigger: h, start: 'top 85%' },
    });
  });
} else {
  heroTitle.style.visibility = 'visible';
}

/* ================= Reveal on scroll ================= */
const revObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); }
}), { threshold: 0.12 });
$$('.reveal').forEach(el => revObs.observe(el));
const steps = $('#steps');
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { steps.classList.add('in'); o.disconnect(); } }, { threshold: 0.3 }).observe(steps);

/* ================= Rotating word ================= */
const rot = $('#rotator');
if (rot && !reduce) {
  const words = rot.dataset.words.split('|');
  let i = 0;
  setInterval(() => {
    rot.classList.add('out');
    setTimeout(() => {
      i = (i + 1) % words.length;
      rot.textContent = words[i];
      rot.classList.remove('out'); rot.classList.add('in-start');
      void rot.offsetWidth; rot.classList.remove('in-start');
    }, 260);
  }, 2400);
}

/* ================= Pointer effects: spotlight, tilt, magnetic ================= */
const fine = matchMedia('(pointer: fine)').matches;
$$('.card').forEach(card => card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${e.clientX - r.left}px`);
  card.style.setProperty('--my', `${e.clientY - r.top}px`);
}));
if (fine && !reduce && hasGsap) {
  $$('.tilt').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(card, { rotateY: x * 8, rotateX: -y * 8, transformPerspective: 900, duration: 0.5, ease: 'power3.out' });
    });
    card.addEventListener('pointerleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' }));
  });
  $$('.magnetic').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3.out' });
    });
    btn.addEventListener('pointerleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' }));
  });
}

/* ================= Hero code window (typing tabs) ================= */
const renderTokens = (tokens, upto) => {
  let out = '', left = upto;
  for (const [cls, text] of tokens) {
    if (left <= 0) break;
    const part = text.slice(0, left);
    left -= part.length;
    out += cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part);
  }
  return out;
};
const code = $('#code'), statusLang = $('#status-lang'), statusPos = $('#status-pos');
let typingTimer = null;
const showSample = key => {
  const { tokens, status } = codeSamples[key];
  statusLang.textContent = status;
  clearTimeout(typingTimer);
  const total = tokens.reduce((n, [, t]) => n + t.length, 0);
  const lines = tokens.map(t => t[1]).join('').split('\n').length - 1;
  if (reduce) { code.innerHTML = renderTokens(tokens, total); statusPos.textContent = `Ln ${lines}`; return; }
  let n = 0;
  const step = () => {
    n = Math.min(total, n + 3);
    code.innerHTML = renderTokens(tokens, n) + '<span class="caret"></span>';
    statusPos.textContent = `${n}/${total} chars`;
    if (n < total) typingTimer = setTimeout(step, 14);
    else statusPos.textContent = `Ln ${lines} · ready`;
  };
  step();
};
const tabs = $$('.tab');
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
  showSample(tab.dataset.tab);
}));
$('.tabs').addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const i = tabs.indexOf(document.activeElement);
  const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
  next.focus(); next.click();
});
setTimeout(() => showSample('cs'), reduce ? 0 : 900);

/* ================= Request trace ================= */
(() => {
  const lanes = $$('#lanes li'), packet = $('#packet'), railFill = $('#rail-fill');
  const layer = $('#trace-layer'), desc = $('#trace-desc'), tcode = $('#trace-code'), time = $('#trace-time');
  const segBtns = $$('.seg button');
  let stack = 'net', current = 0, timer = null, playing = false;

  const highlight = s => s.map(([c, t]) => c ? `<span class="${c}">${esc(t)}</span>` : esc(t)).join('');
  const setStep = i => {
    current = i;
    const d = traceData[stack].steps[i];
    lanes.forEach((li, j) => { li.classList.toggle('active', j === i); li.classList.toggle('done', j < i); });
    layer.textContent = `${String(i + 1).padStart(2, '0')} · ${lanes[i].querySelector('b').textContent}`;
    desc.textContent = d.desc;
    tcode.innerHTML = highlight(d.code);
    time.textContent = `step ${i + 1} / ${lanes.length}`;
    const li = lanes[i], ol = li.parentElement;
    const x = li.offsetLeft + li.offsetWidth / 2 - 6;
    const fill = (li.offsetLeft + li.offsetWidth / 2) / ol.offsetWidth;
    if (hasGsap && !reduce) {
      gsap.to(packet, { x, duration: 0.7, ease: 'power3.inOut' });
      gsap.to(railFill, { scaleX: fill, duration: 0.7, ease: 'power3.inOut' });
    } else { packet.style.transform = `translateX(${x}px)`; railFill.style.transform = `scaleX(${fill})`; }
  };
  const fillLabels = () => lanes.forEach((li, j) => { li.querySelector('[data-k="label"]').textContent = traceData[stack].steps[j].label; });
  const play = () => {
    clearInterval(timer); playing = true;
    setStep(0);
    if (reduce) return;
    timer = setInterval(() => {
      if (current >= lanes.length - 1) { clearInterval(timer); playing = false; return; }
      setStep(current + 1);
    }, 1700);
  };
  segBtns.forEach(b => b.addEventListener('click', () => {
    segBtns.forEach(x => x.setAttribute('aria-selected', String(x === b)));
    stack = b.dataset.stack; fillLabels(); play();
  }));
  lanes.forEach((li, j) => li.addEventListener('click', () => { clearInterval(timer); playing = false; setStep(j); }));
  $('#trace-replay').addEventListener('click', play);
  fillLabels(); setStep(0);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { play(); o.disconnect(); } }, { threshold: 0.4 }).observe($('#lanes'));
  addEventListener('resize', () => setStep(current));
})();

/* ================= Work: pinned horizontal scroll on desktop ================= */
if (hasGsap && !reduce) {
  const track = $('#work-track');
  ScrollTrigger.matchMedia({
    '(min-width: 901px)': () => {
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '#work', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      return () => tween.kill();
    },
  });
}

/* ================= Terminal ================= */
(() => {
  const body = $('#term-body');
  let started = false;
  const run = async () => {
    if (started) return; started = true;
    const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
    let html = '';
    const paint = extra => { body.innerHTML = html + (extra || ''); body.scrollTop = body.scrollHeight; };
    for (;;) {
      html = '';
      for (const line of terminalScript) {
        if (line.cmd) {
          html += '<span class="p">❯</span> ';
          for (let i = 1; i <= line.cmd.length; i++) { paint(esc(line.cmd.slice(0, i)) + '<span class="caret"></span>'); await sleep(28); }
          html += esc(line.cmd) + '\n'; paint(); await sleep(350);
        } else {
          html += `<span class="${line.cls || ''}">${esc(line.out)}</span>\n`; paint(); await sleep(line.wait ?? 90);
        }
      }
      paint('<span class="p">❯</span> <span class="caret"></span>');
      if (reduce) return;
      await sleep(4200);
    }
  };
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { run(); o.disconnect(); } }, { threshold: 0.35 }).observe($('#terminal'));
})();

/* ================= GitHub live data ================= */
(async () => {
  const user = $('#gh').dataset.user, list = $('#gh-list');
  const fmt = n => new Intl.NumberFormat('en').format(n);
  try {
    const cacheKey = 'gh:' + user, cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
    let profile, repos;
    if (cached && Date.now() - cached.t < 10 * 60 * 1000) ({ profile, repos } = cached);
    else {
      const [p, r] = await Promise.all([
        fetch(`https://api.github.com/users/${user}`),
        fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=6`),
      ]);
      if (!p.ok || !r.ok) throw new Error('GitHub API ' + p.status);
      profile = await p.json(); repos = await r.json();
      sessionStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), profile, repos }));
    }
    $('#gh-avatar').src = profile.avatar_url;
    $('#gh-avatar').alt = profile.name || profile.login;
    $('#gh-name').textContent = profile.name || profile.login;
    $('#gh-repos').textContent = fmt(profile.public_repos);
    $('#gh-followers').textContent = fmt(profile.followers);
    $('#gh-since').textContent = new Date(profile.created_at).getFullYear();
    list.innerHTML = repos.map(r => `
      <li class="card"><a href="${r.html_url}" target="_blank" rel="noopener">
        <b>${esc(r.name)}</b>
        <p>${esc(r.description || 'No description yet.')}</p>
        <span class="gh-meta"><span>${esc(r.language || '—')}</span><span>★ ${r.stargazers_count}</span><span>Updated ${new Date(r.pushed_at).toLocaleDateString('en', { month: 'short', year: 'numeric' })}</span></span>
      </a></li>`).join('');
    $$('.card', list).forEach(card => card.addEventListener('pointermove', e => {
      const b = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - b.left}px`); card.style.setProperty('--my', `${e.clientY - b.top}px`);
    }));
  } catch {
    list.innerHTML = `<li class="card gh-note">GitHub's API didn't answer just now. <a class="link" href="https://github.com/${user}" target="_blank" rel="noopener">See the profile on GitHub →</a></li>`;
  }
})();

/* ================= Command palette ================= */
(() => {
  const dlg = $('#palette'), input = $('#palette-input'), list = $('#palette-list');
  const copyEmail = () => navigator.clipboard?.writeText('albatiha123@gmail.com');
  const items = [
    { g: 'Jump to', t: 'Top', k: '#top' }, { g: 'Jump to', t: 'Stack', k: '#stack' },
    { g: 'Jump to', t: 'Request trace', k: '#trace' }, { g: 'Jump to', t: 'Approach', k: '#approach' },
    { g: 'Jump to', t: 'Selected work', k: '#work' }, { g: 'Jump to', t: 'Terminal', k: '#terminal-section' },
    { g: 'Jump to', t: 'GitHub', k: '#github' }, { g: 'Jump to', t: 'Contact', k: '#contact' },
    { g: 'Actions', t: 'Copy email address', hint: 'copy', run: copyEmail },
    { g: 'Actions', t: 'Trace a request in .NET', hint: 'demo', run: () => { scrollToTarget('#trace'); $('[data-stack="net"]').click(); } },
    { g: 'Actions', t: 'Trace a request in Laravel', hint: 'demo', run: () => { scrollToTarget('#trace'); $('[data-stack="php"]').click(); } },
    { g: 'Actions', t: 'Trace a request in NestJS', hint: 'demo', run: () => { scrollToTarget('#trace'); $('[data-stack="node"]').click(); } },
    { g: 'Links', t: 'Open Bookly source code', hint: 'github.com', run: () => open('https://github.com/AMJM123-Ayman/bookly', '_blank', 'noopener') },
    { g: 'Links', t: 'Open PulseBoard source code', hint: 'github.com', run: () => open('https://github.com/AMJM123-Ayman/pulseboard', '_blank', 'noopener') },
    { g: 'Links', t: 'Open GitHub profile', hint: 'github.com', run: () => open('https://github.com/AMJM123-Ayman', '_blank', 'noopener') },
    { g: 'Links', t: 'Open LinkedIn', hint: 'linkedin.com', run: () => open('https://www.linkedin.com/in/ayman-ashraf-jaber-08a841382/', '_blank', 'noopener') },
    { g: 'Links', t: 'Send an email', hint: 'mailto', run: () => { location.href = 'mailto:albatiha123@gmail.com'; } },
  ];
  let shown = [], sel = 0;
  const render = () => {
    const q = input.value.trim().toLowerCase();
    shown = items.filter(i => !q || (i.t + ' ' + i.g).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    let html = '', last = '';
    shown.forEach((it, idx) => {
      if (it.g !== last) { html += `<li class="group" role="presentation">${it.g}</li>`; last = it.g; }
      html += `<li role="option" data-i="${idx}" aria-selected="${idx === sel}"><span>${esc(it.t)}</span><small>${esc(it.hint || it.k || '')}</small></li>`;
    });
    list.innerHTML = html || '<li class="empty">No results</li>';
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  };
  const run = it => {
    dlg.close();
    lenis?.start(); // the 'close' event fires later; resume smooth scroll now so scrollTo isn't ignored
    if (it.k) scrollToTarget(it.k); else it.run?.();
  };
  const openPalette = () => { if (dlg.open) return; input.value = ''; sel = 0; render(); dlg.showModal(); lenis?.stop(); input.focus(); };
  dlg.addEventListener('close', () => lenis?.start());
  $('#palette-open').addEventListener('click', openPalette);
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.open ? dlg.close() : openPalette(); }
    else if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName) && !dlg.open) { e.preventDefault(); openPalette(); }
  });
  input.addEventListener('input', () => { sel = 0; render(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % shown.length; render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % shown.length; render(); }
    else if (e.key === 'Enter' && shown[sel]) { e.preventDefault(); run(shown[sel]); }
  });
  list.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) run(shown[+li.dataset.i]); });
  list.addEventListener('pointermove', e => { const li = e.target.closest('[data-i]'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; render(); } });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();

/* ================= Copy email + contact form ================= */
const copyBtn = $('#copy-btn');
copyBtn.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#email-text').textContent); copyBtn.textContent = 'Copied'; }
  catch { copyBtn.textContent = 'Press Ctrl+C'; }
  setTimeout(() => (copyBtn.textContent = 'Copy'), 1500);
});
$('#contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const fields = ['name', 'subject', 'message'].map(id => $('#' + id));
  fields.forEach(f => f.setAttribute('aria-invalid', String(!f.value.trim())));
  const bad = fields.find(f => !f.value.trim());
  if (bad) { bad.focus(); return; }
  const [name, subject, message] = fields.map(f => f.value.trim());
  location.href = `mailto:albatiha123@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Hi Ayman,\n\n${message}\n\n— ${name}`)}`;
});
$('#year').textContent = new Date().getFullYear();

if (hasGsap) addEventListener('load', () => ScrollTrigger.refresh());
