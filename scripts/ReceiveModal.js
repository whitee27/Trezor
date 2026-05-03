class ReceiveModal {
  /**
   * @param {HTMLElement} root - корень .receive
   * @param {Array} availableAssets - все доступные монеты
   * @param {string} storageKey - ключ localStorage с активными id
   */
  constructor(root, availableAssets, storageKey = 'activeAccounts') {
    this.root = root;
    this.availableAssets = availableAssets;
    this.storageKey = storageKey;

    this.activeClass = 'receive-overlay--active';
    this.networksOpenClass = 'receive-overlay__networks--open';

    // Ищем все нужные элементы
    this.listEl = this.root.querySelector('[data-js-receive-list]');
    this.searchInputEl = this.root.querySelector('[data-js-receive-search]');
    this.networksEl = this.root.querySelector('[data-js-networks]');
    this.networksToggleEl = this.root.querySelector('[data-js-networks-toggle]');
    this.networksLabelEl = this.root.querySelector('[data-js-networks-label]');
    this.networksListEl = this.root.querySelector('[data-js-networks-list]');

    // Проверяем, что всё нашли — иначе предупреждаем и выходим
    if (!this.checkElements()) return;

    // Состояние
    this.searchQuery = '';
    this.selectedNetwork = 'all';
    this.networks = this.collectNetworks();

    this.renderNetworks();
    this.bindEvents();
  }

  // Если хоть один обязательный элемент не найден — пишем в консоль
  // и возвращаем false, чтобы конструктор не пытался работать дальше
  checkElements() {
    const required = {
      listEl: this.listEl,
      searchInputEl: this.searchInputEl,
      networksEl: this.networksEl,
      networksToggleEl: this.networksToggleEl,
      networksLabelEl: this.networksLabelEl,
      networksListEl: this.networksListEl,
    };

    for (const [name, el] of Object.entries(required)) {
      if (!el) {
        console.error(`[Receive] Не найден элемент: ${name}. Проверь HTML модалки.`);
        return false;
      }
    }

    return true;
  }

  // Собираем уникальные сети из данных
  collectNetworks() {
    const set = new Set();
    this.availableAssets.forEach((asset) => {
      if (asset.network) set.add(asset.network);
    });

    const list = [
      { id: 'all', label: 'All networks', image: ''},
      { id: 'bitcoin', label: 'Bitcoin', image: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">\n' +
          '<rect width="20" height="20" rx="5" fill="#1F1F1F"/>\n' +
          '<path d="M15.0097 8.69332C15.2166 7.28975 14.1541 6.54135 12.6906 6.03318L13.1647 4.1419L12.0089 3.85428L11.5477 5.69895L10.6254 5.47841L11.093 3.62048L9.93686 3.33325L9.4624 5.23136L8.72733 5.05741V5.05099L7.13008 4.64968L6.82236 5.88615C6.82236 5.88615 7.67802 6.08701 7.66436 6.09344C8.13236 6.21395 8.21271 6.52127 8.19945 6.76189L7.66436 8.92718L7.78488 8.96732L7.65794 8.94038L6.90272 11.9681C6.84928 12.1088 6.70186 12.3224 6.37486 12.2353C6.38812 12.2553 5.53929 12.0349 5.53929 12.0349L4.96484 13.3517L6.46846 13.7257L7.29036 13.9398L6.80912 15.8579L7.96525 16.1452L8.43326 14.2471L9.362 14.4877L8.888 16.3789L10.0437 16.6666L10.5182 14.7485C12.4897 15.1225 13.9737 14.9757 14.5956 13.1909C15.0965 11.7544 14.5687 10.9321 13.5326 10.3842C14.2879 10.2171 14.8559 9.71565 15.0029 8.69292L15.0097 8.69332ZM12.3697 12.3959C12.0153 13.8329 9.5962 13.0508 8.81453 12.8636L9.4492 10.3175C10.2309 10.5179 12.7441 10.8987 12.3697 12.3891V12.3959ZM12.724 8.67325C12.403 9.97639 10.3847 9.31479 9.7364 9.15452L10.3109 6.84866C10.9661 7.00935 13.0646 7.31666 12.724 8.67325Z" fill="white"/>\n' +
          '</svg>\n'},
      { id: 'ethereum', label: 'Ethereum',  image: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">\n' +
          '<rect width="20" height="20" rx="5" fill="#1F1F1F"/>\n' +
          '<path d="M9.99996 4.16675V8.47803L13.6456 10.1086L9.99996 4.16675ZM9.99996 4.16675L6.35425 10.1079L9.99996 8.47803V4.16675ZM9.99996 12.9023V15.8334L13.6456 10.7878L9.99996 12.9023ZM9.99996 15.8334V12.9023L6.35425 10.7878L9.99996 15.8334Z" fill="white"/>\n' +
          '<path d="M9.99996 12.2228L13.6456 10.1084L9.99996 8.47778V12.2228ZM6.35425 10.1084L9.99996 12.2228V8.47778L6.35425 10.1084Z" fill="white"/>\n' +
          '<path fill-rule="evenodd" clip-rule="evenodd" d="M9.99996 12.2231L6.35425 10.1086L9.99996 4.16675L13.6456 10.1079L9.99996 12.2231ZM6.59721 9.93644L9.9428 4.48524V8.44877L6.59721 9.93644ZM6.54752 10.0848L9.9428 8.57671V12.0536L6.54752 10.0848ZM10.0592 8.57671V12.0536L13.451 10.0848L10.0592 8.57671ZM10.0592 8.44877L13.4047 9.93644L10.0592 4.48524V8.44877Z" fill="white"/>\n' +
          '<path fill-rule="evenodd" clip-rule="evenodd" d="M9.99996 12.8565L6.35425 10.7856L9.99996 15.8333L13.6456 10.7849L9.99996 12.8565ZM6.76258 11.1497L9.9421 12.9586V15.5542L6.76258 11.1497ZM10.0585 12.9586V15.5542L13.2373 11.1497L10.0585 12.9586Z" fill="white"/>\n' +
          '</svg>\n' },
      { id: 'polygon', label: 'Polygon PoS', image: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">\n' +
          '<rect width="20" height="20" rx="5" fill="#1F1F1F"/>\n' +
          '<g clip-path="url(#clip0_16938_2207)">\n' +
          '<path d="M10.3916 6.5078L7.64096 4.90057C7.49496 4.81545 7.31496 4.81471 7.17042 4.89815L4.43632 6.47669C4.29179 6.56013 4.20245 6.71639 4.20318 6.88537L4.21974 10.0711C4.22047 10.2401 4.31226 10.3975 4.45709 10.4822L7.20782 12.0895C7.35379 12.1747 7.53378 12.1754 7.67831 12.092L12.5642 9.27112L14.4927 10.3986L14.5049 12.6326L12.5879 13.7393L10.6594 12.6118L10.6519 11.1383L9.36595 11.8808L9.37181 13.0811C9.3724 13.1636 9.39457 13.2459 9.43618 13.318C9.4778 13.3901 9.53805 13.4505 9.60915 13.4922L12.3599 15.0995C12.5058 15.1846 12.6858 15.1854 12.8303 15.1019L15.5645 13.5234C15.709 13.4399 15.7983 13.2837 15.7976 13.1147L15.781 9.92886C15.7796 9.76032 15.6889 9.60331 15.5437 9.51778L12.7929 7.91053C12.647 7.82539 12.467 7.82461 12.3225 7.90806L7.43658 10.7289L7.4024 10.7088L5.5085 9.60214L5.49627 7.36821L7.41327 6.26144L9.34177 7.389L9.3499 8.86024L10.6358 8.11781L10.6294 6.91967C10.6279 6.75111 10.5369 6.5934 10.3921 6.5086L10.3916 6.5078Z" fill="white"/>\n' +
          '</g>\n' +
          '<defs>\n' +
          '<clipPath id="clip0_16938_2207">\n' +
          '<rect width="14" height="14" fill="white" transform="translate(7.43799 19.5623) rotate(-120)"/>\n' +
          '</clipPath>\n' +
          '</defs>\n' +
          '</svg>\n'},
      { id: 'arbitrum', label: 'Arbitrum One', image: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">\n' +
          '<rect width="20" height="20" rx="5" fill="#1F1F1F"/>\n' +
          '<path d="M11.034 11.0151L10.3588 12.7824C10.3378 12.8323 10.3378 12.8881 10.3588 12.938L11.5166 15.9818L12.8624 15.2411L11.2501 11.0151C11.2416 10.9943 11.2267 10.9764 11.2074 10.9638C11.1882 10.9512 11.1654 10.9445 11.1421 10.9445C11.1188 10.9445 11.096 10.9512 11.0767 10.9638C11.0574 10.9764 11.0426 10.9943 11.034 11.0151ZM12.3844 8.03778C12.3762 8.01662 12.3614 7.99835 12.3422 7.98548C12.3228 7.97251 12.2999 7.96558 12.2764 7.96558C12.2529 7.96558 12.2299 7.97251 12.2106 7.98548C12.1913 7.99835 12.1766 8.01662 12.1684 8.03778L11.4932 9.80422C11.4721 9.85408 11.4721 9.90995 11.4932 9.95982L13.3954 14.9447L14.7376 14.2041L12.3844 8.03346V8.03778Z" fill="white"/>\n' +
          '<path d="M9.99988 4.07736C10.0341 4.07736 10.0662 4.086 10.0962 4.10329L15.305 7.01057C15.3346 7.02651 15.359 7.04975 15.376 7.07786C15.3929 7.10599 15.4017 7.13796 15.4014 7.17045V12.826C15.4016 12.8583 15.3927 12.8901 15.3757 12.9181C15.3588 12.9461 15.3344 12.9691 15.305 12.9851L10.0962 15.9035C10.0668 15.9193 10.0336 15.9276 9.99988 15.9276C9.96622 15.9276 9.93302 15.9193 9.90355 15.9035L4.69474 12.9902C4.66512 12.9743 4.64053 12.9509 4.62358 12.9226C4.60662 12.8943 4.59793 12.8622 4.59842 12.8295V7.17045C4.59842 7.10304 4.63712 7.04427 4.69474 7.01057L9.90355 4.10329C9.93208 4.08486 9.96548 4.07466 9.99988 4.0739V4.07736ZM9.99988 3.33325C9.81895 3.33325 9.63348 3.38079 9.47142 3.4698L4.35535 6.29585C4.19506 6.38429 4.06184 6.51167 3.96908 6.66519C3.87632 6.81872 3.82728 6.99296 3.8269 7.17045V12.826C3.8269 13.1855 4.02766 13.5226 4.35535 13.7041L9.47142 16.5301C9.63195 16.6195 9.81422 16.6666 9.99988 16.6666C10.1855 16.6666 10.3678 16.6195 10.5284 16.5301L15.6444 13.7041C15.8058 13.616 15.94 13.4883 16.0328 13.3339C16.1257 13.1796 16.174 13.0042 16.1729 12.826V7.17045C16.1729 6.81093 15.9721 6.47388 15.6444 6.29585L10.5284 3.4698C10.3673 3.3815 10.1854 3.33447 9.99988 3.33325Z" fill="white"/>\n' +
          '<path d="M6.61646 14.952L7.08639 13.7188L8.03164 14.4706L7.1494 15.2485L6.61646 14.952Z" fill="white"/>\n' +
          '<path d="M9.57278 6.66724H8.27188C8.22408 6.66824 8.17776 6.68328 8.13913 6.71032C8.1005 6.73736 8.07144 6.7751 8.05582 6.81848L5.27856 14.2008L6.61722 14.9526L9.68078 6.8228C9.68745 6.80536 9.68958 6.78664 9.68712 6.76822C9.68465 6.74982 9.67765 6.73223 9.66658 6.71698C9.65558 6.70173 9.64085 6.68926 9.62372 6.6806C9.60658 6.67194 9.58758 6.66735 9.56825 6.66724H9.57278ZM11.8414 6.66724H10.5451C10.4977 6.66798 10.4517 6.68251 10.4131 6.7089C10.3745 6.73529 10.3452 6.7723 10.329 6.81502L7.14927 15.2378L8.49247 15.9897L11.9494 6.81934C11.9596 6.79381 11.9597 6.7656 11.9498 6.73998C11.9398 6.71437 11.9205 6.69311 11.8954 6.6802C11.8787 6.67177 11.8602 6.66732 11.8414 6.66724Z" fill="white"/>\n' +
          '</svg>\n'},
      { id: 'base', label: 'Base', image: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">\n' +
          '<rect width="20" height="20" rx="5" fill="#1F1F1F"/>\n' +
          '<path d="M9.98987 15.8334C13.2172 15.8334 15.8334 13.2218 15.8334 10.0001C15.8334 6.77841 13.2172 4.16675 9.98987 4.16675C6.92805 4.16675 4.41621 6.51753 4.16675 9.50973H11.8905V10.4904H4.16675C4.41621 13.4826 6.92805 15.8334 9.98987 15.8334Z" fill="white"/>\n' +
          '</svg>\n' },
      { id: 'optimism', label: 'Optimism', image: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">\n' +
          '<rect width="20" height="20" rx="5" fill="#1F1F1F"/>\n' +
          '<path fill-rule="evenodd" clip-rule="evenodd" d="M3.30498 13.167C3.84839 13.5557 4.54623 13.75 5.39849 13.75C6.42821 13.75 7.25101 13.5172 7.86687 13.0518C8.48213 12.5796 8.91505 11.868 9.16555 10.9169C9.31592 10.3336 9.44493 9.7327 9.5524 9.1144C9.58735 8.89337 9.60512 8.70918 9.6058 8.5618C9.6058 8.07613 9.48055 7.65979 9.22997 7.31288C8.97242 6.9527 8.61377 6.67704 8.19938 6.52079C7.76279 6.34026 7.26912 6.25 6.71834 6.25C4.69391 6.25 3.43823 7.2048 2.9513 9.1144C2.77939 9.81625 2.64706 10.417 2.55434 10.9169C2.52189 11.1025 2.50372 11.2904 2.5 11.4787C2.5 12.2081 2.76833 12.771 3.30498 13.167ZM7.17978 10.8542C6.97439 11.6519 6.40795 12.1713 5.54862 12.1713C4.69851 12.1713 4.40838 11.5966 4.56128 10.8542C4.69022 10.1807 4.81916 9.61112 4.94811 9.14575C5.16916 8.28455 5.69046 7.82865 6.57834 7.82865C7.42569 7.82865 7.70201 8.39601 7.55556 9.14575C7.4696 9.63205 7.34434 10.2015 7.17978 10.8542ZM10.432 13.6754C10.4743 13.7245 10.5336 13.749 10.6097 13.749H12.03C12.1026 13.7482 12.1725 13.7222 12.228 13.6754C12.2897 13.628 12.3308 13.5587 12.3431 13.4819L12.7917 11.382H14.2359C15.1477 11.382 15.8606 10.9399 16.3828 10.5466C16.9121 10.1536 17.2635 9.5464 17.4374 8.72477C17.4797 8.53202 17.5006 8.34626 17.5 8.16758C17.5 7.54682 17.2635 7.07187 16.7908 6.74275C16.3241 6.41425 15.7046 6.25 14.9321 6.25H12.1552C12.0821 6.25118 12.0117 6.2779 11.9563 6.32552C11.8958 6.37343 11.8551 6.44197 11.8421 6.51802L10.4007 13.4819C10.3853 13.5481 10.3965 13.6175 10.432 13.6754ZM15.5069 8.70362C15.3761 9.27745 14.876 9.80245 14.2884 9.80245H13.0882L13.5018 7.82865H14.7544C15.1808 7.82865 15.5372 7.91339 15.5372 8.38219C15.5372 8.47429 15.5278 8.58137 15.5069 8.70362Z" fill="white"/>\n' +
          '</svg>\n'},
    ];
    set.forEach((network) => list.push({ id: network, label: network }));
    return list;
  }

  // ============================
  // ОТКРЫТИЕ / ЗАКРЫТИЕ
  // ============================
  open() {
    this.searchQuery = '';
    this.selectedNetwork = 'all';
    this.searchInputEl.value = '';

    this.updateNetworksLabel();
    this.renderNetworks();
    this.render();

    this.root.classList.add(this.activeClass);
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.closeNetworks();
    this.root.classList.remove(this.activeClass);
    document.body.style.overflow = '';
  }

  // ============================
  // ДРОПДАУН
  // ============================
  toggleNetworks() {
    this.networksEl.classList.toggle(this.networksOpenClass);
  }

  closeNetworks() {
    this.networksEl.classList.remove(this.networksOpenClass);
  }

  renderNetworks() {
    this.networksListEl.innerHTML = this.networks
      .map((network) => this.getNetworkOptionTemplate(network))
      .join('');
  }

  getNetworkOptionTemplate(network) {
    const selectedClass =
      network.id === this.selectedNetwork ? 'receive-overlay__networks-option--selected' : '';

    return `
      <li class="receive-overlay__networks-option ${selectedClass}" data-network="${network.id}">
        ${network.image}
        ${network.label}
      </li>
    `;
  }

  updateNetworksLabel() {
    const current = this.networks.find((n) => n.id === this.selectedNetwork);
    this.networksLabelEl.textContent = current ? current.label : 'All networks';
  }

  selectNetwork(networkId) {
    this.selectedNetwork = networkId;
    this.updateNetworksLabel();
    this.renderNetworks();
    this.render();
    this.closeNetworks();
  }

  // ============================
  // СПИСОК АККАУНТОВ
  // ============================
  render() {
    const items = this.getFilteredItems();

    if (items.length === 0) {
      this.listEl.innerHTML = `<li class="receive-overlay__empty">Nothing's found</li>`;
      return;
    }

    this.listEl.innerHTML = items
      .map((item) => this.getItemTemplate(item))
      .join('');
  }

  getFilteredItems() {
    const activeIds = this.loadActiveIds();
    const query = this.searchQuery.toLowerCase().trim();

    return this.availableAssets
      .filter((asset) => activeIds.includes(asset.id))
      .filter((asset) => {
        if (this.selectedNetwork === 'all') return true;
        return asset.network === this.selectedNetwork;
      })
      .filter((asset) => {
        if (!query) return true;
        return asset.name.toLowerCase().includes(query);
      });
  }

  getItemTemplate(asset) {
    return `
      <li class="receive-overlay__item" data-id="${asset.id}">
        <span class="receive-overlay__icon">
          <img class="receive-overlay__image" src="${asset.icon}" alt="${asset.name}" width="36" height="36">
        </span>
        <div class="receive-overlay__info">
          <p class="receive-overlay__name">${asset.name} #1</p>
          <p class="receive-overlay__hint">including tokens</p>
        </div>
      </li>
    `;
  }

  // ============================
  // СОБЫТИЯ
  // ============================
  bindEvents() {
    // Открытие — клик по любой кнопке с data-js-receive-button
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-js-receive-button]')) {
        this.open();
      }
    });

    // Закрытие модалки (крестик / подложка)
    this.root.addEventListener('click', (e) => {
      if (e.target.closest('[data-js-modal-close]')) {
        this.close();
      }
    });

    // Закрытие по Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.root.classList.contains(this.activeClass)) {
        this.close();
      }
    });

    // Поиск
    this.searchInputEl.addEventListener('input', (e) => {
      this.searchQuery = e.target.value;
      this.render();
    });

    // Клик по аккаунту
    this.listEl.addEventListener('click', (e) => {
      const item = e.target.closest('.receive-overlay__item');
      if (item) this.onItemClick(item.dataset.id);
    });

    // Кнопка дропдауна
    this.networksToggleEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleNetworks();
    });

    // Клик по опции дропдауна
    this.networksListEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const option = e.target.closest('.receive-overlay__networks-option');
      if (option) this.selectNetwork(option.dataset.network);
    });

    // Закрытие дропдауна по клику ВНЕ него
    document.addEventListener('click', (e) => {
      // Только если модалка открыта и клик вне дропдауна
      if (
        this.root.classList.contains(this.activeClass) &&
        !this.networksEl.contains(e.target)
      ) {
        this.closeNetworks();
      }
    });
  }

  onItemClick(id) {
    console.log('Receive to:', id);
  }

  // ============================
  // LOCALSTORAGE
  // ============================
  loadActiveIds() {
    const saved = localStorage.getItem(this.storageKey);

    if (saved !== null) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (err) {
        console.warn('[Receive] Битые данные в localStorage');
      }
    }

    return [];
  }
}