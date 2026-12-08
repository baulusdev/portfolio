/* ------------------------------------------------------------------
 * Settings: change contact details here.
 * ------------------------------------------------------------------ */
const CONTACT = {
  whatsapp: '85267595429',                          // digits only, with country code
  linkedin: 'https://linkedin.com/in/luis-herzog',
  email: ''                                         // add an address to show the "Send by email" button
};

(function () {
  const dict = window.I18N;
  const state = { lang: 'en', answers: {} };

  /* ---------------- Language ---------------- */

  function detectLang() {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    if (fromUrl && dict[fromUrl]) return fromUrl;
    try {
      const saved = localStorage.getItem('lang');
      if (saved && dict[saved]) return saved;
    } catch (e) { /* storage unavailable */ }
    return (navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en';
  }

  function t(key, vars) {
    let s = (dict[state.lang] && dict[state.lang][key]) ?? dict.en[key] ?? key;
    if (vars) Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }

  // Plain-text version of a dictionary entry (for messages, placeholders)
  function tText(key, vars) {
    const el = document.createElement('textarea');
    el.innerHTML = t(key, vars);
    return el.value;
  }

  function applyLang(lang) {
    state.lang = lang;
    document.documentElement.lang = lang;
    document.title = tText('meta.title');
    document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = tText(el.dataset.i18nPlaceholder); });
    document.querySelectorAll('.lang-switch [data-lang]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
    renderReplies();
    try { localStorage.setItem('lang', lang); } catch (e) { /* ignore */ }
    if (window.Reveal && Reveal.isReady()) Reveal.layout();
  }

  document.querySelectorAll('.lang-switch [data-lang]').forEach(b => {
    b.addEventListener('click', () => applyLang(b.dataset.lang));
  });

  /* ---------------- Reveal (scroll view) ---------------- */

  const narrowQuery = window.matchMedia('(max-width: 700px)');
  const size = () => narrowQuery.matches
    ? { width: 500, height: 920 }
    : { width: 1100, height: 720 };

  document.documentElement.classList.toggle('is-narrow', narrowQuery.matches);

  Reveal.initialize({
    view: 'scroll',
    scrollProgress: true,
    scrollSnap: 'proximity',
    scrollLayout: 'full',
    hash: true,
    controls: false,
    progress: false,
    center: true,
    margin: 0.08,
    ...size()
  });

  narrowQuery.addEventListener('change', () => {
    document.documentElement.classList.toggle('is-narrow', narrowQuery.matches);
    Reveal.configure(size());
  });

  // Timeline steps appear one after another when the "Journey" section comes into view
  const timeline = document.querySelector('.timeline');
  if (timeline && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries, obs) => {
      entries.forEach(e => { if (e.isIntersecting) { timeline.classList.add('in'); obs.disconnect(); } });
    }, { threshold: 0.4 }).observe(timeline);
  } else if (timeline) {
    timeline.classList.add('in');
  }

  // Scroll smoothly to a section (used by the answer buttons)
  function goTo(id) {
    const section = document.getElementById(id);
    if (!section) return;
    const page = section.closest('.scroll-page') || section;
    page.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- Messages to Luis ---------------- */

  function send(channel, text) {
    if (channel === 'whatsapp') {
      window.open('https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      return Promise.resolve();
    }
    if (channel === 'email' && CONTACT.email) {
      location.href = 'mailto:' + CONTACT.email +
        '?subject=' + encodeURIComponent(tText('send.subject')) +
        '&body=' + encodeURIComponent(text);
      return Promise.resolve();
    }
    // LinkedIn has no pre-filled messages: copy the text, then open the profile
    const open = () => window.open(CONTACT.linkedin, '_blank', 'noopener');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text)
        .then(() => { open(); return 'copied'; })
        .catch(() => { open(); return 'copyfail'; });
    }
    open();
    return Promise.resolve('copyfail');
  }

  if (CONTACT.email) {
    document.querySelectorAll('[data-channel="email"]').forEach(b => { b.hidden = false; });
  }

  // "Your turn" free-text question
  document.querySelectorAll('[data-send]').forEach(group => {
    const field = document.getElementById(group.dataset.send);
    const reply = group.parentElement.querySelector('.reply');
    group.querySelectorAll('[data-channel]').forEach(btn => {
      btn.addEventListener('click', () => {
        const answer = field.value.trim();
        if (!answer) {
          reply.textContent = tText('q2.empty');
          field.focus();
          return;
        }
        reply.textContent = '';
        send(btn.dataset.channel, tText(group.dataset.prefixKey) + answer).then(result => {
          if (result === 'copied') reply.textContent = tText('send.copied');
          if (result === 'copyfail') reply.textContent = tText('send.copyfail');
        });
      });
    });
  });

  /* ---------------- Multiple-choice questions ---------------- */

  function renderReplies() {
    document.querySelectorAll('[data-question]').forEach(group => {
      const q = group.dataset.question;
      const answer = state.answers[q];
      const reply = group.parentElement.querySelector('.reply');
      group.querySelectorAll('.choice').forEach(c => {
        c.classList.toggle('selected', c.dataset.answer === answer);
        c.setAttribute('aria-pressed', String(c.dataset.answer === answer));
      });
      if (!answer) { reply.innerHTML = ''; return; }
      reply.innerHTML = q === 'purpose' ? t('q1.reply.' + answer) : t('next.reply');
    });
  }

  document.querySelectorAll('[data-question] .choice').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.closest('[data-question]').dataset.question;
      state.answers[q] = btn.dataset.answer;
      renderReplies();
      if (btn.dataset.goto) setTimeout(() => goTo(btn.dataset.goto), 900);
    });
  });

  // "Tell me why" link after picking a city
  document.addEventListener('click', e => {
    const link = e.target.closest('[data-share-city]');
    if (!link) return;
    e.preventDefault();
    const choice = document.querySelector('[data-question="city"] .choice.selected');
    const city = choice ? choice.textContent.trim() : '';
    send('whatsapp', tText('next.prefix', { city }));
  });

  /* ---------------- Small reveal buttons ---------------- */

  document.querySelectorAll('[data-reveal]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.reveal).hidden = false;
      btn.hidden = true;
    });
  });

  applyLang(detectLang());
})();
