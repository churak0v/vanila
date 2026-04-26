// ============================================================
// Vanila — project detail page dynamic renderer
// ============================================================
(() => {
  const main = document.querySelector('[data-project-id]');
  if (!main) return;

  const projectId = main.dataset.projectId;
  const LANG_KEY  = 'vanila-lang';
  let currentLang = localStorage.getItem(LANG_KEY) || 'ru';
  let projectData = null;

  const t = (obj) => (obj && (obj[currentLang] || obj.en)) || '';

  // Chip colour map
  const CHIP_COLOR = {
    'real-estate': 'chip--blue',  media: 'chip--ghost',
    food: 'chip--green',          d2c: 'chip--ghost',
    finance: 'chip--yellow',      newsletter: 'chip--ghost',
    wellness: 'chip--blue',       community: 'chip--ghost',
    design: 'chip--ghost',        directory: 'chip--ghost',
  };
  const CAT_LABELS = {
    'real-estate': { en: 'Real estate', ru: 'Недвижимость' },
    media:         { en: 'Media',       ru: 'Медиа' },
    food:          { en: 'Beverage',    ru: 'Напитки' },
    d2c:           { en: 'D2C',         ru: 'D2C' },
    finance:       { en: 'Finance',     ru: 'Финансы' },
    newsletter:    { en: 'Newsletter',  ru: 'Рассылка' },
    wellness:      { en: 'Wellness',    ru: 'Здоровье' },
    community:     { en: 'Community',   ru: 'Сообщество' },
    design:        { en: 'Design',      ru: 'Дизайн' },
    directory:     { en: 'Directory',   ru: 'Справочник' },
  };
  const STATUS_LBL = {
    available: { en: 'Status · Available', ru: 'Статус · Доступен' },
    coming:    { en: 'Status · Coming soon', ru: 'Статус · Скоро' },
    reserved:  { en: 'Status · Reserved',  ru: 'Статус · Зарезервирован' },
  };
  const HERO_CLS = { alice: 'pd__hero--alice', green: 'pd__hero--green', vanila: 'pd__hero--vanila', honey: 'pd__hero--honey' };

  function render(p) {
    const lang = currentLang;
    const title = t(p.title);

    // <title>
    document.title = `${title} — Vanila`;

    // head chips
    const chips = (p.category || []).map((c, i) =>
      `<span class="chip ${i === 0 ? (CHIP_COLOR[c] || 'chip--blue') : 'chip--ghost'}">${t(CAT_LABELS[c]) || c}</span>`
    ).join('');
    main.querySelector('[data-pd-chips]').innerHTML = chips;

    // title
    const titleEl = main.querySelector('[data-pd-title]');
    if (titleEl) { titleEl.textContent = title; }

    // positioning
    main.querySelector('[data-pd-positioning]').textContent = t(p.positioning) || t(p.tagline);

    // hero
    const heroEl = main.querySelector('[data-pd-hero]');
    heroEl.className = `pd__hero ${HERO_CLS[p.color] || ''}`;
    main.querySelector('[data-pd-status]').textContent = t(STATUS_LBL[p.status] || STATUS_LBL.available);
    main.querySelector('[data-pd-hero-title]').textContent = t(p.heroTitle);
    main.querySelector('[data-pd-budget]').textContent = p.budget;

    // s1
    main.querySelector('[data-pd-s1h]').textContent = t(p.s1?.h);
    main.querySelector('[data-pd-s1p1]').textContent = t(p.s1?.p1);
    const s1p2 = main.querySelector('[data-pd-s1p2]');
    const p2text = t(p.s1?.p2);
    if (s1p2) { s1p2.textContent = p2text; s1p2.style.display = p2text ? '' : 'none'; }

    // s2
    main.querySelector('[data-pd-s2h]').textContent = t(p.s2?.h);
    const items = p.s2?.items?.[lang] || p.s2?.items?.en || [];
    main.querySelector('[data-pd-s2list]').innerHTML = items.map(i => `<li>${i}</li>`).join('');

    // s3
    main.querySelector('[data-pd-s3h]').textContent = t(p.s3?.h);
    main.querySelector('[data-pd-s3p]').textContent = t(p.s3?.p);

    // s4
    main.querySelector('[data-pd-s4h]').textContent = t(p.s4?.h);
    main.querySelector('[data-pd-s4p]').textContent = t(p.s4?.p);

    // s5
    main.querySelector('[data-pd-s5h]').textContent = t(p.s5?.h);
    main.querySelector('[data-pd-s5p]').textContent = t(p.s5?.p);

    // metrics
    const scores = p.scores || {};
    main.querySelectorAll('[data-pd-score]').forEach(bar => {
      bar.dataset.score = scores[bar.dataset.pdScore] || 3;
    });

    // cta
    main.querySelector('[data-pd-cta-title]').textContent = t(p.ctaTitle) || t({ en: 'Interested in this lot?', ru: 'Интересует этот лот?' });
    main.querySelector('[data-pd-cta-text]').textContent  = t(p.ctaText)  || '';
    main.querySelector('[data-pd-cta-btn]').textContent   = t(p.ctaBtn)   || (lang === 'ru' ? 'Запросить детали' : 'Request details');

    // i18n labels (Budget / Back / Metrics labels)
    const I18N = {
      'pd.budget': { en: 'Entry budget', ru: 'Входной бюджет' },
      'pd.back':   { en: 'Back to projects', ru: 'Назад к проектам' },
      'pd.metrics':{ en: 'Key metrics', ru: 'Ключевые метрики' },
      'pd.buy.title': { en: 'Buy here and now.', ru: 'Купить здесь и сейчас.' },
      'pd.buy.text':  { en: "Leave your Telegram — we'll send the full lot package.", ru: 'Оставьте Telegram — пришлём полный пакет лота.' },
      'pd.buy.btn':   { en: 'Buy now', ru: 'Купить сейчас' },
      'form.name':    { en: 'Your name', ru: 'Ваше имя' },
      'form.consent': { en: 'I agree to the processing of personal data', ru: 'Я согласен на обработку персональных данных' },
      'metric.autonomy':    { en: 'Autonomy', ru: 'Автономность' },
      'metric.complexity':  { en: 'Launch complexity', ru: 'Сложность запуска' },
      'metric.revenue':     { en: 'Revenue potential', ru: 'Потенциал выручки' },
      'metric.scalability': { en: 'Scalability', ru: 'Масштабируемость' },
      'metric.autonomy.tip':    { en: 'How independently the project operates day-to-day. Higher = less involvement needed.', ru: 'Насколько проект работает без вашего ежедневного участия. Выше = меньше рутины.' },
      'metric.complexity.tip':  { en: 'How much effort and resources are needed to launch. Lower = simpler start.', ru: 'Сколько усилий и ресурсов нужно для старта. Ниже = проще войти.' },
      'metric.revenue.tip':     { en: 'Expected earning capacity relative to the entry investment.', ru: 'Ожидаемый доход относительно входного бюджета.' },
      'metric.scalability.tip': { en: 'How well the model grows with demand without proportional cost increases.', ru: 'Насколько хорошо модель растёт без пропорционального роста затрат.' },
    };
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      const val = I18N[key]?.[lang] || I18N[key]?.en;
      if (val) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      const val = I18N[key]?.[lang] || I18N[key]?.en;
      if (val) el.placeholder = val;
    });
    document.querySelectorAll('[data-lang-label]').forEach(el => {
      el.textContent = lang === 'en' ? 'RU' : 'EN';
    });

    // re-run split animation on title
    if (window.__runSplit && titleEl) {
      titleEl.classList.remove('split', 'is-in');
      window.__runSplit(titleEl);
      if (window.__revealIO) window.__revealIO.observe(titleEl);
    }
  }

  async function loadAndRender() {
    try {
      let projects;
      try {
        const res = await fetch('/api/projects');
        if (!res.ok) throw new Error('API error');
        projects = await res.json();
      } catch(e) {
        projects = window.VANILA_PROJECTS || [];
      }
      projectData = projects.find(p => p.id === projectId);
      if (!projectData) { main.innerHTML = '<p style="padding:40px">Project not found</p>'; return; }
      render(projectData);
      // kick off script.js observers after content is in DOM
      if (window.__revealIO) {
        document.querySelectorAll('.pd__section, .pd__card').forEach(el => {
          el.classList.add('will-reveal');
          window.__revealIO.observe(el);
        });
        document.querySelectorAll('.metrics__bar').forEach(el => window.__revealIO.observe(el));
      }
    } catch(e) {
      console.warn('pd.js: API unavailable', e);
    }
  }

  // Re-render on language switch
  const origApplyLang = window.__applyLang;
  document.addEventListener('vanila:langchange', (e) => {
    currentLang = e.detail.lang;
    if (projectData) render(projectData);
  });

  // expose for script.js lang toggle
  window.__pdLang = (lang) => { currentLang = lang; if (projectData) render(projectData); };

  loadAndRender();
})();
