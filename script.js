// ============================================================
// Vanila — storefront interactions
// ============================================================
(() => {
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch        = matchMedia('(hover: none)').matches;

  // ----------------------------------------------------------
  // Split-text helper (extracted for re-use by i18n)
  // ----------------------------------------------------------
  function runSplit(el) {
    const nodes = Array.from(el.childNodes);
    el.innerHTML = '';
    let idx = 0;
    const wrap = (text, parent) => {
      const words = text.split(/(\s+)/);
      words.forEach(w => {
        if (/^\s+$/.test(w)) {
          parent.appendChild(document.createTextNode(w));
        } else if (w.length) {
          const wrapEl = document.createElement('span');
          wrapEl.className = 'word';
          const inner = document.createElement('span');
          inner.textContent = w;
          inner.style.setProperty('--i', idx++);
          wrapEl.appendChild(inner);
          parent.appendChild(wrapEl);
        }
      });
    };
    nodes.forEach(n => {
      if (n.nodeType === Node.TEXT_NODE) {
        wrap(n.textContent, el);
      } else if (n.nodeType === Node.ELEMENT_NODE) {
        const clone = n.cloneNode(false);
        el.appendChild(clone);
        wrap(n.textContent, clone);
      }
    });
    el.classList.add('split');
  }

  // ----------------------------------------------------------
  // i18n — language toggle (EN / RU), persisted in localStorage
  // ----------------------------------------------------------
  const LANG_KEY = 'vanila-lang';
  let currentLang = localStorage.getItem(LANG_KEY) || 'ru';

  const translations = {
    en: {
      // nav
      'nav.projects': 'Projects',
      'nav.how': 'How it works',
      'nav.about': 'About',
      'nav.contact': 'Contact',
      'nav.sell': 'Sell your project',
      'nav.browse': 'Browse projects',
      // marquee
      'marquee': ['Curated selection', 'Built for distribution', 'Sale-ready positioning', 'Niche-first opportunities'],
      // hero stack cards
      'stack.c1.name': 'UrbanYield',
      'stack.c2.name': 'Ferment & Co',
      'stack.c3.name': 'North Signal',
      'stack.c1.cat': 'Real estate media',
      'stack.c2.cat': 'Beverage D2C',
      'stack.c3.cat': 'Finance media',
      'stack.available': 'Available',
      'stack.soon': 'Coming soon',
      'stack.entry': 'Entry',
      // hero
      'hero.badge': 'Curated storefront · 5 projects live',
      'hero.title': 'Curated digital projects, ready to launch or resell.',
      'hero.sub': 'Vanila is a storefront of packaged digital ventures — each one shipped with positioning, launch logic and the key operating metrics you need to decide in minutes, not weeks.',
      'hero.view': 'View projects',
      'hero.how': 'How it works →',
      'hero.lots': 'available lots',
      'hero.cats': 'categories',
      'hero.range': 'entry range',
      // about
      'about.eyebrow': 'What is Vanila',
      'about.title': 'Not ideas — real businesses.',
      'about.lede': 'A marketplace of already-running digital projects with revenue inside. No building from scratch, no blind testing, no months wasted on launch — just pick a ready business and keep growing it.',
      'about.t1.title': 'No starting from zero',
      'about.t1.text': 'The project is already packaged and live.',
      'about.t2.title': 'Money already in',
      'about.t2.text': 'Monetization works and generates real revenue.',
      'about.t3.title': 'Continue immediately',
      'about.t3.text': 'You buy a ready business and focus on growth, not launch chaos.',
      // projects section
      'proj.eyebrow': 'The collection · Spring 2026',
      'proj.title': 'Projects on the shelf.',
      'proj.lots': 'lots on display',
      'proj.filter.all': 'All',
      'proj.filter.media': 'Media',
      'proj.filter.commerce': 'Commerce',
      'proj.filter.community': 'Community',
      'proj.filter.directory': 'Directory',
      // card 1 – UrbanYield
      'card1.cat': 'Real estate · Media',
      'card1.one': 'Curated real-estate media focused on investment-worthy lots.',
      'card.revenue': 'Est. monthly revenue',
      'form.consent': 'I agree to the processing of personal data',
      'card1.budget': 'Entry budget',
      'card1.why': 'Media-first concept with a strong content loop — monetization through placements, premium access and curated deal flow.',
      'card1.action': 'View details',
      // card 2 – Ferment & Co
      'card2.cat': 'Beverage · D2C',
      'card2.one': 'A small-batch craft fermentation brand, packaged for D2C launch.',
      'card2.budget': 'Entry budget',
      'card2.why': 'Strong visual identity, supply blueprint and content-ready lookbook. Flip-friendly once the first SKUs are in rotation.',
      'card2.action': 'View details',
      // card 3 – North Signal
      'card3.cat': 'Finance · Newsletter',
      'card3.one': 'A weekly intelligence brief for founders tracking public markets.',
      'card3.budget': 'Entry budget',
      'card3.why': 'Editorial voice, a pre-built content engine and a sponsorship template that compounds with each issue.',
      'card3.action': 'Request access',
      // card 4 – Quiet Hours
      'card4.cat': 'Wellness · Community',
      'card4.one': 'A members-only platform for sleep, focus and slow living.',
      'card4.budget': 'Entry budget',
      'card4.why': 'A calm, premium-feeling brand with a subscription engine and a pipeline of hero content ready to ship.',
      'card4.action': 'View details',
      // card 5 – Atelier Index
      'card5.cat': 'Design · Directory',
      'card5.one': 'A curated directory of independent studios and makers.',
      'card5.budget': 'Entry budget',
      'card5.why': 'Low-friction launch with a directory model that scales by geography and vertical — monetized through featured listings and briefs.',
      'card5.action': 'Ask price',
      // metrics (shared)
      'metric.autonomy': 'Autonomy',
      'metric.autonomy.tip': 'How independently the project operates day-to-day. Higher = less involvement needed.',
      'metric.complexity': 'Launch complexity',
      'metric.complexity.tip': 'How much effort and resources are needed to launch. Lower = simpler start.',
      'metric.revenue': 'Revenue potential',
      'metric.revenue.tip': 'Expected earning capacity relative to the entry investment.',
      'metric.scalability': 'Scalability',
      'metric.scalability.tip': 'How well the model grows with demand without proportional cost increases.',
      'pd.buy.title': 'Buy here and now.',
      'pd.buy.text': 'Leave your Telegram — we\'ll send the full lot package and walk you through next steps.',
      'pd.buy.btn': 'Buy now',
      // status badges
      'status.available': 'Available',
      'status.soon': 'Coming soon',
      'status.reserved': 'Reserved',
      // how it works
      'how.eyebrow': 'How it works',
      'how.title': 'Came. Saw. Took.',
      'how.s1.title': 'Came',
      'how.s1.text': 'Opened the storefront and found a project that fits your niche, budget and model.',
      'how.s2.title': 'Saw',
      'how.s2.text': 'Looked at how it works, what it earns and what is included in the handover.',
      'how.s3.title': 'Took',
      'how.s3.text': 'Got a ready business and now take it wherever you want.',
      // statements
      'stmt.eyebrow': 'Our approach',
      'stmt.title': 'Only verified, transfer-ready projects.',
      'stmt1.title': 'Ready-to-go only.',
      'stmt1.text': 'No raw ideas or half-built concepts. Every project in the storefront is already operating and generating revenue.',
      'stmt2.title': 'Rigorous business check.',
      'stmt2.text': 'We look at reality, not promises — how the project earns, how it is structured, and whether it can be honestly handed over to a new owner.',
      'stmt3.title': 'Fully packaged.',
      'stmt3.text': 'The buyer immediately sees what is inside, how it works, and what can drive growth from day one.',
      'stmt4.title': 'Full handover — everything included.',
      'stmt4.text': 'All data, access, accounts, domains, materials and the working base are transferred to the new owner in full.',
      // CTA / contact
      'cta.eyebrow': 'Get in touch',
      'cta.title': "Seeing something you'd like to own?",
      'cta.text': 'Request a lot brief, ask about a reserved project, or pitch us something for the next drop.',
      'cta.gift': 'Month of support included — free for anyone who reaches out through this form.',
      'form.telegram': 'Telegram',
      'form.name': 'Your name',
      'form.contact': 'Email / Telegram',
      'form.contact.ph': 'hello@email.com or @username',
      'form.interest': "I'm interested in",
      'form.note': 'Short note (optional)',
      'form.note.ph': 'Which lot, what timeline, anything else we should know.',
      'form.opt.buy': 'Buying a listed project',
      'form.opt.sell': 'Selling my project via Vanila',
      'form.opt.partner': 'Partnership / distribution',
      'form.opt.curious': 'Just curious',
      'form.submit': 'Send request',
      'form.hint': 'We reply within one working day.',
      'form.err': 'Please add your name and a valid email.',
      'form.ok': "we'll be in touch.",
      // sticky CTA
      'sticky.label': 'Explore the collection',
      'sticky.btn': 'View projects →',
      // footer
      'foot.tagline': 'Curated digital projects, ready to launch or resell.',
      'foot.col1': 'Explore',
      'foot.col2': 'Work with us',
      'foot.col3': 'Contact',
      'foot.buy': 'Buy a project',
      'foot.sell': 'Sell your project',
      'foot.partnerships': 'Partnerships',
      'foot.copy': '© 2026 Vanila. All listings shown are indicative.',
      'foot.note': 'By using this site you accept the terms of the public offer.',
      // project pages – shared
      'pd.back': 'Back to projects',
      'pd.metrics': 'Key metrics',
      'pd.budget': 'Entry budget',
      // UrbanYield project page
      'uy.positioning': 'A media-first storefront for investment-worthy lots — curated, annotated, and built to compound attention into deal flow.',
      'uy.hero.title': 'Media-led real estate. Curated, not cluttered.',
      'uy.status': 'Status · Available',
      'uy.s1.h': 'What this project is',
      'uy.s1.p1': 'UrbanYield turns real-estate listings into a curated media property. Instead of competing on inventory volume, it wins on editorial voice, investment framing and distribution — the way the best newsletters and style magazines do.',
      'uy.s1.p2': "The lot arrives with a brand system, a content engine ready to ship, a backlog of hero pieces and a monetization ladder that doesn't depend on commissions alone.",
      'uy.s2.h': "What's included in the lot",
      'uy.s2.li1': 'Brand concept, name, verbal identity and visual system.',
      'uy.s2.li2': 'Landing page plus editorial template system.',
      'uy.s2.li3': 'Content strategy with 12 months of topic planning.',
      'uy.s2.li4': 'Social playbook for Instagram, Telegram and short-form video.',
      'uy.s2.li5': 'Monetization ladder: placements, premium access, deal-flow room.',
      'uy.s2.li6': 'Positioning deck, FAQ and category-entry narrative.',
      'uy.s3.h': 'How it monetizes',
      'uy.s3.p1': 'Four stacked revenue lines: placement fees from developers, premium membership for early access, a deal-flow room for partners and paid distribution on hand-picked objects. The media audience is the real moat.',
      'uy.s4.h': "Who it's for",
      'uy.s4.p1': 'Buyers who understand media as distribution, agents who want to graduate from listing services, or investors who prefer to own the attention layer above the transaction.',
      'uy.s5.h': 'Why now',
      'uy.s5.p1': "Classifieds are losing trust to curated voices. Buyers increasingly want a point of view before they want a spreadsheet. UrbanYield is built for exactly that shift — and it's positioned to be either launched or flipped to a player that already has inventory.",
      'uy.cta.title': 'Interested in this lot?',
      'uy.cta.text': 'Request the full brief or ask a question — we reply within one working day.',
      'uy.cta.btn': 'Request details',
      // Ferment & Co project page
      'fc.positioning': 'A small-batch craft fermentation label, packaged for a D2C launch — brand, supply blueprint and content-ready lookbook included.',
      'fc.hero.title': 'Slow craft, fast distribution. A beverage brand ready to ship.',
      'fc.status': 'Status · Available',
      'fc.s1.h': 'What this project is',
      'fc.s1.p1': 'Ferment & Co is a craft beverage label built for a world that has quietly shifted from alcohol to non-alcoholic wellness. The brand tone is understated and editorial, the packaging is studio-grade, and every SKU is designed to be photographable without extra styling.',
      'fc.s1.p2': 'You inherit a playable brand — not a recipe book. The production logic is there, the suppliers are scouted, and the lookbook is content-ready for launch day.',
      'fc.s2.h': "What's included in the lot",
      'fc.s2.li1': 'Brand system: name, story, type, palette, label design.',
      'fc.s2.li2': 'Three SKU concepts with taste briefs and shelf photography direction.',
      'fc.s2.li3': 'Supplier shortlist for bottling, labeling and cold logistics.',
      'fc.s2.li4': 'D2C site structure (Shopify-ready) with subscription logic.',
      'fc.s2.li5': 'Launch campaign playbook — paid, organic and creator channels.',
      'fc.s2.li6': 'Content library of 40+ assets for the first three months.',
      'fc.s3.h': 'How it monetizes',
      'fc.s3.p1': 'Direct-to-consumer sales with a subscription hook, a small hospitality wholesale channel for cafés and wine bars, and a seasonal drop model that creates scarcity and content at the same time.',
      'fc.s4.h': "Who it's for",
      'fc.s4.p1': "Operators with a beverage or hospitality background who want a brand already aligned with the non-alcoholic trend, or investors who'd rather buy packaging excellence than build it.",
      'fc.s5.h': 'Why now',
      'fc.s5.p1': 'The non-alcoholic category is outgrowing most of the adjacent spaces, and the winners are brands that look editorial, not corporate. Ferment & Co is built for that aesthetic and that moment.',
      'fc.cta.title': 'Interested in this lot?',
      'fc.cta.text': 'Request the full brief or ask a question — we reply within one working day.',
      'fc.cta.btn': 'Request details',
      // Quiet Hours project page
      'qh.positioning': 'A members-only platform for sleep, focus and slow living — a calm, premium-feeling brand designed to belong on the home screen, not the app store.',
      'qh.hero.title': 'A quiet, premium corner of the internet for people recovering their attention.',
      'qh.status': 'Status · Available',
      'qh.s1.h': 'What this project is',
      'qh.s1.p1': "Quiet Hours is a membership — part magazine, part app-light ritual companion — built around sleep, focus and slow living. It doesn't try to gamify attention. It tries to protect it.",
      'qh.s1.p2': 'The lot includes a calm visual system, a content pipeline, and the emotional architecture for a brand people actually recommend in private conversations.',
      'qh.s2.h': "What's included in the lot",
      'qh.s2.li1': 'Brand identity, tone and a quiet, literary visual language.',
      'qh.s2.li2': 'Membership site structure with ritual-based onboarding.',
      'qh.s2.li3': 'Starter library: sleep, focus and wind-down programs.',
      'qh.s2.li4': 'Weekly editorial format and 3-month content plan.',
      'qh.s2.li5': 'Community rituals and retention loops designed for calm use.',
      'qh.s2.li6': 'Partnership playbook for adjacent brands and creators.',
      'qh.s3.h': 'How it monetizes',
      'qh.s3.p1': 'A monthly membership with annual upgrade path, curated partnerships with quiet-aligned brands, and seasonal drops of programs and limited goods.',
      'qh.s4.h': "Who it's for",
      'qh.s4.p1': 'A curator with a taste for calm aesthetics, a wellness operator tired of loud marketing, or a creator ready to own a small, loyal audience rather than chase a big, shallow one.',
      'qh.s5.h': 'Why now',
      'qh.s5.p1': "Attention is the currency of the decade, and people increasingly pay to protect it — not to spend more of it. Quiet Hours is positioned at the quiet edge of that movement.",
      'qh.cta.title': 'Interested in this lot?',
      'qh.cta.text': 'Request the full brief or ask a question — we reply within one working day.',
      'qh.cta.btn': 'Request details',
      // North Signal project page
      'ns.positioning': 'A weekly intelligence brief for founders who want to read the markets the way allocators read them — in 10 minutes, not 10 hours.',
      'ns.hero.title': 'A newsletter built like a product. Editorial voice, compounding audience.',
      'ns.status': 'Status · Coming soon',
      'ns.s1.h': 'What this project is',
      'ns.s1.p1': 'North Signal is a curated weekly brief — markets, macro and capital flows — written for operators rather than analysts. The voice is confident, the layout is editorial, and the reading experience is the product.',
      'ns.s1.p2': 'You acquire the brand, the template system, a pre-built content engine and a sponsorship format that gets sharper every issue.',
      'ns.s2.h': "What's included in the lot",
      'ns.s2.li1': 'Editorial brand — name, wordmark, tone-of-voice, section system.',
      'ns.s2.li2': 'Email and web template set built for typographic reading.',
      'ns.s2.li3': 'Research backbone: sources, recurring sections, visualization kit.',
      'ns.s2.li4': '12-issue content roadmap with ready-to-write briefs.',
      'ns.s2.li5': 'Growth plan: referral loop, LinkedIn distribution, syndication.',
      'ns.s2.li6': 'Sponsorship playbook and media kit.',
      'ns.s3.h': 'How it monetizes',
      'ns.s3.p1': 'Primary: native placements and sponsored briefs from funds and fintech. Secondary: a premium tier with deeper weekly data. Long term: a paid community around the newsletter with private signals and AMAs.',
      'ns.s4.h': "Who it's for",
      'ns.s4.p1': 'Writers, analysts or ex-operators who can execute a weekly cadence, and want to own distribution instead of renting it from platforms.',
      'ns.s5.h': 'Why now',
      'ns.s5.p1': "Newsletters have quietly become the most defensible media format of the decade — owned list, direct relationship, shoppable attention. North Signal is built for that shape of audience.",
      'ns.cta.title': 'Join the early list',
      'ns.cta.text': "This lot is coming soon. Request early access and we'll send the brief before it goes public.",
      'ns.cta.btn': 'Request access',
      // Atelier Index project page
      'ai.positioning': 'A curated directory of independent studios and makers — a calm, editorial alternative to noisy freelance marketplaces.',
      'ai.hero.title': 'A directory that behaves like a magazine. Hand-picked, not crowdsourced.',
      'ai.status': 'Status · Reserved',
      'ai.s1.h': 'What this project is',
      'ai.s1.p1': 'Atelier Index is a curated registry — a storefront of independent design studios, craft makers and small agencies. Every entry is a profile styled like a feature, not a listing. Buyers use it to discover, studios pay to be featured, and discovery feels intentional on both sides.',
      'ai.s1.p2': 'The lot arrives with a visual system, a launch roster strategy and a monetization model that scales by vertical and geography.',
      'ai.s2.h': "What's included in the lot",
      'ai.s2.li1': 'Brand system and editorial visual language.',
      'ai.s2.li2': 'Directory site template with profile, search and collection views.',
      'ai.s2.li3': 'Intake process and curation rubric for new studios.',
      'ai.s2.li4': 'Launch roster plan: how to seed the first 100 studios.',
      'ai.s2.li5': 'Monetization kit: featured listings, briefs and sponsored guides.',
      'ai.s2.li6': 'Editorial playbook for quarterly themed collections.',
      'ai.s3.h': 'How it monetizes',
      'ai.s3.p1': "Featured listings, promoted placements inside themed guides, and a small cut on matched briefs between buyers and studios. The model improves as curation tightens — not loosens.",
      'ai.s4.h': "Who it's for",
      'ai.s4.p1': "A curator, editor or design-adjacent operator who understands that the value is in what's not on the list, and who can treat a directory as a publication.",
      'ai.s5.h': 'Why now',
      'ai.s5.p1': 'Buyers are fatigued by generic marketplaces and are looking for trusted editors. Studios are tired of race-to-the-bottom listings and want a venue that treats them as authors. Atelier Index sits exactly between those two needs.',
      'ai.cta.title': 'Currently reserved',
      'ai.cta.text': 'This lot is under a holding agreement. Get on the waitlist or ask about comparable projects in the next drop.',
      'ai.cta.btn': 'Ask price',
    },
    ru: {
      // marquee
      'marquee': ['Кураторский подбор', 'Создано для дистрибуции', 'Готово к продаже', 'Нишевые возможности'],
      // hero stack cards
      'stack.c1.name': 'UrbanYield',
      'stack.c2.name': 'Ferment & Co',
      'stack.c3.name': 'North Signal',
      'stack.c1.cat': 'Недвижимость · Медиа',
      'stack.c2.cat': 'Напитки · D2C',
      'stack.c3.cat': 'Финансы · Медиа',
      'stack.available': 'Доступен',
      'stack.soon': 'Скоро',
      'stack.entry': 'Вход',
      // nav
      'nav.projects': 'Проекты',
      'nav.how': 'Как это работает',
      'nav.about': 'О нас',
      'nav.contact': 'Контакт',
      'nav.sell': 'Продать проект',
      'nav.browse': 'Смотреть проекты',
      // hero
      'hero.badge': 'Кураторский магазин · 5 проектов в продаже',
      'hero.title': 'Готовые цифровые проекты для запуска или выхода.',
      'hero.sub': 'Vanila — витрина упакованных цифровых проектов. Каждый поставляется с позиционированием, логикой запуска и ключевыми метриками, чтобы принять решение за минуты, а не недели.',
      'hero.view': 'Смотреть проекты',
      'hero.how': 'Как это работает →',
      'hero.lots': 'лотов в наличии',
      'hero.cats': 'категории',
      'hero.range': 'диапазон входа',
      // about
      'about.eyebrow': 'Что такое Vanila',
      'about.title': 'Здесь продаются не идеи, а готовые digital-бизнесы.',
      'about.lede': 'Площадка, где собраны уже работающие проекты с деньгами внутри. Не нужно собирать всё с нуля, тестировать вслепую и тратить месяцы на запуск — можно взять готовый бизнес и продолжить его развитие.',
      'about.t1.title': 'Не надо стартовать с нуля',
      'about.t1.text': 'Проект уже упакован и запущен.',
      'about.t2.title': 'Деньги уже есть',
      'about.t2.text': 'Монетизация проектов работает и приносит реальный доход.',
      'about.t3.title': 'Можно сразу продолжать',
      'about.t3.text': 'Покупаешь готовый бизнес и занимаешься ростом, а не хаосом на старте.',
      // projects section
      'proj.eyebrow': 'Коллекция · Весна 2026',
      'proj.title': 'Проекты на полке.',
      'proj.lots': 'лотов в витрине',
      'proj.filter.all': 'Все',
      'proj.filter.media': 'Медиа',
      'proj.filter.commerce': 'Коммерция',
      'proj.filter.community': 'Сообщество',
      'proj.filter.directory': 'Каталог',
      // card 1 – UrbanYield
      'card1.cat': 'Недвижимость · Медиа',
      'card1.one': 'Кураторское медиа о недвижимости, сфокусированное на инвестиционных лотах.',
      'card.revenue': 'Доход / мес',
      'form.consent': 'Я согласен на обработку персональных данных',
      'card1.budget': 'Входной бюджет',
      'card1.why': 'Медиа-концепция с сильным контентным циклом — монетизация через размещения, премиальный доступ и поток сделок.',
      'card1.action': 'Подробнее',
      // card 2 – Ferment & Co
      'card2.cat': 'Напитки · D2C',
      'card2.one': 'Крафтовый бренд ферментированных напитков, упакованный для D2C-запуска.',
      'card2.budget': 'Входной бюджет',
      'card2.why': 'Сильная визуальная идентичность, производственный план и готовый лукбук. Удобен для перепродажи после первых SKU.',
      'card2.action': 'Подробнее',
      // card 3 – North Signal
      'card3.cat': 'Финансы · Рассылка',
      'card3.one': 'Еженедельный разбор для основателей, следящих за публичными рынками.',
      'card3.budget': 'Входной бюджет',
      'card3.why': 'Редакционный голос, готовый контент-движок и спонсорский шаблон, который растёт с каждым выпуском.',
      'card3.action': 'Запросить доступ',
      // card 4 – Quiet Hours
      'card4.cat': 'Здоровье · Сообщество',
      'card4.one': 'Закрытая платформа для сна, фокуса и медленной жизни.',
      'card4.budget': 'Входной бюджет',
      'card4.why': 'Спокойный премиальный бренд с подписочной моделью и готовым контентным пайплайном.',
      'card4.action': 'Подробнее',
      // card 5 – Atelier Index
      'card5.cat': 'Дизайн · Справочник',
      'card5.one': 'Кураторский справочник независимых студий и мастеров.',
      'card5.budget': 'Входной бюджет',
      'card5.why': 'Лёгкий старт с директорийной моделью, масштабируемой по географии и вертикалям — монетизация через платные размещения.',
      'card5.action': 'Узнать цену',
      // metrics (shared)
      'metric.autonomy': 'Автономность',
      'metric.autonomy.tip': 'Насколько проект работает без вашего ежедневного участия. Выше = меньше рутины.',
      'metric.complexity': 'Сложность запуска',
      'metric.complexity.tip': 'Сколько усилий и ресурсов нужно для старта. Ниже = проще войти.',
      'metric.revenue': 'Потенциал выручки',
      'metric.revenue.tip': 'Ожидаемый доход относительно входного бюджета.',
      'metric.scalability': 'Масштабируемость',
      'metric.scalability.tip': 'Насколько хорошо модель растёт без пропорционального роста затрат.',
      'pd.buy.title': 'Купить здесь и сейчас.',
      'pd.buy.text': 'Оставьте Telegram — пришлём полный пакет лота и обсудим следующие шаги.',
      'pd.buy.btn': 'Купить сейчас',
      // status badges
      'status.available': 'Доступен',
      'status.soon': 'Скоро',
      'status.reserved': 'Резерв',
      // how it works
      'how.eyebrow': 'Как это работает',
      'how.title': 'Зашел, увидел, забрал.',
      'how.s1.title': 'Зашел',
      'how.s1.text': 'Открыл витрину и выбрал проект, который подходит по нише, бюджету и модели.',
      'how.s2.title': 'Увидел',
      'how.s2.text': 'Посмотрел, как он устроен, на чём зарабатывает и что входит в передачу.',
      'how.s3.title': 'Забрал',
      'how.s3.text': 'Получил готовый бизнес и дальше двигаешь его под себя.',
      // statements
      'stmt.eyebrow': 'Наш подход',
      'stmt.title': 'Только проверенные и готовые к передаче проекты.',
      'stmt1.title': 'Только готовые проекты.',
      'stmt1.text': 'Никаких сырых идей и недоделанных концептов. В витрину попадают только проекты, которые уже работают и получают доход.',
      'stmt2.title': 'Жёсткая проверка бизнеса.',
      'stmt2.text': 'Смотрим не на обещания, а на реальность: как проект зарабатывает, как устроен и можно ли его честно передать новому владельцу.',
      'stmt3.title': 'Полностью упаковано.',
      'stmt3.text': 'Покупатель сразу видит, что внутри проекта, как он работает и за счёт чего может расти дальше.',
      'stmt4.title': 'Полная передача всего, что нужно.',
      'stmt4.text': 'Все данные, доступы, аккаунты, домены, материалы и рабочая база передаются новому владельцу в полном объёме.',
      // CTA / contact
      'cta.eyebrow': 'Связаться',
      'cta.title': 'Нашли что-то интересное?',
      'cta.text': 'Запросите бриф лота, уточните по зарезервированному проекту или предложите нам свой для следующего дропа.',
      'cta.gift': 'Месяц сопровождения в подарок — бесплатно для всех, кто обращается через эту форму.',
      'form.telegram': 'Telegram',
      'form.name': 'Ваше имя',
      'form.contact': 'Email / Telegram',
      'form.contact.ph': 'hello@email.com или @username',
      'form.interest': 'Меня интересует',
      'form.note': 'Короткое сообщение (необязательно)',
      'form.note.ph': 'Какой лот, какие сроки, что ещё важно знать.',
      'form.opt.buy': 'Купить опубликованный проект',
      'form.opt.sell': 'Продать свой проект через Vanila',
      'form.opt.partner': 'Партнёрство / дистрибуция',
      'form.opt.curious': 'Просто интересуюсь',
      'form.submit': 'Отправить запрос',
      'form.hint': 'Отвечаем в течение одного рабочего дня.',
      'form.err': 'Пожалуйста, укажите имя и корректный email.',
      'form.ok': 'мы свяжемся с вами.',
      // sticky CTA
      'sticky.label': 'Смотреть коллекцию',
      'sticky.btn': 'Все проекты →',
      // footer
      'foot.tagline': 'Цифровые проекты, готовые к запуску или перепродаже.',
      'foot.col1': 'Навигация',
      'foot.col2': 'Работа с нами',
      'foot.col3': 'Контакты',
      'foot.buy': 'Купить проект',
      'foot.sell': 'Продать проект',
      'foot.partnerships': 'Партнёрство',
      'foot.copy': '© 2026 Vanila. Все лоты носят ознакомительный характер.',
      'foot.note': 'Используя сайт, вы принимаете условия публичной оферты.',
      // project pages – shared
      'pd.back': 'Назад к проектам',
      'pd.metrics': 'Ключевые метрики',
      'pd.budget': 'Входной бюджет',
      // UrbanYield project page
      'uy.positioning': 'Медийная витрина инвестиционных лотов — отборные, аннотированные, созданные для конвертации внимания в поток сделок.',
      'uy.hero.title': 'Медиа о недвижимости. Отборное, не перегруженное.',
      'uy.status': 'Статус · Доступен',
      'uy.s1.h': 'Что это за проект',
      'uy.s1.p1': 'UrbanYield превращает листинги недвижимости в кураторское медиа. Вместо конкуренции по объёму инвентаря — победа за счёт редакционного голоса, инвестиционного фрейминга и дистрибуции, как это делают лучшие рассылки и стайл-журналы.',
      'uy.s1.p2': 'Лот поставляется с брендовой системой, готовым контент-движком, беклогом ключевых материалов и лестницей монетизации, не завязанной только на комиссиях.',
      'uy.s2.h': 'Что включено в лот',
      'uy.s2.li1': 'Концепция бренда, название, вербальная идентичность и визуальная система.',
      'uy.s2.li2': 'Лендинг и шаблонная система редакционных материалов.',
      'uy.s2.li3': 'Контент-стратегия с планированием тем на 12 месяцев.',
      'uy.s2.li4': 'Плейбук для Instagram, Telegram и короткого видео.',
      'uy.s2.li5': 'Лестница монетизации: размещения, премиальный доступ, комната сделок.',
      'uy.s2.li6': 'Позиционирующий дек, FAQ и нарратив входа в категорию.',
      'uy.s3.h': 'Как монетизируется',
      'uy.s3.p1': 'Четыре источника дохода: плата за размещение от девелоперов, премиум-подписка для раннего доступа, комната сделок для партнёров и платная дистрибуция отобранных объектов. Медиааудитория — настоящий ров.',
      'uy.s4.h': 'Для кого',
      'uy.s4.p1': 'Покупатели, понимающие медиа как дистрибуцию, агенты, хотящие выйти за рамки листинговых сервисов, или инвесторы, предпочитающие владеть слоем внимания над транзакцией.',
      'uy.s5.h': 'Почему сейчас',
      'uy.s5.p1': 'Классифайды теряют доверие в пользу кураторских голосов. Покупатели всё чаще хотят точку зрения раньше таблицы. UrbanYield создан именно для этого сдвига — и позиционирован для запуска или продажи игроку с уже имеющимся инвентарём.',
      'uy.cta.title': 'Интересует этот лот?',
      'uy.cta.text': 'Запросите полный бриф или задайте вопрос — отвечаем в течение одного рабочего дня.',
      'uy.cta.btn': 'Запросить детали',
      // Ferment & Co project page
      'fc.positioning': 'Крафтовый бренд ферментированных напитков малыми партиями, упакованный для D2C-запуска — бренд, производственный план и готовый лукбук включены.',
      'fc.hero.title': 'Медленное производство, быстрая дистрибуция. Бренд напитков готов к отгрузке.',
      'fc.status': 'Статус · Доступен',
      'fc.s1.h': 'Что это за проект',
      'fc.s1.p1': 'Ferment & Co — крафтовый бренд напитков, созданный для мира, тихо переходящего от алкоголя к безалкогольному велнесу. Тон бренда — сдержанный и редакционный, упаковка студийного уровня, каждый SKU фотогеничен без дополнительного стайлинга.',
      'fc.s1.p2': 'Вы получаете работающий бренд — не книгу рецептов. Производственная логика есть, поставщики отобраны, лукбук готов для дня запуска.',
      'fc.s2.h': 'Что включено в лот',
      'fc.s2.li1': 'Брендовая система: название, история, типографика, палитра, дизайн этикетки.',
      'fc.s2.li2': 'Три SKU-концепта с вкусовыми брифами и направлением фотографии.',
      'fc.s2.li3': 'Шортлист поставщиков для розлива, этикетирования и холодной логистики.',
      'fc.s2.li4': 'Структура D2C-сайта (Shopify-ready) с логикой подписки.',
      'fc.s2.li5': 'Плейбук запускового кампании — платные, органические и креаторские каналы.',
      'fc.s2.li6': 'Контент-библиотека из 40+ ассетов на первые три месяца.',
      'fc.s3.h': 'Как монетизируется',
      'fc.s3.p1': 'Прямые продажи с подписочным хуком, небольшой оптовый канал для кафе и винных баров и сезонная дроп-модель, создающая дефицит и контент одновременно.',
      'fc.s4.h': 'Для кого',
      'fc.s4.p1': 'Операторы с опытом в напитках или гостеприимстве, которым нужен бренд уже в тренде безалкогольного, или инвесторы, предпочитающие купить упаковочное превосходство.',
      'fc.s5.h': 'Почему сейчас',
      'fc.s5.p1': 'Безалкогольная категория обгоняет большинство смежных рынков, а побеждают бренды с редакционной, а не корпоративной эстетикой. Ferment & Co создан именно для этого момента.',
      'fc.cta.title': 'Интересует этот лот?',
      'fc.cta.text': 'Запросите полный бриф или задайте вопрос — отвечаем в течение одного рабочего дня.',
      'fc.cta.btn': 'Запросить детали',
      // Quiet Hours project page
      'qh.positioning': 'Закрытая платформа для сна, фокуса и медленной жизни — спокойный премиальный бренд, созданный для домашнего экрана, а не App Store.',
      'qh.hero.title': 'Тихий, премиальный уголок интернета для людей, восстанавливающих внимание.',
      'qh.status': 'Статус · Доступен',
      'qh.s1.h': 'Что это за проект',
      'qh.s1.p1': 'Quiet Hours — это членство: отчасти журнал, отчасти лёгкий ритуальный компаньон — вокруг сна, фокуса и медленной жизни. Не геймифицирует внимание, а защищает его.',
      'qh.s1.p2': 'Лот включает спокойную визуальную систему, контентный пайплайн и эмоциональную архитектуру бренда, который рекомендуют в личных разговорах.',
      'qh.s2.h': 'Что включено в лот',
      'qh.s2.li1': 'Бренд-идентичность, тон и тихий, литературный визуальный язык.',
      'qh.s2.li2': 'Структура сайта для участников с ритуальным онбордингом.',
      'qh.s2.li3': 'Стартовая библиотека: программы для сна, фокуса и расслабления.',
      'qh.s2.li4': 'Еженедельный редакционный формат и контент-план на 3 месяца.',
      'qh.s2.li5': 'Ритуалы сообщества и петли удержания, разработанные для спокойного использования.',
      'qh.s2.li6': 'Плейбук партнёрства с близкими по духу брендами и авторами.',
      'qh.s3.h': 'Как монетизируется',
      'qh.s3.p1': 'Ежемесячное членство с годовым апгрейдом, кураторские партнёрства с тихими брендами, сезонные дропы программ и лимитированных товаров.',
      'qh.s4.h': 'Для кого',
      'qh.s4.p1': 'Куратор со вкусом к спокойной эстетике, велнес-оператор, устав от громкого маркетинга, или автор, готовый владеть маленькой лояльной аудиторией вместо гонки за большой и поверхностной.',
      'qh.s5.h': 'Почему сейчас',
      'qh.s5.p1': 'Внимание — валюта десятилетия, и люди всё больше платят за его защиту, а не за расход. Quiet Hours стоит на тихом краю этого движения.',
      'qh.cta.title': 'Интересует этот лот?',
      'qh.cta.text': 'Запросите полный бриф или задайте вопрос — отвечаем в течение одного рабочего дня.',
      'qh.cta.btn': 'Запросить детали',
      // North Signal project page
      'ns.positioning': 'Еженедельный разбор для основателей, читающих рынки так, как аллокаторы — за 10 минут, а не за 10 часов.',
      'ns.hero.title': 'Рассылка, построенная как продукт. Редакционный голос, растущая аудитория.',
      'ns.status': 'Статус · Скоро',
      'ns.s1.h': 'Что это за проект',
      'ns.s1.p1': 'North Signal — кураторский еженедельный разбор рынков, макроэкономики и потоков капитала, написанный для операторов, а не аналитиков. Голос уверенный, вёрстка редакционная, и само чтение — продукт.',
      'ns.s1.p2': 'Вы приобретаете бренд, шаблонную систему, готовый контент-движок и спонсорский формат, который точнее с каждым выпуском.',
      'ns.s2.h': 'Что включено в лот',
      'ns.s2.li1': 'Редакционный бренд — название, логотип, тон, система рубрик.',
      'ns.s2.li2': 'Шаблонный набор для email и веба, созданный для типографического чтения.',
      'ns.s2.li3': 'Исследовательский костяк: источники, повторяющиеся рубрики, набор визуализаций.',
      'ns.s2.li4': 'Контент-роадмап на 12 выпусков с готовыми к написанию брифами.',
      'ns.s2.li5': 'План роста: реферальный цикл, дистрибуция в LinkedIn, синдикация.',
      'ns.s2.li6': 'Плейбук спонсорства и медиакит.',
      'ns.s3.h': 'Как монетизируется',
      'ns.s3.p1': 'Основное: нативные размещения и спонсорские брифы от фондов и финтех. Дополнительно: премиум-тариф с более глубокими данными. Долгосрочно: платное сообщество с приватными сигналами и AMA.',
      'ns.s4.h': 'Для кого',
      'ns.s4.p1': 'Авторы, аналитики или бывшие операторы, способные выдерживать еженедельный ритм и желающие владеть дистрибуцией вместо аренды её у платформ.',
      'ns.s5.h': 'Почему сейчас',
      'ns.s5.p1': 'Рассылки тихо стали самым защищённым медиаформатом десятилетия — собственный список, прямые отношения, покупаемое внимание. North Signal создан для этой формы аудитории.',
      'ns.cta.title': 'Записаться первым',
      'ns.cta.text': 'Этот лот скоро появится. Запросите ранний доступ — пришлём бриф до публичной публикации.',
      'ns.cta.btn': 'Запросить доступ',
      // Atelier Index project page
      'ai.positioning': 'Кураторский справочник независимых студий и мастеров — спокойная редакционная альтернатива шумным фриланс-маркетплейсам.',
      'ai.hero.title': 'Справочник, ведущий себя как журнал. Отобранные вручную, не краудсорсинг.',
      'ai.status': 'Статус · Зарезервирован',
      'ai.s1.h': 'Что это за проект',
      'ai.s1.p1': 'Atelier Index — кураторский реестр: витрина независимых дизайн-студий, крафтовых мастеров и небольших агентств. Каждая запись оформлена как фича, а не листинг. Покупатели используют для поиска, студии платят за размещение.',
      'ai.s1.p2': 'Лот поставляется с визуальной системой, стратегией наполнения начального ростера и монетизационной моделью, масштабируемой по вертикалям и географии.',
      'ai.s2.h': 'Что включено в лот',
      'ai.s2.li1': 'Брендовая система и редакционный визуальный язык.',
      'ai.s2.li2': 'Шаблон сайта справочника с профилями, поиском и подборками.',
      'ai.s2.li3': 'Процесс приёма и рубрика кураторства для новых студий.',
      'ai.s2.li4': 'План наполнения ростера: как начать с первых 100 студий.',
      'ai.s2.li5': 'Монетизационный кит: платные размещения, брифы и спонсорские гайды.',
      'ai.s2.li6': 'Редакционный плейбук для ежеквартальных тематических подборок.',
      'ai.s3.h': 'Как монетизируется',
      'ai.s3.p1': 'Платные размещения, продвигаемые позиции в тематических гайдах и небольшой процент с заматченных брифов. Модель улучшается по мере ужесточения кураторства.',
      'ai.s4.h': 'Для кого',
      'ai.s4.p1': 'Куратор, редактор или дизайн-оператор, понимающий, что ценность — в том, чего нет в списке, и способный вести справочник как издание.',
      'ai.s5.h': 'Почему сейчас',
      'ai.s5.p1': 'Покупатели устали от универсальных маркетплейсов и ищут доверенных редакторов. Студии хотят площадку, которая относится к ним как к авторам. Atelier Index стоит именно между этими двумя потребностями.',
      'ai.cta.title': 'В данный момент зарезервирован',
      'ai.cta.text': 'Этот лот под соглашением о резерве. Встаньте в лист ожидания или спросите о похожих проектах в следующем дропе.',
      'ai.cta.btn': 'Узнать цену',
    }
  };

  function t(key) {
    return (translations[currentLang] && translations[currentLang][key]) ||
           (translations.en[key]) || key;
  }

  // ----------------------------------------------------------
  // Dynamic project grid — renders cards from /api/projects
  // ----------------------------------------------------------
  let cachedProjects = [];

  const CAT_LABELS = {
    'real-estate': { en: 'Real estate', ru: 'Недвижимость' },
    media:         { en: 'Media',       ru: 'Медиа' },
    food:          { en: 'Beverage',    ru: 'Напитки' },
    d2c:           { en: 'D2C',         ru: 'D2C' },
    finance:       { en: 'Finance',     ru: 'Финансы' },
    newsletter:    { en: 'Newsletter',  ru: 'Рассылка' },
    wellness:      { en: 'Wellness',    ru: 'Здоровье' },
    community:     { en: 'Community',  ru: 'Сообщество' },
    design:        { en: 'Design',      ru: 'Дизайн' },
    directory:     { en: 'Directory',   ru: 'Справочник' },
    commerce:      { en: 'Commerce',    ru: 'Коммерция' },
  };

  const COLOR_CARD  = { alice:'', green:'card--accent-green', vanila:'card--accent-yellow', honey:'card--accent-blue' };
  const COLOR_CHIP  = { alice:'chip--blue', green:'chip--green', vanila:'chip--yellow', honey:'chip--blue' };
  const STATUS_CLS  = { available:'card__status', coming:'card__status card__status--soon', reserved:'card__status card__status--reserved' };
  const STATUS_LBL  = { available:{en:'Available',ru:'Доступен'}, coming:{en:'Coming soon',ru:'Скоро'}, reserved:{en:'Reserved',ru:'Резерв'} };
  const ACTION_LBL  = { available:{en:'View details',ru:'Подробнее'}, coming:{en:'Request access',ru:'Запросить доступ'}, reserved:{en:'Ask price',ru:'Узнать цену'} };

  function buildCardHtml(p, lang) {
    const title   = p.title?.[lang]   || p.title?.en   || p.id;
    const tagline = p.tagline?.[lang] || p.tagline?.en || '';
    const why     = p.why?.[lang]     || p.why?.en     || '';
    const cats    = (p.category || []).map(c => CAT_LABELS[c]?.[lang] || c).join(' · ');
    const firstCat = (p.category || ['other'])[0];
    const st = p.status || 'available';
    const sc = p.scores || {};

    return `<a class="card ${COLOR_CARD[p.color]||''}" href="projects/${p.slug}.html" data-category="${firstCat}">
      <div class="card__top">
        <span class="chip ${COLOR_CHIP[p.color]||'chip--ghost'}">${cats}</span>
        <span class="${STATUS_CLS[st]||'card__status'}">${STATUS_LBL[st]?.[lang]||st}</span>
      </div>
      <h3 class="card__title">${title}</h3>
      <p class="card__one">${tagline}</p>
      <div class="card__budget">
        <span>${lang==='ru'?'Входной бюджет':'Entry budget'}</span>
        <strong>${p.budget}</strong>
      </div>
      <div class="card__revenue">
        <span>${lang==='ru'?'Доход / мес':'Est. monthly revenue'}</span>
        <strong>${p.revenue}</strong>
      </div>
      <ul class="metrics">
        <li><span class="metrics__label">${lang==='ru'?'Автономность':'Autonomy'}</span><span class="metrics__bar" data-score="${sc.autonomy||3}"><i></i><i></i><i></i><i></i><i></i></span></li>
        <li><span class="metrics__label">${lang==='ru'?'Сложность запуска':'Launch complexity'}</span><span class="metrics__bar" data-score="${sc.complexity||3}"><i></i><i></i><i></i><i></i><i></i></span></li>
        <li><span class="metrics__label">${lang==='ru'?'Потенциал выручки':'Revenue potential'}</span><span class="metrics__bar" data-score="${sc.revenue||3}"><i></i><i></i><i></i><i></i><i></i></span></li>
        <li><span class="metrics__label">${lang==='ru'?'Масштабируемость':'Scalability'}</span><span class="metrics__bar" data-score="${sc.scalability||3}"><i></i><i></i><i></i><i></i><i></i></span></li>
      </ul>
      <p class="card__why">${why}</p>
      <div class="card__foot">
        <span class="card__action">${ACTION_LBL[st]?.[lang]||'View details'}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
      </div>
    </a>`;
  }

  function afterGridRender(gridEl) {
    const cards = $$('.card', gridEl);

    // Filter buttons — bind fresh on each render
    $$('[data-filter]').forEach(btn => {
      btn.onclick = () => {
        const f = btn.dataset.filter;
        $$('[data-filter]').forEach(b => {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        cards.forEach(c => { c.style.display = (f==='all' || c.dataset.category===f) ? '' : 'none'; });
      };
    });

    // Reveal observer
    if (window.__revealIO) {
      cards.forEach(c => { c.classList.add('will-reveal'); window.__revealIO.observe(c); });
      $$('.metrics__bar', gridEl).forEach(el => window.__revealIO.observe(el));
    }

    // Card tilt (desktop only)
    if (!isTouch && !prefersReduced) {
      cards.forEach(card => {
        let rafId = null;
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          const x = e.clientX - r.left, y = e.clientY - r.top;
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            card.style.setProperty('--mx', `${x}px`);
            card.style.setProperty('--my', `${y}px`);
            card.style.setProperty('--rx', `${((y/r.height)-.5)*-4}deg`);
            card.style.setProperty('--ry', `${((x/r.width)-.5)*4}deg`);
          });
        });
        card.addEventListener('mouseleave', () => {
          if (rafId) cancelAnimationFrame(rafId);
          card.style.setProperty('--rx','0deg');
          card.style.setProperty('--ry','0deg');
        });
      });
    }

    buildStack();
  }

  async function renderProjectGrid() {
    const gridEl = $('#projectGrid');
    if (!gridEl) return;
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error('API error');
      cachedProjects = await res.json();
    } catch(e) {
      if (window.VANILA_PROJECTS) {
        cachedProjects = window.VANILA_PROJECTS;
      } else {
        console.warn('API unavailable, no fallback data'); return;
      }
    }
    gridEl.innerHTML = cachedProjects.map(p => buildCardHtml(p, currentLang)).join('');
    afterGridRender(gridEl);
  }

  const STACK_CARD_CLASSES = ['stack__card--a', 'stack__card--b', 'stack__card--c'];

  function buildStack() {
    const container = $('[data-stack]');
    if (!container) return;
    const cards = Array.from($$('#projectGrid .card')).slice(0, 3);
    if (!cards.length) return;

    container.innerHTML = cards.map((card, i) => {
      const chipEl    = card.querySelector('.chip:not(.chip--pill)');
      const statusEl  = card.querySelector('.card__status');
      const titleEl   = card.querySelector('.card__title');
      const budgetEl  = card.querySelector('.card__budget strong');
      const href      = card.getAttribute('href') || '#';

      const chipClass   = chipEl ? Array.from(chipEl.classList).find(c => c.startsWith('chip--') && c !== 'chip--pill') || '' : '';
      const isSoon      = statusEl ? statusEl.classList.contains('card__status--soon') : false;
      const isReserved  = statusEl ? statusEl.classList.contains('card__status--reserved') : false;
      const statusClass = isSoon ? 'stack__status--soon' : isReserved ? 'stack__status--reserved' : '';

      return `<a class="stack__card ${STACK_CARD_CLASSES[i]}" href="${href}">
        <div class="stack__row">
          <span class="chip ${chipClass}">${chipEl ? chipEl.textContent.trim() : ''}</span>
          <span class="stack__status ${statusClass}">${statusEl ? statusEl.textContent.trim() : ''}</span>
        </div>
        <div class="stack__title">${titleEl ? titleEl.textContent.trim() : ''}</div>
        <div class="stack__budget">
          <span>${t('stack.entry')}</span>
          <strong>${budgetEl ? budgetEl.textContent.trim() : ''}</strong>
        </div>
      </a>`;
    }).join('');
  }

  function buildMarquee() {
    const track = $('[data-marquee]');
    if (!track) return;
    const items = translations[currentLang]?.marquee || translations.en.marquee;
    // repeat 6× per half so content always overflows viewport; CSS animates -50%
    const half = Array(6).fill(items).flat()
      .map(s => `<span>${s}</span><span>·</span>`)
      .join('');
    track.innerHTML = half + half;
  }

  function applyLang(lang, rerunSplit) {
    currentLang = lang;
    document.documentElement.lang = lang;

    $$('[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });

    buildMarquee();

    // Re-render project grid in new language (uses cached data, no re-fetch)
    if (cachedProjects.length) {
      const gridEl = $('#projectGrid');
      if (gridEl) {
        gridEl.innerHTML = cachedProjects.map(p => buildCardHtml(p, currentLang)).join('');
        afterGridRender(gridEl); // also calls buildStack()
      } else {
        buildStack(); // project detail pages — no grid but stack may exist
      }
    } else {
      buildStack();
    }

    $$('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    // Sync custom select display value after option text changes
    $$('[data-select]').forEach(select => {
      const selected = select.querySelector('.select__option[aria-selected="true"]');
      const valueEl  = select.querySelector('.select__value');
      if (selected && valueEl) valueEl.textContent = selected.textContent.trim();
    });

    // Re-run split on headings that have both data-split and data-i18n
    if (rerunSplit) {
      $$('[data-i18n][data-split]').forEach(el => {
        el.classList.remove('split', 'is-in');
        runSplit(el);
        if (window.__revealIO) window.__revealIO.observe(el);
      });
    }

    $$('[data-lang-label]').forEach(el => {
      el.textContent = lang === 'en' ? 'RU' : 'EN';
    });

    localStorage.setItem(LANG_KEY, lang);
    // Notify project detail page renderer
    if (window.__pdLang) window.__pdLang(lang);
  }

  // Apply saved language before split runs
  applyLang(currentLang, false);

  // Lang toggle
  $$('[data-lang-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      applyLang(currentLang === 'en' ? 'ru' : 'en', true);
    });
  });

  // ----------------------------------------------------------
  // Theme toggle (light / dark), persisted in localStorage
  // ----------------------------------------------------------
  const THEME_KEY = 'vanila-theme';
  const root = document.documentElement;
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark') root.setAttribute('data-theme', 'dark');

  $$('[data-theme-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (next === 'dark') root.setAttribute('data-theme', 'dark');
      else root.removeAttribute('data-theme');
      localStorage.setItem(THEME_KEY, next);
    });
  });

  // ----------------------------------------------------------
  // Sticky header + scroll progress
  // ----------------------------------------------------------
  const nav      = $('[data-nav]');
  const progress = $('[data-progress]');
  const stickyCTA = $('[data-sticky-cta]');
  const hero     = $('.hero');

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (nav) nav.classList.toggle('is-scrolled', y > 8);

      if (progress) {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const p = h > 0 ? (y / h) * 100 : 0;
        progress.style.setProperty('--p', p.toFixed(2) + '%');
      }

      if (stickyCTA && hero) {
        const heroBottom = hero.offsetTop + hero.offsetHeight;
        const showing = y > heroBottom - 120 && y + window.innerHeight < document.documentElement.scrollHeight - 400;
        stickyCTA.classList.toggle('is-visible', showing);
      }
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ----------------------------------------------------------
  // Active section in nav
  // ----------------------------------------------------------
  const sectionLinks = $$('.nav__links a[href^="#"]');
  const sections = sectionLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    const secObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          sectionLinks.forEach(a => {
            a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sections.forEach(s => secObs.observe(s));
  }

  // ----------------------------------------------------------
  // Mobile menu (bottom sheet on mobile)
  // ----------------------------------------------------------
  const toggle = $('[data-menu-toggle]');
  const menu   = $('[data-mobile-menu]');
  if (toggle && menu) {
    const closeMenu = () => {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };
    const openMenu = () => {
      menu.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };
    toggle.addEventListener('click', () => {
      menu.hidden ? openMenu() : closeMenu();
    });
    menu.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) closeMenu();
    });
  }

  // ----------------------------------------------------------
  // Custom <select> component
  // ----------------------------------------------------------
  $$('[data-select]').forEach(select => {
    const trigger = $('.select__trigger', select);
    const menu    = $('.select__menu', select);
    const options = $$('.select__option', select);
    const input   = select.querySelector('input[type="hidden"]');
    const valueEl = $('.select__value', select);
    if (!trigger || !menu || !options.length) return;

    let focusIdx = Math.max(0, options.findIndex(o => o.getAttribute('aria-selected') === 'true'));

    const updateFocus = () => {
      options.forEach((o, i) => o.classList.toggle('is-focused', i === focusIdx));
      options[focusIdx]?.scrollIntoView({ block: 'nearest' });
    };

    const open = () => {
      select.setAttribute('data-open', '');
      trigger.setAttribute('aria-expanded', 'true');
      focusIdx = Math.max(0, options.findIndex(o => o.getAttribute('aria-selected') === 'true'));
      updateFocus();
    };
    const close = () => {
      select.removeAttribute('data-open');
      trigger.setAttribute('aria-expanded', 'false');
      options.forEach(o => o.classList.remove('is-focused'));
    };
    const pick = (i) => {
      const opt = options[i];
      if (!opt) return;
      options.forEach((o, j) => o.setAttribute('aria-selected', j === i ? 'true' : 'false'));
      if (valueEl) valueEl.textContent = opt.textContent.trim();
      if (input)   input.value = opt.dataset.value || opt.textContent.trim();
      close();
      trigger.focus();
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      select.hasAttribute('data-open') ? close() : open();
    });

    options.forEach((o, i) => {
      o.addEventListener('click', (e) => { e.stopPropagation(); pick(i); });
      o.addEventListener('mouseenter', () => { focusIdx = i; updateFocus(); });
    });

    trigger.addEventListener('keydown', (e) => {
      const isOpen = select.hasAttribute('data-open');
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          if (!isOpen) { open(); return; }
          focusIdx = (focusIdx + 1) % options.length;
          updateFocus();
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (!isOpen) { open(); return; }
          focusIdx = (focusIdx - 1 + options.length) % options.length;
          updateFocus();
          break;
        case 'Home':
          if (isOpen) { e.preventDefault(); focusIdx = 0; updateFocus(); }
          break;
        case 'End':
          if (isOpen) { e.preventDefault(); focusIdx = options.length - 1; updateFocus(); }
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (!isOpen) open();
          else pick(focusIdx);
          break;
        case 'Escape':
          if (isOpen) { e.preventDefault(); close(); }
          break;
        case 'Tab':
          if (isOpen) close();
          break;
      }
    });

    document.addEventListener('click', (e) => {
      if (!select.contains(e.target)) close();
    });
  });

  // ----------------------------------------------------------
  // CTA form → Telegram bot
  // ----------------------------------------------------------
  const TG_TOKEN   = '8711184097:AAHagy7ax0T8cKBAj1i3f4_rtGTn_Wg8gFs';
  const TG_CHAT_ID = '-5153759847';

  function escapeMd(str) {
    return String(str).replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, '\\$&');
  }

  async function sendToTelegram(data) {
    const interest = form.querySelector('input[name="interest"]')?.value || '—';
    const note     = form.querySelector('textarea[name="note"]')?.value.trim() || '—';
    const text = [
      '*Новая заявка · Vanila*',
      '',
      `*Имя* — ${escapeMd(data.name)}`,
      `*Telegram* — ${escapeMd(data.contact)}`,
      `*Интерес* — ${escapeMd(interest)}`,
      note !== '—' ? `*Заметка* — ${escapeMd(note)}` : null,
    ].filter(Boolean).join('\n');

    await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TG_CHAT_ID, text, parse_mode: 'MarkdownV2' }),
    });
  }

  // Metric info tooltips — mobile tap toggle
  $$('.metric__info').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = btn.classList.toggle('is-open');
      if (isOpen) {
        $$('.metric__info.is-open').forEach(b => { if (b !== btn) b.classList.remove('is-open'); });
      }
    });
  });
  document.addEventListener('click', () => {
    $$('.metric__info.is-open').forEach(b => b.classList.remove('is-open'));
  });

  // Buy now form
  const buyForm = $('[data-buy-form]');
  if (buyForm) {
    const project  = buyForm.dataset.buyForm;
    const buyHint  = buyForm.querySelector('[data-buy-hint]');
    buyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const contact = buyForm.querySelector('input[name="contact"]').value.trim();
      if (!contact) { if (buyHint) buyHint.textContent = t('form.err'); return; }
      const text = [
        `*ПОКУПКА · ${escapeMd(project)}*`,
        '',
        `*Telegram* — ${escapeMd(contact)}`,
      ].join('\n');
      try {
        await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: TG_CHAT_ID, text, parse_mode: 'MarkdownV2' }),
        });
      } catch(err) { console.warn('TG send failed', err); }
      if (buyHint) { buyHint.textContent = t('form.ok'); buyHint.classList.add('is-ok'); }
      buyForm.reset();
    });
  }

  // Project page mini-forms
  $$('[data-project-form]').forEach(pForm => {
    const project = pForm.dataset.projectForm;
    const pHint   = pForm.querySelector('[data-project-hint]');

    pForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name    = pForm.querySelector('input[name="name"]').value.trim();
      const contact = pForm.querySelector('input[name="contact"]').value.trim();
      if (!name || !contact) {
        if (pHint) pHint.textContent = t('form.err');
        return;
      }
      const text = [
        `*Заявка по проекту · ${escapeMd(project)}*`,
        '',
        `*Имя* — ${escapeMd(name)}`,
        `*Telegram* — ${escapeMd(contact)}`,
      ].join('\n');
      try {
        await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: TG_CHAT_ID, text, parse_mode: 'MarkdownV2' }),
        });
      } catch(err) { console.warn('TG send failed', err); }
      if (pHint) { pHint.textContent = `${name.split(' ')[0]} — ${t('form.ok')}`; pHint.classList.add('is-ok'); }
      pForm.reset();
    });
  });

  const form = $('[data-form]');
  const hint = $('[data-form-hint]');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name    = form.querySelector('input[name="name"]').value.trim();
      const contact = form.querySelector('input[name="contact"]').value.trim();
      if (!name || !contact) {
        if (hint) { hint.textContent = t('form.err'); hint.classList.remove('is-ok'); }
        return;
      }
      try {
        await sendToTelegram({ name, contact });
      } catch (err) {
        console.warn('TG send failed', err);
      }
      if (hint) {
        hint.textContent = `${name.split(' ')[0]} — ${t('form.ok')}`;
        hint.classList.add('is-ok');
      }
      form.reset();
    });
  }

  // ----------------------------------------------------------
  // Split-text reveal on [data-split] headings
  // ----------------------------------------------------------
  $$('[data-split]').forEach(runSplit);

  // ----------------------------------------------------------
  // IntersectionObserver: reveals, split text, metric bars
  // ----------------------------------------------------------
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });

    $$('.tile, .card, .steps__item, .stmt, .pd__section, .pd__card').forEach(el => {
      el.classList.add('will-reveal');
      io.observe(el);
    });
    $$('.split').forEach(el => io.observe(el));
    $$('.metrics__bar').forEach(el => io.observe(el));

    // Expose for re-observation after lang switch
    window.__revealIO = io;
  }

  // ----------------------------------------------------------
  // Count-up numbers (data-count on elements)
  // ----------------------------------------------------------
  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !prefersReduced) {
    const fmt = (n, prefix, suffix) => `${prefix}${Math.round(n).toLocaleString()}${suffix}`;
    const animate = (el) => {
      const target = parseFloat(el.dataset.count);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * eased, prefix, suffix);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = el.dataset.final || fmt(target, prefix, suffix);
      };
      requestAnimationFrame(step);
    };
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animate(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => cio.observe(c));
  }

  // ----------------------------------------------------------
  // Magnetic buttons
  // ----------------------------------------------------------
  if (!isTouch && !prefersReduced) {
    $$('.btn--magnetic').forEach(btn => {
      const strength = 0.25;
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.setProperty('--dx', `${x * strength}px`);
        btn.style.setProperty('--dy', `${y * strength}px`);
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.setProperty('--dx', '0px');
        btn.style.setProperty('--dy', '0px');
      });
    });
  }

  // ----------------------------------------------------------
  // Hero stage mouse parallax
  // ----------------------------------------------------------
  const stage = $('.hero__stage');
  if (stage && !isTouch && !prefersReduced) {
    let rafId = null;
    stage.addEventListener('mousemove', (e) => {
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width  - 0.5) * 20;
      const y = ((e.clientY - r.top)  / r.height - 0.5) * 20;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        stage.style.setProperty('--tx', `${x}px`);
        stage.style.setProperty('--ty', `${y}px`);
      });
    });
    stage.addEventListener('mouseleave', () => {
      stage.style.setProperty('--tx', '0px');
      stage.style.setProperty('--ty', '0px');
    });
  }

  // ----------------------------------------------------------
  // Keyboard shortcut: press "/" to focus first nav link
  // ----------------------------------------------------------
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault();
      const first = document.querySelector('.nav__links a');
      if (first) first.focus();
    }
  });

  // ----------------------------------------------------------
  // Boot — fetch & render project grid
  // ----------------------------------------------------------
  renderProjectGrid();
})();
