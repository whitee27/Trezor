// =====================================================================
// ReportTabs — простое переключение активного таба на странице reports.
//
// Разметка:
//   <div class="report-tabs">
//     <button class="report-tabs__btn is-active">2026</button>
//     <button class="report-tabs__btn">2025</button>
//     <button class="report-tabs__btn">2024</button>
//   </div>
//
// Логика: при клике на любую кнопку — снимаем is-active со всех,
// ставим на ту, по которой кликнули. Можно несколько групп .report-tabs
// на одной странице — каждая работает независимо.
// =====================================================================

class ReportTabs {
  static ACTIVE_CLASS = 'is-active';

  constructor(rootEl) {
    this.root = rootEl;
    this.buttons = rootEl.querySelectorAll('.report-tabs__btn');
    this.bindEvents();
  }

  bindEvents() {
    // Делегируем клики на корневой контейнер — один обработчик на всю группу.
    // Это эффективнее чем вешать листенер на каждую кнопку.
    this.root.addEventListener('click', (event) => {
      const btn = event.target.closest('.report-tabs__btn');
      if (!btn || !this.root.contains(btn)) return;
      this.activate(btn);
    });
  }

  activate(targetBtn) {
    this.buttons.forEach((btn) => btn.classList.remove(ReportTabs.ACTIVE_CLASS));
    targetBtn.classList.add(ReportTabs.ACTIVE_CLASS);

    // Транслируем кастомное событие — на случай если другой код захочет
    // подписаться на смену года (например, перезагрузить данные графика).
    // .detail передаёт значение — берём из текста кнопки.
    this.root.dispatchEvent(new CustomEvent('report-tabs:change', {
      detail: { value: targetBtn.textContent.trim() },
      bubbles: true, // событие поднимается вверх по DOM (чтобы можно было слушать на document)
    }));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.report-tabs').forEach((tabsRoot) => {
    new ReportTabs(tabsRoot);
  });
});