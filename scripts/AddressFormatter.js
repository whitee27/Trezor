// =====================================================================
// AddressFormatter — управление отображением крипто-адресов.
//
// Два режима:
//   - 'continuous' — без пробелов: "bc1noaep049n3z"
//   - 'spaced'     — с пробелами каждые 4 символа: "bc1n oaep 049n 3z"
//
// По требованию ТЗ: ПО УМОЛЧАНИЮ — Spaced (хотя в селекте дефолтом стоит Continuous —
// пользователь сказал хочет чтобы при первом заходе работал именно Spaced).
//
// Как использовать в HTML:
//   <span data-address="bc1noaep049n3z">bc1noaep049n3z</span>
//
// Менеджер найдёт все такие элементы и переформатирует их текст в зависимости
// от выбранного режима.
// =====================================================================

class AddressFormatter {
  static STORAGE_KEY = 'addressDisplay';
  static DEFAULT = 'spaced'; // <- по умолчанию Spaced (как просил пользователь)
  static SPACING = 4;        // длина группы символов при форматировании

  constructor() {
    this.current = AddressFormatter.loadMode();

    // Применяем формат сразу к разметке
    this.applyToPage();

    // Синхронизация между вкладками
    window.addEventListener('storage', (e) => {
      if (e.key === AddressFormatter.STORAGE_KEY) {
        this.current = e.newValue || AddressFormatter.DEFAULT;
        this.applyToPage();
      }
    });

    // Синхронизация внутри одной вкладки
    window.addEventListener('address-display:changed', (e) => {
      this.current = e.detail.mode;
      this.applyToPage();
    });
  }

  // -------- статические методы --------

  static loadMode() {
    const saved = localStorage.getItem(AddressFormatter.STORAGE_KEY);
    if (saved === 'continuous' || saved === 'spaced') {
      return saved;
    }
    return AddressFormatter.DEFAULT;
  }

  static setMode(mode) {
    if (mode !== 'continuous' && mode !== 'spaced') {
      console.warn('[AddressFormatter] Unknown mode:', mode);
      return;
    }

    localStorage.setItem(AddressFormatter.STORAGE_KEY, mode);

    window.dispatchEvent(new CustomEvent('address-display:changed', {
      detail: { mode },
    }));
  }

  // Главная функция форматирования адреса.
  // Принимает "сырой" адрес (как он был задуман в data-address)
  // и возвращает строку либо "как есть" (continuous) либо разбитую пробелами (spaced).
  //
  // Особенность: если адрес уже содержит "..." (троеточие как сокращение) или
  // дефисы — мы их оставляем как разделители, а пробелы добавляем только в "сплошных" кусках.
  static format(rawAddress, mode = AddressFormatter.loadMode()) {
    if (!rawAddress) return '';

    if (mode === 'continuous') {
      // В continuous режиме - убираем все пробелы (на случай если они уже были в data-address).
      return rawAddress.replace(/\s+/g, '');
    }

    // mode === 'spaced'
    // Разбиваем по специальным разделителям ("...", "-") чтобы сохранить их.
    // Регулярка: захватываем последовательности "..." или "-" в группу,
    // чтобы при split() они тоже попали в результат.
    const parts = rawAddress.split(/(\.{3,}|-)/);

    return parts
      .map((part) => {
        // Если часть — это троеточие, оборачиваем его пробелами с двух сторон,
        // чтобы получалось "xxxx ... xxxx" вместо "xxxx...xxxx".
        if (/^\.{3,}$/.test(part)) return ` ${part} `;
        // Если часть — дефис, оставляем как есть (без пробелов вокруг).
        if (/^-$/.test(part)) return part;
        // Иначе — убираем пробелы и разбиваем на группы по 4 символа.
        const clean = part.replace(/\s+/g, '');
        // Регулярка .{1,4} находит куски длиной до 4 символов; match вернёт массив таких кусков;
        // join(' ') склеивает их через пробел.
        return clean.match(/.{1,4}/g)?.join(' ') || clean;
      })
      .join('')
      // Чистим возможные двойные пробелы которые могли образоваться на стыках
      // (например когда правая часть адреса начинается ровно на границе группы).
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  // -------- методы экземпляра --------

  applyToPage() {
    const elements = document.querySelectorAll('[data-address]');
    elements.forEach((el) => {
      const raw = el.dataset.address;
      el.textContent = AddressFormatter.format(raw, this.current);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.addressFormatter = new AddressFormatter();
});