// =====================================================================
// SettingsTabs — табы (Application / About) на странице настроек.
// CustomSelect.js САМ инициализирует SettingsTabs (если класс существует),
// поэтому здесь только описание класса БЕЗ автоинициализации.
// =====================================================================

class SettingsTabs {
  constructor(rootSelector) {
    this.root = document.querySelector(rootSelector);
    if (!this.root) return;

    this.tabs = this.root.querySelectorAll('.settings__tab');
    this.panels = this.root.querySelectorAll('.settings__panel');

    this.activeTabClass = 'settings__tab--active';
    this.activePanelClass = 'settings__panel--active';

    this.init();
  }

  init() {
    this.tabs.forEach((tab) => {
      tab.addEventListener('click', (event) => this.handleTabClick(event));
    });
  }

  handleTabClick(event) {
    const clickedTab = event.currentTarget;
    const tabName = clickedTab.dataset.tab;
    this.switchTab(tabName);
  }

  switchTab(tabName) {
    this.tabs.forEach((tab) => tab.classList.remove(this.activeTabClass));
    this.panels.forEach((panel) => panel.classList.remove(this.activePanelClass));

    const targetTab = this.root.querySelector(`.settings__tab[data-tab="${tabName}"]`);
    const targetPanel = this.root.querySelector(`.settings__panel[data-panel="${tabName}"]`);

    if (targetTab) targetTab.classList.add(this.activeTabClass);
    if (targetPanel) targetPanel.classList.add(this.activePanelClass);
  }
}
