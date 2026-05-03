class ReceiveCoinModal {
  // Селекторы храним в одном месте — проще менять и читать
  selectors = {
    triggerBtn: '[data-js-receive-coin]',
    modal: '[data-js-receive-coin-modal]',
    closeBtn: '[data-js-receive-coin-close]',
    copyBtn: '[data-js-receive-coin-copy]',
    address: '[data-js-receive-coin-address]',
  }

  // CSS-классы состояний — тоже в одном месте
  stateClasses = {
    isActive: 'is-active',
  }

  constructor() {
    this.triggerBtn = document.querySelectorAll(this.selectors.triggerBtn)
    this.modal = document.querySelector(this.selectors.modal)
    this.copyBtn = this.modal?.querySelector(this.selectors.copyBtn)
    this.addressEl = this.modal?.querySelector(this.selectors.address)

    // Если на странице нет модалки — выходим, чтобы не было ошибок
    if (!this.modal || !this.triggerBtn) return

    // Создаём экземпляр тоста, чтобы дёргать его при копировании
    this.toast = new CopiedToast()

    this.bindEvents()
  }

  bindEvents() {
    // Открытие по клику на триггер
    this.triggerBtn.forEach((btn) => {
      btn.addEventListener('click', () => this.open())
    })

    // Закрытие — клик по любому элементу с data-js-receive-coin-close
    // (это и крестик, и оверлей)
    this.modal.addEventListener('click', (event) => {
      if (event.target.closest(this.selectors.closeBtn)) {
        this.close()
      }
    })

    // Закрытие по Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.isOpen()) {
        this.close()
      }
    })

    // Копирование адреса
    this.copyBtn?.addEventListener('click', () => this.copyAddress())
  }

  open() {
    this.modal.classList.add(this.stateClasses.isActive)
    // Запрещаем прокрутку body, пока модалка открыта
    document.body.style.overflow = 'hidden'
  }

  close() {
    this.modal.classList.remove(this.stateClasses.isActive)
    document.body.style.overflow = ''
  }

  isOpen() {
    return this.modal.classList.contains(this.stateClasses.isActive)
  }

  async copyAddress() {
    // Берём текст адреса и убираем лишние пробелы по краям
    const address = this.addressEl?.textContent.trim()
    if (!address) return

    try {
      // Современный API для копирования. Возвращает Promise,
      // поэтому используем await.
      await navigator.clipboard.writeText(address)
      this.toast.show()
    } catch (error) {
      // Если браузер старый или нет доступа к clipboard — фолбэк
      this.fallbackCopy(address)
      this.toast.show()
    }
  }

  // Запасной способ копирования через временный textarea.
  // Нужен для старых браузеров и небезопасного контекста (http).
  fallbackCopy(text) {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }
}

class CopiedToast {
  selectors = {
    root: '[data-js-copied-toast]',
    closeBtn: '[data-js-copied-toast-close]',
  }

  stateClasses = {
    isActive: 'is-active',
  }

  // Сколько миллисекунд показывать тост
  autoHideDelay = 2500

  constructor() {
    this.rootEl = document.querySelector(this.selectors.root)
    if (!this.rootEl) return

    this.closeBtn = this.rootEl.querySelector(this.selectors.closeBtn)
    // Таймер автозакрытия — храним в свойстве, чтобы можно было сбросить
    this.hideTimer = null

    this.bindEvents()
  }

  bindEvents() {
    this.closeBtn?.addEventListener('click', () => this.hide())
  }

  show() {
    this.rootEl.classList.add(this.stateClasses.isActive)

    // Если тост уже показан и пользователь снова нажал Copy —
    // сбрасываем старый таймер, чтобы отсчёт начался заново
    clearTimeout(this.hideTimer)
    this.hideTimer = setTimeout(() => this.hide(), this.autoHideDelay)
  }

  hide() {
    this.rootEl.classList.remove(this.stateClasses.isActive)
    clearTimeout(this.hideTimer)
  }
}

// Инициализация после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  new ReceiveCoinModal()
})