const state = {
  currentUrl: '',
  bookmarks: JSON.parse(localStorage.getItem('bookmarks') || '[]')
};

const overlay = document.getElementById('overlay');
const overlayFrame = document.getElementById('overlayFrame');
const overlayTitle = document.getElementById('overlayTitle');
const inAppView = document.getElementById('inAppView');
const companionView = document.getElementById('companionView');
const statusEl = document.getElementById('status');
const bookmarkList = document.getElementById('bookmarkList');

function setStatus(message) {
  statusEl.textContent = message;
}

function getSelectedMode() {
  const checked = document.querySelector('input[name="mode"]:checked');
  return checked ? checked.value : 'iframe';
}

function showMode(mode) {
  overlay.classList.toggle('hidden', mode !== 'iframe');
  inAppView.classList.toggle('hidden', mode !== 'inapp');
  companionView.classList.toggle('hidden', mode !== 'companion');
}

function validUrl(url) {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

function loadUrl(url) {
  if (!validUrl(url)) {
    setStatus('Некорректный URL. Используйте полный адрес вида https://...');
    return;
  }

  state.currentUrl = url;
  const mode = getSelectedMode();
  showMode(mode);

  if (mode === 'iframe') {
    overlayFrame.src = url;
    overlayTitle.textContent = `Iframe preview: ${url}`;
    setStatus('Режим Overlay Iframe включён. Если сайт заблокирует iframe — откройте во вкладке.');
  } else if (mode === 'inapp') {
    setStatus('Режим In-app browser: нажмите «Открыть» для перехода в новую вкладку.');
  } else {
    setStatus('Режим Компаньон материалов: сохраните URL как закладку с заметками.');
  }
}

function renderBookmarks(filter = '') {
  bookmarkList.innerHTML = '';
  const normalized = filter.trim().toLowerCase();

  const rows = state.bookmarks.filter((item) => {
    if (!normalized) return true;
    return (
      item.title.toLowerCase().includes(normalized) ||
      item.url.toLowerCase().includes(normalized) ||
      item.notes.toLowerCase().includes(normalized)
    );
  });

  if (!rows.length) {
    bookmarkList.innerHTML = '<li>Совпадений не найдено.</li>';
    return;
  }

  rows.forEach((item) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <strong>${item.title}</strong>
      <a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.url}</a>
      <small>${item.notes || 'Без заметок'}</small>
    `;
    bookmarkList.appendChild(li);
  });
}

function saveBookmarks() {
  localStorage.setItem('bookmarks', JSON.stringify(state.bookmarks));
}

document.querySelectorAll('.link-btn').forEach((button) => {
  button.addEventListener('click', () => {
    loadUrl(button.dataset.url);
  });
});

document.getElementById('loadUrlBtn').addEventListener('click', () => {
  const value = document.getElementById('customUrl').value.trim();
  loadUrl(value);
});

document.querySelectorAll('input[name="mode"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    const mode = getSelectedMode();
    showMode(mode);
    if (state.currentUrl) {
      loadUrl(state.currentUrl);
    }
  });
});

document.getElementById('openExternalBtn').addEventListener('click', () => {
  if (!state.currentUrl) return;
  window.open(state.currentUrl, '_blank', 'noopener,noreferrer');
});

document.getElementById('openInNewTabBtn').addEventListener('click', () => {
  if (!state.currentUrl) {
    setStatus('Сначала выберите или введите URL.');
    return;
  }
  window.open(state.currentUrl, '_blank', 'noopener,noreferrer');
});

document.getElementById('backBtn').addEventListener('click', () => {
  document.querySelector('input[value="companion"]').checked = true;
  showMode('companion');
  setStatus('Возврат в режим Компаньона материалов.');
});

document.getElementById('closeOverlayBtn').addEventListener('click', () => {
  overlay.classList.add('hidden');
  setStatus('Overlay закрыт. Выберите другой режим или URL.');
});

document.getElementById('bookmarkForm').addEventListener('submit', (event) => {
  event.preventDefault();

  const title = document.getElementById('bookmarkTitle').value.trim();
  const url = document.getElementById('bookmarkUrl').value.trim();
  const notes = document.getElementById('bookmarkNotes').value.trim();

  if (!title || !validUrl(url)) {
    setStatus('Для закладки нужно название и корректный URL (https://...).');
    return;
  }

  state.bookmarks.unshift({ title, url, notes });
  saveBookmarks();
  renderBookmarks(document.getElementById('searchInput').value);
  event.target.reset();
  setStatus('Закладка сохранена в Компаньоне материалов.');
});

document.getElementById('searchInput').addEventListener('input', (event) => {
  renderBookmarks(event.target.value);
});

showMode('companion');
renderBookmarks();
setStatus('Готово. Выберите режим и источник.');
