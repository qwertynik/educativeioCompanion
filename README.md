# Educative.io Copy Button

A Chrome extension that adds a copy button to Educative.io's interface for easy code copying.

## Features

- Adds a copy button to the header bar of Educative.io
- One-click copying of code blocks
- Visual feedback when code is copied
- Works with dynamic content (SPA navigation)

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension directory
5. Navigate to any Educative.io course page to see the copy button in action

## Usage

1. Open any Educative.io course page with code examples
2. Click the copy button (clipboard icon) in the header
3. The code will be copied to your clipboard
4. You'll see a visual confirmation when the copy is successful

## Development

The extension consists of:
- `manifest.json`: Extension configuration
- `content.js`: Main content script that adds the copy button
- Icons: Add `icon48.png` and `icon128.png` for the extension icon

## License

MIT
