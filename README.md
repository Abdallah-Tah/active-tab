# Active Tab Keeper Chrome Extension

A Chrome extension that keeps videos playing by simulating activity on the tab without requiring it to be in focus. This allows you to work on other tabs while keeping your video playing in the background.

![Active Tab Keeper](icons/icon128.png)

## Features

- Keep videos playing in background tabs
- Works with most video streaming websites
- No need to keep the tab active/focused
- Real-time activity tracking
- Professional and clean user interface
- Status indicators and feedback
- Timer showing how long the tab has been kept active

## Installation

### From Source Code

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension directory

## Usage

1. Navigate to a webpage with video content
2. Click the Active Tab Keeper extension icon
3. Click "Keep Tab Active" to start keeping the tab active
   - The button will turn blue and show a play icon
   - A timer will start showing how long the tab has been kept active
4. Switch to other tabs and continue working
   - Your video will continue playing in the background
5. Click "Stop" to end the activity simulation
   - The timer will reset
   - The button will return to its initial state

## How It Works

The extension uses content scripts to simulate user activity on the tab without forcing it to be active. This includes:

- Periodic mouse movement simulation
- Video element interaction
- Focus and visibility state management

## Permissions

The extension requires the following permissions:

- `tabs`: To interact with browser tabs
- `storage`: To save extension state
- `scripting`: To inject content scripts
- `activeTab`: To access the current tab
- `host_permissions`: To work across different websites

## Development

The extension is built using:

- HTML/CSS for the popup interface
- JavaScript for the core functionality
- Chrome Extension APIs
- Content Scripts for tab interaction

### Project Structure

```plaintext
extension/
├── manifest.json        # Extension configuration
├── popup.html          # Extension popup interface
├── popup.js           # Popup functionality
├── background.js      # Background service worker
├── content.js         # Content script for tab interaction
├── styles.css         # Styling for popup
└── icons/             # Extension icons
```

## Version History

- 1.0: Initial release
  - Basic tab keeping functionality
  - Activity simulation
  - Timer tracking
  - Status indicators

## Contributing

Feel free to submit issues and enhancement requests!
