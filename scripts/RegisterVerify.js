const fields = document.querySelectorAll('.register__verify-field');
const continueBtn = document.querySelector('[data-js-register-button]');

// Слово, которое считается неверным для демонстрации
const INVALID_WORD = 'syntax';

fields.forEach((field) => {
  const input = field.querySelector('.register__verify-input');

  // Проверка при потере фокуса
  input.addEventListener('blur', () => {
    const value = input.value.trim().toLowerCase();
    if (value === INVALID_WORD) {
      field.classList.add('register__verify-field--error');
    }
  });

  // Сброс ошибки при любом изменении поля
  input.addEventListener('input', () => {
    field.classList.remove('register__verify-field--error');
  });
});

// Обработчик кнопки Continue
continueBtn.addEventListener('click', () => {
  let hasError = false;

  // Проверяем все поля
  fields.forEach((field) => {
    const input = field.querySelector('.register__verify-input');
    const value = input.value.trim().toLowerCase();

    if (value === INVALID_WORD) {
      field.classList.add('register__verify-field--error');
      hasError = true;
    }
  });

  // Если есть ошибки — прерываем переход
  if (hasError) return;

  // Иначе переходим на следующий шаг
  window.location.href = 'register-step-3.html';
});