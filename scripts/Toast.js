class Toast {
  /**
   * @param {HTMLElement} root - корень .toast
   */
  constructor(root) {
    this.root = root;
    this.textEl = this.root.querySelector('[data-js-toast-text]');
    this.closeBtn = this.root.querySelector('[data-js-toast-close]');

    this.visibleClass = 'toast--visible';
    this.hideTimer = null; // ссылка на текущий setTimeout, чтобы можно было отменить

    this.bindEvents();
  }

  /**
   * Показать тоаст с заданным текстом
   * @param {string} text - что написать
   * @param {number} duration - сколько мс держать на экране (по умолчанию 2000)
   */
  show(text, duration = 2000) {
    this.textEl.textContent = text;
    this.root.classList.add(this.visibleClass);

    // Если уже был запущен таймер скрытия — отменяем
    // (например, если показываем тоаст повторно, пока старый не успел исчезнуть)
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
    }

    this.hideTimer = setTimeout(() => this.hide(), duration);
  }

  hide() {
    this.root.classList.remove(this.visibleClass);

    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  bindEvents() {
    this.closeBtn.addEventListener('click', () => this.hide());
  }
}

// Один инстанс на весь сайт — кладём в глобальную переменную,
// чтобы любой код мог им воспользоваться: window.toast.show('...')
document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('[data-js-toast]');
  if (root) {
    window.toast = new Toast(root);
  }
});