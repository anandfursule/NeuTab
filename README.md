# NeuTab

NeuTab is a Chrome New Tab extension that manages Chrome's built-in bookmarks.

## Install locally

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Choose Load unpacked.
4. Select this folder: `E:\DEV\NeuTab`.

## What it changes

- Replaces the Chrome New Tab page with `NeuTab.html`.
- Reads folders and bookmarks from Chrome's native bookmarks store.
- Creates, renames, edits, and deletes real Chrome bookmarks through `chrome.bookmarks`.
- Stores only NeuTab appearance and behavior preferences in `chrome.storage.local`.
