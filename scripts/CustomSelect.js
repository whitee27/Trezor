// =====================================================================
// CustomSelect — кастомный выпадающий список (заменяет нативный <select>).
// Обрабатывает три типа селектов в settings.html через data-select="...":
//   - data-select="fiat"    -> валюта (CurrencyManager)
//   - data-select="address" -> формат адреса (AddressFormatter)
//   - <без атрибута>         -> просто визуальный селект
// =====================================================================

class CustomSelect {
  constructor(selectElement) {
    this.select = selectElement;
    this.trigger = this.select.querySelector('.settings__select-trigger');
    this.valueEl = this.select.querySelector('.settings__select-value');
    this.options = this.select.querySelectorAll('.settings__select-option');

    this.openClass = 'settings__select--open';
    this.selectedClass = 'settings__select-option--selected';

    // Бинд один раз — это нужно для корректной работы removeEventListener.
    // Если каждый раз делать .bind(), будет создаваться НОВАЯ функция,
    // и removeEventListener не сможет её снять.
    this.handleOutsideClick = this.handleOutsideClick.bind(this);

    // Тип селекта — определяет, какой менеджер дёргать при выборе.
    // Например, data-select="fiat" -> this.type === "fiat"
    this.type = this.select.dataset.select || null;

    this.init();
  }

  init() {
    // 1. Синхронизируем визуальное состояние с тем что лежит в localStorage.
    // (Например если в localStorage сохранена валюта EUR — селект должен показать EUR).
    this.syncWithStorage();

    // 2. Открыть/закрыть по клику на триггер
    this.trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      this.toggle();
    });

    // 3. Выбор опции
    this.options.forEach((option) => {
      option.addEventListener('click', () => this.selectOption(option));
    });
  }

  // Визуально подтягиваем состояние из localStorage при загрузке страницы.
  syncWithStorage() {
    let storedValue = null;

    if (this.type === 'fiat') {
      storedValue = CurrencyManager.loadCurrency();
    } else if (this.type === 'address') {
      storedValue = AddressFormatter.loadMode();
    } else {
      return; // Это обычный селект, ничего не подтягиваем
    }

    // Ищем опцию с этим data-value и делаем её активной.
    const matchingOption = Array.from(this.options).find(
      (opt) => opt.dataset.value === storedValue
    );

    if (matchingOption) {
      this.options.forEach((opt) => opt.classList.remove(this.selectedClass));
      matchingOption.classList.add(this.selectedClass);
      this.valueEl.textContent = matchingOption.textContent;
      this.select.dataset.value = storedValue;
    }
  }

  toggle() {
    if (this.select.classList.contains(this.openClass)) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.select.classList.add(this.openClass);
    document.addEventListener('click', this.handleOutsideClick);
  }

  close() {
    this.select.classList.remove(this.openClass);
    document.removeEventListener('click', this.handleOutsideClick);
  }

  handleOutsideClick(event) {
    if (!this.select.contains(event.target)) {
      this.close();
    }
  }

  selectOption(option) {
    this.options.forEach((opt) => opt.classList.remove(this.selectedClass));
    option.classList.add(this.selectedClass);

    this.valueEl.textContent = option.textContent;
    this.select.dataset.value = option.dataset.value;

    // Дёргаем нужный менеджер в зависимости от типа селекта.
    // CurrencyManager и AddressFormatter сами разошлют события и обновят страницу.
    if (this.type === 'fiat') {
      CurrencyManager.setCurrency(option.dataset.value);
    } else if (this.type === 'address') {
      AddressFormatter.setMode(option.dataset.value);
    }

    this.close();
  }
}

// Инициализация после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  // SettingsTabs (если есть) — табы внутри настроек
  if (typeof SettingsTabs !== 'undefined') {
    new SettingsTabs('.settings');
  }

  document.querySelectorAll('.settings__select').forEach((selectEl) => {
    new CustomSelect(selectEl);
  });
});
