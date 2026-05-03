document.addEventListener('DOMContentLoaded', () => {
  const termsModal  = document.getElementById('termsModal');
  const policyModal = document.getElementById('policyModal');

  function openModal(modal) {
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    modal.scrollTop = 0;
  }

  function closeModal(modal) {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  // Открытие
  document.querySelector('[data-js-open-terms]')
    ?.addEventListener('click', () => openModal(termsModal));

  document.querySelector('[data-js-open-policy]')
    ?.addEventListener('click', () => openModal(policyModal));

  // Закрытие по кнопке Back
  document.querySelectorAll('[data-js-close-docs]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      closeModal(termsModal);
      closeModal(policyModal);
    });
  });

  // Закрытие по Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(termsModal);
      closeModal(policyModal);
    }
  });
});