class NotificationsOverlay {
  // селекторы складываю в статическое поле — удобно править в одном месте
  static selectors = {
    overlay: '[data-js-notifications-overlay]',
    openButton: '[data-js-notifications-button]',
    closeButton: '[data-js-notifications-close]',
  }

  static stateClasses = {
    isOpen: 'notifications-overlay--is-open',
  }

  constructor() {
    this.overlayElement = document.querySelector(NotificationsOverlay.selectors.overlay)
    this.openButtonElement = document.querySelector(NotificationsOverlay.selectors.openButton)

    // если на странице нет нужных элементов — выходим, чтобы не падало
    if (!this.overlayElement || !this.openButtonElement) {
      return
    }

    this.bindEvents()
  }

  open() {
    this.overlayElement.classList.add(NotificationsOverlay.stateClasses.isOpen)
  }

  close() {
    this.overlayElement.classList.remove(NotificationsOverlay.stateClasses.isOpen)
  }

  toggle() {
    this.overlayElement.classList.toggle(NotificationsOverlay.stateClasses.isOpen)
  }

  isOpen() {
    return this.overlayElement.classList.contains(NotificationsOverlay.stateClasses.isOpen)
  }

  bindEvents() {
    // 1) клик по кнопке-колокольчику → переключаем
    this.openButtonElement.addEventListener('click', (event) => {
      event.stopPropagation() // чтобы клик не "долетел" до document и сразу не закрыл
      this.toggle()
    })

    // 2) клик по крестику внутри оверлея → закрыть
    // делегируем — слушатель один на оверлее, ловим события от .__close
    this.overlayElement.addEventListener('click', (event) => {
      const closeButton = event.target.closest(NotificationsOverlay.selectors.closeButton)
      if (closeButton) {
        this.close()
      }
    })

    // 3) клик вне оверлея → закрыть
    document.addEventListener('click', (event) => {
      if (!this.isOpen()) return

      const isClickInsideOverlay = event.target.closest(NotificationsOverlay.selectors.overlay)
      const isClickOnOpenButton = event.target.closest(NotificationsOverlay.selectors.openButton)

      if (!isClickInsideOverlay && !isClickOnOpenButton) {
        this.close()
      }
    })

    // 4) Esc → закрыть
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.isOpen()) {
        this.close()
      }
    })
  }
}

// инициализация
new NotificationsOverlay()