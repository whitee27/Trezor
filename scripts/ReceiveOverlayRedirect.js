class ReceiveOverlayRedirect {
  constructor(itemSelector, targetUrl) {
    this.itemSelector = itemSelector;
    this.targetUrl = targetUrl;

    this.init();
  }

  init() {
    // Слушаем клики на всём документе
    document.addEventListener('click', (event) => this.handleClick(event));
  }

  handleClick(event) {
    // closest() ищет ближайшего родителя (или сам элемент),
    // подходящего под селектор. Возвращает элемент или null.
    const item = event.target.closest(this.itemSelector);

    if (!item) return; // клик был не по нашему элементу

    this.redirect();
  }

  redirect() {
    window.location.href = this.targetUrl;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new ReceiveOverlayRedirect('.receive-overlay__item', 'coin.html');
});