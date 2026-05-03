(function () {
  const input = document.getElementById('sidebar-search');
  if (!input) return;

  const items = document.querySelectorAll('.sidebar__list--alt .account');

  input.addEventListener('input', function () {
    const query = input.value.trim().toLowerCase();
    items.forEach(function (item) {
      const name = item.querySelector('.account__name')?.textContent.toLowerCase() || '';
      const match = !query || name.includes(query);
      item.style.display = match ? '' : 'none';
    });
  });
})();

// ============================
// ХЕЛПЕР
// ============================
// Функция-помощник: сохраняет ids в localStorage и уведомляет всех слушателей
function saveActiveAccounts(ids, storageKey = 'activeAccounts') {
  localStorage.setItem(storageKey, JSON.stringify(ids));
  window.dispatchEvent(new CustomEvent('accounts:updated'));
}

// ============================
// SIDEBAR
// ============================
class Sidebar {
  /**
   * @param {HTMLElement} listEl - <ul> сайдбара (.sidebar__list--alt)
   * @param {Array} availableAssets - все доступные монеты
   * @param {string} storageKey - ключ localStorage
   */
  constructor(listEl, availableAssets, storageKey = 'activeAccounts') {
    this.listEl = listEl;
    this.availableAssets = availableAssets;
    this.storageKey = storageKey;
    this.cacheKey = 'sidebar:list:html:v1';

    // 1) мгновенно показываем кэш, если есть
    this.hydrateFromCache();

    // 2) синхронно рендерим актуал
    this.render();

    this.bindEvents();
  }

  hydrateFromCache() {
    const cached = sessionStorage.getItem(this.cacheKey);
    if (!cached) return;
    this.listEl.innerHTML = cached;
    this.listEl.classList.add('is-rendered');
  }

  // Читаем активные id из localStorage.
  // Если там пусто — кладём туда defaultActiveIds (чтобы сайдбар не был пустым
  // при первом заходе на страницу, где нет AddAccountModal).
  loadActiveIds() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    if (typeof defaultActiveIds !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(defaultActiveIds));
      return defaultActiveIds;
    }
    return [];
  }

  // Перерисовка списка по данным из localStorage
  render() {
    const activeIds = this.loadActiveIds();

    const html = this.availableAssets
      .filter(asset => activeIds.includes(asset.id))
      .map(asset => this.getTemplate(asset))
      .join('');

    // если html такой же — не трогаем DOM (это важно против "перепоявления")
    if (this.listEl.innerHTML !== html) {
      this.listEl.innerHTML = html;
    }

    if (window.currencyManager) {
      window.currencyManager.applyToPage();
    }

    this.listEl.classList.add('is-rendered');
    sessionStorage.setItem(this.cacheKey, this.listEl.innerHTML);
  }

  // Утилита: убирает символ валюты из строки типа "$75,895" → "75,895"
  // Нужна потому что в Data.js цены уже отформатированы со знаком $.
  // CurrencyManager же ждёт ЧИСТОЕ число в data-currency-amount.
  static stripCurrency(str) {
    if (!str && str !== 0) return '0';
    return String(str).replace(/^[^0-9]+/, '').trim();
  }

  getTemplate(asset) {
    // Цены могут быть в asset.price (если объявлен в Data.js), иначе 0.
    const rawPrice = asset.price ?? '0';
    const cleanPrice = Sidebar.stripCurrency(rawPrice); // "$75,895" -> "75,895"

    // Для подписи "0.0006036 BTC" — берём из balanceCrypto (если есть), иначе "0 SYMBOL"
    const cryptoAmount = asset.balanceCrypto || `0 ${asset.currency}`;
    return `
      <li class="account">
        <span class="account__icon account__icon--${asset.id}">
          <img class="account__image" src="${asset.icon}" alt="${asset.name}" width="24" height="24" loading="lazy">
        </span>
        <div class="account__info">
          <p class="account__name">${asset.name} #1</p>
          <p class="account__amount">${cryptoAmount}</p>
        </div>
        <p class="account__price" data-currency-amount="${cleanPrice}">$${cleanPrice}</p>
      </li>
    `;
  }

  bindEvents() {
    // Слушаем изменения localStorage в ДРУГИХ вкладках того же сайта
    window.addEventListener('storage', (e) => {
      if (e.key === this.storageKey) {
        this.render();
      }
    });

    // Слушаем кастомное событие — для изменений на ТЕКУЩЕЙ странице
    window.addEventListener('accounts:updated', () => {
      this.render();
    });
  }
}