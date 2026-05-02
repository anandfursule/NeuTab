// NeuTab - Chrome extension app backed by chrome.bookmarks.

const DEFAULT_PREFS = {
  theme: 'editorial',
  mode: 'light',
  density: 'compact',
  cardStyle: 'hairline',
  showFavicons: true,
  searchSize: 'medium',
  showGreeting: true,
  openIn: 'same',
  confirmOpenAll: true,
  baseFolderId: '0',
  uiScale: 100,
};

const ICONS = {
  search: '<svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  plus: '<svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  folder: '<svg viewBox="0 0 16 16"><path d="M2 4.5a1 1 0 011-1h3.2a1 1 0 01.7.3l1 1H13a1 1 0 011 1V12a1 1 0 01-1 1H3a1 1 0 01-1-1V4.5z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
  edit: '<svg viewBox="0 0 16 16"><path d="M11 2.5l2.5 2.5L5 13.5H2.5V11L11 2.5z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  trash: '<svg viewBox="0 0 16 16"><path d="M3 4.5h10M6 4.5V3a1 1 0 011-1h2a1 1 0 011 1v1.5M5 4.5l.5 8.5a1 1 0 001 1h3a1 1 0 001-1l.5-8.5" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
  x: '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  more: '<svg viewBox="0 0 16 16"><circle cx="3" cy="8" r="1.2" fill="currentColor"/><circle cx="8" cy="8" r="1.2" fill="currentColor"/><circle cx="13" cy="8" r="1.2" fill="currentColor"/></svg>',
  arrowOut: '<svg viewBox="0 0 16 16"><path d="M6 10l5-5M11 5h-3.5M11 5v3.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  drag: '<svg viewBox="0 0 16 16"><circle cx="6" cy="4" r="1" fill="currentColor"/><circle cx="10" cy="4" r="1" fill="currentColor"/><circle cx="6" cy="8" r="1" fill="currentColor"/><circle cx="10" cy="8" r="1" fill="currentColor"/><circle cx="6" cy="12" r="1" fill="currentColor"/><circle cx="10" cy="12" r="1" fill="currentColor"/></svg>',
  settings: '<svg viewBox="0 0 16 16" fill="none"><path d="M6.9 1.7h2.2l.35 1.45c.28.1.55.22.8.37l1.28-.78 1.56 1.56-.78 1.28c.15.25.27.52.37.8l1.45.35v2.2l-1.45.35c-.1.28-.22.55-.37.8l.78 1.28-1.56 1.56-1.28-.78c-.25.15-.52.27-.8.37L9.1 14.3H6.9l-.35-1.45a5.26 5.26 0 01-.8-.37l-1.28.78-1.56-1.56.78-1.28a5.26 5.26 0 01-.37-.8L1.87 9.27v-2.2l1.45-.35c.1-.28.22-.55.37-.8L2.91 4.64l1.56-1.56 1.28.78c.25-.15.52-.27.8-.37L6.9 1.7z" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"/><circle cx="8" cy="8" r="2.1" stroke="currentColor" stroke-width="1.25"/></svg>',
  sun: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 1.5v1.5M8 13v1.5M14.5 8H13M3 8H1.5M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1M12.6 12.6l-1.1-1.1M4.5 4.5L3.4 3.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
  moon: '<svg viewBox="0 0 16 16"><path d="M11.8 9.2A4.9 4.9 0 016.8 4a5.2 5.2 0 103.7 8.7 5.4 5.4 0 001.3-3.5z" fill="currentColor"/></svg>',
  lock: '<svg viewBox="0 0 16 16" fill="none"><rect x="3.2" y="7" width="9.6" height="6.5" rx="1.4" stroke="currentColor" stroke-width="1.25"/><path d="M5.5 7V5.2a2.5 2.5 0 015 0V7" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
  unlock: '<svg viewBox="0 0 16 16" fill="none"><rect x="3.2" y="7" width="9.6" height="6.5" rx="1.4" stroke="currentColor" stroke-width="1.25"/><path d="M5.5 7V5.2a2.5 2.5 0 014.7-1.2" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
};

const root = document.getElementById('root');
const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform);
const MOD = IS_MAC ? 'Cmd' : 'Ctrl';
const SHIFT = IS_MAC ? 'Shift' : 'Shift';
const PROTECTED_FOLDER_IDS = new Set(['0', '1', '2', '3']);

const state = {
  prefs: { ...DEFAULT_PREFS },
  folders: [],
  bookmarks: [],
  topFolders: [],
  folderById: new Map(),
  query: '',
  expanded: new Set(),
  focusIdx: 0,
  flatResults: [],
  dialog: null,
  toastTimer: null,
  editMode: false,
  settingsRedraw: null,
};

function chromeCall(api, method, ...args) {
  return new Promise((resolve, reject) => {
    chrome[api][method](...args, (result) => {
      const err = chrome.runtime.lastError;
      if (err) reject(new Error(err.message));
      else resolve(result);
    });
  });
}

function storageGet(defaults) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get(defaults, (result) => {
      const err = chrome.runtime.lastError;
      if (err) reject(new Error(err.message));
      else resolve(result);
    });
  });
}

function storageSet(values) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set(values, () => {
      const err = chrome.runtime.lastError;
      if (err) reject(new Error(err.message));
      else resolve();
    });
  });
}

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null) continue;
    if (key === 'text') node.textContent = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key === 'value') node.value = value;
    else if (key === 'style') Object.assign(node.style, value);
    else node.setAttribute(key, value);
  }
  return node;
}

function append(parent, ...children) {
  children.flat().forEach((child) => {
    if (child == null) return;
    parent.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  });
  return parent;
}

function icon(name, className = '', size = 14) {
  const node = el('span', ['icn', className].filter(Boolean).join(' '));
  node.innerHTML = ICONS[name] || '';
  const svg = node.firstElementChild;
  if (svg) {
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
  }
  return node;
}

function button(className, title, content, onClick, tabIndex) {
  const node = el('button', className, { title, 'aria-label': title });
  if (tabIndex) node.setAttribute('tabindex', tabIndex);
  append(node, content);
  node.addEventListener('click', onClick);
  return node;
}

function kbd(text) {
  return el('kbd', '', { text });
}

function highlight(text, q) {
  const frag = document.createDocumentFragment();
  const safe = text == null ? '' : String(text);
  if (!q) {
    frag.append(safe);
    return frag;
  }
  const i = safe.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) {
    frag.append(safe);
    return frag;
  }
  frag.append(safe.slice(0, i));
  frag.appendChild(el('mark', '', { text: safe.slice(i, i + q.length) }));
  frag.append(safe.slice(i + q.length));
  return frag;
}

function domainOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch (_) {
    return '';
  }
}

function faviconColor(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % 360;
}

function faviconNode(bookmark, size = 14) {
  const letter = (bookmark.title || bookmark.domain || '?').replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase() || '.';
  const hue = faviconColor(bookmark.domain || bookmark.title || 'x');
  return el('span', 'favicon', {
    text: letter,
    style: {
      width: `${size}px`,
      height: `${size}px`,
      background: `oklch(0.92 0.04 ${hue})`,
      color: `oklch(0.35 0.08 ${hue})`,
      fontSize: `${Math.round(size * 0.62)}px`,
    },
  });
}

function matchesQuery(q, item, kind) {
  if (!q) return true;
  const needle = q.toLowerCase();
  if (kind === 'folder') return item.title.toLowerCase().includes(needle) || item.path.toLowerCase().includes(needle);
  return [item.title, item.url, item.domain].some((value) => (value || '').toLowerCase().includes(needle));
}

function flattenTree(rootNode) {
  const folders = [];
  const bookmarks = [];

  function walk(node, parentPath = []) {
    const path = [...parentPath, node.title || 'Bookmarks'].filter(Boolean);
    if (!node.url) {
      folders.push({
        id: node.id,
        parentId: node.parentId || null,
        index: node.index ?? 0,
        title: node.title || 'Bookmarks',
        path: path.join(' / '),
        protected: PROTECTED_FOLDER_IDS.has(node.id),
        childFolders: [],
        directLinks: [],
        allLinks: [],
        count: 0,
      });
      (node.children || []).forEach((child) => walk(child, path));
      return;
    }
    bookmarks.push({
      id: node.id,
      parentId: node.parentId,
      index: node.index ?? 0,
      title: node.title || node.url,
      url: node.url,
      domain: domainOf(node.url),
      dateAdded: node.dateAdded,
      path: parentPath.join(' / '),
    });
  }

  walk(rootNode);
  const folderById = new Map(folders.map((folder) => [folder.id, folder]));

  function descendantFolderIds(id) {
    const out = [id];
    const stack = [id];
    while (stack.length) {
      const cur = stack.pop();
      for (const folder of folders) {
        if (folder.parentId === cur) {
          out.push(folder.id);
          stack.push(folder.id);
        }
      }
    }
    return out;
  }

  folders.forEach((folder) => {
    const ids = descendantFolderIds(folder.id);
    folder.childFolders = folders.filter((child) => child.parentId === folder.id);
    folder.directLinks = bookmarks.filter((bookmark) => bookmark.parentId === folder.id);
    folder.allLinks = bookmarks.filter((bookmark) => ids.includes(bookmark.parentId));
    folder.count = folder.allLinks.length;
  });

  return {
    folders,
    bookmarks,
    folderById,
  };
}

function getBaseFolderId(folders) {
  if (folders.some((folder) => folder.id === state.prefs.baseFolderId)) return state.prefs.baseFolderId;
  return '0';
}

function getVisibleRootFolders(folders) {
  const baseFolderId = getBaseFolderId(folders);
  if (baseFolderId === '0') return folders.filter((folder) => folder.parentId === '0');
  const baseFolder = folders.find((folder) => folder.id === baseFolderId);
  const childFolders = folders.filter((folder) => folder.parentId === baseFolderId);
  if (!baseFolder) return folders.filter((folder) => folder.parentId === '0');
  if (baseFolder.directLinks.length === 0 && childFolders.length > 0) return childFolders;
  return [
    {
      ...baseFolder,
      allLinks: baseFolder.directLinks,
      count: baseFolder.directLinks.length,
    },
    ...childFolders,
  ];
}

async function loadBookmarks() {
  try {
    const [tree] = await chromeCall('bookmarks', 'getTree');
    const model = flattenTree(tree);
    state.folders = model.folders;
    state.bookmarks = model.bookmarks;
    state.topFolders = getVisibleRootFolders(model.folders);
    state.folderById = model.folderById;
    render();
  } catch (err) {
    showToast(err.message || 'Could not read Chrome bookmarks');
  }
}

async function savePrefs(edits, options = {}) {
  const { renderApp = true, refreshSettings = false } = options;
  state.prefs = { ...state.prefs, ...edits };
  applyPrefs();
  if (renderApp) render();
  if (refreshSettings) state.settingsRedraw?.();
  await storageSet({ neutabPrefs: state.prefs }).catch(() => {});
}

function applyPrefs() {
  const dark = state.prefs.mode === 'dark' || (state.prefs.mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = state.prefs.theme;
  document.documentElement.dataset.mode = dark ? 'dark' : 'light';
  document.documentElement.dataset.density = state.prefs.density;
  document.documentElement.dataset.cardStyle = state.prefs.cardStyle;
  document.documentElement.dataset.searchSize = state.prefs.searchSize;
  document.documentElement.dataset.edit = state.editMode ? 'on' : 'off';
  document.documentElement.style.setProperty('--ui-scale', String((Number(state.prefs.uiScale) || 100) / 100));
}

function visibleFolders() {
  if (!state.query) return state.topFolders;
  return state.topFolders.filter((folder) => matchesQuery(state.query, folder, 'folder') || folder.allLinks.some((bookmark) => matchesQuery(state.query, bookmark, 'link')));
}

function render() {
  applyPrefs();
  root.textContent = '';
  const app = el('div', 'app');
  append(app, el('div', 'bg-grain', { 'aria-hidden': 'true' }));
  const page = el('div', 'page');
  append(page, renderHeader());

  const folders = visibleFolders();
  state.flatResults = state.query ? folders.flatMap((folder) => folder.allLinks.filter((bookmark) => matchesQuery(state.query, bookmark, 'link'))) : [];
  if (state.focusIdx >= state.flatResults.length) state.focusIdx = 0;

  if (!state.topFolders.length) append(page, renderEmptyState());
  else if (!folders.length) append(page, renderNoResults());
  else {
    const grid = el('main', 'grid', { 'data-density': state.prefs.density });
    folders.forEach((folder) => grid.appendChild(renderFolderCard(folder)));
    append(page, grid);
  }

  append(app, page);
  root.appendChild(app);
}

function renderHeader() {
  const header = el('header', 'hdr');
  if (state.prefs.searchSize !== 'medium') header.classList.add(`search-${state.prefs.searchSize}`);

  const searchWrap = el('label', 'search-wrap');
  append(searchWrap, icon('search', 'search-icn', 18));
  const input = el('input', 'search-input', {
    type: 'search',
    placeholder: 'Search bookmarks, folders, urls...',
    value: state.query,
    'aria-label': 'Search bookmarks',
    autocomplete: 'off',
  });
  input.addEventListener('input', () => {
    const caret = input.selectionStart ?? input.value.length;
    state.query = input.value;
    state.focusIdx = 0;
    render();
    const nextInput = document.querySelector('.search-input');
    nextInput?.focus();
    nextInput?.setSelectionRange(caret, caret);
  });
  input.addEventListener('keydown', onSearchKeyDown);
  append(searchWrap, input);
  if (state.query) {
    const clear = el('button', 'search-clear', { 'aria-label': 'Clear search', tabindex: '-1' });
    append(clear, icon('x', '', 13));
    clear.addEventListener('click', () => {
      state.query = '';
      state.focusIdx = 0;
      render();
      document.querySelector('.search-input')?.focus();
    });
    append(searchWrap, clear);
  }
  const hint = el('span', 'kbd-hint', { 'aria-hidden': 'true' });
  append(hint, state.query ? [kbd('↑↓'), kbd('↵'), kbd('esc')] : [kbd(MOD), kbd('K')]);
  append(searchWrap, hint);

  const greet = el('div', 'hdr-greet');
  if (!state.prefs.showGreeting) greet.style.display = 'none';
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 5 ? 'Still up' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : hour < 22 ? 'Good evening' : 'Late night';
  append(
    greet,
    el('span', 'hdr-greet-l', { text: greeting }),
    append(
      el('span', 'hdr-greet-r'),
      append(el('span', 'mono'), now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })),
      ` · ${now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}`,
    ),
  );

  const actions = el('div', 'hdr-actions');
  const dark = document.documentElement.dataset.mode === 'dark';
  append(actions,
    button('icon-btn', dark ? 'Light mode' : 'Dark mode', icon(dark ? 'sun' : 'moon', '', 14), () => savePrefs({ mode: dark ? 'light' : 'dark' })),
    button(`btn ghost edit-toggle${state.editMode ? ' on' : ''}`, state.editMode ? 'Lock layout' : 'Edit layout', [icon(state.editMode ? 'unlock' : 'lock', '', 13), el('span', '', { text: state.editMode ? 'Done' : 'Edit' })], () => {
      state.editMode = !state.editMode;
      render();
    }),
    button('btn ghost', `New folder (${MOD}+${SHIFT}+F)`, [icon('folder', '', 13), el('span', '', { text: 'Folder' })], () => openFolderDialog()),
    button('btn solid', `New bookmark (${MOD}+${SHIFT}+N)`, [icon('plus', '', 13), el('span', '', { text: 'Bookmark' })], () => openBookmarkDialog()),
    button('icon-btn', `Settings (${MOD}+,)`, icon('settings', '', 14), () => openSettingsDialog()),
  );

  append(header, searchWrap, greet, actions);
  return header;
}

function renderFolderCard(folder) {
  const expanded = state.expanded.has(folder.id);
  const visibleLinks = folder.allLinks.filter((bookmark) => matchesQuery(state.query, bookmark, 'link'));
  const matchesFolder = matchesQuery(state.query, folder, 'folder');
  const cap = state.prefs.density === 'spacious' ? 5 : state.prefs.density === 'comfy' ? 7 : 9;
  const shown = expanded || state.query ? visibleLinks : visibleLinks.slice(0, cap);
  const hidden = expanded || state.query ? 0 : Math.max(0, visibleLinks.length - shown.length);
  if (!matchesFolder && shown.length === 0) return document.createDocumentFragment();

  const card = el('article', `card${expanded ? ' expanded' : ''}`);
  if (state.editMode && !folder.protected) card.setAttribute('draggable', 'true');
  card.addEventListener('dragstart', (event) => {
    if (!state.editMode || folder.protected) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('application/x-neutab-folder', folder.id);
    card.classList.add('dragging');
  });
  card.addEventListener('dragend', () => card.classList.remove('dragging'));
  card.addEventListener('dragover', (event) => {
    if (!state.editMode) return;
    const types = Array.from(event.dataTransfer.types);
    if (types.includes('text/plain') || types.includes('application/x-neutab-folder')) {
      event.preventDefault();
      card.classList.add('drop-target');
    }
  });
  card.addEventListener('dragleave', (event) => {
    if (!card.contains(event.relatedTarget)) card.classList.remove('drop-target');
  });
  card.addEventListener('drop', async (event) => {
    event.preventDefault();
    card.classList.remove('drop-target');
    const folderId = event.dataTransfer.getData('application/x-neutab-folder');
    const bookmarkId = event.dataTransfer.getData('text/plain');
    if (folderId) await reorderFolder(folderId, folder.id);
    else if (bookmarkId) await moveBookmarkToFolder(bookmarkId, folder.id);
  });
  const head = el('header', 'card-hd');
  const titleRow = el('div', 'card-title-row');
  const title = el('h2', 'card-title');
  title.appendChild(highlight(folder.title, state.query));
  if (!folder.protected) title.addEventListener('dblclick', () => openFolderDialog(folder));
  append(titleRow, icon('folder', 'card-icn', 13), title, el('span', 'card-count mono', { text: String(folder.count) }));

  const tools = el('div', 'card-tools');
  append(tools,
    button('card-tool', 'Add link to folder', icon('plus', '', 12), () => openBookmarkDialog(null, folder.id), '-1'),
    renderFolderMenu(folder),
  );
  append(head, titleRow, tools);
  append(card, head);

  if (folder.path.split(' / ').length > 1) append(card, el('div', 'card-path mono', { text: folder.path }));
  if (folder.childFolders.length > 0 && !state.query) {
    const pills = el('div', 'card-pills');
    folder.childFolders.forEach((child) => append(pills, append(el('span', 'pill'), icon('folder', '', 10), ` ${child.title}`)));
    append(card, pills);
  }

  const list = el('ul', 'card-links');
  if (shown.length === 0 && !state.query && folder.count === 0) {
    const row = el('li', 'empty-row');
    const add = el('button', 'link-add', { text: 'Add link' });
    add.addEventListener('click', () => openBookmarkDialog(null, folder.id));
    append(row, el('span', '', { text: 'Empty folder' }), add);
    append(list, row);
  }
  if (shown.length === 0 && state.query) append(list, append(el('li', 'empty-row muted'), el('span', '', { text: 'Folder name match - no links match.' })));
  shown.forEach((bookmark) => append(list, renderLinkRow(bookmark)));
  append(card, list);

  if ((hidden > 0 || expanded) && !state.query) {
    const more = el('button', 'card-more', { text: expanded ? '- show less' : `+ ${hidden} more` });
    more.addEventListener('click', () => {
      if (expanded) state.expanded.delete(folder.id);
      else state.expanded.add(folder.id);
      render();
    });
    append(card, more);
  }
  return card;
}

function renderFolderMenu(folder) {
  const wrap = el('div', 'card-menu-wrap');
  const trigger = el('button', 'card-tool', { 'aria-label': 'Folder menu', tabindex: '-1' });
  append(trigger, icon('more', '', 12));
  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    document.querySelectorAll('.card-menu').forEach((menu) => menu.remove());
    const menu = el('div', 'card-menu', { role: 'menu' });
    append(menu,
      menuButton('Open all', 'arrowOut', () => openFolderLinks(folder)),
      menuButton('Rename', 'edit', () => openFolderDialog(folder), folder.protected),
      menuButton('Delete folder', 'trash', () => confirmDeleteFolder(folder), folder.protected, 'danger'),
    );
    wrap.appendChild(menu);
  });
  append(wrap, trigger);
  return wrap;
}

function menuButton(label, iconName, onClick, disabled = false, extraClass = '') {
  const node = el('button', extraClass, { role: 'menuitem' });
  if (disabled) node.disabled = true;
  append(node, icon(iconName, '', 12), ` ${label}`);
  node.addEventListener('click', onClick);
  return node;
}

function renderLinkRow(bookmark) {
  const focused = state.flatResults[state.focusIdx]?.id === bookmark.id;
  const row = el('li', `row${focused ? ' focused' : ''}`, { draggable: state.editMode ? 'true' : 'false' });
  row.addEventListener('dragstart', (event) => {
    if (!state.editMode) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', bookmark.id);
    row.classList.add('dragging');
  });
  row.addEventListener('dragend', () => row.classList.remove('dragging'));
  row.addEventListener('dragover', (event) => {
    if (!state.editMode || !Array.from(event.dataTransfer.types).includes('text/plain')) return;
    event.preventDefault();
    row.classList.add('drop-target');
  });
  row.addEventListener('dragleave', () => row.classList.remove('drop-target'));
  row.addEventListener('drop', async (event) => {
    event.preventDefault();
    row.classList.remove('drop-target');
    const bookmarkId = event.dataTransfer.getData('text/plain');
    if (bookmarkId) await reorderBookmark(bookmarkId, bookmark.id);
  });
  append(row, append(el('span', 'row-grip', { 'aria-hidden': 'true' }), icon('drag', '', 10)));
  if (state.prefs.showFavicons) append(row, faviconNode(bookmark));

  const link = el('a', 'row-main', { href: bookmark.url });
  link.addEventListener('click', (event) => {
    event.preventDefault();
    openBookmark(bookmark);
  });
  const title = el('span', 'row-title');
  title.appendChild(highlight(bookmark.title, state.query));
  const domain = el('span', 'row-domain mono');
  domain.appendChild(highlight(bookmark.domain, state.query));
  append(link, title, domain);

  const tools = el('div', 'row-tools');
  append(tools,
    button('row-tool', 'Edit bookmark', icon('edit', '', 11), () => openBookmarkDialog(bookmark), '-1'),
    button('row-tool', 'Delete bookmark', icon('trash', '', 11), () => confirmDeleteBookmark(bookmark), '-1'),
  );
  append(row, link, tools);
  return row;
}

function renderEmptyState() {
  const empty = el('div', 'empty');
  append(empty,
    el('div', 'empty-mark', { text: '¶' }),
    el('h2', '', { text: 'No bookmark folders yet.' }),
    el('p', '', { text: 'Create a folder or save a page in Chrome and it appears here.' }),
    button('btn solid', 'Add bookmark', [icon('plus', '', 13), 'Add bookmark'], () => openBookmarkDialog()),
  );
  return empty;
}

function renderNoResults() {
  const empty = el('div', 'empty');
  const h = el('h2');
  append(h, 'Nothing matches "', append(el('em'), state.query), '".');
  append(empty,
    el('div', 'empty-mark', { text: '∅' }),
    h,
    el('p', '', { text: 'Search looks across folder names, link titles, urls and domains.' }),
    button('btn ghost', 'Clear search', 'Clear search', () => {
      state.query = '';
      render();
    }),
  );
  return empty;
}

function dialog(title, sub, body, width) {
  closeDialog();
  const scrim = el('div', 'dlg-scrim');
  const dlg = el('div', 'dlg', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
  if (width) dlg.style.width = width;
  const head = el('header', 'dlg-hd');
  const close = el('button', 'dlg-x', { 'aria-label': 'Close' });
  append(close, icon('x', '', 13));
  close.addEventListener('click', closeDialog);
  const titleWrap = el('div');
  append(titleWrap, el('div', 'dlg-title', { text: title }), sub ? el('div', 'dlg-sub mono', { text: sub }) : null);
  const content = el('div', 'dlg-body');
  append(content, body);
  append(head, titleWrap, close);
  append(dlg, head, content);
  append(scrim, dlg);
  scrim.addEventListener('mousedown', (event) => {
    if (event.target === scrim) closeDialog();
  });
  state.dialog = scrim;
  document.body.appendChild(scrim);
}

function closeDialog() {
  state.dialog?.remove();
  state.dialog = null;
}

function inputField(labelText, type, value, placeholder) {
  const label = el('label', 'field');
  const input = el('input', '', { type, value, placeholder, required: 'true' });
  append(label, el('span', '', { text: labelText }), input);
  return { label, input };
}

function openBookmarkDialog(bookmark = null, defaultFolderId = null) {
  const folders = state.folders.filter((folder) => folder.id !== '0');
  const form = el('form', 'dlg-form');
  const title = inputField('Title', 'text', bookmark?.title || '', 'Refactoring UI - visual hierarchy');
  const url = inputField('URL', 'url', bookmark?.url || '', 'https://example.com');
  const folder = el('label', 'field');
  append(folder, el('span', '', { text: 'Folder' }));
  const select = el('select');
  folders.forEach((item) => select.appendChild(el('option', '', { value: item.id, text: item.path || item.title })));
  select.value = bookmark?.parentId || defaultFolderId || folders[0]?.id || '';
  append(folder, select);
  const foot = el('footer', 'dlg-foot');
  append(foot,
    el('span', 'dlg-hint', { text: 'Saved directly to Chrome bookmarks' }),
    append(el('div', 'dlg-buttons'), button('btn ghost', 'Cancel', 'Cancel', closeDialog), button('btn solid', 'Save', 'Save', () => form.requestSubmit())),
  );
  append(form, title.label, url.label, folder, foot);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = { title: title.input.value.trim(), url: url.input.value.trim(), parentId: select.value };
    if (!payload.title || !payload.url) return;
    try {
      if (bookmark) {
        await chromeCall('bookmarks', 'update', bookmark.id, { title: payload.title, url: payload.url });
        if (payload.parentId && payload.parentId !== bookmark.parentId) {
          await chromeCall('bookmarks', 'move', bookmark.id, { parentId: payload.parentId });
        }
      } else {
        await chromeCall('bookmarks', 'create', payload);
      }
      closeDialog();
      showToast(bookmark ? 'Bookmark updated in Chrome' : 'Bookmark added to Chrome');
      await loadBookmarks();
    } catch (err) {
      showToast(err.message || 'Bookmark save failed');
    }
  });
  dialog(bookmark ? 'Edit bookmark' : 'New bookmark', bookmark ? `id ${bookmark.id}` : 'Chrome bookmarks', form);
  setTimeout(() => title.input.focus(), 20);
}

function openFolderDialog(folder = null) {
  const form = el('form', 'dlg-form');
  const title = inputField('Name', 'text', folder?.title || '', 'Design inspiration');
  const parent = el('label', 'field');
  append(parent, el('span', '', { text: 'Parent folder' }));
  const select = el('select');
  state.folders
    .filter((item) => item.id !== '0' && item.id !== folder?.id && !item.path.startsWith(`${folder?.path || '\0'} / `))
    .forEach((item) => select.appendChild(el('option', '', { value: item.id, text: item.path || item.title })));
  select.value = folder?.parentId || state.topFolders[0]?.id || '';
  if (folder) select.disabled = true;
  append(parent, select);
  const foot = el('footer', 'dlg-foot');
  append(foot,
    el('span', 'dlg-hint', { text: folder ? 'Renamed directly in Chrome bookmarks' : 'Created in Chrome bookmarks' }),
    append(el('div', 'dlg-buttons'), button('btn ghost', 'Cancel', 'Cancel', closeDialog), button('btn solid', 'Save', 'Save', () => form.requestSubmit())),
  );
  append(form, title.label, parent, foot);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = title.input.value.trim();
    if (!name) return;
    try {
      if (folder) await chromeCall('bookmarks', 'update', folder.id, { title: name });
      else await chromeCall('bookmarks', 'create', { title: name, parentId: select.value });
      closeDialog();
      showToast(folder ? 'Folder renamed in Chrome' : 'Folder created in Chrome');
      await loadBookmarks();
    } catch (err) {
      showToast(err.message || 'Folder save failed');
    }
  });
  dialog(folder ? 'Rename folder' : 'New folder', folder ? `id ${folder.id}` : 'Chrome bookmarks', form);
  setTimeout(() => title.input.focus(), 20);
}

function confirmDialog(title, bodyText, confirmText, onConfirm) {
  const body = el('div');
  append(body, el('div', 'dlg-body-text', { text: bodyText }));
  const foot = el('footer', 'dlg-foot');
  append(foot,
    el('span', 'dlg-hint', { text: 'This changes Chrome bookmarks' }),
    append(el('div', 'dlg-buttons'), button('btn ghost', 'Cancel', 'Cancel', closeDialog), button('btn danger', confirmText, confirmText, onConfirm)),
  );
  append(body, foot);
  dialog(title, null, body);
}

function confirmDeleteBookmark(bookmark) {
  confirmDialog(`Delete "${bookmark.title}"?`, 'This removes the bookmark from Chrome.', 'Delete', async () => {
    try {
      await chromeCall('bookmarks', 'remove', bookmark.id);
      closeDialog();
      showToast('Bookmark deleted from Chrome');
      await loadBookmarks();
    } catch (err) {
      showToast(err.message || 'Delete failed');
    }
  });
}

function confirmDeleteFolder(folder) {
  confirmDialog(`Delete "${folder.title}"?`, `This removes the folder and ${folder.count} bookmark${folder.count === 1 ? '' : 's'} from Chrome.`, 'Delete folder', async () => {
    try {
      await chromeCall('bookmarks', 'removeTree', folder.id);
      closeDialog();
      showToast('Folder deleted from Chrome');
      await loadBookmarks();
    } catch (err) {
      showToast(err.message || 'Delete failed');
    }
  });
}

async function moveBookmarkToFolder(bookmarkId, folderId) {
  const bookmark = state.bookmarks.find((item) => item.id === bookmarkId);
  if (!bookmark || bookmark.parentId === folderId) return;
  try {
    await chromeCall('bookmarks', 'move', bookmarkId, { parentId: folderId });
    showToast(`Moved "${bookmark.title}"`);
    await loadBookmarks();
  } catch (err) {
    showToast(err.message || 'Move failed');
  }
}

async function reorderBookmark(sourceId, targetId) {
  if (sourceId === targetId) return;
  const source = state.bookmarks.find((item) => item.id === sourceId);
  const target = state.bookmarks.find((item) => item.id === targetId);
  if (!source || !target) return;
  const movingDown = source.parentId === target.parentId && source.index < target.index;
  const index = movingDown ? target.index : target.index;
  try {
    await chromeCall('bookmarks', 'move', sourceId, { parentId: target.parentId, index });
    showToast(`Moved "${source.title}"`);
    await loadBookmarks();
  } catch (err) {
    showToast(err.message || 'Move failed');
  }
}

async function reorderFolder(sourceId, targetId) {
  if (sourceId === targetId) return;
  const source = state.folders.find((item) => item.id === sourceId);
  const target = state.folders.find((item) => item.id === targetId);
  if (!source || !target || source.protected || target.protected) return;
  try {
    await chromeCall('bookmarks', 'move', sourceId, { parentId: target.parentId, index: target.index });
    showToast(`Moved "${source.title}"`);
    await loadBookmarks();
  } catch (err) {
    showToast(err.message || 'Move failed');
  }
}

function openBookmark(bookmark) {
  if (state.prefs.openIn === 'new') window.open(bookmark.url, '_blank', 'noopener');
  else window.location.assign(bookmark.url);
}

function openFolderLinks(folder) {
  if (!folder.allLinks.length) {
    showToast('Folder has no bookmarks');
    return;
  }
  const go = () => {
    folder.allLinks.forEach((bookmark, idx) => {
      if (idx === 0 && state.prefs.openIn === 'same') window.location.assign(bookmark.url);
      else window.open(bookmark.url, '_blank', 'noopener');
    });
  };
  if (state.prefs.confirmOpenAll) {
    confirmDialog(`Open ${folder.count} bookmarks?`, `Chrome will open every bookmark in "${folder.title}".`, 'Open all', () => {
      closeDialog();
      go();
    });
  } else {
    go();
  }
}

function openSettingsDialog() {
  const body = el('div', 'settings');
  const nav = el('nav', 'settings-nav');
  const content = el('div', 'settings-body');
  const tabs = ['appearance', 'layout', 'behavior', 'shortcuts', 'about'];
  let active = 'appearance';
  const redraw = () => {
    nav.textContent = '';
    content.textContent = '';
    tabs.forEach((tab) => {
      const node = el('button', `settings-tab${active === tab ? ' on' : ''}`, { text: tab.charAt(0).toUpperCase() + tab.slice(1) });
      node.addEventListener('click', () => {
        active = tab;
        redraw();
      });
      nav.appendChild(node);
    });
    renderSettingsTab(content, active);
  };
  state.settingsRedraw = redraw;
  append(body, nav, content);
  dialog('Settings', 'Chrome bookmark manager', body, '720px');
  redraw();
}

function renderSettingsTab(content, tab) {
  if (tab === 'appearance') {
    const themeGrid = el('div', 'theme-grid');
    [
      ['editorial', 'Editorial', 'Serif, quiet, spacious'],
      ['mono', 'Mono', 'Technical and compact'],
      ['sunset', 'Sunset', 'Warm display feel'],
    ].forEach(([value, label, desc]) => {
      const card = el('button', `theme-card t-${value}${state.prefs.theme === value ? ' on' : ''}`);
      const swatch = el('div', 'theme-card-swatch');
      append(swatch, el('span'), el('span'), el('span'), el('span'));
      append(card, swatch, append(el('div', 'theme-card-meta'), el('div', 'theme-card-name', { text: label }), el('div', 'theme-card-desc', { text: desc })));
      card.addEventListener('click', () => savePrefs({ theme: value }, { refreshSettings: true }));
      themeGrid.appendChild(card);
    });
    append(content,
      settingsRow('Theme', 'Each theme has light + dark.', themeGrid),
      settingsRow('Mode', '', segmented('mode', [['light', 'Light'], ['dark', 'Dark'], ['auto', 'System']])),
      settingsRow('Card style', '', segmented('cardStyle', [['hairline', 'Hairline'], ['outlined', 'Outlined'], ['filled', 'Filled']])),
    );
  } else if (tab === 'layout') {
    append(content,
      settingsRow('Density', 'How much breathing room each row gets.', segmented('density', [['compact', 'Compact'], ['comfy', 'Comfy'], ['spacious', 'Spacious']])),
      settingsRow('UI size', 'Scales the complete NeuTab interface.', scaleControl()),
      settingsRow('Search size', '', segmented('searchSize', [['medium', 'Medium'], ['hero', 'Hero'], ['slim', 'Slim']])),
      settingsRow('Greeting & clock', '', toggle('showGreeting')),
      settingsRow('Favicons', '', toggle('showFavicons')),
    );
  } else if (tab === 'behavior') {
    append(content,
      settingsRow('Base folder', 'Choose which Chrome bookmark folder NeuTab shows.', baseFolderSelect()),
      settingsRow('Open links in', 'Where Enter and clicks send you.', segmented('openIn', [['same', 'Same tab'], ['new', 'New tab']])),
      settingsRow('Open all confirmation', 'Ask before opening every link in a folder.', toggle('confirmOpenAll')),
      settingsRow('Reload bookmarks', 'Refreshes from Chrome bookmarks.', button('btn ghost', 'Reload', 'Reload', loadBookmarks)),
    );
  } else if (tab === 'shortcuts') {
    const table = el('div', 'kbd-table');
    [
      ['Focus search', [MOD, 'K']],
      ['Focus search (anywhere)', ['/']],
      ['Open settings', [MOD, ',']],
      ['New bookmark', [MOD, SHIFT, 'N']],
      ['New folder', [MOD, SHIFT, 'F']],
      ['Toggle dark mode', [MOD, SHIFT, 'L']],
      ['Navigate results', ['↑', '↓']],
      ['Open focused result', ['↵']],
      ['Clear search / close dialog', ['esc']],
    ].forEach(([label, keys]) => {
      const row = el('div', 'kbd-row');
      append(row, el('span', '', { text: label }), append(el('span', 'kbd-keys'), keys.map(kbd)));
      table.appendChild(row);
    });
    append(content, table);
  } else if (tab === 'about') {
    const about = el('div', 'settings-about');
    const dl = el('dl');
    [['Version', '0.1.0'], ['Storage', 'chrome.bookmarks + chrome.storage.local'], ['Permissions', 'bookmarks, storage'], ['Telemetry', 'none']].forEach(([dt, dd]) => {
      append(dl, el('dt', '', { text: dt }), el('dd', 'mono', { text: dd }));
    });
    append(about,
      el('div', 'settings-about-h', { text: 'NeuTab' }),
      el('p', '', { text: "A New Tab page for Chrome that manages your real built-in bookmarks. Local-only - nothing leaves your browser." }),
      dl,
    );
    append(content, about);
  }
}

function baseFolderSelect() {
  const select = el('select', 'base-folder-select');
  state.folders.forEach((folder) => {
    const option = el('option', '', {
      value: folder.id,
      text: folder.id === '0' ? 'All bookmarks' : folder.path,
    });
    select.appendChild(option);
  });
  select.value = getBaseFolderId(state.folders);
  select.addEventListener('change', async () => {
    await savePrefs({ baseFolderId: select.value }, { refreshSettings: true });
    state.topFolders = getVisibleRootFolders(state.folders);
    render();
  });
  return select;
}

function scaleControl() {
  const wrap = el('div', 'scale-control');
  const minus = el('button', 'scale-step', { type: 'button', text: '-' });
  const plus = el('button', 'scale-step', { type: 'button', text: '+' });
  const slider = el('input', 'scale-slider', {
    type: 'range',
    min: '50',
    max: '200',
    step: '10',
    value: String(state.prefs.uiScale || 100),
    'aria-label': 'UI size',
  });
  const value = el('span', 'scale-value mono', { text: `${state.prefs.uiScale || 100}%` });
  const setScale = (next) => {
    const clamped = Math.max(50, Math.min(200, next));
    savePrefs({ uiScale: clamped }, { refreshSettings: true });
  };
  minus.addEventListener('click', () => setScale((Number(state.prefs.uiScale) || 100) - 10));
  plus.addEventListener('click', () => setScale((Number(state.prefs.uiScale) || 100) + 10));
  slider.addEventListener('input', () => setScale(Number(slider.value)));
  append(wrap, minus, slider, plus, value);
  return wrap;
}

function settingsRow(label, desc, control) {
  const row = el('div', 'settings-row');
  append(row,
    append(el('div', 'settings-row-l'), el('div', 'settings-row-label', { text: label }), desc ? el('div', 'settings-row-desc', { text: desc }) : null),
    append(el('div', 'settings-row-r'), control),
  );
  return row;
}

function segmented(key, options) {
  const idx = Math.max(0, options.findIndex(([value]) => value === state.prefs[key]));
  const seg = el('div', 'seg');
  append(seg, el('div', 'seg-thumb', {
    style: {
      left: `calc(2px + ${idx} * (100% - 4px) / ${options.length})`,
      width: `calc((100% - 4px) / ${options.length})`,
    },
  }));
  options.forEach(([value, label]) => {
    const node = el('button', '', { type: 'button', 'aria-pressed': String(value === state.prefs[key]), text: label });
    node.addEventListener('click', () => savePrefs({ [key]: value }, { refreshSettings: true }));
    seg.appendChild(node);
  });
  return seg;
}

function toggle(key) {
  const node = el('button', 'toggle', { type: 'button', role: 'switch', 'aria-checked': String(!!state.prefs[key]), 'data-on': state.prefs[key] ? '1' : '0' });
  append(node, el('i'));
  node.addEventListener('click', () => savePrefs({ [key]: !state.prefs[key] }, { refreshSettings: true }));
  return node;
}

function showToast(message) {
  document.querySelector('.toast')?.remove();
  clearTimeout(state.toastTimer);
  const toast = el('div', 'toast', { role: 'status' });
  const close = el('button', 'toast-x');
  append(close, icon('x', '', 11));
  close.addEventListener('click', () => toast.remove());
  append(toast, el('span', 'toast-msg', { text: message }), close);
  document.body.appendChild(toast);
  state.toastTimer = setTimeout(() => toast.remove(), 4500);
}

function onSearchKeyDown(event) {
  if (!state.query) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    state.focusIdx = (state.focusIdx + 1) % Math.max(1, state.flatResults.length);
    render();
    document.querySelector('.search-input')?.focus();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    state.focusIdx = (state.focusIdx - 1 + state.flatResults.length) % Math.max(1, state.flatResults.length);
    render();
    document.querySelector('.search-input')?.focus();
  } else if (event.key === 'Enter' && state.flatResults[state.focusIdx]) {
    event.preventDefault();
    openBookmark(state.flatResults[state.focusIdx]);
  }
}

function bindChromeBookmarkEvents() {
  ['onCreated', 'onRemoved', 'onChanged', 'onMoved', 'onChildrenReordered', 'onImportEnded'].forEach((eventName) => {
    chrome.bookmarks[eventName]?.addListener(() => loadBookmarks());
  });
}

window.addEventListener('keydown', (event) => {
  const inDialog = !!document.querySelector('.dlg-scrim');
  const mod = event.metaKey || event.ctrlKey;
  const key = event.key.toLowerCase();
  if (mod && key === 'k') {
    event.preventDefault();
    document.querySelector('.search-input')?.focus();
    document.querySelector('.search-input')?.select();
  } else if (key === '/' && !inDialog) {
    const active = document.activeElement;
    if (!active || !['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)) {
      event.preventDefault();
      document.querySelector('.search-input')?.focus();
    }
  } else if (mod && key === ',') {
    event.preventDefault();
    openSettingsDialog();
  } else if (mod && event.shiftKey && key === 'n') {
    event.preventDefault();
    openBookmarkDialog();
  } else if (mod && event.shiftKey && key === 'f') {
    event.preventDefault();
    openFolderDialog();
  } else if (mod && event.shiftKey && key === 'l') {
    event.preventDefault();
    savePrefs({ mode: document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark' });
  } else if (event.key === 'Escape') {
    if (inDialog) closeDialog();
    else if (state.query && document.activeElement?.classList.contains('search-input')) {
      state.query = '';
      render();
    }
  }
});

async function init() {
  if (!globalThis.chrome?.bookmarks) {
    applyPrefs();
    append(root, append(el('div', 'empty'), el('div', 'empty-mark', { text: '!' }), el('h2', '', { text: 'Load NeuTab as a Chrome extension.' }), el('p', '', { text: 'Chrome bookmark access is only available after loading this folder from chrome://extensions.' })));
    return;
  }
  const stored = await storageGet({ neutabPrefs: DEFAULT_PREFS }).catch(() => ({ neutabPrefs: DEFAULT_PREFS }));
  state.prefs = { ...DEFAULT_PREFS, ...(stored.neutabPrefs || {}) };
  applyPrefs();
  bindChromeBookmarkEvents();
  await loadBookmarks();
  setTimeout(() => document.querySelector('.search-input')?.focus(), 50);
}

init();
