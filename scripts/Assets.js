class Assets {
  /**
   * @param {HTMLElement} root - корень секции .assets
   */
  constructor(root) {
    this.root = root;
    this.listEl = this.root.querySelector('.assets__list');

    this.items = []; // данные приходят извне через update()

    this.bindEvents();
  }

  // Публичный метод: внешний код передаёт новые данные → таблица перерисовывается
  update(items) {
    this.items = items;
    this.render();
  }

  render() {
    this.listEl.innerHTML = this.items
      .map((item) => this.getItemTemplate(item))
      .join('');

    // После перерисовки таблицы — переприменяем символы валюты к новым элементам
    if (window.currencyManager) {
      window.currencyManager.applyToPage();
    }
  }

  // Утилита: убирает символ валюты из строки типа "$75,895" → "75,895"
  // Нужна потому что Data.js хранит цены уже отформатированными со знаком $.
  // CurrencyManager же ждёт ЧИСТОЕ число в data-currency-amount.
  static stripCurrency(str) {
    if (!str) return '0';
    // Регулярка убирает любые НЕ-цифровые НЕ-точки НЕ-запятые символы в начале/конце.
    // (Это просто $, €, £, ¥ и пробелы.)
    return String(str).replace(/^[^0-9]+/, '').trim();
  }

  getItemTemplate(item) {
    const change = item.change ?? 0;
    const changeClass =
      change >= 0 ? 'assets__change--up' : 'assets__change--down';
    const changeSign = change >= 0 ? '+' : '';

    const cryptoLine = item.balanceCrypto
      ? `<span class="assets__balance-crypto">${item.balanceCrypto}</span>`
      : '';

    // Запасные значения, если у монеты не задан цвет/форма
    const arcShape = item.arcShape ?? 1;
    const arcColor = item.arcColor ?? '#9ca3af';

    // Подготавливаем "сырые" числовые значения для CurrencyManager.
    const balanceRaw = Assets.stripCurrency(item.balanceFiat ?? '$0.00');
    const priceRaw   = Assets.stripCurrency(item.price ?? '$0.00');

    return `
    <li class="assets__item" data-id="${item.id}">
      <div class="assets__col assets__col--coin">
        <div class="assets__coin">
          <div class="assets__coin-icon">
            <span class="assets__coin-arc assets__coin-arc--shape${arcShape}" style="background: ${arcColor};"></span>
            <span class="assets__coin-circle"></span>
            <img class="assets__coin-img" src="${item.icon}" alt="${item.name}">
          </div>
          <div class="assets__coin-info">
            <span class="assets__coin-name">${item.name}</span>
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
        <span class="assets__balance-fiat" data-currency-amount="${balanceRaw}">${item.balanceFiat ?? '$0.00'}</span>
        ${cryptoLine}
      </div>

      <div class="assets__col assets__col--price" data-currency-amount="${priceRaw}">${item.price ?? '$0.00'}</div>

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
        <button class="assets__receive-btn" type="button">Receive</button>
        <button class="assets__arrow-btn" type="button" aria-label="Open">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </svg>
        </button>
      </div>
    </li>
  `;
  }

  // Локальные обработчики таблицы — Receive и стрелка
  bindEvents() {
    this.root.addEventListener('click', (e) => this.handleClick(e));
  }

  handleClick(e) {
    const receiveBtn = e.target.closest('.assets__receive-btn');
    const arrowBtn = e.target.closest('.assets__arrow-btn');

    if (receiveBtn) {
      const item = receiveBtn.closest('.assets__item');
      this.onReceive(item.dataset.id);
      return;
    }

    if (arrowBtn) {
      const item = arrowBtn.closest('.assets__item');
      this.onOpen(item.dataset.id);
    }
  }

  onReceive(id) {
    console.log('Receive:', id);
  }

  onOpen(id) {
    console.log('Open asset:', id);
  }
}