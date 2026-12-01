# VELORA web dashboard (private study, milestone 2)

A static web dashboard (plain HTML, CSS and ES modules, no build step) following the visible desktop dashboard in the VELORA Behance reference by its designers (credit in ../CREDITS.md; not affiliated, no reference assets embedded). The mobile app is separate and is not replaced by it.

Open `velora-web-dashboard.html` (single offline file, fonts and card art inlined) in a browser, or open `index.html` from a local server. `velora-web-dashboard.html` is generated from `index.html`, `style.css`, `data.mjs` and `app.js`.

## What works (local, sample data, no real money)
- Greeting, tabs (Dashboard, Transactions, Cards, Analytics), tiles, cash-flow chart, monthly spending bars, sample asset mini chart, card panel, recent transactions.
- Transactions search and category filter, CSV export of the visible rows, freeze/unfreeze of the sample card, a notifications panel with sample items.
- Send Money dialog: validated and simulated. A valid send lowers the balance and adds a row. Only the balance tile updates; income, spent and savings are fixed sample numbers and are labelled so.
- Visibly unavailable: Investments, Request, Top Up, Scan.

## Mine, not in the reference
Cards and Analytics views, the Send Money dialog, notifications panel contents, CSV export, the simulation notice.

## Differences from the reference
Flat browser layout, not the monitor mockup. No avatar, date picker or Investments content. Tile figures do not sum from the transaction list. Font Urbanist (OFL). Card art is my own generated image. No side-by-side exact-match claim.

## Checks (headless Chrome only)
- `node --test web/test/data.test.mjs`: 7 logic tests.
- Screenshots in docs/web at 1280x800 and 390x844 (default, notifications, invalid and valid send). At 390px the tabs wrap and there is no horizontal overflow.
- Keyboard with real key events: Escape closes the dialog and focus returns to Send Money; Tab order follows the visual order.
- Text contrast per text node (tools/measure_text.py, SC=1 NAV=0) for the default, notifications, dialog-with-error and valid-send states at both sizes: all 4.5:1 or higher (min 5.0), excluding text behind the dimmed dialog backdrop.

## Not verified
Screen reader, other browsers, below-the-fold contrast, high-contrast mode, hover and focus styling, hosting.
