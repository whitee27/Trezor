const copyBtn = document.getElementById('copyBtn');
const copyText = copyBtn.querySelector('.register__copy-text');
const words = document.querySelectorAll('.register__word');

copyBtn.addEventListener('click', () => {
  // Собираем фразу из всех слов (без номеров)
  const phrase = Array.from(words)
    .map(word => word.textContent.replace(/^\d+\.\s*/, '').trim())
    .join(' ');

  // Копируем в буфер обмена
  navigator.clipboard.writeText(phrase).then(() => {
    copyText.textContent = 'Copied!';
    copyBtn.classList.add('register__copy--copied');

    setTimeout(() => {
      copyText.textContent = 'Copy phrase';
      copyBtn.classList.remove('register__copy--copied');
    }, 2000);
  }).catch(() => {
    // Fallback для старых браузеров
    const textarea = document.createElement('textarea');
    textarea.value = phrase;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);

    copyText.textContent = 'Copied!';
    copyBtn.classList.add('register__copy--copied');

    setTimeout(() => {
      copyText.textContent = 'Copy phrase';
      copyBtn.classList.remove('register__copy--copied');
    }, 2000);
  });
});