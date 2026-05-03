class AddAccountModal {
  /**
   * @param {HTMLElement} root - корень .add-account
   * @param {HTMLElement} assetsList - <ul> в таблице активов (.assets__list)
   * @param {Array} availableAssets - все доступные монеты
   * @param {Array} defaultIds - id монет, выбранных по умолчанию
   */
  constructor(root, assetsList, availableAssets, defaultIds) {
    this.root = root;
    this.assetsList = assetsList;
    this.availableAssets = availableAssets;
    this.defaultIds = defaultIds;

    this.activeClass = 'add-account--active';
    this.storageKey = 'activeAccounts';

    this.listEl = this.root.querySelector('.add-account__list');
    this.submitBtn = this.root.querySelector('[data-js-add-submit]');

    this.activeIds = new Set(this.loadFromStorage());
    this.pendingIds = new Set();

    this.renderAll();
    this.renderModalList();
    this.bindEvents();
  }

  open() {
    this.pendingIds = new Set(this.activeIds);
    this.updateUI();
    this.root.classList.add(this.activeClass);
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.root.classList.remove(this.activeClass);
    document.body.style.overflow = '';
  }

  renderModalList() {
    this.listEl.innerHTML = this.availableAssets
      .map((asset) => this.getPillTemplate(asset))
      .join('');
  }

  getPillTemplate(asset) {
    return `
      <li class="add-account__item">
        <button class="add-account__pill" type="button" data-id="${asset.id}">
          <span class="add-account__icon">
            <img class="add-account__image" src="${asset.icon}" alt="${asset.name}" width="24" height="24">
            <span class="add-account__check">
              <svg width="6" height="4" viewBox="0 0 6 4" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M0.0418926 1.962L0.445891 1.59506C0.501747 1.54433 0.592175 1.54433 0.648031 1.59506L2.04188 2.86104C2.09759 2.91178 2.18817 2.91178 2.24388 2.86104L5.35201 0.0380495C5.40786 -0.0126832 5.49829 -0.0126832 5.55415 0.0380495L5.95814 0.404986C5.985 0.429379 6 0.462336 6 0.49672C6 0.531233 5.985 0.56419 5.95814 0.588583L2.24388 3.96211C2.21717 3.98638 2.18074 4 2.14288 4C2.10502 4 2.06859 3.98638 2.04188 3.96211L0.0418926 2.1456C-0.0139642 2.09486 -0.0139642 2.01273 0.0418926 1.962Z" fill="#3A805A" />
              </svg>
            </span>
          </span>
          <span class="add-account__name">${asset.name}</span>
        </button>
      </li>
    `;
  }

  updateUI() {
    const pills = this.listEl.querySelectorAll('.add-account__pill');

    pills.forEach((pill) => {
      const id = pill.dataset.id;
      const isActive = this.pendingIds.has(id);
      pill.classList.toggle('add-account__pill--active', isActive);
    });

    this.submitBtn.hidden = !this.hasChanges();
  }

  hasChanges() {
    if (this.pendingIds.size !== this.activeIds.size) return true;
    for (const id of this.pendingIds) {
      if (!this.activeIds.has(id)) return true;
    }
    return false;
  }

  bindEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-js-add-account]')) {
        this.open();
      }
    });

    this.root.addEventListener('click', (e) => {
      if (e.target.closest('[data-js-modal-close]')) {
        this.close();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.root.classList.contains(this.activeClass)) {
        this.close();
      }
    });

    this.listEl.addEventListener('click', (e) => {
      const pill = e.target.closest('.add-account__pill');
      if (pill) this.togglePill(pill.dataset.id);
    });

    this.submitBtn.addEventListener('click', () => this.submit());
  }

  togglePill(id) {
    if (this.pendingIds.has(id)) {
      this.pendingIds.delete(id);
    } else {
      this.pendingIds.add(id);
    }
    this.updateUI();
  }

  submit() {
    this.activeIds = new Set(this.pendingIds);

    // Сохраняем + уведомляем всех слушателей (в т.ч. Sidebar)
    saveActiveAccounts(Array.from(this.activeIds), this.storageKey);

    this.renderAssetsTable(); // таблицу всё ещё рендерим сами
    this.close();
  }

  renderAll() {
    this.renderAssetsTable();
  }

  renderAssetsTable() {
    if (!this.assetsList) return;
    this.assetsList.innerHTML = '';

    this.availableAssets.forEach((asset) => {
      if (this.activeIds.has(asset.id)) {
        this.assetsList.insertAdjacentHTML('beforeend', this.getAssetsRowTemplate(asset));
      }
    });

    // После перерисовки таблицы — переприменяем символы валюты к новым data-currency-amount
    if (window.currencyManager) {
      window.currencyManager.applyToPage();
    }
  }

  // Утилита: убирает символ валюты из строки типа "$75,895" → "75,895"
  static stripCurrency(str) {
    if (!str && str !== 0) return '0';
    return String(str).replace(/^[^0-9]+/, '').trim();
  }

  getAssetsRowTemplate(asset) {
    const change = asset.change ?? 0;
    const changeClass = change >= 0 ? 'assets__change--up' : 'assets__change--down';
    const changeSign = change >= 0 ? '+' : '';
    const cryptoLine = asset.balanceCrypto
      ? `<span class="assets__balance-crypto">${asset.balanceCrypto}</span>`
      : '';
    const arcShape = asset.arcShape ?? 1;
    const arcColor = asset.arcColor ?? '#9ca3af';

    // Подготавливаем "сырые" числовые значения (без знака валюты) для CurrencyManager.
    const balanceRaw = AddAccountModal.stripCurrency(asset.balanceFiat ?? '$0.00');
    const priceRaw   = AddAccountModal.stripCurrency(asset.price ?? '$0.00');

    return `
      <li class="assets__item" data-id="${asset.id}">
        <div class="assets__col assets__col--coin">
          <div class="assets__coin">
            <div class="assets__coin-icon">
              <span class="assets__coin-arc assets__coin-arc--shape${arcShape}" style="background: ${arcColor};"></span>
              <span class="assets__coin-circle"></span>
              <img class="assets__coin-img" src="${asset.icon}" alt="${asset.name}">
            </div>
            <div class="assets__coin-info">
              <span class="assets__coin-name">${asset.name}</span>
              <span class="assets__coin-wallets">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="2" y="6" width="20" height="14" rx="2"/>
                  <path d="M16 12h2"/>
                </svg>
                1
              </span>
            </div>
          </div>
        </div>
        <div class="assets__col assets__col--balance">
          <span class="assets__balance-fiat" data-currency-amount="${balanceRaw}">${asset.balanceFiat ?? '$0.00'}</span>
          ${cryptoLine}
        </div>
        <div class="assets__col assets__col--price" data-currency-amount="${priceRaw}">${asset.price ?? '$0.00'}</div>
        <div class="assets__col assets__col--change">
          <span class="assets__change ${changeClass}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 17 9 11 13 15 21 7"/>
              <polyline points="14 7 21 7 21 14"/>
            </svg>
            ${changeSign}${change}%
          </span>
        </div>
        <div class="assets__col assets__col--actions">
          <button class="assets__receive-btn" type="button" data-js-receive-button>Receive</button>
          <button class="assets__arrow-btn" type="button" aria-label="Open">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-with="2">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>
        </div>
      </li>
    `;
  }

  saveToStorage() {
    saveActiveAccounts(Array.from(this.activeIds), this.storageKey);
  }

  loadFromStorage() {
    const saved = localStorage.getItem(this.storageKey);

    if (saved !== null) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (err) {
        console.warn('Битые данные в localStorage, использую дефолт');
      }
    }

    saveActiveAccounts(this.defaultIds, this.storageKey);
    return this.defaultIds;
  }
}