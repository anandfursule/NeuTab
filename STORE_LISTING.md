# NeuTab Chrome Web Store Listing

## Short Description
New Tab bookmark manager for Chrome's built-in bookmarks.

## Detailed Description
NeuTab replaces your Chrome New Tab page with a focused bookmark manager.

Search, open, create, edit, move, reorder, and delete your existing Chrome bookmarks without syncing them to any external service. NeuTab uses Chrome's native bookmarks API, so changes are reflected in Chrome's built-in bookmark manager too.

Features:
- Search bookmark titles, URLs, domains, and folders
- Choose a base bookmark folder for your New Tab view
- Create, rename, move, reorder, and delete bookmarks and folders
- Locked-by-default layout with Edit mode for drag-and-drop changes
- Light, dark, and system appearance modes
- Adjustable UI size from 50% to 200%
- Local-only preferences stored in Chrome

## Permissions Justification
`bookmarks`: Required to read and manage Chrome's built-in bookmarks. NeuTab creates, updates, moves, reorders, and deletes bookmarks only when the user performs those actions.

`storage`: Required to save NeuTab preferences such as theme, base folder, layout density, UI size, and link-opening behavior.

## Single Purpose
NeuTab is a New Tab bookmark manager for Chrome's built-in bookmarks.

## Privacy Summary
NeuTab does not collect, transmit, sell, or share user data. Bookmark data stays inside Chrome and is accessed only through Chrome's extension APIs to display and manage bookmarks.
