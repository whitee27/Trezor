class TransactionsAlt {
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

  // Словарь иконок: ключ — тип транзакции, значение — SVG-разметка.
  // Хранится как статическое поле класса — общее для всех экземпляров,
  // не пересоздаётся при каждом рендере.
  static icons = {
    received: `
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="48" height="48" rx="24" fill="#F0F1F3" />
        <path d="M23.1358 15.8182L23.1358 30.2069L18.5044 25.8762C18.4237 25.7981 18.3271 25.7357 18.2204 25.6928C18.1136 25.65 17.9988 25.6274 17.8826 25.6264C17.7664 25.6255 17.6512 25.6462 17.5437 25.6873C17.4361 25.7285 17.3384 25.7892 17.2563 25.8661C17.1741 25.9429 17.1092 26.0342 17.0652 26.1348C17.0212 26.2353 16.999 26.3431 17 26.4517C17.001 26.5604 17.0252 26.6677 17.071 26.7675C17.1169 26.8674 17.1836 26.9576 17.2671 27.0331L23.3921 32.7604C23.5562 32.9138 23.7787 33 24.0108 33C24.2428 33 24.4653 32.9138 24.6294 32.7604L30.7544 27.0331C30.9138 26.8788 31.002 26.6721 31 26.4576C30.998 26.2431 30.906 26.0379 30.7437 25.8862C30.5815 25.7345 30.362 25.6484 30.1326 25.6466C29.9032 25.6447 29.6822 25.7272 29.5171 25.8762L24.8858 30.2069L24.8858 15.8182C24.8858 15.6012 24.7936 15.3931 24.6295 15.2396C24.4654 15.0862 24.2428 15 24.0108 15C23.7787 15 23.5561 15.0862 23.392 15.2396C23.2279 15.3931 23.1358 15.6012 23.1358 15.8182Z" fill="#59626D" />
      </svg>
    `,
    sent: `
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="48" height="48" rx="24" fill="#F0F1F3" />
        <path d="M24.8642 32.1818L24.8642 17.7931L29.4956 22.1238C29.5763 22.2019 29.6729 22.2643 29.7796 22.3072C29.8864 22.35 30.0012 22.3726 30.1174 22.3736C30.2336 22.3745 30.3488 22.3538 30.4563 22.3127C30.5639 22.2715 30.6616 22.2108 30.7437 22.1339C30.8259 22.0571 30.8908 21.9658 30.9348 21.8652C30.9788 21.7647 31.001 21.6569 31 21.5483C30.999 21.4396 30.9748 21.3323 30.929 21.2325C30.8831 21.1326 30.8164 21.0424 30.7329 20.9669L24.6079 15.2396C24.4438 15.0862 24.2213 15 23.9892 15C23.7572 15 23.5347 15.0862 23.3706 15.2396L17.2456 20.9669C17.0862 21.1212 16.998 21.3279 17 21.5424C17.002 21.7569 17.094 21.9621 17.2563 22.1138C17.4185 22.2655 17.638 22.3516 17.8674 22.3534C18.0968 22.3553 18.3178 22.2728 18.4829 22.1238L23.1142 17.7931L23.1142 32.1818C23.1142 32.3988 23.2064 32.6069 23.3705 32.7604C23.5346 32.9138 23.7572 33 23.9892 33C24.2213 33 24.4439 32.9138 24.608 32.7604C24.7721 32.6069 24.8642 32.3988 24.8642 32.1818Z" fill="#59626D" />
      </svg>
    `,
  };

  // Рендерим все группы
  render() {
    this.listEl.innerHTML = this.groups
      .map((group) => this.getGroupTemplate(group))
      .join('');

    // Переприменяем глобальные форматеры к свежим элементам
    if (window.currencyManager) window.currencyManager.applyToPage();
    if (window.addressFormatter) window.addressFormatter.applyToPage();
  }

  // Шаблон одной группы
  getGroupTemplate(group) {
    const itemsHtml = group.items
      .map((tx) => this.getItemTemplate(tx))
      .join('');

    return `
      <li class="transactions__group">
        <div class="transactions__group-summary">
          <span class="transactions__group-date">${group.date}</span>
        </div>
        ${itemsHtml}
      </li>
    `;
  }

  // Достаём иконку по типу. Если такого ключа нет — возвращаем 'received' как дефолт,
  // чтобы вёрстка не сломалась при опечатке в данных.
  getIcon(iconType) {
    return TransactionsAlt.icons[iconType] || TransactionsAlt.icons.received;
  }

  // Утилита: достаёт знак (+ / -) и числовую часть из строки типа "+$1,475.07"
  // или "-$1,113.37". Возвращает объект для подстановки в data-атрибуты.
  static parseFiat(str) {
    if (!str) return { sign: '', number: '0' };
    // Регулярка: опциональный знак, потом игнорируем все НЕ-цифры/НЕ-разделители (символ валюты),
    // потом вытаскиваем числовую часть.
    const match = String(str).match(/^([+-]?)\s*[^0-9.,-]*([\d.,]+)/);
    if (!match) return { sign: '', number: '0' };
    return { sign: match[1], number: match[2] };
  }

  // Шаблон одной транзакции
  getItemTemplate(tx) {
    const fiatParts = TransactionsAlt.parseFiat(tx.fiat);

    return `
      <div class="transactions__item" data-id="${tx.id}">
        <div class="transactions__icon">
          ${this.getIcon(tx.iconType)}
        </div>

        <div class="transactions__info">
          <div class="transactions__info-top">
            <span class="transactions__type">${tx.type}   </span>
            <span class="transactions__time">·   ${tx.time}</span>
          </div>
          <span class="transactions__address" data-address="${tx.address}">${tx.address}</span>
        </div>

        <span class="transactions__crypto transactions__crypto--alt">${tx.crypto}</span>
        <span class="transactions__fiat transactions__fiat--alt" data-currency-amount="${fiatParts.number}" data-currency-sign="${fiatParts.sign}">${fiatParts.sign}$${fiatParts.number}</span>
      </div>
    `;
  }

  // Вешаем все обработчики
  bindEvents() {
    this.root.addEventListener('click', (e) => this.handleClick(e));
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

// Данные — теперь в каждой транзакции есть поле iconType
const transactionsData = [
  {
    date: 'April 23, 2026',
    items: [
      {
        id: 'tx1',
        iconType: 'received',
        type: 'Received Polygon PoS',
        time: '15:26',
        address: '0xd2e f35e ... c4b2 d5',
        crypto: '+1657.38 POL',
        fiat: '+$1,475.07',
      },
      {
        id: 'tx2',
        iconType: 'received',
        type: 'Received Optimism',
        time: '18:22',
        address: '0xd79 88fd ... 2efc d9',
        crypto: '+547.9255 OP',
        fiat: '+$1,293.10',
      },
    ],
  },
  {
    date: 'April 20, 2026',
    items: [
      {
        id: 'tx3',
        iconType: 'received',
        type: 'Received Base',
        time: '10:33',
        address: '0xc5 73c1 ... a237 08',
        crypto: '+201.8543 BASE',
        fiat: '+$464.26',
      },
      {
        id: 'tx4',
        iconType: 'received',
        type: 'Received Base',
        time: '15:06',
        address: '0xcd 7709 ... 1407 d1',
        crypto: '+35.3959 BASE',
        fiat: '+$81.41',
      },
      {
        id: 'tx5',
        iconType: 'sent',
        type: 'Sent Arbitrum One',
        time: '16:21',
        address: 'bc1q baf0 ... f1d3 ae',
        crypto: '-968.1504 ARB',
        fiat: '-$1,113.37',
      },
    ],
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('.transactions');
  if (root) {
    new TransactionsAlt(root, transactionsData);
  }
});