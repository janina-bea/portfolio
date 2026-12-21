/* Janina Bea · Pick a prize */
(() => {
'use strict';

/* ======================================================
   CONFIG: fill these in. Empty values show "coming soon".
   ====================================================== */
const CONFIG = {
  formKey: 'ad84543c-3834-45cf-9176-fc3b553e8bcb',        // Web3Forms access key: the contact form emails you once this is set
  linkedin: 'https://www.linkedin.com/in/janinabea/',
};
const REDIRECT_MS = 2200;

const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const liteMQ = matchMedia('(pointer: coarse), (max-width: 900px)');   // phones and tablets
const reduce = () => reduceMQ.matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const announce = (t) => { const a = $('#announce'); a.textContent = ''; setTimeout(() => { a.textContent = t; }, 30); };
let skipping = false;   // set when a visitor taps to skip the prize animation
const wait = (ms) => reduce() || skipping ? Promise.resolve() : new Promise(res => setTimeout(res, ms));
function anim(el, prop, from, to, dur, ease = 'cubic-bezier(.45,0,.25,1)') {
  if (reduce() || skipping || dur <= 0) { el.style[prop] = to; return Promise.resolve(); }
  const a = el.animate([{ [prop]: from }, { [prop]: to }], { duration: dur, easing: ease, fill: 'forwards' });
  return a.finished.then(() => { el.style[prop] = to; a.cancel(); }).catch(() => { el.style[prop] = to; });
}

/* ---------- icons ---------- */
const ICON = {
  resume: '<svg viewBox="0 0 24 24"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5M10 15.5h5"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.4-2.6 1.4 0 2.1.9 2.1 2.6V16"/></svg>',
  contact: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
  skills: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-3.9 5.6-.8z"/></svg>',
  mystery: '<svg viewBox="0 0 24 24"><path d="M9 9.2a3 3 0 1 1 4.4 2.6c-1 .6-1.4 1.2-1.4 2.4"/><path d="M12 17.6v.2"/></svg>',
  work: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="14" rx="2.5"/><path d="M3 8.5h18M8 12.5l-2 2 2 2M16 12.5l2 2-2 2M13 11.5l-2 6"/></svg>',
  about: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/></svg>',
  beabie: '<svg viewBox="0 0 24 24"><path d="M12 12c-2.8-3.6-7-4.2-7-1.2 0 2.8 4.2 2.4 7 1.2zM12 12c2.8-3.6 7-4.2 7-1.2 0 2.8-4.2 2.4-7 1.2zM12 12l-3 7M12 12l3 7"/><circle cx="12" cy="12" r="1.4"/></svg>'
};

/* ---------- prizes (verbatim copy from the design package) ---------- */
// left to right: who I am, what I can do, proof, then ways to reach me
const PRIZES = [
  { id: 'about', label: 'ABOUT ME', color: '#FFF3F6', light: true, title: 'About me', card: 'about' },
  { id: 'skills', label: 'SKILLS', color: '#7FA6DE', title: 'Skills', card: 'skills' },
  { id: 'work', label: 'MY WORK', color: '#E23A5A', title: 'My work', card: 'work' },
  { id: 'resume', label: 'RESUME', color: '#F4B3C4', light: true, title: 'Resume', card: 'resume' },
  { id: 'linkedin', label: 'LINKEDIN', color: '#2F66B8', title: 'LinkedIn', body: 'My work history, skills and recommendations, all in one place.', action: 'Go to LinkedIn', link: 'linkedin', go: 'LinkedIn' },
  { id: 'contact', label: 'CONTACT ME', color: '#C4142F', title: 'Contact me', card: 'contact' },
  { id: 'beabie', label: 'BEABIE.CO', color: '#9E1034', title: 'Beabie.co', card: 'note', badge: 'Under construction', body: "My own studio, where I help small businesses get online and get organised. The website is under construction right now, so come back soon!" },
  { id: 'mystery', label: 'MYSTERY BALL', color: '#2B1420', title: 'Mystery ball', card: 'mystery' }
];

const MYSTERY = [
  "Fun fact: when I'm sad and don't know what to do with my life, I eat hotpot. It's my comfort food and it fixes everything. Mostly.",
  "Fun fact: I'm a retired softball player. I even played on a scholarship at uni. These days it's pickleball and volleyball.",
  "Fun fact: we have 25 dogs at home in the Philippines, and most of them are poodles. Yes, twenty-five.",
  "Fun fact: I love making TikTok videos, but I still get shy about looking cringe. I post them anyway."
];
let mysteryIdx = Math.floor(Math.random() * MYSTERY.length);

const WORKS = [
  { id: 'beabie', name: 'Beabie.co', title: 'Beabie.co <span class="opt">(coming soon)</span>', text: 'My own studio site, where a tangled satin ribbon unties itself as you scroll.' },
  { id: 'ttt', name: 'TTT Hair Studio', title: 'TTT Hair Studio', text: 'A cinematic website for a local hair salon.' },
  { id: 'tammy', name: 'Tammy Lash and Brows', title: 'Tammy Lash &amp; Brows', text: 'A lash studio site with a full treatment menu.' },
  { id: 'asg', name: 'ASG Autos', title: 'ASG Autos', text: 'A workshop site with car search, service bookings and a staff portal.' }
];

const CARDS = {
  about: `
    <p class="body-text">I'm the person you call when the system won't behave. I spent three years running cybersecurity projects for a big telco in the Philippines, finished my Master of IT at RMIT, and now I look after SAP at a busy healthcare distribution centre. I learned the whole system in two weeks, and now I'm the one teaching it.</p>
    <p class="body-text" style="margin-top:12px">On the side I run Beabie, my little studio, where I build websites for small businesses. I love taking something messy and confusing, making it simple, then writing the guide so nobody gets stuck again.</p>
    <p class="body-text" style="margin-top:12px">I learn fast, I ask a lot of questions, and I don't let things drop. I'm based in Melbourne and happy to move to Ballarat or regional Victoria.</p>
    <h3 class="mono small-h">Roles I'm looking for</h3>
    <ul class="chips"><li>Technical business analyst</li><li>Application support analyst</li><li>Systems analyst</li><li>IT support</li><li>Business analyst</li><li>Project coordinator</li><li>Web developer</li></ul>
    <p class="note">Currently studying: Microsoft 365 Endpoint Administrator (MD-102).</p>`,
  skills: `
    <p class="body-text">What I bring on day one.</p>
    <h3 class="mono small-h">Business analysis</h3>
    <ul class="chips"><li>Requirements Gathering</li><li>Process Mapping</li><li>Workflow Analysis</li><li>Stakeholder Management</li><li>Business Case Development</li><li>Data Analysis &amp; Reporting</li></ul>
    <h3 class="mono small-h">Tools and systems</h3>
    <ul class="chips"><li>SAP</li><li>Salesforce CRM</li><li>ServiceNow</li><li>RMS</li><li>Microsoft 365</li><li>Excel (Pivot Tables, VLOOKUP)</li><li>Jira &amp; Confluence</li><li>Trello</li><li>Google Workspace</li><li>Copilot &amp; ChatGPT</li><li>Canva</li><li>DocuSign</li></ul>
    <h3 class="mono small-h">Project and delivery</h3>
    <ul class="chips"><li>Agile / Scrum</li><li>Risk Management</li><li>Cross-functional Coordination</li><li>Project Documentation</li><li>UAT Support</li><li>User Training</li><li>Process Improvement</li></ul>
    <h3 class="mono small-h">Technical</h3>
    <ul class="chips"><li>Angular / HTML / CSS / JavaScript</li><li>Firebase &amp; CI/CD</li><li>Git &amp; GitHub</li><li>Automated Testing</li><li>SQL &amp; MySQL</li><li>REST APIs</li><li>Python / C# / Java / Swift</li><li>UX &amp; Workflow Design</li><li>Technical Documentation</li><li>Troubleshooting &amp; Root-cause Analysis</li><li>Master Data &amp; User Access</li><li>Fortinet Firewall Configuration</li></ul>
    <h3 class="mono small-h">Commercial and operations</h3>
    <ul class="chips"><li>Pre-sales Support</li><li>Proposal Development</li><li>Financial Analysis</li><li>Vendor Management</li><li>Contract Review</li></ul>
    <h3 class="mono small-h">Soft skills</h3>
    <ul class="chips"><li>Attention to Detail</li><li>Adaptability</li><li>Time Management</li><li>Quick Learner</li><li>Takes Initiative</li><li>Strong Work Ethic</li></ul>
    <p class="note">Currently studying: Microsoft 365 Endpoint Administrator (MD-102).</p>`,
  resume: `
    <p class="body-text">My resume has my personal details on it, so I send it out myself. Leave your details and I'll email it to you.</p>
    <form class="contact" novalidate>
      <input type="hidden" name="topic" value="Resume request">
      <label>Your name<input id="rf-name" name="name" autocomplete="name" required></label>
      <label>Your work email<input id="rf-email" name="email" type="email" autocomplete="email" required></label>
      <label><span>Company <span class="opt">(optional)</span></span><input id="rf-company" name="company" autocomplete="organization"></label>
      <label><span>Role you're hiring for <span class="opt">(optional)</span></span><input id="rf-role" name="role"></label>
      <input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="form-msg" role="status"></p>
      <div class="actions"><button class="btn send" type="submit">Send me your resume</button><button class="btn ghost back" type="button">Play again</button></div>
    </form>`,
  contact: `
    <p class="body-text">Hiring, a project, or just saying hi? Send me a message and it lands straight in my inbox.</p>
    <form class="contact" novalidate>
      <label>Your name<input id="cf-name" name="name" autocomplete="name" required></label>
      <label>Your email<input id="cf-email" name="email" type="email" autocomplete="email" required></label>
      <label>What's it about?
        <select id="cf-topic" name="topic">
          <option>A job opportunity</option>
          <option>A project for Beabie</option>
          <option>Just saying hi</option>
        </select>
      </label>
      <label>Message<textarea id="cf-msg" name="message" rows="4" required></textarea></label>
      <input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="form-msg" role="status"></p>
      <div class="actions"><button class="btn send" type="submit">Send message</button><button class="btn ghost back" type="button">Play again</button></div>
    </form>`,
  work: `
    <p class="body-text">Real websites for real small businesses. Designed and built by me. Tap play to watch each one scroll from top to bottom.</p>
    <div class="works">${WORKS.map(w => `
      <figure>
        <div class="vid">
          <video preload="none" muted playsinline loop poster="assets/work-${w.id}.jpg" aria-label="A scroll-through of the ${w.name} website"><source src="assets/work-${w.id}.mp4" type="video/mp4"></video>
          <button class="vplay" type="button" aria-label="Play a scroll-through of ${w.name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button>
        </div>
        <figcaption><b>${w.title}</b>${w.text}</figcaption>
      </figure>`).join('')}
    </div>`
};

function linkFor(kind) {
  const v = CONFIG[kind];
  if (!v) return null;
  return v;
}

function wireLinks() {
  $$('[data-open]').forEach(b => b.addEventListener('click', () => {
    const p = PRIZES.find(x => x.id === b.dataset.open);
    reveal.show(p, b, b);
  }));
  $$('[data-link]').forEach(a => {
    const href = linkFor(a.dataset.link);
    if (href) { a.href = href; a.removeAttribute('aria-disabled'); }
    else {
      a.href = '#';
      a.setAttribute('aria-disabled', 'true');
      a.title = 'Coming soon';
      a.addEventListener('click', e => e.preventDefault());
    }
  });
}

const ballHTML = (p) => `<span class="skin" style="--c:${p.color}"></span>${ICON[p.id]}`;

/* ======================================================
   CONFETTI
   ====================================================== */
const confetti = (() => {
  const canvas = $('#confetti');
  const ctx = canvas.getContext('2d');
  const COLORS = ['#C4142F', '#F4B3C4', '#7FA6DE', '#FFFFFF', '#E23A5A', '#F9D3DC'];
  let parts = [], raf = null, last = 0;
  function size() {
    const d = Math.min(liteMQ.matches ? 1.5 : 2, devicePixelRatio || 1);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function burst(x, y) {
    if (reduce()) return;
    size();
    const R = rng(Date.now() & 0xffff);
    const n = liteMQ.matches ? 80 : 160;
    for (let i = 0; i < n; i++) {
      const a = R() * Math.PI * 2;
      const sp = 5 + R() * 11;
      parts.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6,
        w: 6 + R() * 7, h: 4 + R() * 6, r: R() * 6.3, vr: (R() - .5) * .35,
        c: COLORS[Math.floor(R() * COLORS.length)], round: R() < .3, life: 0, max: 110 + R() * 60
      });
    }
    if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  }
  function tick(now) {
    const dt = Math.min(2.5, last ? (now - last) / 16.667 : 1);
    last = now;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life < p.max && p.y < innerHeight + 40);
    for (const p of parts) {
      p.life += dt;
      p.vx *= Math.pow(.985, dt); p.vy = p.vy * Math.pow(.985, dt) + .32 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      const fade = Math.min(1, (p.max - p.life) / 30);
      ctx.globalAlpha = Math.max(0, fade);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if (p.c === '#FFFFFF') { ctx.strokeStyle = '#F1B8C5'; ctx.lineWidth = 1; }
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.h * .6, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7)) + 1); if (p.c === '#FFFFFF') ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h * .5); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (parts.length) raf = requestAnimationFrame(tick);
    else { raf = null; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function stop() { parts = []; if (raf) { cancelAnimationFrame(raf); raf = null; } ctx.clearRect(0, 0, canvas.width, canvas.height); }
  return { burst, stop };
})();

/* ======================================================
   CONTACT FORM (sent by Web3Forms to Bea's inbox)
   ====================================================== */
function wireForm(form) {
  const msg = $('.form-msg', form);
  const send = $('.send', form);
  const say = (t, bad) => { msg.textContent = t; msg.classList.toggle('bad', !!bad); };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
    if (d.botcheck) return;
    const empty = $$('[required]', form).find(el => !el.value.trim());
    if (empty) { empty.focus(); return say('Please fill in ' + empty.parentNode.firstChild.textContent.trim().toLowerCase() + '.', true); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return say('Please check your email address.', true);
    const isResume = d.topic === 'Resume request';
    const { botcheck, ...fields } = d;
    if (!CONFIG.formKey) return say('This form is not switched on yet. Please find me on LinkedIn for now.', true);
    send.disabled = true; send.textContent = 'Sending...'; say('');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.assign({
          access_key: CONFIG.formKey,
          subject: 'janinabea.com: ' + d.topic + ' from ' + d.name + (d.company ? ' (' + d.company + ')' : ''),
          from_name: 'janinabea.com'
        }, fields))
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.success === false) throw new Error(out.message || 'failed');
      form.reset();
      form.innerHTML = `<p class="sent">${isResume ? "Thank you! I'll email my resume to you soon." : "Thank you! Your message is in my inbox. I'll reply to you soon."}</p><div class="actions"><button class="btn ghost back" type="button">Play again</button></div>`;
      $('.back', form).focus();
      announce('Message sent.');
    } catch {
      send.disabled = false; send.textContent = 'Send message';
      say('Sorry, that did not send. Please try again, or find me on LinkedIn.', true);
    }
  });
}

/* ======================================================
   THE PRIZE MOMENT
   ====================================================== */
const reveal = (() => {
  const overlay = $('#reveal');
  const opener = $('#opener');
  const top = $('.half.top', opener), bottom = $('.half.bottom', opener);
  const card = $('#prize-card');
  let timer = null, returnFocus = null, onClosed = null, opening = false, coverT = null;

  function cancelRedirect() {
    clearTimeout(timer); timer = null;
    const g = $('.going', card);
    if (g) g.remove();
  }

  function close() {
    cancelRedirect();
    clearTimeout(coverT);
    document.body.classList.remove('covered');
    confetti.stop();
    const done = () => {
      overlay.hidden = true;
      overlay.classList.remove('closing');
      document.body.classList.remove('revealing');
      card.innerHTML = '';
      if (returnFocus) returnFocus.focus({ preventScroll: true });
      if (onClosed) onClosed();
    };
    if (reduce()) return done();
    overlay.classList.add('closing');
    setTimeout(done, 280);
  }

  function buildCard(p) {
    const head = `
      <button class="close" type="button" aria-label="Close">×</button>
      <div class="pc-ball${p.light ? ' light' : ''}">${ballHTML(p)}</div>
      <p class="won mono">You won</p>
      <h2 id="prize-title">${p.title}</h2>`;
    if (p.card === 'contact' || p.card === 'resume') {
      card.className = 'prize-card form';
      card.innerHTML = head + CARDS[p.card];
      return null;
    }
    if (p.card === 'mystery' || p.card === 'note') {
      card.className = 'prize-card';
      const line = p.card === 'note' ? p.body : MYSTERY[mysteryIdx++ % MYSTERY.length];   // a new fact each win
      card.innerHTML = head + (p.badge ? `<p class="badge mono">${p.badge}</p>` : '') + `<p class="body-text">${line}</p><div class="actions"><button class="btn ghost back" type="button">Play again</button></div>`;
      return null;
    }
    if (p.card) {
      card.className = 'prize-card wide';
      card.innerHTML = head + CARDS[p.card] + `<div class="actions"><button class="btn ghost back" type="button">Play again</button></div>`;
      return null;
    }
    card.className = 'prize-card';
    const href = linkFor(p.link);
    let html = head + `<p class="body-text">${p.body}</p>`;
    if (!href) {
      html += `<p class="soon">Link coming soon.</p><div class="actions"><button class="btn ghost back" type="button">Play again</button></div>`;
      card.innerHTML = html;
      return null;
    }
    const auto = !reduce();
    if (auto) html += `<div class="going"><p>Taking you to ${p.go}...</p><div class="bar"><i></i></div></div>`;
    html += `<div class="actions"><a class="btn go" href="${href}">${auto ? 'Go now' : p.action}</a><button class="btn ghost back" type="button">${auto ? 'Stay here' : 'Play again'}</button></div>`;
    card.innerHTML = html;
    return auto ? href : null;
  }

  async function show(p, fromEl, focusBack, closedCb) {
    returnFocus = focusBack; onClosed = closedCb;
    cancelRedirect();
    card.innerHTML = '';
    card.classList.remove('enter');
    card.style.visibility = 'hidden';
    overlay.hidden = false;
    document.body.classList.add('revealing');
    opening = true; skipping = false;
    clearTimeout(coverT);
    if (liteMQ.matches) coverT = setTimeout(() => { if (!overlay.hidden) document.body.classList.add('covered'); }, 220);

    if (!reduce()) {
      // the ball leaves the prize door, flies to the middle and pops open
      [top, bottom].forEach(h => { h.innerHTML = `<span class="skin" style="--c:${p.color}"></span>`; h.style.transform = ''; h.style.opacity = '1'; });
      opener.style.opacity = '1';
      const r = fromEl.getBoundingClientRect();
      const dx = r.left + r.width / 2 - innerWidth / 2;
      const dy = r.top + r.height / 2 - innerHeight / 2;
      const s0 = r.width / 120;
      await anim(opener, 'transform', `translate(${dx}px,${dy}px) scale(${s0})`, 'translate(0px,0px) scale(1)', 320, 'cubic-bezier(.34,1.3,.64,1)');
      await anim(opener, 'transform', 'scale(1)', 'scale(1.1) rotate(-7deg)', 90, 'ease-in-out');
      await anim(opener, 'transform', 'scale(1.1) rotate(-7deg)', 'scale(1.1) rotate(7deg)', 90, 'ease-in-out');
      opener.style.transform = 'scale(1)';
      confetti.burst(innerWidth / 2, innerHeight / 2);
      Promise.all([
        anim(top, 'transform', 'translate(0,0) rotate(0deg)', 'translate(-30px,-90px) rotate(-38deg)', 520, 'cubic-bezier(.2,.9,.3,1)'),
        anim(bottom, 'transform', 'translate(0,0) rotate(0deg)', 'translate(24px,70px) rotate(18deg)', 520, 'cubic-bezier(.2,.9,.3,1)'),
        anim(opener, 'opacity', '1', '0', 520, 'cubic-bezier(.6,0,1,1)')
      ]);
      await wait(90);
    } else {
      opener.style.opacity = '0';
    }

    opening = false; skipping = false;
    const href = buildCard(p);
    card.style.visibility = '';
    void card.offsetWidth;
    card.classList.add('enter');
    card.focus({ preventScroll: true });
    announce('You won ' + p.title + '.' + (href ? ' Taking you to ' + p.go + '. Press Stay here to cancel.' : ''));

    $$('.vid', card).forEach(v => {
      const video = $('video', v);
      $('.vplay', v).addEventListener('click', () => {
        $$('video', card).forEach(o => { if (o !== video) o.pause(); });   // one at a time
        v.classList.add('playing');
        video.controls = true;
        video.play().catch(() => {});
      });
    });
    const form = $('form.contact', card);
    if (form) wireForm(form);
    if (href) {
      const g = $('.going', card);
      g.style.setProperty('--dur', REDIRECT_MS + 'ms');
      g.classList.add('run');
      timer = setTimeout(() => { timer = null; location.href = href; }, REDIRECT_MS);
    }
  }

  overlay.addEventListener('pointerdown', () => {
    if (!opening) return;
    skipping = true;
    document.getAnimations().forEach(a => { if (a.effect && a.effect.target && overlay.contains(a.effect.target)) a.finish(); });
  });
  overlay.addEventListener('click', e => { if (e.target === overlay && !opening && !skipping) close(); });
  card.addEventListener('click', e => { if (e.target.closest('.close, .back')) close(); });
  document.addEventListener('keydown', e => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') {   // keep focus inside the card
      const f = $$('a[href], button, input:not(.hp), select, textarea', card);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  addEventListener('pagehide', cancelRedirect);
  return { show };
})();

/* ======================================================
   THE CLAW MACHINE
   ====================================================== */
function initMachine() {
  const machine = $('#claw-machine');
  const cab = $('.cab', machine);
  const ballsEl = $('#balls');
  const gantry = $('#gantry');
  const cable = $('#cable');
  const rig = $('#rig');
  const carry = $('#carry');
  const marquee = $('#marquee-text');
  const stick = $('#stick');
  const btnL = $('#btn-left'), btnR = $('#btn-right'), btnDrop = $('#btn-drop');
  const door = $('#door'), doorBall = $('#door-ball');

  const SLOTS = PRIZES.map((_, i) => 27 + i * 9.5);     // ball centers, % of cab width
  const HOME = 12.5;                                     // over the chute
  let pos = -1;       // -1 = parked over the chute
  let x = 0;
  let busy = false;

  ballsEl.innerHTML = PRIZES.map((p, i) => `<button class="ball${p.light ? ' light' : ''}" type="button" data-i="${i}" style="left:${SLOTS[i]}%" aria-label="${p.title}">${ballHTML(p)}</button>`).join('');
  const balls = $$('.ball', ballsEl);

  // decorative pile behind the prizes
  const R = rng(7);
  const cols = ['#F4B3C4', '#C4142F', '#FFF3F6', '#7FA6DE', '#F1B8C5', '#9E1034', '#E23A5A'];
  const rows = [{ b: -6, x0: 26, back: false }, { b: 3, x0: 30.5, back: true }];
  let pile = '';
  // back row first so the front row overlaps it
  [...rows].reverse().forEach(row => {
    for (let lx = row.x0; lx < 97; lx += 9) {
      const c = cols[Math.floor(R() * cols.length)];
      const jx = (R() - .5) * 2.4, jb = (R() - .5) * 2;
      pile += `<i class="${row.back ? 'rear' : ''}" style="left:${(lx + jx).toFixed(1)}%;bottom:${(row.b + jb).toFixed(1)}%"><span class="skin" style="--c:${c}"></span></i>`;
    }
  });
  $('.fillers', cab).innerHTML = pile;

  const pxFor = (pct) => cab.clientWidth * pct / 100;
  const cableLen = () => cable.offsetHeight || 40;
  const setX = (px) => { x = px; gantry.style.transform = `translateX(${px}px)`; };
  setX(pxFor(HOME));
  rig.classList.add('open');

  const sizeCarry = () => carry.style.setProperty('--bd', balls[0].getBoundingClientRect().width + 'px');
  sizeCarry();

  let swapT;
  function setMarquee(text) {
    clearTimeout(swapT);
    if (reduce()) { marquee.textContent = text; return; }
    marquee.classList.add('swap');
    swapT = setTimeout(() => { marquee.textContent = text; marquee.classList.remove('swap'); }, 150);
  }
  const markTarget = () => balls.forEach((b, i) => b.classList.toggle('target', i === pos));

  async function moveTo(i) {
    const target = i < 0 ? pxFor(HOME) : pxFor(SLOTS[i]);
    const from = `translateX(${x}px)`;
    const dur = Math.min(520, 160 + Math.abs(target - x) * 1.3);
    x = target; pos = i;
    markTarget();
    setMarquee(i < 0 ? 'PICK A PRIZE' : PRIZES[i].label);
    await anim(gantry, 'transform', from, `translateX(${target}px)`, dur, 'cubic-bezier(.33,1,.68,1)');
  }

  function nudgeStick(dir) {
    stick.classList.remove('l', 'r');
    stick.classList.add(dir);
    clearTimeout(nudgeStick.t);
    nudgeStick.t = setTimeout(() => stick.classList.remove('l', 'r'), 260);
  }

  function step(dir) {
    if (busy) return;
    nudgeStick(dir < 0 ? 'l' : 'r');
    const n = pos < 0 ? 0 : clamp(pos + dir, 0, SLOTS.length - 1);
    if (n === pos) return;
    moveTo(n);
    announce(PRIZES[n].title);
  }

  function dropDistance(i) {
    const ball = balls[i].getBoundingClientRect();
    const rigR = rig.getBoundingClientRect();
    return Math.max(8, ball.top + ball.height * 0.4 - (rigR.top + rigR.height * 0.84));
  }

  function lock(on) {
    busy = on;
    machine.classList.toggle('busy', on);
    [btnL, btnR, btnDrop].forEach(b => b.setAttribute('aria-disabled', on ? 'true' : 'false'));
  }

  async function grab() {
    if (busy) return;
    lock(true);
    if (pos < 0) await moveTo(0);
    const i = pos, p = PRIZES[i];
    setMarquee('GRABBING...');
    const L = cableLen();
    const d = dropDistance(i);
    const sc = (L + d) / L;
    rig.classList.remove('closed'); rig.classList.add('open');
    await Promise.all([
      anim(rig, 'transform', 'translateY(0px)', `translateY(${d}px)`, 440),
      anim(cable, 'transform', 'scaleY(1)', `scaleY(${sc})`, 440)
    ]);
    rig.classList.remove('open'); rig.classList.add('closed');
    await wait(160);
    carry.className = 'carry show' + (p.light ? ' light' : '');
    carry.innerHTML = ballHTML(p);
    carry.style.transform = 'translateY(0px)';
    carry.style.opacity = '';
    balls[i].classList.add('taken');
    balls[i].classList.remove('target');
    await Promise.all([
      anim(rig, 'transform', `translateY(${d}px)`, 'translateY(0px)', 400),
      anim(cable, 'transform', `scaleY(${sc})`, 'scaleY(1)', 400)
    ]);
    const home = pxFor(HOME);
    await anim(gantry, 'transform', `translateX(${x}px)`, `translateX(${home}px)`, Math.min(480, 180 + Math.abs(home - x) * .9));
    x = home;
    rig.classList.remove('closed'); rig.classList.add('open');
    const fall = cab.clientHeight * 0.7;
    await Promise.all([
      anim(carry, 'transform', 'translateY(0px)', `translateY(${fall}px)`, 280, 'cubic-bezier(.55,0,1,.45)'),
      anim(carry, 'opacity', '1', '0', 280, 'cubic-bezier(.9,0,1,1)')
    ]);
    carry.className = 'carry';
    // the ball drops into the prize door
    doorBall.className = 'door-ball' + (p.light ? ' light' : '');
    doorBall.innerHTML = ballHTML(p);
    door.classList.add('glow');
    setMarquee('YOU WON!');
    await Promise.all([
      anim(doorBall, 'transform', 'translateY(-160%)', 'translateY(0%)', 260, 'cubic-bezier(.34,1.56,.64,1)'),
      anim(doorBall, 'opacity', '0', '1', 120)
    ]);
    await wait(20);
    doorBall.style.opacity = '0';
    reveal.show(p, doorBall, machine, () => {
      setMarquee('PICK A PRIZE');
    });
    door.classList.remove('glow');
    balls[i].classList.remove('taken');
    balls[i].classList.add('respawn');
    setTimeout(() => balls[i].classList.remove('respawn'), 700);
    pos = -1;
    markTarget();
    lock(false);
  }

  btnL.addEventListener('click', () => step(-1));
  btnR.addEventListener('click', () => step(1));
  btnDrop.addEventListener('click', () => grab());
  balls.forEach((b, i) => b.addEventListener('click', async () => {
    if (busy) return;
    if (pos !== i) await moveTo(i);
    grab();
  }));
  function flash(b) { b.classList.add('pressed'); setTimeout(() => b.classList.remove('pressed'), 140); }
  machine.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); flash(btnL); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); flash(btnR); step(1); }
    else if ((e.key === ' ' || e.key === 'Enter') && e.target === machine) { e.preventDefault(); flash(btnDrop); grab(); }
  });

  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (busy) return;
      setX(pos < 0 ? pxFor(HOME) : pxFor(SLOTS[pos]));
      sizeCarry();
    }, 120);
  });
}

wireLinks();
initMachine();
document.addEventListener('visibilitychange', () => document.body.classList.toggle('paused', document.hidden));
})();
