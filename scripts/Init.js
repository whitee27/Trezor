document.addEventListener('DOMContentLoaded', () => {
  // 1. Сайдбар — на любой странице, где есть .sidebar__list--alt
  const sidebarList = document.querySelector('.sidebar__list--alt');
  if (sidebarList) {
    new Sidebar(sidebarList, availableAssets);
  }

  // 2. AddAccountModal — только если на странице есть .add-account
  const modalRoot = document.querySelector('.add-account');
  const assetsList = document.querySelector('.assets__list');
  if (modalRoot) {
    new AddAccountModal(modalRoot, assetsList, availableAssets, defaultActiveIds);
  }

  // 3. ReceiveModal — только если есть .receive-overlay
  const receiveRoot = document.querySelector('.receive-overlay');
  if (receiveRoot) {
    new ReceiveModal(receiveRoot, availableAssets);
  }
});