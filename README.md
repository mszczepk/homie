# Homie

A lightweight personal expense tracker as a Progressive Web App (PWA). Store expenses in Google Drive using CSV format.

## Features

- **Authentication**: Sign in with your Google account
- **Cloud Storage**: All expenses stored in Google Drive
- **CSV Format**: Simple, portable data format
- **PWA Support**: Installable app, works on desktop and mobile
- **Offline Static Assets**: Service worker caches the app shell
- **Minimal Design**: Clean, responsive UI with no frameworks

## Technology Stack

- HTML5, CSS3, Vanilla JavaScript (ES Modules)
- Google Drive REST API
- Google Identity Services
- Progressive Web App (PWA)
- GitHub Pages hosting

## Project Structure

```
src/
├── index.html          - Main HTML file
├── manifest.json       - PWA manifest
├── sw.js               - Service worker
├── css/style.css       - Minimal CSS
├── js/
│   ├── app.js          - Main entry point
│   ├── auth.js         - Google authentication
│   ├── drive.js        - Google Drive integration
│   ├── csv.js          - CSV parsing and serialization
│   ├── expenses.js     - Expense data management
│   ├── ui.js           - UI interactions
│   └── config.js       - Configuration constants
└── assets/             - Icons and images
    ├── icon.svg
    ├── icon-192.png
    └── icon-512.png
```

All deployable files are in `src/`, deployed to GitHub Pages via GitHub Actions.

## Setup

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable the Google Drive API
4. Create an OAuth 2.0 Client ID (Web application)
5. Add your deployment URL to authorized JavaScript origins

### 2. Update Configuration

In `js/config.js`, replace `YOUR_GOOGLE_CLIENT_ID_HERE` with your actual Client ID:

```javascript
export const GOOGLE_CLIENT_ID = 'YOUR_CLIENT_ID.apps.googleusercontent.com';
```

### 3. Deploy

The app is hosted on GitHub Pages. Push to your repository and configure GitHub Pages in repository settings.

## Usage

1. Open the app
2. Sign in with your Google account
3. Select a folder in Google Drive to store expenses
4. Add expenses using the simple form
5. View your expense list
6. Edit or delete expenses as needed

## Data Format

Expenses are stored in yearly CSV files (e.g., `2026.csv`) in your selected folder:

```csv
date,amount,currency,multiplier,category,description
2026-07-06,15.40,PLN,1.0,Food,Lidl
2026-07-07,50.00,EUR,4.31,Travel,Flight
```

## Categories

- Food
- Car
- Home
- Entertainment
- Health
- Travel
- Bills
- Shopping
- Other

## Architecture Principles

- **Simple**: Minimal codebase, no frameworks
- **Explicit**: Clear, readable code over abstraction
- **Personal**: Designed for individual use, not generic platforms
- **Modular**: Easy to extend with new features

## Future Enhancements

- Monthly totals reports
- Category spending analysis
- Yearly summaries
- Multiple currency support
- Spending trends

## License

MIT

