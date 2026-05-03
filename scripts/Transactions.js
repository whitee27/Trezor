class Transactions {
  /**
   * @param {HTMLElement} root - корень секции .transactions
   * @param {Array} groups - массив групп по датам
   */
  constructor(root, groups) {
    this.root = root;
    this.groups = groups;

    this.listEl = this.root.querySelector('.transactions__list');
    this.searchInputEl = this.root.querySelector('.transactions__search-input');
    this.allBtnEl = this.root.querySelector('.transactions__all-btn');

    this.render();
    this.bindEvents();
  }

  // Рендерим все группы
  render() {
    this.listEl.innerHTML = this.groups
      .map((group) => this.getGroupTemplate(group))
      .join('');

    // После перерисовки — переприменяем глобальные форматеры,
    // чтобы новые элементы (data-currency-amount, data-address) сразу получили
    // правильное отображение по текущим настройкам.
    if (window.currencyManager) window.currencyManager.applyToPage();
    if (window.addressFormatter) window.addressFormatter.applyToPage();
  }

  // Шаблон одной группы (дата + карточка с транзакциями)
  getGroupTemplate(group) {
    // Считаем суммарные значения за день: складываем все суммы внутри группы
    const totalCrypto = this.formatGroupCrypto(group.items);
    const totalFiatData = this.computeGroupFiat(group.items);

    // Внутри карточки рендерим каждую транзакцию
    const itemsHtml = group.items
      .map((tx) => this.getItemTemplate(tx))
      .join('');

    return `
      <li class="transactions__group">
        <div class="transactions__group-summary">
          <span class="transactions__group-date">${group.date}</span>
          <span class="transactions__group-crypto">${totalCrypto}</span>
          <span class="transactions__group-fiat" data-currency-amount="${totalFiatData.number}" data-currency-sign="${totalFiatData.sign}">${totalFiatData.sign}$${totalFiatData.number}</span>
        </div>

        <div class="transactions__card">
          ${itemsHtml}
        </div>
      </li>
    `;
  }

  // Шаблон одной транзакции
  getItemTemplate(tx) {
    // Знак (+ или -) и числовое значение фиата отдельно — для CurrencyManager.
    const fiatSign  = tx.fiatAmount >= 0 ? '+' : '-';
    const fiatNumber = Math.abs(tx.fiatAmount).toFixed(2);

    return `
      <div class="transactions__item" data-id="${tx.id}">
        <div class="transactions__icon">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="48" height="48" rx="24" fill="#F0F1F3" />
            <path d="M23.1358 15.8182L23.1358 30.2069L18.5044 25.8762C18.4237 25.7981 18.3271 25.7357 18.2204 25.6928C18.1136 25.65 17.9988 25.6274 17.8826 25.6264C17.7664 25.6255 17.6512 25.6462 17.5437 25.6873C17.4361 25.7285 17.3384 25.7892 17.2563 25.8661C17.1741 25.9429 17.1092 26.0342 17.0652 26.1348C17.0212 26.2353 16.999 26.3431 17 26.4517C17.001 26.5604 17.0252 26.6677 17.071 26.7675C17.1169 26.8674 17.1836 26.9576 17.2671 27.0331L23.3921 32.7604C23.5562 32.9138 23.7787 33 24.0108 33C24.2428 33 24.4653 32.9138 24.6294 32.7604L30.7544 27.0331C30.9138 26.8788 31.002 26.6721 31 26.4576C30.998 26.2431 30.906 26.0379 30.7437 25.8862C30.5815 25.7345 30.362 25.6484 30.1326 25.6466C29.9032 25.6447 29.6822 25.7272 29.5171 25.8762L24.8858 30.2069L24.8858 15.8182C24.8858 15.6012 24.7936 15.3931 24.6295 15.2396C24.4654 15.0862 24.2428 15 24.0108 15C23.7787 15 23.5561 15.0862 23.392 15.2396C23.2279 15.3931 23.1358 15.6012 23.1358 15.8182Z" fill="#59626D" />
          </svg>
        </div>

        <div class="transactions__info">
          <div class="transactions__info-top">
            <span class="transactions__type">${tx.type}   </span>
            <span class="transactions__time">·   ${tx.time}</span>
          </div>
          <span class="transactions__address" data-address="${tx.address}">${tx.address}</span>
        </div>

        <span class="transactions__crypto">${tx.crypto}</span>
        <span class="transactions__fiat" data-currency-amount="${fiatNumber}" data-currency-sign="${fiatSign}">${fiatSign}$${fiatNumber}</span>
      </div>
    `;
  }

  // Складываем крипту в группе. Берём первую транзакцию для определения валюты
  formatGroupCrypto(items) {
    const sum = items.reduce((acc, tx) => acc + tx.cryptoAmount, 0);
    const currency = items[0].cryptoCurrency;
    const sign = sum >= 0 ? '+' : '';
    return `${sign}${sum} ${currency}`;
  }

  // Возвращает объект {sign, number} для фиатной суммы группы.
  // Разделяем знак и число чтобы CurrencyManager мог собрать их со своим символом валюты.
  computeGroupFiat(items) {
    const sum = items.reduce((acc, tx) => acc + tx.fiatAmount, 0);
    return {
      sign: sum >= 0 ? '+' : '-',
      number: Math.abs(sum).toFixed(2),
    };
  }

  // Вешаем все обработчики
  bindEvents() {
    // Делегирование на клик по транзакциям
    this.root.addEventListener('click', (e) => this.handleClick(e));

    // Поиск — отдельный обработчик на инпуте
    this.searchInputEl.addEventListener('input', (e) => this.handleSearch(e));
  }

  handleClick(e) {
    const item = e.target.closest('.transactions__item');
    const allBtn = e.target.closest('.transactions__all-btn');

    if (item) {
      this.onItemClick(item.dataset.id);
      return;
    }

    if (allBtn) {
      this.onAllClick();
    }
  }

  handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();

    // Фильтруем группы и внутри них транзакции
    const filtered = this.groups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (tx) =>
            tx.type.toLowerCase().includes(query) ||
            tx.address.toLowerCase().includes(query)
        ),
      }))
      .filter((group) => group.items.length > 0);

    // Сохраняем оригинал, чтобы можно было откатить, и временно подменяем
    const original = this.groups;
    this.groups = filtered;
    this.render();
    this.groups = original;
  }

  onItemClick(id) {
    console.log('Open transaction:', id);
  }

  onAllClick() {
    console.log('Show all transactions');
  }
}

// Данные
const transactionsData = [
  {
    date: 'April 18, 2026',
    items: [
      {
        id: 'tx1',
        type: 'Received ETH',
        time: '21:19',
        address: '0xB028 fcb1 ... 7E5f f6Ca',
        crypto: '+0.015280943813942454 ETH',
        fiat: '+$36.11',
        cryptoAmount: 0.015280943813942454,
        cryptoCurrency: 'ETH',
        fiatAmount: 36.11,
      },
    ],
  },
  {
    date: 'April 18, 2026',
    items: [
      {
        id: 'tx2',
        type: 'Received ETH',
        time: '19:01',
        address: 'bc1q 69x3 ... rwvr 6y',
        crypto: '+0.0006036 BTC',
        fiat: '+$45.98',
        cryptoAmount: 0.0006036,
        cryptoCurrency: 'BTC',
        fiatAmount: 45.98,
      },
    ],
  },
];

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('.transactions');
  if (root) {
    new Transactions(root, transactionsData);
  }
});