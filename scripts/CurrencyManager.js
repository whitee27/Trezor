// =====================================================================
// CurrencyManager — менеджер выбранной валюты на всём сайте.
//
// Что он делает:
// 1. Хранит выбранную валюту (USD/EUR/GBP/JPY) в localStorage.
// 2. При смене валюты обновляет ВСЕ элементы с data-currency-amount
//    на странице, заменяя символ валюты.
// 3. Работает между вкладками (через событие 'storage').
// 4. Транслирует кастомное событие 'currency:changed' для других модулей.
//
// Как пользоваться в HTML:
//   <span data-currency-amount="46">$46</span>
//   <span data-currency-amount="0">$0</span>
//
// data-currency-amount - "сырое" числовое значение БЕЗ символа.
// Менеджер сам подставляет нужный символ в зависимости от выбранной валюты.
// =====================================================================

class CurrencyManager {
  // Статическое поле — словарь валют (общий для всех экземпляров класса).
  // Ключ - код валюты (ISO 4217), значение - объект с символом и подписью.
  static CURRENCIES = {
    USD: { symbol: '$',  label: 'US Dollar - USD ($)' },
    EUR: { symbol: '€',  label: 'Euro - EUR (€)' },
    GBP: { symbol: '£',  label: 'British Pound - GBP (£)' },
    JPY: { symbol: '¥',  label: 'Japanese Yen - JPY (¥)' },
  };

  static STORAGE_KEY = 'currency';
  static DEFAULT = 'USD';

  constructor() {
    // Загружаем сохранённую валюту из localStorage. Если её там нет — используем дефолт.
    this.current = CurrencyManager.loadCurrency();

    // Применяем валюту ко всем элементам на странице сразу при инициализации.
    this.applyToPage();

    // Подписываемся на события: 'storage' срабатывает когда другая вкладка
    // меняет localStorage — это позволяет синхронизировать валюту между вкладками.
    window.addEventListener('storage', (e) => {
      if (e.key === CurrencyManager.STORAGE_KEY) {
        this.current = e.newValue || CurrencyManager.DEFAULT;
        this.applyToPage();
      }
    });

    // Кастомное событие — для синхронизации внутри ОДНОЙ вкладки
    // (когда пользователь меняет валюту в settings.html).
    window.addEventListener('currency:changed', (e) => {
      this.current = e.detail.code;
      this.applyToPage();
    });
  }

  // -------- статические методы (можно вызывать без new CurrencyManager) --------

  // Читаем валюту из localStorage с защитой от мусорных значений.
  static loadCurrency() {
    const saved = localStorage.getItem(CurrencyManager.STORAGE_KEY);
    // Проверяем что в localStorage лежит ВАЛИДНЫЙ код валюты, а не мусор.
    if (saved && CurrencyManager.CURRENCIES[saved]) {
      return saved;
    }
    return CurrencyManager.DEFAULT;
  }

  // Метод который дёргает settings.html при выборе новой валюты в селекте.
  static setCurrency(code) {
    if (!CurrencyManager.CURRENCIES[code]) {
      console.warn('[CurrencyManager] Unknown currency code:', code);
      return;
    }

    localStorage.setItem(CurrencyManager.STORAGE_KEY, code);

    // Триггерим событие чтобы все экземпляры CurrencyManager на текущей вкладке узнали об изменении.
    // detail — это полезная нагрузка события (передаём какой код был установлен).
    window.dispatchEvent(new CustomEvent('currency:changed', {
      detail: { code },
    }));
  }

  // Возвращает символ валюты по коду
  static getSymbol(code = CurrencyManager.loadCurrency()) {
    return CurrencyManager.CURRENCIES[code]?.symbol || '$';
  }

  // -------- методы экземпляра --------

  // Проходимся по всем элементам с data-currency-amount и обновляем их текст.
  applyToPage() {
    const symbol = CurrencyManager.getSymbol(this.current);
    const elements = document.querySelectorAll('[data-currency-amount]');

    elements.forEach((el) => {
      // dataset.currencyAmount — то самое числовое значение из data-атрибута.
      // Например, для <span data-currency-amount="46.99"> это будет строка "46.99".
      const amount = el.dataset.currencyAmount;
      // Знак (+/-) если есть в data-currency-sign
      const sign = el.dataset.currencySign || '';
      el.textContent = `${sign}${symbol}${amount}`;
    });

    // Дополнительно — обновляем элементы с data-currency-symbol-only
    // (для случаев когда нужен ТОЛЬКО символ без числа).
    document
      .querySelectorAll('[data-currency-symbol-only]')
      .forEach((el) => {
        el.textContent = symbol;
      });
  }
}

// Автоматическая инициализация на каждой странице где подключён скрипт.
// Это создаёт экземпляр который "слушает" изменения и сразу применяет
// сохранённую валюту к разметке.
document.addEventListener('DOMContentLoaded', () => {
  window.currencyManager = new CurrencyManager();
});
