// NeuTab — interactive prototype for a Chrome New Tab bookmark manager.
// Three themes (Editorial / Mono / Sunset), each light + dark.
// Full keyboard navigation, settings dialog, expandable folder cards.

const { useState, useEffect, useMemo, useRef, useCallback } = React;

// Mac vs Windows key labels
const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const MOD = IS_MAC ? '⌘' : 'Ctrl';
const SHIFT = IS_MAC ? '⇧' : 'Shift';
const ALT = IS_MAC ? '⌥' : 'Alt';

// ── Icons ───────────────────────────────────────────────────────────────────
const Icon = {
  search: (p) => <svg viewBox="0 0 16 16" {...p}><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  plus:   (p) => <svg viewBox="0 0 16 16" {...p}><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  folder: (p) => <svg viewBox="0 0 16 16" {...p}><path d="M2 4.5a1 1 0 011-1h3.2a1 1 0 01.7.3l1 1H13a1 1 0 011 1V12a1 1 0 01-1 1H3a1 1 0 01-1-1V4.5z" fill="none" stroke="currentColor" strokeWidth="1.2"/></svg>,
  edit:   (p) => <svg viewBox="0 0 16 16" {...p}><path d="M11 2.5l2.5 2.5L5 13.5H2.5V11L11 2.5z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/></svg>,
  trash:  (p) => <svg viewBox="0 0 16 16" {...p}><path d="M3 4.5h10M6 4.5V3a1 1 0 011-1h2a1 1 0 011 1v1.5M5 4.5l.5 8.5a1 1 0 001 1h3a1 1 0 001-1l.5-8.5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
  x:      (p) => <svg viewBox="0 0 16 16" {...p}><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  more:   (p) => <svg viewBox="0 0 16 16" {...p}><circle cx="3" cy="8" r="1.2" fill="currentColor"/><circle cx="8" cy="8" r="1.2" fill="currentColor"/><circle cx="13" cy="8" r="1.2" fill="currentColor"/></svg>,
  arrowOut:(p)=> <svg viewBox="0 0 16 16" {...p}><path d="M6 10l5-5M11 5h-3.5M11 5v3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>,
  drag:   (p) => <svg viewBox="0 0 16 16" {...p}><circle cx="6" cy="4" r="1" fill="currentColor"/><circle cx="10" cy="4" r="1" fill="currentColor"/><circle cx="6" cy="8" r="1" fill="currentColor"/><circle cx="10" cy="8" r="1" fill="currentColor"/><circle cx="6" cy="12" r="1" fill="currentColor"/><circle cx="10" cy="12" r="1" fill="currentColor"/></svg>,
  settings:(p)=> <svg viewBox="0 0 16 16" {...p}><circle cx="8" cy="8" r="2" fill="none" stroke="currentColor" strokeWidth="1.3"/><path d="M8 1.5v2M8 12.5v2M14.5 8h-2M3.5 8h-2M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4M12.6 12.6l-1.4-1.4M4.8 4.8L3.4 3.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
  chevD:  (p) => <svg viewBox="0 0 16 16" {...p}><path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  sun:    (p) => <svg viewBox="0 0 16 16" {...p}><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.3"/><path d="M8 1.5v1.5M8 13v1.5M14.5 8H13M3 8H1.5M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1M12.6 12.6l-1.1-1.1M4.5 4.5L3.4 3.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
  moon:   (p) => <svg viewBox="0 0 16 16" {...p}><path d="M13 9.5A6 6 0 016.5 3a6 6 0 109.5 6.5z" fill="currentColor"/></svg>,
};

// ── Favicon — deterministic colored monogram tile ───────────────────────────
function Favicon({ domain, title, size = 14 }) {
  const letter = (title || domain || '?').replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase() || '·';
  const hue = window.bm.faviconColor(domain || title || 'x');
  return (
    <span className="favicon" style={{
      width: size, height: size,
      background: `oklch(0.92 0.04 ${hue})`,
      color: `oklch(0.35 0.08 ${hue})`,
      fontSize: Math.round(size * 0.62),
    }}>{letter}</span>
  );
}

// ── Header ──────────────────────────────────────────────────────────────────
function Header({ query, setQuery, searchRef, onNewLink, onNewFolder,
                  onOpenSettings, onToggleDark, dark, registerResultRef,
                  flatResults, focusIdx, onFocusChange, onActivateResult }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  const hh = now.getHours();
  const greeting = hh < 5 ? 'Still up' : hh < 12 ? 'Good morning' : hh < 17 ? 'Good afternoon' : hh < 22 ? 'Good evening' : 'Late night';
  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  const onSearchKeyDown = (e) => {
    if (!query) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      onFocusChange((focusIdx + 1) % Math.max(1, flatResults.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      onFocusChange((focusIdx - 1 + flatResults.length) % Math.max(1, flatResults.length));
    } else if (e.key === 'Enter' && flatResults[focusIdx]) {
      e.preventDefault();
      onActivateResult(flatResults[focusIdx]);
    }
  };

  return (
    <header className="hdr">
      <label className="search-wrap">
        <Icon.search className="search-icn" width="18" height="18"/>
        <input
          ref={searchRef}
          type="search"
          className="search-input"
          placeholder="Search bookmarks, folders, urls…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onSearchKeyDown}
          aria-label="Search bookmarks"
          autoComplete="off"
          autoFocus
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery('')} aria-label="Clear search" tabIndex={-1}>
            <Icon.x width="13" height="13"/>
          </button>
        )}
        <span className="kbd-hint" aria-hidden="true">
          {query
            ? <><kbd>↑↓</kbd><kbd>↵</kbd><kbd>esc</kbd></>
            : <><kbd>{MOD}</kbd><kbd>K</kbd></>}
        </span>
      </label>

      <div className="hdr-greet">
        <span className="hdr-greet-l">{greeting}</span>
        <span className="hdr-greet-r"><span className="mono">{time}</span> · {dateStr}</span>
      </div>

      <div className="hdr-actions">
        <button className="icon-btn" onClick={onToggleDark} aria-label={dark ? 'Switch to light' : 'Switch to dark'}
                title={dark ? 'Light mode' : 'Dark mode'}>
          {dark ? <Icon.sun width="14" height="14"/> : <Icon.moon width="14" height="14"/>}
        </button>
        <button className="btn ghost" onClick={onNewFolder} title={`New folder (${MOD}${SHIFT}F)`}>
          <Icon.folder width="13" height="13"/><span>Folder</span>
        </button>
        <button className="btn solid" onClick={onNewLink} title={`New bookmark (${MOD}${SHIFT}N)`}>
          <Icon.plus width="13" height="13"/><span>Bookmark</span>
        </button>
        <button className="icon-btn" onClick={onOpenSettings} aria-label="Settings"
                title={`Settings (${MOD},)`}>
          <Icon.settings width="14" height="14"/>
        </button>
      </div>
    </header>
  );
}

// ── Folder card ─────────────────────────────────────────────────────────────
function FolderCard({ folder, query, showFavicons, density,
                     expanded, onToggleExpanded,
                     focusedLinkId, registerResultRef,
                     onAddLink, onEditLink, onDeleteLink,
                     onRenameFolder, onDeleteFolder, onOpenFolder, onLinkClick }) {
  const isProtected = folder.protected;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e) => { if (!menuRef.current?.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [menuOpen]);

  const visibleLinks = folder.allLinks.filter(b => window.bm.matchesQuery(query, b, 'link'));
  const matchesFolder = window.bm.matchesQuery(query, folder, 'folder');

  const cap = density === 'spacious' ? 5 : density === 'comfy' ? 7 : 9;
  const shouldExpand = expanded || query;
  const shown = shouldExpand ? visibleLinks : visibleLinks.slice(0, cap);
  const hidden = shouldExpand ? 0 : Math.max(0, visibleLinks.length - shown.length);

  if (!matchesFolder && shown.length === 0) return null;

  return (
    <article className={`card${expanded ? ' expanded' : ''}`} data-screen-label={`Folder · ${folder.title}`}>
      <header className="card-hd">
        <div className="card-title-row">
          <Icon.folder className="card-icn" width="13" height="13"/>
          <h2 className="card-title" onDoubleClick={() => !isProtected && onRenameFolder(folder)}>
            {window.bm.highlight(folder.title, query)}
          </h2>
          <span className="card-count mono">{folder.count}</span>
        </div>
        <div className="card-tools">
          <button className="card-tool" onClick={() => onAddLink(folder)} aria-label="Add link to folder" tabIndex={-1}>
            <Icon.plus width="12" height="12"/>
          </button>
          <div ref={menuRef} className="card-menu-wrap">
            <button className="card-tool" onClick={() => setMenuOpen(v => !v)} aria-label="Folder menu" tabIndex={-1}>
              <Icon.more width="12" height="12"/>
            </button>
            {menuOpen && (
              <div className="card-menu" role="menu">
                <button role="menuitem" onClick={() => { setMenuOpen(false); onOpenFolder(folder); }}>
                  <Icon.arrowOut width="12" height="12"/> Open all
                </button>
                <button role="menuitem" disabled={isProtected}
                        onClick={() => { setMenuOpen(false); onRenameFolder(folder); }}>
                  <Icon.edit width="12" height="12"/> Rename
                </button>
                <button role="menuitem" className="danger" disabled={isProtected}
                        onClick={() => { setMenuOpen(false); onDeleteFolder(folder); }}>
                  <Icon.trash width="12" height="12"/> Delete folder
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {folder.path.split(' / ').length > 1 && (
        <div className="card-path mono">{folder.path}</div>
      )}

      {folder.childFolders.length > 0 && !query && (
        <div className="card-pills">
          {folder.childFolders.map(c => (
            <span key={c.id} className="pill">
              <Icon.folder width="10" height="10"/> {c.title}
            </span>
          ))}
        </div>
      )}

      <ul className="card-links">
        {shown.length === 0 && !query && folder.count === 0 && (
          <li className="empty-row">
            <span>Empty folder</span>
            <button className="link-add" onClick={() => onAddLink(folder)}>Add link</button>
          </li>
        )}
        {shown.length === 0 && query && (
          <li className="empty-row muted">
            <span>Folder name match — no links match.</span>
          </li>
        )}
        {shown.map(b => (
          <LinkRow key={b.id} link={b} query={query} showFavicons={showFavicons}
                   focused={focusedLinkId === b.id}
                   registerRef={(el) => registerResultRef && registerResultRef(b.id, el)}
                   onClick={() => onLinkClick(b)}
                   onEdit={() => onEditLink(b)}
                   onDelete={() => onDeleteLink(b)} />
        ))}
      </ul>

      {(hidden > 0 || expanded) && !query && (
        <button className="card-more" onClick={() => onToggleExpanded(folder.id)}>
          {expanded ? '− show less' : `+ ${hidden} more`}
        </button>
      )}
    </article>
  );
}

// ── Link row ────────────────────────────────────────────────────────────────
function LinkRow({ link, query, showFavicons, focused, registerRef,
                   onClick, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(link.title);
  const [draftUrl, setDraftUrl] = useState(link.url);
  const [dragging, setDragging] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    registerRef && registerRef(ref.current);
  });

  useEffect(() => {
    if (focused && ref.current) {
      ref.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [focused]);

  const startInline = (e) => {
    e.preventDefault(); e.stopPropagation();
    setDraftTitle(link.title); setDraftUrl(link.url);
    setEditing(true);
  };
  const commit = () => {
    if (draftTitle.trim()) onEdit({ ...link, title: draftTitle.trim(), url: draftUrl.trim() }, true);
    setEditing(false);
  };
  const cancel = () => setEditing(false);

  if (editing) {
    return (
      <li className="row editing" ref={ref}>
        <Favicon domain={link.domain} title={link.title}/>
        <div className="row-edit">
          <input className="row-edit-input title" autoFocus value={draftTitle}
                 onChange={e => setDraftTitle(e.target.value)}
                 onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') cancel(); }}/>
          <input className="row-edit-input url" value={draftUrl}
                 onChange={e => setDraftUrl(e.target.value)}
                 onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') cancel(); }}/>
        </div>
        <button className="row-tool" onClick={commit} aria-label="Save">↵</button>
        <button className="row-tool" onClick={cancel} aria-label="Cancel">
          <Icon.x width="11" height="11"/>
        </button>
      </li>
    );
  }

  return (
    <li ref={ref} className={`row${dragging ? ' dragging' : ''}${focused ? ' focused' : ''}`}
        draggable
        onDragStart={(e) => { setDragging(true); e.dataTransfer.effectAllowed = 'move'; }}
        onDragEnd={() => setDragging(false)}>
      <span className="row-grip" aria-hidden="true"><Icon.drag width="10" height="10"/></span>
      {showFavicons && <Favicon domain={link.domain} title={link.title}/>}
      <a className="row-main" href={link.url} onClick={(e) => { e.preventDefault(); onClick(); }}>
        <span className="row-title">{window.bm.highlight(link.title, query)}</span>
        <span className="row-domain mono">{window.bm.highlight(link.domain, query)}</span>
      </a>
      <div className="row-tools">
        <button className="row-tool" onClick={startInline} aria-label="Edit bookmark" tabIndex={-1}>
          <Icon.edit width="11" height="11"/>
        </button>
        <button className="row-tool" onClick={onDelete} aria-label="Delete bookmark" tabIndex={-1}>
          <Icon.trash width="11" height="11"/>
        </button>
      </div>
    </li>
  );
}

// ── Dialog primitive ────────────────────────────────────────────────────────
function Dialog({ open, onClose, children, title, sub, width }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="dlg-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dlg" role="dialog" aria-modal="true" aria-label={title} style={width ? {width} : null}>
        <header className="dlg-hd">
          <div>
            <div className="dlg-title">{title}</div>
            {sub && <div className="dlg-sub mono">{sub}</div>}
          </div>
          <button className="dlg-x" onClick={onClose} aria-label="Close"><Icon.x width="13" height="13"/></button>
        </header>
        <div className="dlg-body">{children}</div>
      </div>
    </div>
  );
}

function BookmarkDialog({ open, onClose, onSave, initial, folders, defaultFolderId }) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [folderId, setFolderId] = useState('');
  const titleRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? '');
    setUrl(initial?.url ?? '');
    setFolderId(initial?.parentId ?? defaultFolderId ?? folders[0]?.id ?? '');
    setTimeout(() => titleRef.current?.focus(), 30);
  }, [open, initial, defaultFolderId, folders]);

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    onSave({ id: initial?.id, title: title.trim(), url: url.trim(), parentId: folderId });
  };

  return (
    <Dialog open={open} onClose={onClose}
            title={initial ? 'Edit bookmark' : 'New bookmark'}
            sub={initial ? `id ${initial.id}` : 'Saved instantly to Chrome'}>
      <form onSubmit={submit} className="dlg-form">
        <label className="field">
          <span>Title</span>
          <input ref={titleRef} value={title} onChange={(e) => setTitle(e.target.value)}
                 placeholder="Refactoring UI — visual hierarchy" required/>
        </label>
        <label className="field">
          <span>URL</span>
          <input type="url" value={url} onChange={(e) => setUrl(e.target.value)}
                 placeholder="https://" required/>
        </label>
        <label className="field">
          <span>Folder</span>
          <select value={folderId} onChange={(e) => setFolderId(e.target.value)}>
            {folders.filter(f => !f.protected).map(f => (
              <option key={f.id} value={f.id}>{f.path}</option>
            ))}
          </select>
        </label>
        <footer className="dlg-foot">
          <span className="dlg-hint mono">{MOD}↵ save · esc cancel</span>
          <div className="dlg-buttons">
            <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn solid">{initial ? 'Save' : 'Add'}</button>
          </div>
        </footer>
      </form>
    </Dialog>
  );
}

function FolderDialog({ open, onClose, onSave, initial, folders }) {
  const [title, setTitle] = useState('');
  const [parentId, setParentId] = useState('');
  const titleRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? '');
    setParentId(initial?.parentId ?? 'f-root');
    setTimeout(() => titleRef.current?.focus(), 30);
  }, [open, initial]);

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ id: initial?.id, title: title.trim(), parentId });
  };

  return (
    <Dialog open={open} onClose={onClose}
            title={initial ? 'Rename folder' : 'New folder'}
            sub={initial ? initial.path : 'Folders nest under any non-root folder'}>
      <form onSubmit={submit} className="dlg-form">
        <label className="field">
          <span>Folder name</span>
          <input ref={titleRef} value={title} onChange={(e) => setTitle(e.target.value)}
                 placeholder="Reading list" required/>
        </label>
        {!initial && (
          <label className="field">
            <span>Parent</span>
            <select value={parentId} onChange={(e) => setParentId(e.target.value)}>
              {folders.map(f => (
                <option key={f.id} value={f.id}>{f.path}</option>
              ))}
            </select>
          </label>
        )}
        <footer className="dlg-foot">
          <span className="dlg-hint mono">{MOD}↵ save · esc cancel</span>
          <div className="dlg-buttons">
            <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn solid">{initial ? 'Rename' : 'Create'}</button>
          </div>
        </footer>
      </form>
    </Dialog>
  );
}

function ConfirmDialog({ open, onClose, onConfirm, title, body, confirm = 'Delete' }) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="dlg-body-text">{body}</div>
      <footer className="dlg-foot">
        <span className="dlg-hint mono">This can't be undone</span>
        <div className="dlg-buttons">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="btn danger" onClick={onConfirm}>{confirm}</button>
        </div>
      </footer>
    </Dialog>
  );
}

// ── Settings dialog ─────────────────────────────────────────────────────────
const THEMES = [
  { value: 'editorial', label: 'Editorial', desc: 'Serif display · paper · marigold' },
  { value: 'mono',      label: 'Mono',      desc: 'Monospace · grayscale · stark' },
  { value: 'sunset',    label: 'Sunset',    desc: 'Sans · warm tones · coral accent' },
];

function SettingsDialog({ open, onClose, t, setTweak, onResetData }) {
  const [tab, setTab] = useState('appearance');
  return (
    <Dialog open={open} onClose={onClose} title="Settings" width={560}>
      <div className="settings">
        <nav className="settings-nav" role="tablist">
          {['appearance','layout','behavior','shortcuts','about'].map(k => (
            <button key={k} role="tab" aria-selected={tab===k}
                    className={`settings-tab${tab===k?' on':''}`}
                    onClick={() => setTab(k)}>{k[0].toUpperCase()+k.slice(1)}</button>
          ))}
        </nav>
        <div className="settings-body">
          {tab === 'appearance' && (
            <>
              <SettingsRow label="Theme" desc="Each theme has light + dark.">
                <div className="theme-grid">
                  {THEMES.map(th => (
                    <button key={th.value}
                            className={`theme-card t-${th.value}${t.theme===th.value?' on':''}`}
                            onClick={() => setTweak('theme', th.value)}>
                      <div className="theme-card-swatch">
                        <span/><span/><span/><span/>
                      </div>
                      <div className="theme-card-meta">
                        <div className="theme-card-name">{th.label}</div>
                        <div className="theme-card-desc">{th.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </SettingsRow>
              <SettingsRow label="Mode">
                <Segmented value={t.mode} options={[
                  { value:'light', label:'Light'},
                  { value:'dark',  label:'Dark'},
                  { value:'auto',  label:'System'},
                ]} onChange={v => setTweak('mode', v)}/>
              </SettingsRow>
              <SettingsRow label="Card style">
                <Segmented value={t.cardStyle} options={[
                  { value:'hairline', label:'Hairline'},
                  { value:'outlined', label:'Outlined'},
                  { value:'filled',   label:'Filled'},
                ]} onChange={v => setTweak('cardStyle', v)}/>
              </SettingsRow>
            </>
          )}
          {tab === 'layout' && (
            <>
              <SettingsRow label="Density" desc="How much breathing room each row gets.">
                <Segmented value={t.density} options={[
                  { value:'compact',  label:'Compact' },
                  { value:'comfy',    label:'Comfy' },
                  { value:'spacious', label:'Spacious' },
                ]} onChange={v => setTweak('density', v)}/>
              </SettingsRow>
              <SettingsRow label="Search size">
                <Segmented value={t.searchSize} options={[
                  { value:'medium', label:'Medium' },
                  { value:'hero',   label:'Hero' },
                  { value:'slim',   label:'Slim' },
                ]} onChange={v => setTweak('searchSize', v)}/>
              </SettingsRow>
              <SettingsRow label="Greeting & clock">
                <Toggle value={t.showGreeting} onChange={v => setTweak('showGreeting', v)}/>
              </SettingsRow>
              <SettingsRow label="Favicons">
                <Toggle value={t.showFavicons} onChange={v => setTweak('showFavicons', v)}/>
              </SettingsRow>
            </>
          )}
          {tab === 'behavior' && (
            <>
              <SettingsRow label="Open links in" desc="Where Enter and clicks send you.">
                <Segmented value={t.openIn} options={[
                  { value:'same', label:'Same tab' },
                  { value:'new',  label:'New tab' },
                ]} onChange={v => setTweak('openIn', v)}/>
              </SettingsRow>
              <SettingsRow label="Open all confirmation" desc="Ask before opening every link in a folder.">
                <Toggle value={t.confirmOpenAll} onChange={v => setTweak('confirmOpenAll', v)}/>
              </SettingsRow>
              <SettingsRow label="Reset demo data" desc="Restores the original mock bookmarks.">
                <button className="btn ghost" onClick={onResetData}>Reset</button>
              </SettingsRow>
            </>
          )}
          {tab === 'shortcuts' && (
            <div className="kbd-table">
              {[
                ['Focus search',                [MOD,'K']],
                ['Focus search (anywhere)',     ['/']],
                ['Open settings',               [MOD,',']],
                ['New bookmark',                [MOD,SHIFT,'N']],
                ['New folder',                  [MOD,SHIFT,'F']],
                ['Toggle dark mode',            [MOD,SHIFT,'L']],
                ['Navigate results',            ['↑','↓']],
                ['Open focused result',         ['↵']],
                ['Clear search / close dialog', ['esc']],
                ['Inline edit row',             [MOD,'e']],
              ].map(([label, keys]) => (
                <div className="kbd-row" key={label}>
                  <span>{label}</span>
                  <span className="kbd-keys">
                    {keys.map((k,i) => <kbd key={i}>{k}</kbd>)}
                  </span>
                </div>
              ))}
            </div>
          )}
          {tab === 'about' && (
            <div className="settings-about">
              <div className="settings-about-h">NeuTab</div>
              <p>A New Tab page for Chrome that puts your bookmarks first. Local-only — nothing leaves your browser.</p>
              <dl>
                <dt>Version</dt><dd className="mono">0.1.0 · prototype</dd>
                <dt>Storage</dt><dd className="mono">chrome.bookmarks · chrome.storage.local</dd>
                <dt>Permissions</dt><dd className="mono">bookmarks · storage</dd>
                <dt>Telemetry</dt><dd className="mono">none</dd>
              </dl>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}

function SettingsRow({ label, desc, children }) {
  return (
    <div className="settings-row">
      <div className="settings-row-l">
        <div className="settings-row-label">{label}</div>
        {desc && <div className="settings-row-desc">{desc}</div>}
      </div>
      <div className="settings-row-r">{children}</div>
    </div>
  );
}

function Segmented({ value, options, onChange }) {
  const idx = Math.max(0, options.findIndex(o => o.value === value));
  return (
    <div className="seg" style={{'--seg-n': options.length, '--seg-i': idx}}>
      <div className="seg-thumb" style={{
        left: `calc(2px + ${idx} * (100% - 4px) / ${options.length})`,
        width: `calc((100% - 4px) / ${options.length})`,
      }}/>
      {options.map(o => (
        <button key={o.value} type="button" aria-pressed={o.value===value}
                onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

function Toggle({ value, onChange }) {
  return (
    <button type="button" className="toggle" data-on={value?'1':'0'}
            role="switch" aria-checked={!!value}
            onClick={() => onChange(!value)}><i/></button>
  );
}

// ── Toast ───────────────────────────────────────────────────────────────────
function Toast({ msg, onUndo, onDismiss }) {
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(onDismiss, 4500);
    return () => clearTimeout(t);
  }, [msg, onDismiss]);
  if (!msg) return null;
  return (
    <div className="toast" role="status">
      <span className="toast-msg">{msg}</span>
      {onUndo && <button className="toast-undo" onClick={onUndo}>Undo</button>}
      <button className="toast-x" onClick={onDismiss}><Icon.x width="11" height="11"/></button>
    </div>
  );
}

// ── App ─────────────────────────────────────────────────────────────────────
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "editorial",
  "mode": "light",
  "density": "compact",
  "cardStyle": "hairline",
  "showFavicons": true,
  "searchSize": "medium",
  "showGreeting": true,
  "openIn": "same",
  "confirmOpenAll": true
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [nodes, setNodes] = useState(() => window.MOCK_BOOKMARKS);
  const [query, setQuery] = useState('');
  const [bookmarkDlg, setBookmarkDlg] = useState({ open: false, initial: null, defaultFolderId: null });
  const [folderDlg, setFolderDlg]   = useState({ open: false, initial: null });
  const [confirm, setConfirm]       = useState({ open: false });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast]           = useState(null);
  const [expanded, setExpanded]     = useState({}); // folderId -> bool
  const [focusIdx, setFocusIdx]     = useState(0);
  const searchRef = useRef(null);
  const resultRefs = useRef({});

  const tree = useMemo(() => window.bm.buildTree(nodes), [nodes]);
  const topFolders = useMemo(() => tree.folders.filter(f => f.parentId === 'f-root'), [tree]);

  const visibleFolders = useMemo(() => {
    if (!query) return topFolders;
    return topFolders.filter(f => {
      if (window.bm.matchesQuery(query, f, 'folder')) return true;
      return f.allLinks.some(b => window.bm.matchesQuery(query, b, 'link'));
    });
  }, [topFolders, query]);

  // Flat list of focusable result links (in card order) for ↑↓↵
  const flatResults = useMemo(() => {
    if (!query) return [];
    const out = [];
    for (const f of visibleFolders) {
      for (const b of f.allLinks) {
        if (window.bm.matchesQuery(query, b, 'link')) out.push(b);
      }
    }
    return out;
  }, [query, visibleFolders]);

  useEffect(() => { setFocusIdx(0); }, [query]);

  const toggleExpanded = (id) => setExpanded(e => ({ ...e, [id]: !e[id] }));

  // ── Theme application: theme name + light/dark/auto ─────────────────────
  const [systemDark, setSystemDark] = useState(() =>
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const fn = (e) => setSystemDark(e.matches);
    mq.addEventListener?.('change', fn);
    return () => mq.removeEventListener?.('change', fn);
  }, []);
  const dark = t.mode === 'dark' || (t.mode === 'auto' && systemDark);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = t.theme;
    root.dataset.mode = dark ? 'dark' : 'light';
    root.dataset.density = t.density;
    root.dataset.cardStyle = t.cardStyle;
  }, [t.theme, dark, t.density, t.cardStyle]);

  // ── Mutations ────────────────────────────────────────────────────────────
  const newId = (prefix) => prefix + '-' + Math.random().toString(36).slice(2, 8);

  const saveBookmark = ({ id, title, url, parentId }) => {
    setNodes(prev => id
      ? prev.map(n => n.id === id ? { ...n, title, url, parentId } : n)
      : [...prev, { id: newId('b'), title, url, parentId, dateAdded: Date.now() }]);
    setBookmarkDlg({ open: false, initial: null, defaultFolderId: null });
    setToast({ msg: id ? 'Bookmark updated' : 'Bookmark added' });
  };

  const saveFolder = ({ id, title, parentId }) => {
    setNodes(prev => id
      ? prev.map(n => n.id === id ? { ...n, title } : n)
      : [...prev, { id: newId('f'), title, parentId }]);
    setFolderDlg({ open: false, initial: null });
    setToast({ msg: id ? 'Folder renamed' : 'Folder created' });
  };

  const deleteBookmark = (b) => {
    const snapshot = nodes;
    setNodes(prev => prev.filter(n => n.id !== b.id));
    setToast({
      msg: `Removed “${b.title}”`,
      onUndo: () => { setNodes(snapshot); setToast(null); },
    });
  };

  const deleteFolder = (folder) => {
    setConfirm({
      open: true,
      title: `Delete “${folder.title}”?`,
      body: (
        <>
          This removes the folder and{' '}
          <strong>{folder.count} {folder.count === 1 ? 'bookmark' : 'bookmarks'}</strong>
          {folder.childFolders.length > 0 && <> across <strong>{folder.childFolders.length}</strong> subfolders</>}.
          Bookmarks will be removed from Chrome.
        </>
      ),
      onConfirm: () => {
        const snapshot = nodes;
        const allIds = new Set([folder.id, ...folder.allLinks.map(b => b.id),
          ...tree.folders.filter(f => f.path.startsWith(folder.path + ' / ')).map(f => f.id)]);
        setNodes(prev => prev.filter(n => !allIds.has(n.id)));
        setConfirm({ open: false });
        setToast({
          msg: `Deleted “${folder.title}” and ${folder.count} bookmarks`,
          onUndo: () => { setNodes(snapshot); setToast(null); },
        });
      },
    });
  };

  const linkClick = (b) => {
    setToast({ msg: `Would open ${b.domain}${t.openIn === 'new' ? ' in new tab' : ''}` });
  };

  // ── Keyboard shortcuts (mod = ⌘ on mac, Ctrl on win/linux) ──────────────
  useEffect(() => {
    setTimeout(() => searchRef.current?.focus(), 50);
    const onKey = (e) => {
      const inDialog = !!document.querySelector('.dlg-scrim');
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();

      if (mod && k === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      } else if (k === '/' && !inDialog) {
        const el = document.activeElement;
        if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA' && !el.isContentEditable)) {
          e.preventDefault();
          searchRef.current?.focus();
        }
      } else if (mod && k === ',') {
        e.preventDefault();
        setSettingsOpen(true);
      } else if (mod && e.shiftKey && k === 'n') {
        e.preventDefault();
        setBookmarkDlg({ open: true, initial: null, defaultFolderId: null });
      } else if (mod && e.shiftKey && k === 'f') {
        e.preventDefault();
        setFolderDlg({ open: true, initial: null });
      } else if (mod && e.shiftKey && k === 'l') {
        e.preventDefault();
        setTweak('mode', dark ? 'light' : 'dark');
      } else if (e.key === 'Escape' && document.activeElement === searchRef.current && query) {
        setQuery('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [query, dark, setTweak]);

  const focusedLinkId = flatResults[focusIdx]?.id;

  return (
    <div className="app">
      <div className="bg-grain" aria-hidden="true"/>
      <div className="page">
        <Header
          query={query}
          setQuery={setQuery}
          searchRef={searchRef}
          dark={dark}
          onToggleDark={() => setTweak('mode', dark ? 'light' : 'dark')}
          onOpenSettings={() => setSettingsOpen(true)}
          onNewLink={() => setBookmarkDlg({ open: true, initial: null, defaultFolderId: null })}
          onNewFolder={() => setFolderDlg({ open: true, initial: null })}
          flatResults={flatResults}
          focusIdx={focusIdx}
          onFocusChange={setFocusIdx}
          onActivateResult={linkClick}
        />

        {!nodes.length ? (
          <EmptyState onNewLink={() => setBookmarkDlg({ open: true, initial: null, defaultFolderId: null })}/>
        ) : visibleFolders.length === 0 ? (
          <NoResults query={query} onClear={() => { setQuery(''); searchRef.current?.focus(); }}/>
        ) : (
          <main className="grid" data-density={t.density}>
            {visibleFolders.map(f => (
              <FolderCard
                key={f.id}
                folder={f}
                query={query}
                showFavicons={t.showFavicons}
                density={t.density}
                expanded={!!expanded[f.id]}
                onToggleExpanded={toggleExpanded}
                focusedLinkId={focusedLinkId}
                registerResultRef={(id, el) => { resultRefs.current[id] = el; }}
                onAddLink={(folder) => setBookmarkDlg({ open: true, initial: null, defaultFolderId: folder.id })}
                onEditLink={(link, inline) => {
                  if (inline) {
                    setNodes(prev => prev.map(n => n.id === link.id ? { ...n, title: link.title, url: link.url } : n));
                    setToast({ msg: 'Saved' });
                  } else {
                    setBookmarkDlg({ open: true, initial: link, defaultFolderId: null });
                  }
                }}
                onDeleteLink={deleteBookmark}
                onRenameFolder={(folder) => setFolderDlg({ open: true, initial: folder })}
                onDeleteFolder={deleteFolder}
                onOpenFolder={(folder) => setToast({ msg: `Would open ${folder.count} tabs from “${folder.title}”` })}
                onLinkClick={linkClick}
              />
            ))}
          </main>
        )}
      </div>

      <BookmarkDialog
        open={bookmarkDlg.open}
        initial={bookmarkDlg.initial}
        defaultFolderId={bookmarkDlg.defaultFolderId}
        folders={tree.folders}
        onClose={() => setBookmarkDlg({ open: false, initial: null, defaultFolderId: null })}
        onSave={saveBookmark}
      />
      <FolderDialog
        open={folderDlg.open}
        initial={folderDlg.initial}
        folders={tree.folders}
        onClose={() => setFolderDlg({ open: false, initial: null })}
        onSave={saveFolder}
      />
      <ConfirmDialog
        open={confirm.open}
        title={confirm.title}
        body={confirm.body}
        onClose={() => setConfirm({ open: false })}
        onConfirm={confirm.onConfirm}
      />
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        t={t} setTweak={setTweak}
        onResetData={() => { setNodes(window.MOCK_BOOKMARKS); setToast({ msg: 'Reset to defaults' }); }}
      />

      <Toast msg={toast?.msg} onUndo={toast?.onUndo}
             onDismiss={() => setToast(null)} />
    </div>
  );
}

function EmptyState({ onNewLink }) {
  return (
    <div className="empty">
      <div className="empty-mark">¶</div>
      <h2>No bookmarks yet.</h2>
      <p>Save a page in Chrome and it appears here.</p>
      <button className="btn solid" onClick={onNewLink}><Icon.plus width="13" height="13"/>Add bookmark</button>
    </div>
  );
}

function NoResults({ query, onClear }) {
  return (
    <div className="empty">
      <div className="empty-mark">∅</div>
      <h2>Nothing matches “<em>{query}</em>”.</h2>
      <p>Search looks across folder names, link titles, urls and domains.</p>
      <button className="btn ghost" onClick={onClear}>Clear search</button>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
