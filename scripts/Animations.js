// =====================================================================
// Animations — централизованная инициализация анимаций.
//
// ИЗМЕНЕНИЯ ПО ПРАВКАМ:
//   - убрана анимация .sidebar__block и .sidebar__list (просили не "затемнять" сайдбар)
//   - убраны анимации market-statistic__list / report-home__list которые требовали ховер
//     (теперь все карточки появляются сами, без участия пользователя)
//   - добавлена анимация появления страниц auth / register / import / verify
//   - добавлены анимации открытия/закрытия модалок (add-account, receive, notifications, docs)
//   - убран ScrollTrigger (требовал отдельный плагин и ломал dashboard__actions)
// =====================================================================

class Animations {
  constructor() {
    this.initAOS();
    this.initEntryAnimations();
    this.initAuthEntryAnimation();
    this.initHoverEffects();
    this.initCountUp();
    this.initTiltCards();
    this.initRippleEffect();
    this.initLogoIntro();
    this.initButtonMicroAnimations();
    this.initModalAnimations();
  }

  // -------------------- AOS --------------------
  initAOS() {
    if (typeof AOS === 'undefined') return;
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
      delay: 0,
    });
  }

  // -------------------- Появление при загрузке (GSAP) --------------------
  initEntryAnimations() {
    if (typeof gsap === 'undefined') return;

    // 1. Заголовок страницы (h1) выезжает сверху — БЕЗ кнопок справа.
    // Кнопки делаем отдельной анимацией, чтобы они не "улетали" если что-то поломает таймлайн.
    const headerTitles = document.querySelectorAll(
      '.dashboard__title, .market__title, .reports__title, .transactions__title, .settings__title'
    );
    if (headerTitles.length) {
      gsap.from(headerTitles, {
        opacity: 0,
        y: -15,
        duration: 0.5,
        ease: 'power2.out',
      });
    }

    // 2. Кнопки в правой части хедера — отдельной анимацией.
    // ВАЖНО: используем gsap.fromTo + immediateRender:false чтобы не было FOUC
    // (мерцания) когда DOM ещё не готов.
    const headerActions = document.querySelectorAll(
      '.dashboard__actions, .market__actions, .reports__actions'
    );
    headerActions.forEach((actions) => {
      const children = actions.children;
      if (!children.length) return;
      // Анимируем сами дочерние элементы, а не контейнер — так если что-то сломается,
      // контейнер останется виден (просто без анимации).
      gsap.from(children, {
        opacity: 0,
        x: 20,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'all', // <-- важно: после анимации очищаем inline-стили
      });
    });

    // 3. Большой график dashboard
    const dashChart = document.querySelector('.dashboard__chart');
    if (dashChart) {
      gsap.from(dashChart, {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: 'power2.out',
        delay: 0.15,
        clearProps: 'all',
      });
    }

    // 4. Подзаголовок и описание dashboard
    const dashInfo = document.querySelector('.dashboard__info');
    if (dashInfo) {
      gsap.from(dashInfo, {
        opacity: 0,
        y: 15,
        duration: 0.5,
        ease: 'power2.out',
        delay: 0.1,
        clearProps: 'all',
      });
    }

    // 5. Карточки market-statistic — ПОЯВЛЕНИЕ БЕЗ УЧАСТИЯ ПОЛЬЗОВАТЕЛЯ.
    // Раньше анимация требовала ховер мышкой. Теперь карточки сами выезжают снизу + scale.
    const statCards = document.querySelectorAll('.market-statistic__card');
    if (statCards.length) {
      gsap.from(statCards, {
        opacity: 0,
        y: 25,
        scale: 0.95,
        duration: 0.55,
        stagger: 0.1,
        ease: 'back.out(1.4)',
        delay: 0.2,
        clearProps: 'all',
      });
    }

    // 6. Описание и заголовок market-statistic — отдельно
    const marketStatHead = document.querySelectorAll('.market-statistic__title, .market-statistic__description');
    if (marketStatHead.length) {
      gsap.from(marketStatHead, {
        opacity: 0,
        y: 12,
        duration: 0.4,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'all',
      });
    }

    // 7. market-price (таблица + хедер)
    const marketPriceHead = document.querySelector('.market-price__head');
    if (marketPriceHead) {
      gsap.from(marketPriceHead, {
        opacity: 0,
        y: 12,
        duration: 0.5,
        ease: 'power2.out',
        delay: 0.4,
        clearProps: 'all',
      });
    }

    // 8. Строки таблицы market-price — каскад
    const marketRows = document.querySelectorAll('.market-price__table tbody tr');
    if (marketRows.length) {
      gsap.from(marketRows, {
        opacity: 0,
        y: 15,
        duration: 0.4,
        stagger: 0.06,
        ease: 'power2.out',
        delay: 0.5,
        clearProps: 'all',
      });
    }

    // 9. Reports — карточки тоже без ховера, появляются автоматически
    const reportCards = document.querySelectorAll('.report-home__card');
    if (reportCards.length) {
      gsap.from(reportCards, {
        opacity: 0,
        y: 22,
        scale: 0.96,
        duration: 0.5,
        stagger: 0.09,
        ease: 'back.out(1.4)',
        delay: 0.2,
        clearProps: 'all',
      });
    }

    // 10. Reports — head (фильтры год/method)
    const reportsHead = document.querySelector('.report-home__head');
    if (reportsHead) {
      gsap.from(reportsHead, {
        opacity: 0,
        y: 12,
        duration: 0.5,
        ease: 'power2.out',
        delay: 0.1,
        clearProps: 'all',
      });
    }

    // 11. Reports — большой график + блок Generate
    const reportGain = document.querySelector('.report-gain');
    if (reportGain) {
      gsap.from(reportGain, {
        opacity: 0,
        y: 25,
        duration: 0.6,
        ease: 'power2.out',
        delay: 0.4,
        clearProps: 'all',
      });
    }

    // 12. Reports — таблицы Taxable / Generated
    const reportTables = document.querySelectorAll('.report-taxable, .report-generated');
    if (reportTables.length) {
      gsap.from(reportTables, {
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
        delay: 0.5,
        clearProps: 'all',
      });
    }

    // 13. Транзакции — группы и поиск
    const txSearch = document.querySelector('.transactions__search');
    if (txSearch) {
      gsap.from(txSearch, {
        opacity: 0,
        y: -10,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'all',
      });
    }

    const txGroups = document.querySelectorAll('.transactions__group');
    if (txGroups.length) {
      gsap.from(txGroups, {
        opacity: 0,
        y: 20,
        duration: 0.45,
        stagger: 0.1,
        ease: 'power2.out',
        delay: 0.2,
        clearProps: 'all',
      });
    }

    // 14. Assets (таблица "My assets" на dashboard) — заголовок + строки
    const assetsHead = document.querySelector('.assets__title, .assets__header, .assets__head');
    if (assetsHead) {
      gsap.from(assetsHead, {
        opacity: 0,
        y: 12,
        duration: 0.5,
        ease: 'power2.out',
        delay: 0.4,
        clearProps: 'all',
      });
    }

    // Таблица заголовков
    const assetsTableHead = document.querySelector('.assets__table-head, .assets__list-head');
    if (assetsTableHead) {
      gsap.from(assetsTableHead, {
        opacity: 0,
        y: 10,
        duration: 0.4,
        ease: 'power2.out',
        delay: 0.5,
        clearProps: 'all',
      });
    }

    // Сами карточки активов — каскад снизу
    const assetItems = document.querySelectorAll('.assets__item');
    if (assetItems.length) {
      gsap.from(assetItems, {
        opacity: 0,
        y: 18,
        duration: 0.45,
        stagger: 0.07,
        ease: 'power2.out',
        delay: 0.55,
        clearProps: 'all',
      });
    }

    // 14. Settings — заголовки и табы
    const settingsTabs = document.querySelector('.settings__tabs');
    if (settingsTabs) {
      gsap.from(settingsTabs, {
        opacity: 0,
        y: 10,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'all',
      });
    }

    // 15. Settings — строки настроек
    const settingsRows = document.querySelectorAll('.settings__row');
    if (settingsRows.length) {
      gsap.from(settingsRows, {
        opacity: 0,
        y: 12,
        duration: 0.4,
        stagger: 0.06,
        ease: 'power2.out',
        delay: 0.15,
        clearProps: 'all',
      });
    }
  }

  // -------------------- Анимация на auth / register / import / verify --------------------
  initAuthEntryAnimation() {
    if (typeof gsap === 'undefined') return;

    // Корневой блок страницы аутентификации
    const authRoot = document.querySelector('.auth');
    if (!authRoot) return;

    // Простое плавное появление всего блока + лёгкий scale.
    gsap.from(authRoot, {
      opacity: 0,
      scale: 0.98,
      y: 15,
      duration: 0.6,
      ease: 'power2.out',
      clearProps: 'all',
    });

    // Если внутри есть .register / .import / .verify — анимируем их с задержкой,
    // чтобы был эффект "появилась обертка → появилось содержимое".
    const innerBlock = document.querySelector('.register, .import, .verify--alt, .create');
    if (innerBlock) {
      gsap.from(innerBlock, {
        opacity: 0,
        y: 20,
        duration: 0.5,
        ease: 'power2.out',
        delay: 0.2,
        clearProps: 'all',
      });
    }

    // Дочерние интерактивные элементы внутри auth — кнопки, ссылки, чекбоксы.
    // Плавный stagger.
    const authChildren = authRoot.querySelectorAll(
      '.button, .auth__link, .auth__checkbox, .auth__title, .auth__description, .register__title, .register__description, .import__title'
    );
    if (authChildren.length) {
      gsap.from(authChildren, {
        opacity: 0,
        y: 10,
        duration: 0.45,
        stagger: 0.07,
        ease: 'power2.out',
        delay: 0.3,
        clearProps: 'all',
      });
    }
  }

  // -------------------- Hover-эффекты --------------------
  initHoverEffects() {
    if (typeof gsap === 'undefined') return;

    // Аккаунты в сайдбаре — лёгкий сдвиг вправо + поворот иконки
    document.querySelectorAll('.account').forEach((card) => {
      const icon = card.querySelector('.account__icon');

      card.addEventListener('mouseenter', () => {
        gsap.to(card, { x: 4, duration: 0.25, ease: 'power2.out' });
        if (icon) gsap.to(icon, { scale: 1.1, rotation: 5, duration: 0.3, ease: 'back.out(2)' });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, { x: 0, duration: 0.25, ease: 'power2.out' });
        if (icon) gsap.to(icon, { scale: 1, rotation: 0, duration: 0.3, ease: 'power2.out' });
      });
    });

    // Sidebar пункты — иконка прыгает на ховер
    document.querySelectorAll('.sidebar__item').forEach((item) => {
      const svg = item.querySelector('.sidebar__svg, svg');
      item.addEventListener('mouseenter', () => {
        if (svg) gsap.to(svg, { y: -3, duration: 0.2, ease: 'power2.out', yoyo: true, repeat: 1 });
      });
    });

    // Картинки графиков на market-statistic — лёгкий зум на ховер карточки
    document.querySelectorAll('.market-statistic__card').forEach((card) => {
      const chart = card.querySelector('.market-statistic__card-chart img');
      if (!chart) return;
      card.addEventListener('mouseenter', () => gsap.to(chart, { scale: 1.05, duration: 0.4 }));
      card.addEventListener('mouseleave', () => gsap.to(chart, { scale: 1, duration: 0.4 }));
    });

    // Кнопки Receive — пульсация
    document.querySelectorAll(
      '.dashboard__receive-button, .market__receive-button, .reports__receive-button, .report-gain__btn, .report-generated__btn'
    ).forEach((btn) => {
      btn.addEventListener('mouseenter', () => gsap.to(btn, { scale: 1.04, duration: 0.2 }));
      btn.addEventListener('mouseleave', () => gsap.to(btn, { scale: 1, duration: 0.2 }));
    });

    // Колокольчик уведомлений — звенит на ховер
    document.querySelectorAll('[data-js-notifications-button]').forEach((btn) => {
      const svg = btn.querySelector('svg');
      if (!svg) return;
      btn.addEventListener('mouseenter', () => {
        gsap.to(svg, {
          rotation: 15,
          duration: 0.1,
          ease: 'power2.out',
          yoyo: true,
          repeat: 5,
          transformOrigin: 'top center',
          onComplete: () => gsap.set(svg, { rotation: 0 }),
        });
      });
    });
  }

  // -------------------- Count-Up --------------------
  initCountUp() {
    if (typeof anime === 'undefined') return;

    const elements = document.querySelectorAll('[data-count-up]');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const original = el.textContent.trim();
        const match = original.match(/^([^\d\-+]*)([+-]?[\d,.]+)(.*)$/);
        if (!match) return;

        const prefix = match[1];
        const numStr = match[2];
        const suffix = match[3];
        const cleanNum = parseFloat(numStr.replace(/,/g, ''));
        if (isNaN(cleanNum)) return;

        const hasComma = numStr.includes(',');
        const decimals = (numStr.split('.')[1] || '').length;

        const proxy = { value: 0 };
        anime({
          targets: proxy,
          value: cleanNum,
          duration: 1200,
          easing: 'easeOutExpo',
          update: () => {
            let display = decimals > 0
              ? proxy.value.toFixed(decimals)
              : Math.round(proxy.value).toString();
            if (hasComma) {
              const parts = display.split('.');
              parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
              display = parts.join('.');
            }
            el.textContent = `${prefix}${display}${suffix}`;
          },
        });

        obs.unobserve(el);
      });
    }, { threshold: 0.4 });

    elements.forEach((el) => observer.observe(el));
  }

  // -------------------- Tilt 3D на карточках --------------------
  initTiltCards() {
    document.querySelectorAll('.has-tilt').forEach((card) => {
      card.style.transformStyle = 'preserve-3d';
      card.style.transition = 'transform 0.15s ease-out';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateX = (0.5 - y) * 6; // менее агрессивный наклон
        const rotateY = (x - 0.5) * 6;
        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.01)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
      });
    });
  }

  // -------------------- Ripple на кнопках --------------------
  initRippleEffect() {
    if (typeof anime === 'undefined') return;

    document.addEventListener('click', (event) => {
      const target = event.target.closest('.has-ripple-js');
      if (!target) return;

      const ripple = document.createElement('span');
      Object.assign(ripple.style, {
        position: 'absolute',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.4)',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        width: '0px',
        height: '0px',
      });

      const rect = target.getBoundingClientRect();
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;

      const computed = getComputedStyle(target);
      if (computed.position === 'static') target.style.position = 'relative';
      target.style.overflow = 'hidden';
      target.appendChild(ripple);

      anime({
        targets: ripple,
        width: ['0px', '350px'],
        height: ['0px', '350px'],
        opacity: [0.5, 0],
        easing: 'easeOutQuad',
        duration: 700,
        complete: () => ripple.remove(),
      });
    });
  }

  // -------------------- Лого Trezor — ховер --------------------
  initLogoIntro() {
    if (typeof gsap === 'undefined') return;
    const logo = document.querySelector('.sidebar__logo');
    if (!logo) return;

    logo.addEventListener('mouseenter', () => gsap.to(logo, { scale: 1.05, duration: 0.3, ease: 'back.out(2)' }));
    logo.addEventListener('mouseleave', () => gsap.to(logo, { scale: 1, duration: 0.3, ease: 'power2.out' }));
  }

  // -------------------- Микро-анимации кнопок --------------------
  initButtonMicroAnimations() {
    if (typeof gsap === 'undefined') return;

    const buttons = document.querySelectorAll(
      '.dashboard__receive-button, .market__receive-button, .reports__receive-button, ' +
      '.report-gain__btn, .report-generated__btn, .button, .market-price__sort-btn'
    );

    buttons.forEach((btn) => {
      btn.addEventListener('mousedown', () => gsap.to(btn, { scale: 0.96, duration: 0.1 }));
      btn.addEventListener('mouseup', () => gsap.to(btn, { scale: 1, duration: 0.15 }));
      btn.addEventListener('mouseleave', () => gsap.to(btn, { scale: 1, duration: 0.15 }));
    });
  }

  // -------------------- Анимация модалок (открытие / закрытие) --------------------
  // Подход: следим за изменениями classList ключевых модалок через MutationObserver.
  // Когда добавляется класс "открытия" — анимируем появление (fade + scale).
  // Когда снимается — анимируем исчезновение.
  //
  // Зачем MutationObserver? Чтобы не лезть в каждый JS-класс модалки и не дублировать
  // там вызовы анимации. Один наблюдатель на всё. Это паттерн "слушай DOM, реагируй".
  initModalAnimations() {
    if (typeof gsap === 'undefined') return;

    // Конфигурация: { корневой селектор → класс "открыто", селектор контента для масштабирования }
    const modalConfigs = [
      { root: '.add-account', openClass: 'add-account--active', content: '.add-account__panel, .add-account__content, .add-account' },
      { root: '.receive-overlay', openClass: 'receive-overlay--active', content: '.receive-overlay__panel, .receive-overlay' },
      { root: '.notifications-overlay', openClass: 'notifications-overlay--is-open', content: '.notifications-overlay__panel' },
      { root: '.docs-modal-overlay', openClass: 'is-open', content: '.docs-modal' },
    ];

    modalConfigs.forEach((config) => {
      // Может быть несколько модалок с одним селектором (например, две docs-modal-overlay на странице)
      document.querySelectorAll(config.root).forEach((rootEl) => {
        // Берём первый подходящий контент
        const contentEl = rootEl.querySelector(config.content) || rootEl;

        // Запоминаем "открыта ли" сейчас, чтобы не анимировать на старте
        let wasOpen = rootEl.classList.contains(config.openClass);

        const observer = new MutationObserver(() => {
          const isOpen = rootEl.classList.contains(config.openClass);
          if (isOpen === wasOpen) return; // ничего не изменилось

          if (isOpen) {
            // Открытие — fade + лёгкий scale-in
            // gsap.fromTo полезнее чем gsap.from когда мы хотим явно задать НАЧАЛЬНОЕ состояние.
            gsap.fromTo(rootEl,
              { opacity: 0 },
              { opacity: 1, duration: 0.25, ease: 'power2.out', clearProps: 'opacity' }
            );
            gsap.fromTo(contentEl,
              { y: 10, scale: 0.97 },
              { y: 0, scale: 1, duration: 0.3, ease: 'back.out(1.5)', clearProps: 'transform' }
            );
          } else {
            // Закрытие — fade-out + scale-down
            gsap.to(rootEl, { opacity: 1, duration: 0.2, ease: 'power2.out' });
            gsap.fromTo(contentEl,
              { y: 0, scale: 1 },
              { y: 5, scale: 0.97, duration: 0.2, ease: 'power2.in', clearProps: 'transform' }
            );
          }

          wasOpen = isOpen;
        });

        // attributes: true означает следить за изменениями атрибутов (включая class)
        observer.observe(rootEl, { attributes: true, attributeFilter: ['class'] });
      });
    });
  }
}

// ВАЖНО: setTimeout(0) ставит инициализацию в конец очереди микрозадач —
// это даёт другим DOMContentLoaded-обработчикам (Sidebar.js, Assets.js)
// сначала отрисовать DOM, и только потом мы навесим анимации.
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => new Animations(), 0);
});