# Expense Tracker PWA - Project Specification (MVP)

## Goal

Build a lightweight personal expense tracker as a Progressive Web App (PWA).

The application is intended for **personal use**, replacing an Excel spreadsheet while preserving the simplicity of a CSV-based data model.

The project is **not** intended to become a generic finance platform. Simplicity, readability and maintainability are more important than scalability.

The implementation should produce a clean MVP that will later be extended through multiple iterations.

---

# General Principles

* Keep the codebase as small as reasonably possible.
* Prefer plain JavaScript over abstractions.
* Do not introduce frameworks.
* Avoid unnecessary dependencies.
* Favor readability over cleverness.
* Keep CSS extremely minimal.
* The application should work entirely on the client.
* No backend.
* No server-side code.

---

# Technology Stack

* HTML5
* CSS3
* Vanilla JavaScript (ES Modules)
* IndexedDB **not used**
* Google Drive REST API
* Google Identity Services
* Progressive Web App
* GitHub Pages hosting

---

# Authentication

The application always starts with authentication.

Flow:

```
Launch application

↓

Google Sign-In

↓

Choose / authorize Google account

↓

Open application
```

No anonymous mode.

No offline mode.

No local storage of expenses.

Authentication should persist between sessions whenever Google allows it.

---

# Storage Model

Google Drive is the **only source of truth**.

No IndexedDB.

No LocalStorage for expense data.

Only application preferences (selected folder id, UI preferences etc.) may be cached locally.

---

# Google Drive Structure

During first startup:

1. User selects a folder in Google Drive.
2. This folder becomes the application's storage root.
3. Store its folder ID locally.
4. Reuse it on subsequent launches.

Example:

```
My Drive/

    Finance/

        expenses/

            2026.csv

            2027.csv
```

The application should never assume a fixed folder location.

Only remember the folder selected by the user.

---

# CSV Format

Each yearly file contains a header.

Example:

```csv
date,amount,currency,multiplier,category,description
2026-07-06,15.40,PLN,1.0,Food,Lidl
```

Columns:

* date
* amount
* currency
* multiplier
* category
* description

Multiplier is used for reporting.

Example:

```
10 EUR

multiplier = 4.31

reported amount = 43.10 PLN
```

---

# File Organization

Exactly one CSV file per calendar year.

Examples:

```
2026.csv

2027.csv

2028.csv
```

The application automatically creates a yearly file if it does not exist.

---

# Categories

Categories are static.

Stored in a configuration file.

Example:

```javascript
export const Categories = [

    "Food",

    "Car",

    "Home",

    "Entertainment",

    "Health",

    "Travel",

    "Bills",

    "Shopping",

    "Other"

];
```

Users cannot edit categories.

---

# Expense Operations

MVP supports:

* Add expense
* Edit expense
* Delete expense
* View expenses

Adding expenses should require as few clicks as possible.

---

# CSV Synchronization

The application should perform the following sequence:

```
Download yearly CSV

↓

Modify in memory

↓

Upload complete file
```

No partial uploads.

No append API.

Treat upload success as transaction completion.

If upload fails:

* keep editor open
* show error
* allow retry

Never silently discard data.

---

# Assumptions

The application is designed for:

* one user
* one Google account
* normally one active device

Concurrent edits are considered extremely rare.

Do not implement conflict resolution during MVP.

---

# Reporting

The reporting system should be modular.

Initial version only needs navigation.

Suggested structure:

```
Expenses

Reports

Settings
```

Report implementations will be added later.

The architecture should make it easy to add new report pages.

---

# Future Reports (NOT part of MVP)

Examples:

* Monthly totals
* Category totals
* Year summary
* Monthly comparison
* Running balance
* Spending heatmap
* Largest expenses
* Currency statistics

Reports should be generated entirely in JavaScript.

No external libraries.

Prefer HTML tables over charts.

---

# UI

Keep UI intentionally simple.

Prefer HTML controls.

Avoid animations.

Avoid complex styling.

Example layout:

```
----------------------------------

Expenses | Reports | Settings

----------------------------------

Expense list

----------------------------------

+ Add Expense

----------------------------------
```

Forms may use plain HTML inputs.

No component libraries.

---

# CSS

CSS should remain intentionally minimal.

Goals:

* readable
* responsive
* mobile-first
* no CSS frameworks
* no Bootstrap
* no Tailwind
* minimal colors
* minimal spacing
* native browser controls whenever reasonable

---

# Progressive Web App

Implement:

* manifest.json
* service worker
* installable PWA
* standalone display mode

Offline functionality is **not required**.

The service worker should primarily cache static application assets.

Expense data must always come from Google Drive.

---

# Project Structure

A possible structure:

```
/index.html

/css/
    style.css

/js/
    app.js
    auth.js
    drive.js
    csv.js
    expenses.js
    reports.js
    settings.js
    config.js

/sw.js

/manifest.json

/assets/
```

Keep modules small and focused.

---

# Error Handling

Never silently ignore errors.

Every Google Drive operation should return either:

* Success

or

* Human-readable error

Users should always know whether their expense has been saved.

---

# Development Philosophy

This project is expected to evolve over many iterations.

Therefore:

* Prefer simple code over optimized code.
* Prefer explicit code over abstraction.
* Avoid premature optimization.
* Keep files short.
* Refactor only when duplication becomes significant.
* Build a working MVP first, then improve incrementally.

The agent should avoid implementing speculative features. Every feature should solve an existing requirement, not a hypothetical future need. The resulting codebase should feel like a well-organized personal tool rather than a generic finance application.
