/* ImportWords.js
 * Логика импорта seed-фразы:
 *  - переключатель длины (12/18/20/24/33)
 *  - генерация пронумерованных слотов
 *  - ввод по одному активному слоту (contenteditable span)
 *  - выпадающие подсказки BIP-39 (position: absolute)
 *  - paste фразы целиком
 */
(function () {
  'use strict';

  // ====== СОСТОЯНИЕ ======
  var ALLOWED_LENGTHS = [12, 18, 20, 24, 33];
  // Самое длинное слово в BIP-39 — 8 символов (например "mountain", "surprise").
  // Это максимум символов, который может ввести пользователь в один слот.
  var MAX_WORD_LEN = 8;
  var state = {
    length: 12,
    words: [],          // массив строк фиксированной длины state.length
    activeIndex: 0,     // какой слот сейчас редактируется
  };

  // ====== ОЧЕНЬ КОРОТКИЙ ДЕМО-СЛОВАРЬ BIP-39 ======
  // В реальном проекте подключите полный список из 2048 слов.
  // Здесь — достаточно для демонстрации подсказок.
  var BIP39 = [
    'abandon','ability','able','about','above','absent','absorb','abstract','absurd','abuse',
    'access','accident','account','accuse','achieve','acid','acoustic','acquire','across','act',
    'apple','april','arch','area','arena','argue','arm','armed','armor','army','around','arrange',
    'arrest','arrive','arrow','art','artefact','artist','artwork','ask','aspect','assault',
    'bacon','bag','balance','ball','bamboo','banana','banner','bar','barely','bargain',
    'cabin','cable','cactus','cage','cake','call','calm','camera','camp','can','canal','cancel',
    'eager','eagle','early','earn','earth','easily','east','easy','eat','echo',
    'elder','elegant','element','elephant','elevator','elite','else','embark','embody','embrace',
    'enable','enact','end','endless','endorse','enemy','energy','enforce','engage','engine',
    'enjoy','equal','equip','era','erase','erode','erosion','error','erupt','escape',
    'fabric','face','faculty','fade','faint','faith','fall','false','fame','family',
    'forest','forget','fork','fortune','forum','forward','fossil','foster','found','fox',
    'lemon','lend','length','lens','leopard','lesson','letter','level','liar','liberty',
    'magnet','main','maid','maiden','major','make','mammal','man','manage','mandate',
    'monkey','moon','mountain','mouse','move','movie','much','muffin','mule','multiply',
    'ocean','october','odor','off','offer','office','often','oil','okay','old','olive',
    'orange','orbit','orchard','order','ordinary','organ','orient','original','orphan','ostrich',
    'quilt','quit','quiz','quote','rabbit','race','rack','radar','radio','rail',
    'rocket','romance','roof','rookie','room','rose','rotate','rough','round','route',
    'sample','sand','satisfy','satoshi','sauce','sausage','save','say','scale','scan',
    'shoe','shoot','shop','short','shoulder','shove','shrimp','shrug','shuffle','shy',
    'syntax','system','table','tackle','tag','tail','talent','talk','tank','tape',
    'travel','tray','treat','tree','trend','trial','tribe','trick','trigger','trim'
  ];

  // ====== DOM ======
  var lengthSwitcher = document.getElementById('lengthSwitcher');
  var importField = document.getElementById('importField');
  var importWords = document.getElementById('importWords');
  var suggestionsBox = document.getElementById('importSuggestions');
  var pasteBtn = document.getElementById('pasteBtn');

  if (!importField || !importWords || !suggestionsBox) return;

  // ====== РЕНДЕР СЛОТОВ ======
  function renderWords() {
    importWords.innerHTML = '';
    var frag = document.createDocumentFragment();

    for (var i = 0; i < state.length; i++) {
      var li = document.createElement('li');
      var isActive = i === state.activeIndex;
      var value = state.words[i] || '';

      li.className = 'import__word' + (value ? '' : ' import__word--empty') + (isActive ? ' import__word--active' : '');
      li.dataset.index = String(i);

      li.innerHTML =
        '<span class="import__word-number">' + (i + 1) + '.</span>' +
        '<span class="import__word-value" contenteditable="' + (isActive ? 'true' : 'false') + '" spellcheck="false">' +
        escapeHtml(value) +
        '</span>';

      frag.appendChild(li);
    }

    importWords.appendChild(frag);

    // Поставить каретку в активный слот
    focusActiveSlot();
  }

  function focusActiveSlot() {
    var activeLi = importWords.querySelector('.import__word--active');
    if (!activeLi) return;
    var span = activeLi.querySelector('.import__word-value');
    if (!span) return;
    span.focus();

    // Перевести каретку в конец текста
    var range = document.createRange();
    range.selectNodeContents(span);
    range.collapse(false);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // ====== ПОДСКАЗКИ ======
  function updateSuggestions() {
    var current = (state.words[state.activeIndex] || '').toLowerCase().trim();
    if (!current) {
      hideSuggestions();
      return;
    }

    var matches = [];
    for (var i = 0; i < BIP39.length && matches.length < 8; i++) {
      if (BIP39[i].indexOf(current) === 0) matches.push(BIP39[i]);
    }

    if (matches.length === 0) {
      hideSuggestions();
      return;
    }

    suggestionsBox.innerHTML = matches
      .map(function (w) {
        return '<button class="import__suggestion" type="button" data-word="' + w + '">' + w + '</button>';
      })
      .join('');

    suggestionsBox.hidden = false;
  }

  function hideSuggestions() {
    suggestionsBox.hidden = true;
    suggestionsBox.innerHTML = '';
  }

  // ====== КОММИТ СЛОВА И ПЕРЕХОД К СЛЕДУЮЩЕМУ ======
  function commitWord(word) {
    var clean = (word || '').toLowerCase().trim();
    if (!clean) return;

    state.words[state.activeIndex] = clean;

    if (state.activeIndex < state.length - 1) {
      state.activeIndex += 1;
    }
    hideSuggestions();
    renderWords();
  }

  // ====== ОБРАБОТЧИКИ ВВОДА ======
  importField.addEventListener('input', function (e) {
    var target = e.target;
    if (!target.classList || !target.classList.contains('import__word-value')) return;

    var li = target.closest('.import__word');
    if (!li) return;
    var idx = Number(li.dataset.index);

    // Чистим пробелы и обрезаем до максимальной допустимой длины слова BIP-39
    var raw = target.textContent.replace(/\s+/g, '');
    if (raw.length > MAX_WORD_LEN) {
      raw = raw.slice(0, MAX_WORD_LEN);
      target.textContent = raw;
      // вернуть каретку в конец
      var range = document.createRange();
      range.selectNodeContents(target);
      range.collapse(false);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }

    state.words[idx] = raw;
    if (idx === state.activeIndex) updateSuggestions();
  });

  importField.addEventListener('keydown', function (e) {
    var target = e.target;
    if (!target.classList || !target.classList.contains('import__word-value')) return;

    // Space / Enter / Tab — закоммитить слово и перейти к следующему
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      commitWord(target.textContent);
      return;
    }

    // Backspace на пустом слоте — вернуться к предыдущему
    if (e.key === 'Backspace' && !target.textContent && state.activeIndex > 0) {
      e.preventDefault();
      state.activeIndex -= 1;
      state.words[state.activeIndex] = '';
      hideSuggestions();
      renderWords();
      return;
    }

    // Жёсткий лимит длины: блокируем ввод нового печатного символа,
    // если в слоте уже MAX_WORD_LEN символов.
    // Не трогаем навигационные/служебные клавиши и сочетания с модификаторами.
    var isPrintable = e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!isPrintable) return;

    var sel = window.getSelection();
    var hasSelection = sel && !sel.isCollapsed && target.contains(sel.anchorNode);
    if (hasSelection) return; // если есть выделение, символ его заменит — это ок

    if ((target.textContent || '').length >= MAX_WORD_LEN) {
      e.preventDefault();
    }
  });

  // Клик по слоту — сделать его активным
  importField.addEventListener('click', function (e) {
    var li = e.target.closest('.import__word');
    if (!li) return;
    var idx = Number(li.dataset.index);
    if (idx !== state.activeIndex) {
      state.activeIndex = idx;
      hideSuggestions();
      renderWords();
      updateSuggestions();
    }
  });

  // Клик по подсказке — подставить слово
  suggestionsBox.addEventListener('click', function (e) {
    var btn = e.target.closest('.import__suggestion');
    if (!btn) return;
    commitWord(btn.dataset.word);
  });

  // Скрывать подсказки при клике вне поля
  document.addEventListener('click', function (e) {
    if (!importField.contains(e.target)) hideSuggestions();
  });

  // ====== ПЕРЕКЛЮЧАТЕЛЬ ДЛИНЫ ======
  if (lengthSwitcher) {
    lengthSwitcher.addEventListener('click', function (e) {
      var btn = e.target.closest('.import__length-btn');
      if (!btn) return;
      var len = Number(btn.dataset.length);
      if (ALLOWED_LENGTHS.indexOf(len) === -1) return;

      // Обновляем активную кнопку
      var allBtns = lengthSwitcher.querySelectorAll('.import__length-btn');
      for (var i = 0; i < allBtns.length; i++) {
        var b = allBtns[i];
        var on = Number(b.dataset.length) === len;
        b.classList.toggle('import__length-btn--active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      }

      // Подгоняем массив слов под новую длину
      state.length = len;
      state.words.length = len;
      for (var j = 0; j < len; j++) if (typeof state.words[j] === 'undefined') state.words[j] = '';
      if (state.activeIndex >= len) state.activeIndex = len - 1;

      hideSuggestions();
      renderWords();
    });
  }

  // ====== PASTE ВСЕЙ ФРАЗЫ ======
  if (pasteBtn) {
    pasteBtn.addEventListener('click', async function () {
      try {
        var text = await navigator.clipboard.readText();
        var parts = text
          .toLowerCase()
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map(function (w) { return w.slice(0, MAX_WORD_LEN); }); // лимит на каждое слово
        if (!parts.length) return;

        // Если в буфере правильная длина из ALLOWED_LENGTHS — переключаемся на неё
        if (ALLOWED_LENGTHS.indexOf(parts.length) !== -1) {
          state.length = parts.length;
          if (lengthSwitcher) {
            var btns = lengthSwitcher.querySelectorAll('.import__length-btn');
            for (var i = 0; i < btns.length; i++) {
              var on = Number(btns[i].dataset.length) === parts.length;
              btns[i].classList.toggle('import__length-btn--active', on);
              btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
            }
          }
        }

        state.words = [];
        for (var k = 0; k < state.length; k++) state.words[k] = parts[k] || '';
        state.activeIndex = Math.min(parts.length, state.length - 1);

        pasteBtn.classList.add('import__paste--pasted');
        hideSuggestions();
        renderWords();
      } catch (err) {
        console.warn('Clipboard read failed:', err);
      }
    });
  }

  // Клик по полю (но не по слову) — фокус в активный слот
  importField.addEventListener('mousedown', function (e) {
    if (e.target === importField || e.target === importWords) {
      e.preventDefault();
      focusActiveSlot();
    }
  });

  // ====== ИНИЦИАЛИЗАЦИЯ ======
  for (var k = 0; k < state.length; k++) state.words[k] = '';
  renderWords();
})();